"""Downscaling Orográfico Profundo: Forzamiento Orográfico (V·∇DEM) + ConvNeXt-UNet + Ensamble."""
import datetime as dt
import math
import sys
import time
from pathlib import Path

import numpy as np
import pandas as pd
import torch
from torch import nn
import torch.nn.functional as F

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE / "gpu_estudio"))

import ridge  # noqa: E402

REF = torch.tensor([25.360, 2.0652, 2.6776, 2.0876])
SEEDS = [0, 17, 37, 73, 101]
BATCH = 32
MAX_EPOCHS = 40
MIN_EPOCHS = 20
PATIENCE = 9


class LayerNorm2d(nn.Module):
    def __init__(self, channels: int, eps: float = 1e-6):
        super().__init__()
        self.weight = nn.Parameter(torch.ones(channels))
        self.bias = nn.Parameter(torch.zeros(channels))
        self.eps = eps

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        u = x.mean(1, keepdim=True)
        s = (x - u).pow(2).mean(1, keepdim=True)
        x = (x - u) / torch.sqrt(s + self.eps)
        return self.weight[:, None, None] * x + self.bias[:, None, None]


class ConvNeXtBlock(nn.Module):
    """Bloque ConvNeXt con depthwise conv 5x5 + pointwise expansion + residual scaling."""
    def __init__(self, dim: int, dilation: int = 1, drop: float = 0.10):
        super().__init__()
        pad = 2 * dilation
        self.dwconv = nn.Conv2d(dim, dim, kernel_size=5, padding=pad, dilation=dilation, groups=dim)
        self.norm = LayerNorm2d(dim)
        self.pwconv1 = nn.Conv2d(dim, dim * 3, kernel_size=1)
        self.act = nn.GELU()
        self.drop = nn.Dropout2d(drop) if drop > 0 else nn.Identity()
        self.pwconv2 = nn.Conv2d(dim * 3, dim, kernel_size=1)
        self.gamma = nn.Parameter(1e-2 * torch.ones(dim, 1, 1))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        h = self.dwconv(x)
        h = self.norm(h)
        h = self.pwconv1(h)
        h = self.act(h)
        h = self.drop(h)
        h = self.pwconv2(h)
        return x + self.gamma * h


class OrographicUNet(nn.Module):
    """U-Net ConvNeXt multiescala con dilatación y condicionamiento horario/estacional."""
    def __init__(self, in_ch: int = 34, width: int = 40):
        super().__init__()
        w1, w2, w3 = width, width * 2, width * 3
        self.stem = nn.Conv2d(in_ch, w1, kernel_size=3, padding=1)
        self.hour_emb = nn.Embedding(24, w1)

        # Escala 1: 70x35 (3 km - detalle fino de valle y ladera)
        self.enc1 = nn.Sequential(
            ConvNeXtBlock(w1, dilation=1, drop=0.05),
            ConvNeXtBlock(w1, dilation=2, drop=0.05),
        )
        self.down1 = nn.Conv2d(w1, w2, kernel_size=2, stride=2)

        # Escala 2: 35x17 (6 km - subcuencas)
        self.enc2 = nn.Sequential(
            ConvNeXtBlock(w2, dilation=1, drop=0.10),
            ConvNeXtBlock(w2, dilation=2, drop=0.10),
        )
        self.down2 = nn.Conv2d(w2, w3, kernel_size=2, stride=2)

        # Cuello de botella: 17x8 (12-24 km - flujo sinóptico Cordillera Blanca)
        self.bot = nn.Sequential(
            ConvNeXtBlock(w3, dilation=1, drop=0.15),
            ConvNeXtBlock(w3, dilation=1, drop=0.15),
        )

        # Decoder con skip connections
        self.fuse2 = nn.Conv2d(w3 + w2, w2, kernel_size=1)
        self.dec2 = nn.Sequential(
            ConvNeXtBlock(w2, dilation=1, drop=0.10),
            ConvNeXtBlock(w2, dilation=1, drop=0.05),
        )

        self.fuse1 = nn.Conv2d(w2 + w1, w1, kernel_size=1)
        self.dec1 = nn.Sequential(
            ConvNeXtBlock(w1, dilation=1, drop=0.05),
            ConvNeXtBlock(w1, dilation=1, drop=0.0),
        )

        self.head = nn.Conv2d(w1, 4, kernel_size=1)

    def forward(self, x: torch.Tensor, hours: torch.Tensor) -> torch.Tensor:
        h0 = F.gelu(self.stem(x) + self.hour_emb(hours)[:, :, None, None])
        e1 = self.enc1(h0)
        e2 = self.enc2(self.down1(e1))
        b = self.bot(self.down2(e2))

        u2 = F.interpolate(b, size=e2.shape[-2:], mode="bilinear", align_corners=False)
        d2 = self.dec2(self.fuse2(torch.cat([u2, e2], dim=1)))

        u1 = F.interpolate(d2, size=e1.shape[-2:], mode="bilinear", align_corners=False)
        d1 = self.dec1(self.fuse1(torch.cat([u1, e1], dim=1)))

        return self.head(d1)


def build_static_features(grid: dict) -> dict[str, torch.Tensor]:
    """Calcula 11 mapas topográficos estáticos en la grilla WRF (70x35)."""
    dem = grid["dem"].float()[None, None]  # (1, 1, 70, 35)

    # Gradientes espaciales (dz/dy: Sur->Norte, dz/dx: Oeste->Este)
    dy = torch.gradient(dem, dim=2)[0]
    dx = torch.gradient(dem, dim=3)[0]
    slope = torch.sqrt(dx.square() + dy.square() + 1e-8)
    aspect_sin = dx / slope
    aspect_cos = dy / slope

    def smooth(k: int) -> torch.Tensor:
        pad = k // 2
        return F.avg_pool2d(F.pad(dem, (pad,) * 4, mode="replicate"), k, stride=1)

    # Diferencia entre altura real (3 km) y altura suavizada equivalente al GFS (~27 km -> k=9)
    dem_gfs_equiv = smooth(9)
    delta_z = dem - dem_gfs_equiv
    tpi5 = dem - smooth(5)
    tpi15 = dem - smooth(15)
    tpi25 = dem - smooth(25)

    wlat, wlon = grid["wrf_lats"].float(), grid["wrf_lons"].float()
    lat_m, lon_m = torch.meshgrid(wlat, wlon, indexing="ij")

    static_tensor = torch.cat([
        dem, delta_z, dy, dx, slope, aspect_sin, aspect_cos,
        tpi5, tpi15, tpi25, lat_m[None, None], lon_m[None, None]
    ], dim=1)  # (1, 12, 70, 35)

    return {"tensor": static_tensor, "dx": dx, "dy": dy, "delta_z": delta_z}


def build_features(data, rows: np.ndarray, static_dict: dict) -> torch.Tensor:
    """Construye tensor de 34 canales con física meteorológica y forzamiento orográfico."""
    p = data.prepared
    shape = data.grid["dem"].shape
    n = len(rows)

    # 1. 12 canales: GFS interpolado en [t, t-1, t-2]
    gfs_lags = torch.cat([p["local"][data.lags[rows, i]] for i in range(3)], dim=-1)
    gfs_lags = gfs_lags.reshape(n, *shape, 12).permute(0, 3, 1, 2)

    # 2. 4 canales: Gradientes horizontales del GFS en t (gy, gx para T y RH)
    gy_t = p["gy"][rows].reshape(n, *shape, 4).permute(0, 3, 1, 2)[:, :2]
    gx_t = p["gx"][rows].reshape(n, *shape, 4).permute(0, 3, 1, 2)[:, :2]

    # 3. 4 canales: Física derivada del GFS en instante t
    rh_t = gfs_lags[:, 0:1].clamp(1.0, 100.0)
    t_t = gfs_lags[:, 1:2]
    u_t = gfs_lags[:, 2:3]
    v_t = gfs_lags[:, 3:4]
    t_t1 = gfs_lags[:, 5:6]

    # Temperatura de punto de rocío (Magnus) y déficit de saturación
    t_c = t_t - 273.15
    gamma = (17.625 * t_c) / (243.04 + t_c) + torch.log(rh_t / 100.0)
    dewpoint = (243.04 * gamma) / (17.625 - gamma) + 273.15
    dew_deficit = t_t - dewpoint

    # Rapidez del viento y tendencia térmica horaria
    wind_spd = torch.sqrt(u_t.square() + v_t.square() + 1e-6)
    dt_temp = t_t - t_t1

    # 4. 1 canal: Forzamiento orográfico explícito (V_gfs · grad(DEM))
    orographic_lift = u_t * static_dict["dx"] + v_t * static_dict["dy"]

    # 5. 1 canal: Estacionalidad (DOY)
    doys = np.array([dt.datetime.strptime(str(t), "%Y%m%d%H").timetuple().tm_yday
                     for t in np.asarray(data.times)[rows]], dtype=np.float32)
    ang = 2.0 * math.pi * torch.from_numpy(doys) / 365.25
    doy_sin = torch.sin(ang)[:, None, None, None].expand(n, 1, *shape)

    # 6. 12 canales: Topografía multiescala y coordenadas
    topo = static_dict["tensor"].expand(n, -1, -1, -1)

    # Total = 12 + 4 + 4 + 1 + 1 + 12 = 34 canales
    return torch.cat([
        gfs_lags, gy_t, gx_t, dewpoint, dew_deficit, wind_spd, dt_temp,
        orographic_lift, doy_sin, topo
    ], dim=1).contiguous(memory_format=torch.channels_last)


def compute_climatology(y_flat: torch.Tensor, hours: torch.Tensor) -> torch.Tensor:
    return torch.stack([y_flat[hours == h].mean(0) for h in range(24)])  # (24, 2450, 4)


def train_orographic(data, train_idx, inner_idx, seed: int = 0):
    torch.manual_seed(seed)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    use_amp = device.type == "cuda"

    static_dict = build_static_features(data.grid)
    clim = compute_climatology(data.y[train_idx], data.hours[train_idx])  # (24, 2450, 4)

    x_tr = build_features(data, train_idx, static_dict)
    sd, mean = torch.std_mean(x_tr, dim=(0, 2, 3), correction=0, keepdim=True)
    scales = {"mean": mean, "sd": sd.clamp_min(1e-6)}
    x_tr = (x_tr - scales["mean"]) / scales["sd"]

    h_tr = data.hours[train_idx]
    shape = data.grid["dem"].shape
    y_anom_tr = ((data.y[train_idx] - clim[h_tr]) / REF).reshape(len(train_idx), *shape, 4).permute(0, 3, 1, 2)

    x_in = (build_features(data, inner_idx, static_dict) - scales["mean"]) / scales["sd"]
    h_in = data.hours[inner_idx]
    y_in = data.y[inner_idx]

    # Dar más peso a mayo-junio (más cercanos climatológicamente a julio-agosto)
    weights = torch.ones(len(train_idx), device=device)
    times_tr = np.asarray(data.times)[train_idx]
    weights[torch.from_numpy(times_tr >= "2024050100").to(device)] = 2.0
    weights[torch.from_numpy(times_tr >= "2024060100").to(device)] = 3.0

    model = OrographicUNet(in_ch=34, width=40).to(device=device, memory_format=torch.channels_last)
    opt = torch.optim.AdamW(model.parameters(), lr=1.2e-3, weight_decay=2e-2)
    sched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=MAX_EPOCHS, eta_min=5e-5)
    scaler = torch.amp.GradScaler("cuda", enabled=use_amp)
    eps = (1e-6 / REF.square()).to(device)

    best_score = -math.inf
    best_epoch = 1
    best_state = {k: v.cpu().clone() for k, v in model.state_dict().items()}

    for ep in range(1, MAX_EPOCHS + 1):
        model.train()
        for idx in torch.randperm(len(x_tr)).split(BATCH):
            opt.zero_grad(set_to_none=True)
            xb = x_tr[idx].to(device, memory_format=torch.channels_last)
            hb = h_tr[idx].to(device)
            yb = y_anom_tr[idx].to(device)
            wb = weights[idx]

            with torch.amp.autocast("cuda", enabled=use_amp):
                pred = model(xb, hb)
                sq = (pred - yb).square().mean(dim=(2, 3))
                mse = (sq * wb[:, None]).sum(0) / wb.sum()
                rmse_loss = (mse + eps).sqrt().mean()
                l1_loss = (F.smooth_l1_loss(pred, yb, reduction="none").mean(dim=(1, 2, 3)) * wb).sum() / wb.sum()
                loss = 0.85 * rmse_loss + 0.15 * l1_loss

            scaler.scale(loss).backward()
            scaler.step(opt)
            scaler.update()

        sched.step()
        pred_in = predict_orographic(model, x_in, h_in, clim, device)
        rmse_in = (pred_in - y_in).square().mean(dim=(0, 1)).sqrt()
        sc = float(1.0 - (rmse_in / REF).mean())
        if sc > best_score:
            best_score, best_epoch = sc, ep
            best_state = {k: v.cpu().clone() for k, v in model.state_dict().items()}
        if ep % 5 == 0 or ep == 1:
            print(f"   [Seed {seed}] Época {ep:02d} | Score interno: {sc:.4f} (mejor ep {best_epoch}: {best_score:.4f})")
        if ep >= MIN_EPOCHS and ep - best_epoch >= PATIENCE:
            break

    model = model.cpu()
    model.load_state_dict(best_state)
    model.eval()
    return model, scales, clim, {"best_epoch": best_epoch, "best_score": best_score}


@torch.inference_mode()
def predict_orographic(model: nn.Module, x_norm: torch.Tensor, hours: torch.Tensor,
                       clim: torch.Tensor, device: torch.device) -> torch.Tensor:
    model = model.to(device)
    model.eval()
    ref_d = REF.to(device)
    clim_d = clim.to(device)
    out_list = []
    for xb, hb in zip(x_norm.split(BATCH), hours.split(BATCH)):
        xb_d = xb.to(device, memory_format=torch.channels_last)
        hb_d = hb.to(device)
        pred_anom = model(xb_d, hb_d).permute(0, 2, 3, 1).flatten(1, 2) * ref_d
        pred_full = clim_d[hb_d] + pred_anom
        pred_full[..., 0].clamp_(0, 100)
        out_list.append(pred_full.cpu())
    return torch.cat(out_list)

def score_3h(pred_flat: torch.Tensor, true_flat: torch.Tensor, hours: torch.Tensor):
    mask = (hours.numpy() % 3) == 0
    rmse = np.sqrt(((pred_flat[mask].numpy() - true_flat[mask].numpy()) ** 2).mean(axis=(0, 1)))
    return float(1.0 - (rmse / REF.numpy()).mean()), rmse


def main():
    t0 = time.time()
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Usando dispositivo: {device}")
    data = ridge.Dataset(ROOT / "data")
    static_dict = build_static_features(data.grid)

    # 1. Validación estricta en corte 16 de junio
    print("\n=== FASE 1: VALIDACIÓN TEMPORAL (CORTE 16 JUNIO 2024) ===")
    train_idx, dev_idx, inner_idx, val_idx = ridge.split(data, "jun16")

    # Entrenar OrographicUNet (semilla 0) en dev_idx monitoreado en inner_idx
    m_val, sc_val, clim_val, _ = train_orographic(data, dev_idx, inner_idx, seed=0)
    x_val_norm = (build_features(data, val_idx, static_dict) - sc_val["mean"]) / sc_val["sd"]
    pred_oro_val = predict_orographic(m_val, x_val_norm, data.hours[val_idx], clim_val, device)

    # Ridge en todo train_idx previo a jun16
    m_ridge_val = ridge.fit(data, train_idx)
    pred_ridge_val = ridge.predict(data, m_ridge_val, val_idx)
    pred_ridge_val[..., 0].clamp_(0, 100)

    sc_oro, rm_oro = score_3h(pred_oro_val, data.y[val_idx], data.hours[val_idx])
    sc_rid, _ = score_3h(pred_ridge_val, data.y[val_idx], data.hours[val_idx])

    mejor_w, mejor_sc, mejor_rm = 0.5, -9e9, None
    for w in np.linspace(0.0, 1.0, 21):
        blend = float(w) * pred_oro_val + (1.0 - float(w)) * pred_ridge_val
        blend[..., 0].clamp_(0, 100)
        sc, rm = score_3h(blend, data.y[val_idx], data.hours[val_idx])
        if sc > mejor_sc:
            mejor_sc, mejor_w, mejor_rm = sc, float(w), rm

    print(f"\n>>> RESULTADOS VALIDACIÓN (cada 3h, ref oficial):")
    print(f"    - Ridge puro:             {sc_rid:.5f}")
    print(f"    - OrographicUNet pura:    {sc_oro:.5f} | RMSE: {rm_oro.round(3)}")
    print(f"    - Ensamble (w_oro={mejor_w:.2f}):  {mejor_sc:.5f} | RMSE: {mejor_rm.round(3)}")

    P_val = (mejor_w * pred_oro_val + (1.0 - mejor_w) * pred_ridge_val).reshape(len(val_idx), 70, 35, 4).numpy()
    np.savez_compressed(ROOT / "pred_val_orografico.npz", pred=P_val.astype(np.float32), times=data.times[val_idx])

    # 2. Entrenamiento Final (100% de train.npz, 5 semillas)
    print("\n=== FASE 2: ENTRENAMIENTO FINAL EN 100% TRAIN (5 SEMILLAS) ===")
    all_idx = np.arange(len(data.times))
    cutoff_inner = np.datetime64("2024-06-22T00", "h")
    dev_full = all_idx[data.clock < cutoff_inner]
    inner_full = all_idx[data.clock >= cutoff_inner]

    m_ridge_full = ridge.fit(data, all_idx)
    modelos_oro = []
    for s in SEEDS:
        m_s, sc_s, clim_s, info_s = train_orographic(data, dev_full, inner_full, seed=s)
        modelos_oro.append({
            "seed": s,
            "state_dict": m_s.state_dict(),
            "scales": sc_s,
            "clim": clim_s,
            "info": info_s,
        })

    peso_oro_final = max(0.50, mejor_w)
    ruta_ckpt = ROOT / "models" / "modelo_orografico_final.pt"
    torch.save({
        "schema": 3,
        "arquitectura": "OrographicUNet_ConvNeXt_34ch",
        "peso_oro": peso_oro_final,
        "ridge": m_ridge_full,
        "modelos_oro": modelos_oro,
        "grilla": data.grid,
    }, ruta_ckpt)
    print(f">>> Pesos guardados en {ruta_ckpt} ({ruta_ckpt.stat().st_size / 1e6:.2f} MB)")

    # 3. Inferencia en Test y Submission
    print("\n=== FASE 3: GENERACIÓN DE SUBMISSION_OROGRAFICO.CSV ===")
    with np.load(ROOT / "data" / "test.npz") as te:
        x_te = torch.from_numpy(te["X"]).float()
        t_te = te["times"].astype(str)

    class TestWrapper:
        pass

    tw = TestWrapper()
    tw.x = x_te
    tw.times = t_te
    tw.grid = data.grid
    tw.y = torch.empty(len(t_te), data.y.shape[1])
    dates_te = [pd.to_datetime(stamp, format="%Y%m%d%H").to_pydatetime() for stamp in t_te]
    tw.hours = torch.tensor([d.hour for d in dates_te])
    pos_te = {d: i for i, d in enumerate(dates_te)}
    first_te = [pos_te.get(d - pd.Timedelta(hours=1), i) for i, d in enumerate(dates_te)]
    second_te = [pos_te.get(d - pd.Timedelta(hours=2), first_te[i]) for i, d in enumerate(dates_te)]
    tw.lags = torch.tensor(np.column_stack([np.arange(len(dates_te)), first_te, second_te]))
    tw.prepared = ridge.Dataset.prepare(tw, x_te)

    rows_te = np.arange(len(t_te))
    pred_ridge_te = ridge.predict(tw, m_ridge_full, rows_te)
    pred_ridge_te[..., 0].clamp_(0, 100)

    x_te_raw = build_features(tw, rows_te, static_dict)
    suma_oro = torch.zeros_like(pred_ridge_te)
    for item in modelos_oro:
        net = OrographicUNet(in_ch=34, width=40).to(device)
        net.load_state_dict(item["state_dict"])
        x_te_norm = (x_te_raw - item["scales"]["mean"]) / item["scales"]["sd"]
        suma_oro += predict_orographic(net, x_te_norm, tw.hours, item["clim"], device)

    pred_oro_te = suma_oro / len(modelos_oro)
    pred_total_te = peso_oro_final * pred_oro_te + (1.0 - peso_oro_final) * pred_ridge_te
    pred_total_te[..., 0].clamp_(0, 100)
    P_test = pred_total_te.reshape(len(t_te), 70, 35, 4).numpy()

    sample = pd.read_csv(ROOT / "data" / "sample_submission.csv")
    pos_map = {k: i for i, k in enumerate(t_te)}
    parts = sample["id"].str.split("_", expand=True)
    ti = parts[0].map(pos_map).values
    r = parts[1].astype(int).values
    c = parts[2].astype(int).values

    sub = pd.DataFrame({"id": sample["id"]})
    for k, var in enumerate(["RH", "T", "U", "V"]):
        sub[var] = np.round(P_test[ti, r, c, k], 3)

    assert len(sub) == len(sample) and not sub.isna().any().any()
    ruta_sub = ROOT / "submission_orografico.csv"
    sub.to_csv(ruta_sub, index=False)
    print(f">>> ¡ÉXITO! {ruta_sub} generado en {time.time() - t0:.1f}s.")


if __name__ == "__main__":
    main()