"""Corrección residual multiescala (ResUNet Física pura) en la grilla WRF."""
import datetime as dt
import math

import numpy as np
import torch
from torch import nn
import torch.nn.functional as F

from ridge import REF

ARCH = {"width": 24, "groups": 4, "smoothing": 9}
MIN_EPOCHS = 12
MAX_EPOCHS = 30
PATIENCE = 7
BATCH = 32
WEIGHT_DECAY = 3e-2
EMA = 0.98


class SEBlock(nn.Module):
    def __init__(self, channels: int, reduction: int = 4):
        super().__init__()
        mid = max(4, channels // reduction)
        self.fc = nn.Sequential(
            nn.AdaptiveAvgPool2d(1),
            nn.Conv2d(channels, mid, 1),
            nn.SiLU(),
            nn.Conv2d(mid, channels, 1),
            nn.Sigmoid(),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return x * self.fc(x)


class ResBlock(nn.Module):
    def __init__(self, in_ch: int, out_ch: int, drop: float = 0.15):
        super().__init__()
        g1 = 4 if out_ch % 4 == 0 else 1
        self.conv1 = nn.Conv2d(in_ch, out_ch, 3, padding=1, bias=False)
        self.gn1 = nn.GroupNorm(g1, out_ch)
        self.drop = nn.Dropout2d(drop) if drop > 0 else nn.Identity()
        self.conv2 = nn.Conv2d(out_ch, out_ch, 3, padding=1, bias=False)
        self.gn2 = nn.GroupNorm(g1, out_ch)
        self.se = SEBlock(out_ch)
        self.skip = nn.Conv2d(in_ch, out_ch, 1, bias=False) if in_ch != out_ch else nn.Identity()

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        h = F.silu(self.gn1(self.conv1(x)))
        h = self.drop(h)
        h = self.gn2(self.conv2(h))
        h = self.se(h)
        return F.silu(h + self.skip(x))


class Correction(nn.Module):
    """ResUNet física condicionada por hora; recibe 24 canales puros (GFS + Relieve)."""
    def __init__(self, width: int = 24, groups: int = 4):
        super().__init__()
        w1, w2, w3 = width, width * 2, width * 3
        self.stem = nn.Conv2d(24, w1, 3, padding=1)
        self.hour = nn.Embedding(24, w1)

        self.enc1 = ResBlock(w1, w1, drop=0.10)
        self.enc2 = ResBlock(w1, w2, drop=0.15)
        self.bot = ResBlock(w2, w3, drop=0.20)

        self.dec2 = ResBlock(w3 + w2, w2, drop=0.15)
        self.dec1 = ResBlock(w2 + w1, w1, drop=0.10)

        self.output = nn.Conv2d(w1, 4, 1)
        nn.init.zeros_(self.output.weight)
        nn.init.zeros_(self.output.bias)

    def forward(self, maps: torch.Tensor, hours: torch.Tensor) -> torch.Tensor:
        e1 = self.enc1(F.silu(self.stem(maps) + self.hour(hours)[:, :, None, None]))
        p1 = F.avg_pool2d(e1, kernel_size=2, stride=2, ceil_mode=True)
        e2 = self.enc2(p1)
        p2 = F.avg_pool2d(e2, kernel_size=2, stride=2, ceil_mode=True)

        b = self.bot(p2)

        u2 = F.interpolate(b, size=e2.shape[-2:], mode="bilinear", align_corners=False)
        d2 = self.dec2(torch.cat([u2, e2], dim=1))

        u1 = F.interpolate(d2, size=e1.shape[-2:], mode="bilinear", align_corners=False)
        d1 = self.dec1(torch.cat([u1, e1], dim=1))

        return self.output(d1)


def static_maps(grid: dict) -> torch.Tensor:
    dem = grid["dem"].float()[None, None]
    dy = torch.gradient(dem, dim=2)[0]
    dx = torch.gradient(dem, dim=3)[0]
    slope = torch.sqrt(dx.square() + dy.square() + 1e-8)

    def tpi(k: int) -> torch.Tensor:
        pad = k // 2
        smooth = F.avg_pool2d(F.pad(dem, (pad,) * 4, mode="replicate"), k, stride=1)
        return dem - smooth

    tpi5 = tpi(5)
    tpi11 = tpi(11)
    tpi21 = tpi(21)

    wlat, wlon = grid["wrf_lats"].float(), grid["wrf_lons"].float()
    lat_m, lon_m = torch.meshgrid(wlat, wlon, indexing="ij")
    return torch.cat([dem, dy, dx, slope, tpi5, tpi11, tpi21, lat_m[None, None], lon_m[None, None]], dim=1)


def _doy_channels(times: np.ndarray, shape: tuple[int, int]) -> torch.Tensor:
    doys = np.array([dt.datetime.strptime(str(t), "%Y%m%d%H").timetuple().tm_yday for t in times], dtype=np.float32)
    ang = 2.0 * math.pi * torch.from_numpy(doys) / 365.25
    sc = torch.stack([torch.sin(ang), torch.cos(ang)], dim=1)[:, :, None, None]
    return sc.expand(-1, 2, shape[0], shape[1])


def maps(data, rows, base=None, prepared=None):
    """24 canales puros (sin base, evitando cualquier leakage entre out-of-fold y test)."""
    p = data.prepared if prepared is None else prepared
    shape = data.grid["dem"].shape
    n = len(rows)

    # 12 canales: 3 rezagos GFS interpolados [t, t-1, t-2]
    gfs_lags = torch.cat([p["local"][data.lags[rows, i]] for i in range(3)], dim=-1)
    gfs_lags = gfs_lags.reshape(n, *shape, 12).permute(0, 3, 1, 2)

    # 2 canales: tendencia térmica y rapidez del viento GFS
    gfs_t = gfs_lags[:, :4]
    gfs_t1 = gfs_lags[:, 4:8]
    dt_temp = gfs_t[:, 1:2] - gfs_t1[:, 1:2]
    wind_spd = torch.sqrt(gfs_t[:, 2:3].square() + gfs_t[:, 3:4].square() + 1e-6)

    # 1 canal: estacionalidad DOY
    doy = _doy_channels(np.asarray(data.times)[rows], shape)[:, :1]

    # 9 canales: topografía multiescala + coordenadas
    topo = static_maps(data.grid).expand(n, -1, -1, -1)

    return torch.cat([gfs_lags, dt_temp, wind_spd, doy, topo], dim=1).contiguous(
        memory_format=torch.channels_last
    )


def stats(x):
    sd, mean = torch.std_mean(x, dim=(0, 2, 3), correction=0, keepdim=True)
    return {"mean": mean, "sd": sd.clamp_min(1e-6)}


def normalize(x, scales):
    return x.sub_(scales["mean"]).div_(scales["sd"])


def tensor_maps(data, flat):
    return flat.reshape(len(flat), *data.grid["dem"].shape, 4).permute(0, 3, 1, 2)


def clip_rh(prediction):
    prediction = prediction.clone()
    prediction[..., 0].clamp_(0, 100)
    return prediction


@torch.inference_mode()
def correction(model, inputs, hours):
    device = next(model.parameters()).device
    ref_dev = REF.to(device)
    pieces = []
    for xb, hb in zip(inputs.split(BATCH), hours.split(BATCH)):
        out = model(xb.to(device), hb.to(device))
        pieces.append((out.permute(0, 2, 3, 1).flatten(1, 2) * ref_dev).cpu())
    return torch.cat(pieces)


def train(data, development, internal, dev_base, inner_base, loss_name, recent,
          seed, deadline, record):
    torch.manual_seed(seed)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    use_amp = device.type == "cuda"

    width, groups = ARCH["width"], ARCH["groups"]
    model = Correction(width, groups).to(device=device, memory_format=torch.channels_last)
    average = Correction(width, groups).to(device=device, memory_format=torch.channels_last)
    average.load_state_dict(model.state_dict())
    average.requires_grad_(False).eval()

    # Learning rate conservador (1.5e-4) para refinar suavemente sobre Ridge sin sobreajustar
    opt = torch.optim.AdamW(model.parameters(), lr=1.5e-4, weight_decay=WEIGHT_DECAY)
    scaler = torch.amp.GradScaler("cuda", enabled=use_amp)

    x = maps(data, development)
    scales = stats(x)
    normalize(x, scales)
    h = data.hours[development]
    y = tensor_maps(data, (data.y[development] - dev_base) / REF)

    x_inner = normalize(maps(data, internal), scales)
    h_inner = data.hours[internal]
    y_inner = data.y[internal]

    weights = torch.ones(len(development), device=device)
    if recent:
        weights[torch.from_numpy(np.asarray(data.times)[development] >= "2024050100").to(device)] = 2.5

    best_score = -math.inf
    best_epoch = 1
    best = {key: value.cpu().clone() for key, value in average.state_dict().items()}
    epsilon = (1e-6 / REF.square()).to(device)

    for epoch in range(1, MAX_EPOCHS + 1):
        deadline()
        opt.param_groups[0]["lr"] = 2e-5 + 1.3e-4 * (1 + math.cos(
            math.pi * (epoch - 1) / (MAX_EPOCHS - 1))) / 2
        model.train()
        losses = []
        for step, indices in enumerate(torch.randperm(len(x)).split(BATCH)):
            if step % 16 == 0:
                deadline()
            opt.zero_grad(set_to_none=True)
            xb = x[indices].to(device, memory_format=torch.channels_last)
            hb = h[indices].to(device)
            yb = y[indices].to(device)
            wb = weights[indices]

            with torch.amp.autocast("cuda", enabled=use_amp):
                prediction = model(xb, hb)
                squared = (prediction - yb).square().mean(dim=(2, 3))
                mse = (squared * wb[:, None]).sum(0) / wb.sum()
                rmse_loss = (mse + epsilon).sqrt().mean()
                huber_loss = F.smooth_l1_loss(prediction, yb, reduction="none").mean(dim=(1, 2, 3))
                huber_w = (huber_loss * wb).sum() / wb.sum()
                loss = (0.85 * rmse_loss + 0.15 * huber_w) if loss_name == "rmse" else mse.mean()

            scaler.scale(loss).backward()
            scaler.step(opt)
            scaler.update()

            with torch.no_grad():
                torch._foreach_lerp_(tuple(average.parameters()), tuple(model.parameters()), 1 - EMA)
            losses.append(loss.detach())

        average.eval()
        prediction = clip_rh(inner_base + correction(average, x_inner, h_inner))
        rmse = (prediction - y_inner).square().mean(dim=(0, 1)).sqrt()
        score = float(1 - (rmse / REF).mean())
        if not math.isfinite(score):
            raise RuntimeError("Score interno no finito")
        if score > best_score:
            best_score, best_epoch = score, epoch
            best = {key: value.cpu().clone() for key, value in average.state_dict().items()}
        record(epoch, float(torch.stack(losses).mean()), score, best_epoch,
               opt.param_groups[0]["lr"])
        if epoch >= MIN_EPOCHS and epoch - best_epoch >= PATIENCE:
            break

    average = average.cpu()
    average.load_state_dict(best)
    return average, scales, {"epochs": epoch, "best_epoch": best_epoch, "internal_score": best_score}