"""OrographicUNet V2: Target Anomalía(WRF-GFS) + GFS Intradía/Futuro + Física Orográfica + Mixup."""
import datetime as dt
import math
import sys
import time
from pathlib import Path

import numpy as np
try:
    import pandas as pd  # solo para el CSV de entrenamiento
except ImportError:  # la página no lo necesita
    pd = None
import torch
from torch import nn
import torch.nn.functional as F

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE / "gpu_estudio"))

import ridge  # noqa: E402
import starter  # noqa: E402
import unet_residual as u  # noqa: E402

REF = torch.tensor([25.360, 2.0652, 2.6776, 2.0876])
CORTES = ["may16", "jun01", "jun16"]
SEEDS_VAL = [0, 37, 73]
SEEDS_FULL = [0, 17, 37, 73, 101]
BATCH = 32
EPOCHS = 42


def lag_index_bidireccional(times: np.ndarray) -> torch.Tensor:
    """Rezagos intradía sin cruzar 00 UTC + pasos futuros del pronóstico GFS (t+1, t+2, t+3)."""
    dates = [dt.datetime.strptime(str(t), "%Y%m%d%H") for t in times]
    where = {d: i for i, d in enumerate(dates)}
    # 6 pasos intradía (sin cruzar 00 UTC) + 3 pasos futuros del pronóstico GFS
    lags = ("init", -6, -3, -2, -1, 0, 1, 2, 3)
    table = []
    for d in dates:
        row = []
        for idx_l, lag in enumerate(lags):
            h = -d.hour if lag == "init" else lag
            if idx_l < 6:
                h = max(h, -d.hour)  # no cruza reinicio diario WRF
                step = 1
            else:
                step = -1  # si falta t+3 al final del corte, retrocede al disponible más cercano
            while d + dt.timedelta(hours=h) not in where:
                h += step
            row.append(where[d + dt.timedelta(hours=h)])
        table.append(row)
    return torch.tensor(np.array(table), dtype=torch.long)


def physics_terrain(dem: torch.Tensor) -> tuple[torch.Tensor, torch.Tensor, torch.Tensor]:
    """8 mapas estáticos topográficos normalizados en grilla WRF (70x35)."""
    def blur(k: int) -> torch.Tensor:
        return F.avg_pool2d(F.pad(dem[None, None], (k // 2,) * 4, mode="replicate"), k, 1)[0, 0]

    north, east = torch.gradient(dem, spacing=3000.0)
    slope = torch.sqrt(north.square() + east.square() + 1e-8)
    delta_z_gfs = dem - blur(9)   # diferencia entre altura real (3 km) y altura suavizada GFS (~27 km)
    tpi5 = dem - blur(5)
    tpi13 = dem - blur(13)
    tpi23 = dem - blur(23)

    maps = (dem, delta_z_gfs, north, east, slope, tpi5, tpi13, tpi23)
    norm_maps = torch.stack([(m - m.mean()) / m.std().clamp_min(1e-6) for m in maps])
    # Devolvemos también gradientes físicos sin normalizar para calcular V · grad(DEM)
    return norm_maps, east, north


class SEFiLMBlock(nn.Module):
    """Bloque residual con modulación horaria FiLM + Squeeze-and-Excitation."""
    def __init__(self, in_ch: int, out_ch: int, emb_dim: int, drop: float = 0.20):
        super().__init__()
        self.conv1 = nn.Conv2d(in_ch, out_ch, 3, padding=1)
        self.conv2 = nn.Conv2d(out_ch, out_ch, 3, padding=1)
        self.film = nn.Linear(emb_dim, 2 * out_ch)
        self.norm = nn.GroupNorm(8, out_ch)
        self.drop = nn.Dropout2d(drop)
        mid = max(8, out_ch // 4)
        self.se = nn.Sequential(
            nn.AdaptiveAvgPool2d(1),
            nn.Conv2d(out_ch, mid, 1),
            nn.GELU(),
            nn.Conv2d(mid, out_ch, 1),
            nn.Sigmoid(),
        )
        self.skip = nn.Conv2d(in_ch, out_ch, 1) if in_ch != out_ch else nn.Identity()
        nn.init.zeros_(self.film.weight)
        nn.init.zeros_(self.film.bias)

    def forward(self, x: torch.Tensor, emb: torch.Tensor) -> torch.Tensor:
        gain, bias = self.film(emb)[:, :, None, None].chunk(2, dim=1)
        h = self.norm(F.gelu(self.conv1(x))) * (1.0 + gain) + bias
        h = self.conv2(self.drop(F.gelu(h)))
        h = h * self.se(h)
        return self.skip(x) + h


class OrographicFiLMUNet(nn.Module):
    """Arquitectura híbrida: codificador en grilla GFS + física orográfica acoplada + U-Net FiLM-SE."""
    def __init__(self, grid: dict, n_lags: int = 9, width: int = 80, drop: float = 0.22, emb_dim: int = 64):
        super().__init__()
        ter_norm, east, north = physics_terrain(grid["dem"].float())
        self.register_buffer("grid", grid["interpolation"].float(), persistent=False)
        self.register_buffer("ter", ter_norm[None], persistent=False)
        self.register_buffer("grad_east", east[None, None], persistent=False)
        self.register_buffer("grad_north", north[None, None], persistent=False)

        self.hour = nn.Sequential(nn.Embedding(24, emb_dim), nn.GELU(), nn.Linear(emb_dim, emb_dim))
        self.inp = nn.Conv2d(4 * n_lags, width, 3, padding=1)
        self.enc = nn.ModuleList([SEFiLMBlock(width, width, emb_dim, drop) for _ in range(2)])

        # Canales en malla fina (70x35):
        # width (GFS codificado) + 4 (GFS t) + 4 (GFS t+1) + 4 (física: V·∇DEM, |V|, dT_fut, dRH_fut) + 8 (terreno) + 12 (static learnable)
        self.static = nn.Parameter(torch.zeros(1, 12, 70, 35))
        in_join = width + 4 + 4 + 4 + ter_norm.shape[0] + 12
        self.join = nn.Conv2d(in_join, width, 3, padding=1)

        m = width + width // 2
        self.d1 = SEFiLMBlock(width, width, emb_dim, drop)
        self.d2 = SEFiLMBlock(width, m, emb_dim, drop)
        self.d3 = SEFiLMBlock(m, 2 * width, emb_dim, drop)
        self.u2 = SEFiLMBlock(2 * width + m, m, emb_dim, drop)
        self.u1 = SEFiLMBlock(m + width, width, emb_dim, drop)
        self.out = nn.Conv2d(width, 4, 1)

    def forward(self, x_lags: torch.Tensor, x_raw_t: torch.Tensor, x_raw_t1: torch.Tensor, hour: torch.Tensor) -> torch.Tensor:
        n, nlags, lat, lon, _ = x_lags.shape
        e = self.hour(hour)

        # 1. Codificación en grilla GFS (17x13)
        z = self.inp(x_lags.permute(0, 1, 4, 2, 3).reshape(n, 4 * nlags, lat, lon))
        for block in self.enc:
            z = block(z, e)

        # 2. Interpolación a grilla WRF (70x35) de features codificadas y campos físicos crudos
        gfs_t_norm = x_lags[:, 5].permute(0, 3, 1, 2)    # índice 5 es lag=0 (hora t)
        gfs_t1_norm = x_lags[:, 6].permute(0, 3, 1, 2)   # índice 6 es lag=+1 (hora t+1)
        z_cat = torch.cat([z, gfs_t_norm, gfs_t1_norm], dim=1)
        z_fine = F.grid_sample(z_cat, self.grid.expand(n, -1, -1, -1), align_corners=True, padding_mode="border")

        # 3. Interacciones físicas explícitas en malla fina (70x35)
        raw_cat = torch.cat([x_raw_t.permute(0, 3, 1, 2), x_raw_t1.permute(0, 3, 1, 2)], dim=1)
        raw_fine = F.grid_sample(raw_cat, self.grid.expand(n, -1, -1, -1), align_corners=True, padding_mode="border")
        rh_t, t_t, u_t, v_t = raw_fine[:, 0:1], raw_fine[:, 1:2], raw_fine[:, 2:3], raw_fine[:, 3:4]
        rh_t1, t_t1 = raw_fine[:, 4:5], raw_fine[:, 5:6]

        oro_lift = (u_t * self.grad_east + v_t * self.grad_north) * 100.0  # forzamiento orográfico
        wind_spd = torch.sqrt(u_t.square() + v_t.square() + 1e-6) / 5.0
        dt_fut = (t_t1 - t_t) / 2.0
        drh_fut = (rh_t1 - rh_t) / 15.0
        phys_ch = torch.cat([oro_lift, wind_spd, dt_fut, drh_fut], dim=1)

        h = self.join(torch.cat([
            z_fine, phys_ch, self.ter.expand(n, -1, -1, -1), self.static.expand(n, -1, -1, -1)
        ], dim=1))

        # 4. U-Net multiescala con FiLM + SE
        a = self.d1(h, e)
        b = self.d2(F.avg_pool2d(a, 2, ceil_mode=True), e)
        c = self.d3(F.avg_pool2d(b, 2, ceil_mode=True), e)
        b = self.u2(torch.cat([F.interpolate(c, size=b.shape[-2:], mode="bilinear", align_corners=False), b], dim=1), e)
        a = self.u1(torch.cat([F.interpolate(b, size=a.shape[-2:], mode="bilinear", align_corners=False), a], dim=1), e)
        return self.out(a).permute(0, 2, 3, 1)


def fit_v2(data: starter.Data, rows: np.ndarray, seed: int) -> dict:
    torch.manual_seed(seed)
    rng = np.random.RandomState(seed)
    dev = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    x = torch.as_tensor(data.x).float().to(dev)
    y = torch.as_tensor(data.y).float().to(dev)
    hours = torch.from_numpy(data.hours).to(dev)
    train = torch.from_numpy(rows).to(dev)
    local = u.interpolated(x, data.grid["interpolation"].to(dev))

    stats = {
        "mu_x": x[train].mean((0, 1, 2)),
        "sd_x": x[train].std((0, 1, 2)),
        "clim": u.hourly_mean(y[train], hours[train]),
        "gfs_clim": u.hourly_mean(local[train], hours[train]),
    }
    stats["anomaly_sd"] = (y[train] - stats["clim"][hours[train]]).std((0, 1, 2))

    z = (x - stats["mu_x"]) / stats["sd_x"]
    # Target idéntico al ganador de Wilson: Anomalía WRF - Anomalía GFS
    target = ((y - stats["clim"][hours]) - (local - stats["gfs_clim"][hours])) / stats["anomaly_sd"]

    table = lag_index_bidireccional(data.times).to(dev)
    model = OrographicFiLMUNet(data.grid, n_lags=table.shape[1], width=80, drop=0.22).to(dev)
    average = [p.detach().clone() for p in model.parameters()]

    optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-2)
    steps = EPOCHS * int(np.ceil(len(rows) / BATCH))
    schedule = torch.optim.lr_scheduler.OneCycleLR(optimizer, 1e-3, total_steps=steps)

    w_rec = np.where(data.times >= "2024050100", 2.0, 1.0).astype(np.float32)
    w_3h = np.where((data.hours % 3) == 0, 1.5, 1.0).astype(np.float32)
    recent = torch.from_numpy(w_rec * w_3h).to(dev)

    scale = stats["anomaly_sd"] / REF.to(dev)
    scale = scale / scale.mean()
    same_hour = {k: rows[data.hours[rows] == k] for k in range(24)}
    order = rows.copy()

    for _ in range(1, EPOCHS + 1):
        model.train()
        rng.shuffle(order)
        for s in range(0, len(order), BATCH):
            picked = order[s:s + BATCH]
            b = torch.from_numpy(picked).to(dev)
            xb = z[table[b]]
            xt = x[table[b, 5]]
            xt1 = x[table[b, 6]]
            yb = target[b]

            # Mixup intrahorario (misma hora UTC)
            other = torch.from_numpy(np.array([rng.choice(same_hour[data.hours[i]]) for i in picked])).to(dev)
            lam = torch.from_numpy(rng.beta(0.4, 0.4, len(picked)).astype(np.float32)).to(dev)
            lam = torch.maximum(lam, 1.0 - lam)[:, None, None, None]
            xb = lam[..., None] * xb + (1.0 - lam[..., None]) * z[table[other]]
            xt = lam * xt + (1.0 - lam) * x[table[other, 5]]
            xt1 = lam * xt1 + (1.0 - lam) * x[table[other, 6]]
            yb = lam * yb + (1.0 - lam) * target[other]

            with torch.autocast(dev.type, dtype=torch.bfloat16, enabled=(dev.type == "cuda")):
                out = model(xb, xt, xt1, hours[b])
            sq = F.huber_loss(out.float(), yb, reduction="none", delta=1.5)
            w = recent[b] / recent[b].sum()
            loss = ((sq * scale).mean((1, 2, 3)) * w).sum()

            optimizer.zero_grad()
            loss.backward()
            nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            optimizer.step()
            schedule.step()
            torch._foreach_lerp_(average, [p.detach() for p in model.parameters()], 0.01)

    with torch.no_grad():
        for p, q in zip(model.parameters(), average):
            p.copy_(q)

    return {
        "schema": 4,
        "state_dict": {k: v.cpu() for k, v in model.state_dict().items()},
        "normalizacion": {k: v.cpu() for k, v in stats.items()},
        "grilla": data.grid,
        "semilla": seed,
    }


@torch.inference_mode()
def predict_v2(ckpt: dict, x_np: np.ndarray, times_np: np.ndarray, rows: np.ndarray) -> np.ndarray:
    dev = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    stats = {k: v.to(dev) for k, v in ckpt["normalizacion"].items()}
    table = lag_index_bidireccional(times_np).to(dev)
    model = OrographicFiLMUNet(ckpt["grilla"], n_lags=table.shape[1], width=80, drop=0.22).to(dev)
    model.load_state_dict(ckpt["state_dict"])
    model.eval()

    x = torch.as_tensor(x_np).float().to(dev)
    hours = torch.tensor([int(str(t)[-2:]) for t in times_np], device=dev)
    z = (x - stats["mu_x"]) / stats["sd_x"]
    grid = ckpt["grilla"]["interpolation"].to(dev)

    pieces = []
    for s in range(0, len(rows), 64):
        b = torch.as_tensor(rows[s:s + 64], device=dev)
        out = model(z[table[b]], x[table[b, 5]], x[table[b, 6]], hours[b])
        p = stats["clim"][hours[b]] + out * stats["anomaly_sd"] + u.interpolated(x[b], grid) - stats["gfs_clim"][hours[b]]
        pieces.append(p)
    pred = torch.cat(pieces)
    pred[..., 0].clamp_(0, 100)
    return pred.cpu().numpy().astype(np.float64)


def score_3h(pred: np.ndarray, y_true: np.ndarray, hours: np.ndarray) -> tuple[float, np.ndarray]:
    mask = (hours % 3) == 0
    ref_np = REF.numpy().astype(np.float64)
    rmse = np.sqrt(((pred[mask] - y_true[mask]) ** 2).mean(axis=(0, 1)))
    return float(1.0 - (rmse / ref_np).mean()), rmse


def optimizar_pesos_simplex(preds_w: list[np.ndarray], preds_p: list[np.ndarray],
                            ys: list[np.ndarray], hours_list: list[np.ndarray]) -> np.ndarray:
    pw = np.concatenate([p[(h % 3) == 0] for p, h in zip(preds_w, hours_list)], axis=0)
    pp = np.concatenate([p[(h % 3) == 0] for p, h in zip(preds_p, hours_list)], axis=0)
    yt = np.concatenate([y[(h % 3) == 0] for y, h in zip(ys, hours_list)], axis=0)

    pesos_p = np.zeros(4, dtype=np.float64)
    for k in range(4):
        mejor_w, mejor_rmse = 0.0, 9e9
        for w in np.linspace(0.0, 1.0, 101):
            blend_k = (1.0 - w) * pw[..., k] + w * pp[..., k]
            if k == 0:
                blend_k = np.clip(blend_k, 0.0, 100.0)
            rmse_k = np.sqrt(((blend_k - yt[..., k]) ** 2).mean())
            if rmse_k < mejor_rmse:
                mejor_rmse, mejor_w = rmse_k, float(w)
        pesos_p[k] = mejor_w
    return pesos_p


def main():
    t0 = time.time()
    data = starter.Data(ROOT / "data")
    wilson_preds, v2_preds, y_trues, hours_cuts = {}, {}, {}, {}
    scores_w, scores_v2 = [], []

    print("=== FASE 1: VALIDACIÓN EN LOS 3 CORTES (SIN FUGA TEMPORAL) ===")
    for cut in CORTES:
        rw = torch.load(ROOT / f"{cut}.pt", weights_only=True)
        val_idx = rw["indices"].numpy()
        pw = rw["pred"].numpy().astype(np.float64)
        yt = data.y[val_idx].astype(np.float64)
        hrs = data.hours[val_idx]

        start_cut, _ = ridge.CUTS[cut]
        train_idx = np.flatnonzero(data.times < start_cut)
        assert max(data.times[train_idx]) < min(data.times[val_idx])

        ts = time.time()
        preds_seeds = []
        for s in SEEDS_VAL:
            ckpt = fit_v2(data, train_idx, seed=s)
            preds_seeds.append(predict_v2(ckpt, data.x, data.times, val_idx))
        pv2 = np.mean(preds_seeds, axis=0)
        pv2[..., 0] = np.clip(pv2[..., 0], 0.0, 100.0)

        sw, rmw = score_3h(pw, yt, hrs)
        sv2, rmv2 = score_3h(pv2, yt, hrs)
        scores_w.append(sw)
        scores_v2.append(sv2)

        wilson_preds[cut] = pw
        v2_preds[cut] = pv2
        y_trues[cut] = yt
        hours_cuts[cut] = hrs
        print(f"Corte {cut:5s} ({time.time() - ts:.0f}s) -> Wilson: {sw:.5f} (RMSE {rmw.round(3)}) | "
              f"OrographicV2 (3 seeds): {sv2:.5f} (RMSE {rmv2.round(3)})")

    media_w = float(np.mean(scores_w))
    media_v2 = float(np.mean(scores_v2))
    print(f"\nMEDIA 3 CORTES -> Wilson: {media_w:.5f} | OrographicV2 sola: {media_v2:.5f}")

    print("\n=== FASE 2: VALIDACIÓN CRUZADA DE MEZCLA (LEAVE-ONE-CUT-OUT) ===")
    scores_oof = []
    for target_cut in CORTES:
        train_cuts = [c for c in CORTES if c != target_cut]
        w_p = optimizar_pesos_simplex(
            [wilson_preds[c] for c in train_cuts],
            [v2_preds[c] for c in train_cuts],
            [y_trues[c] for c in train_cuts],
            [hours_cuts[c] for c in train_cuts],
        )
        blend = np.empty_like(wilson_preds[target_cut])
        for k in range(4):
            blend[..., k] = (1.0 - w_p[k]) * wilson_preds[target_cut][..., k] + w_p[k] * v2_preds[target_cut][..., k]
        blend[..., 0] = np.clip(blend[..., 0], 0.0, 100.0)
        sc_b, rm_b = score_3h(blend, y_trues[target_cut], hours_cuts[target_cut])
        scores_oof.append(sc_b)
        sw_c, _ = score_3h(wilson_preds[target_cut], y_trues[target_cut], hours_cuts[target_cut])
        print(f"Corte {target_cut:5s} (pesos OroV2={w_p.round(2)}): Wilson={sw_c:.5f} -> Mezcla={sc_b:.5f} (Δ={sc_b - sw_c:+.5f}) | RMSE={rm_b.round(3)}")

    media_oof = float(np.mean(scores_oof))
    delta_oof = media_oof - media_w
    print(f"\n>>> RESULTADO VALIDACIÓN CRUZADA: Wilson={media_w:.5f} -> Mezcla={media_oof:.5f} (Δ = {delta_oof:+.5f})")

    pesos_finales = optimizar_pesos_simplex(
        [wilson_preds[c] for c in CORTES],
        [v2_preds[c] for c in CORTES],
        [y_trues[c] for c in CORTES],
        [hours_cuts[c] for c in CORTES],
    )
    print("\n=== PESOS ÓPTIMOS POR VARIABLE (RH, T, U, V) ===")
    for k, var in enumerate(["RH", "T", "U", "V"]):
        print(f"  {var}: {1.0 - pesos_finales[k]:.2f} Wilson + {pesos_finales[k]:.2f} OrographicV2")

    if delta_oof <= 0.0002:
        print("\n>>> No superó a Wilson en validación cruzada. No se genera envío para no gastar cuota de Kaggle.")
        return

    print("\n=== FASE 3: ENTRENAMIENTO FINAL EN 100% TRAIN (5 SEMILLAS) Y SUBMISSION ===")
    all_rows = np.arange(len(data.times))
    with np.load(ROOT / "data" / "test.npz") as te:
        x_te = te["X"]
        t_te = te["times"].astype(str)
    rows_te = np.arange(len(t_te))

    ckpts = []
    preds_te = []
    for s in SEEDS_FULL:
        ts = time.time()
        ck = fit_v2(data, all_rows, seed=s)
        ckpts.append(ck)
        preds_te.append(predict_v2(ck, x_te, t_te, rows_te))
        print(f"   -> Semilla {s} entrenada en 100% train ({time.time() - ts:.0f}s)")

    torch.save({
        "schema": 4,
        "arquitectura": "OrographicFiLMUNet_V2",
        "pesos_mezcla_piero": pesos_finales.tolist(),
        "modelos": ckpts,
    }, ROOT / "models" / "modelo_orografico_v2_final.pt")

    pred_v2_test = np.mean(preds_te, axis=0)
    pred_v2_test[..., 0] = np.clip(pred_v2_test[..., 0], 0.0, 100.0)

    sample = pd.read_csv(ROOT / "data" / "sample_submission.csv", dtype={"id": str})
    parts = sample["id"].str.split("_", expand=True)
    where = {t: i for i, t in enumerate(t_te)}
    ti = parts[0].map(where).astype(int).to_numpy()
    ri = parts[1].astype(int).to_numpy()
    ci = parts[2].astype(int).to_numpy()
    picked_v2 = pred_v2_test[ti, ri, ci]

    sub_w = pd.read_csv(ROOT / "submission_final_r6d12.csv")
    sub_out = sub_w.copy()
    for k, var in enumerate(["RH", "T", "U", "V"]):
        sub_out[var] = ((1.0 - pesos_finales[k]) * sub_w[var].to_numpy() + pesos_finales[k] * picked_v2[:, k]).round(3)
    sub_out["RH"] = sub_out["RH"].clip(1.0, 100.0)

    ruta_out = ROOT / "submission_v2_validado.csv"
    sub_out.to_csv(ruta_out, index=False)
    print(f"\n>>> ¡ÉXITO! Ganancia verificada (+{delta_oof:.5f}) -> Guardado: {ruta_out} (Total: {time.time() - t0:.0f}s)")


if __name__ == "__main__":
    main()