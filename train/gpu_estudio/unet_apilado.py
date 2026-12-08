"""U-Net apilada sobre el ridge: predice el residuo WRF − ridge (en vez de WRF − GFS interpolado) y
recibe la predicción del ridge como 4 canales de entrada en la grilla fina.

El ridge f1_2_3_6 aporta GFS de horas posteriores y coeficientes por celda; meter esos canales crudos en
la U-Net empeoró (#55-57). Aquí la U-Net ve solo el resumen del ridge. En las filas de ajuste el ridge se
predice fuera de pliegue (bloques contiguos de días) para que su error se parezca al de validación.
Solo usa WRF anterior al corte. Guarda como unet_residual: results/ablaciones/ures_e45_st/<corte>_<semilla>/.
Uso: python unet_apilado.py --cortes abr30_calibracion --semillas 0 37 73
"""
import argparse
import csv
import time

import numpy as np
import torch
from torch import nn
import torch.nn.functional as F

import ridge
import ridge_futuro as rf
import starter
import unet_residual as u
import unet_variantes2 as v2

NOMBRE = "ures_e45_st"
OPT = {**v2.NUEVAS["ures_e45"], "apilado": True}
ROOT = starter.RESULTS.parent / "ridge_oof"
FUTUROS = [1, 2, 3, 6]
PLIEGUES = 6
DEV = u.DEV


def ridge_table(cut):
    """Ridge para todas las filas de train.npz: fuera de pliegue en las de ajuste, ajuste completo en el resto."""
    path = ROOT / f"{cut}.pt"
    if path.exists():
        return starter.read(path)["pred"]
    ROOT.mkdir(parents=True, exist_ok=True)
    ridge.LAM = 0.05
    data = ridge.Dataset(starter.DATA)
    data.lags = rf.lag_table(data.times, FUTUROS)
    n = len(data.times)
    train = np.arange(n) if cut == "todo" else np.flatnonzero(data.times < (u.INNER_RANGE if cut == u.INNER else ridge.CUTS[cut])[0])
    rest = np.setdiff1d(np.arange(n), train)
    out = torch.zeros(n, 70, 35, 4)
    days = np.array([t[:8] for t in data.times[train]])
    for block in np.array_split(np.unique(days), PLIEGUES):
        held = train[np.isin(days, block)]
        model = ridge.fit(data, np.setdiff1d(train, held))
        out[held] = ridge.predict(data, model, held).reshape(len(held), 70, 35, 4)
    if len(rest):
        model = ridge.fit(data, train)
        out[rest] = ridge.predict(data, model, rest).reshape(len(rest), 70, 35, 4)
    out[..., 0].clamp_(0, 100)
    starter.save({"pred": out, "ajuste": torch.from_numpy(train)}, path)
    return out


class StackUNet(u.UNet):
    def __init__(self, grid, lags, w, drop):
        super().__init__(grid, lags, w, drop)
        self.join = nn.Conv2d(w + 4 + self.ter.shape[1] + self.static.shape[1] + 4, w, 3, padding=1)

    def forward(self, x, hour, extra):
        n, lags, lat, lon, _ = x.shape
        e = self.hour(hour)
        z = self.inp(x.permute(0, 1, 4, 2, 3).reshape(n, 4 * lags, lat, lon))
        for block in self.enc:
            z = block(z, e)
        z = torch.cat([z, x[:, -1].permute(0, 3, 1, 2)], 1)
        z = F.grid_sample(z, self.grid.expand(n, -1, -1, -1), align_corners=True, padding_mode="border")
        z = self.join(torch.cat([z, self.ter.expand(n, -1, -1, -1), self.static.expand(n, -1, -1, -1),
                                 extra.permute(0, 3, 1, 2)], 1))
        a = self.d1(z, e)
        b = self.d2(F.avg_pool2d(a, 2, ceil_mode=True), e)
        c = self.d3(F.avg_pool2d(b, 2, ceil_mode=True), e)
        b = self.u2(torch.cat([F.interpolate(c, size=b.shape[-2:], mode="bilinear"), b], 1), e)
        a = self.u1(torch.cat([F.interpolate(b, size=a.shape[-2:], mode="bilinear"), a], 1), e)
        return self.out(a).permute(0, 2, 3, 1)


def build(grid, opt):
    return StackUNet(grid, len(opt["lags"]), opt["ancho"], opt["dropout"]).to(DEV)


def fit(data, rows, seed, opt, folder, prior):
    """Como unet_residual.fit, con el ridge (prior, alineado con data) como base y como entrada."""
    torch.manual_seed(seed)
    rng = np.random.RandomState(seed)
    x = torch.as_tensor(data.x).float().to(DEV)
    y = torch.as_tensor(data.y).float().to(DEV)
    prior = prior.to(DEV)
    hours = torch.from_numpy(data.hours).to(DEV)
    train = torch.from_numpy(rows).to(DEV)
    stats = {"mu_x": x[train].mean((0, 1, 2)), "sd_x": x[train].std((0, 1, 2)),
             "clim": u.hourly_mean(y[train], hours[train])}
    stats["anomaly_sd"] = (y[train] - stats["clim"][hours[train]]).std((0, 1, 2))
    stats["res_sd"] = (y[train] - prior[train]).std((0, 1, 2))
    z = (x - stats["mu_x"]) / stats["sd_x"]
    extra = (prior - stats["clim"][hours]) / stats["anomaly_sd"]
    target = (y - prior) / stats["res_sd"]
    table = u.lag_index(data.times, opt["lags"], opt["diario"]).to(DEV)
    model = build(data.grid, opt)
    average = [p.detach().clone() for p in model.parameters()]
    optimizer = torch.optim.AdamW(model.parameters(), lr=opt["lr"], weight_decay=opt["wd"])
    steps = opt["epocas"] * int(np.ceil(len(rows) / u.BATCH))
    schedule = torch.optim.lr_scheduler.OneCycleLR(optimizer, opt["lr"], total_steps=steps)
    recent = torch.from_numpy(np.where(data.times >= "2024050100", 2.0, 1.0).astype(np.float32)).to(DEV)
    scale = stats["res_sd"] / ridge.REF.to(DEV)
    scale = scale / scale.mean()
    same_hour = {k: rows[data.hours[rows] == k] for k in range(24)}
    order = rows.copy()
    with (folder / "epocas.csv").open("w", encoding="utf-8", newline="") as file:
        writer = csv.writer(file)
        writer.writerow(["epoca", "perdida_media_lotes", "segundos"])
        for epoch in range(1, opt["epocas"] + 1):
            start = time.monotonic()
            model.train()
            rng.shuffle(order)
            losses = []
            for s in range(0, len(order), u.BATCH):
                picked = order[s:s + u.BATCH]
                b = torch.from_numpy(picked).to(DEV)
                xb, eb, yb = z[table[b]], extra[b], target[b]
                if opt["mixup"] > 0:
                    other = torch.from_numpy(np.array([rng.choice(same_hour[data.hours[i]]) for i in picked])).to(DEV)
                    lam = torch.from_numpy(rng.beta(opt["mixup"], opt["mixup"], len(picked)).astype(np.float32)).to(DEV)
                    lam = torch.maximum(lam, 1 - lam)[:, None, None, None]
                    xb = lam[..., None] * xb + (1 - lam[..., None]) * z[table[other]]
                    eb = lam * eb + (1 - lam) * extra[other]
                    yb = lam * yb + (1 - lam) * target[other]
                with torch.autocast(DEV, dtype=torch.bfloat16):
                    output = model(xb, hours[b], eb)
                sq = (output.float() - yb).square()
                w = recent[b] / recent[b].sum()
                loss = ((sq * scale).mean((1, 2, 3)) * w).sum()
                optimizer.zero_grad()
                loss.backward()
                nn.utils.clip_grad_norm_(model.parameters(), 1.0)
                optimizer.step()
                schedule.step()
                torch._foreach_lerp_(average, [p.detach() for p in model.parameters()], opt["ema"])
                losses.append(loss.detach())
            mean = torch.stack(losses).mean().item()
            if not np.isfinite(mean):
                raise RuntimeError("Pérdida no finita")
            writer.writerow((epoch, mean, time.monotonic() - start))
            file.flush()
    with torch.no_grad():
        for p, q in zip(model.parameters(), average):
            p.copy_(q)
    return {"schema": 1, "state_dict": {k: v.cpu() for k, v in model.state_dict().items()},
            "normalizacion": {k: v.cpu() for k, v in stats.items()}, "grilla": data.grid,
            "semilla": seed, "opciones": opt, "n_horas": len(rows)}


@torch.inference_mode()
def predict(checkpoint, x, times, rows, prior):
    """prior: ridge alineado con x y times (train o test)."""
    opt = checkpoint["opciones"]
    stats = {k: v.to(DEV) for k, v in checkpoint["normalizacion"].items()}
    model = build(checkpoint["grilla"], opt)
    model.load_state_dict(checkpoint["state_dict"])
    model.eval()
    x = torch.as_tensor(x).float().to(DEV)
    prior = prior.to(DEV)
    hours = torch.tensor([int(t[-2:]) for t in times], device=DEV)
    table = u.lag_index(times, opt["lags"], opt["diario"]).to(DEV)
    z = (x - stats["mu_x"]) / stats["sd_x"]
    pieces = []
    for s in range(0, len(rows), 64):
        b = torch.as_tensor(rows[s:s + 64], device=DEV)
        extra = (prior[b] - stats["clim"][hours[b]]) / stats["anomaly_sd"]
        pieces.append(prior[b] + model(z[table[b]], hours[b], extra) * stats["res_sd"])
    p = torch.cat(pieces)
    p[..., 0].clamp_(0, 100)
    return p.cpu()


def run(data, cut, seed):
    folder = u.RESULTS / NOMBRE / f"{cut}_{seed}"
    metrics = folder / "metricas.json"
    if metrics.exists():
        return
    folder.mkdir(parents=True, exist_ok=True)
    train, val = u.split(data, cut)
    prior = ridge_table(cut)
    path = folder / "modelo.pt"
    begin = time.monotonic()
    if not path.exists():
        starter.save(fit(data, train, seed, OPT, folder, prior), path)
    p = predict(starter.read(path), data.x, data.times, val, prior)
    target, hours = torch.as_tensor(data.y[val]).float(), torch.from_numpy(data.hours[val])
    starter.save({"normal": p, "desfase": p, "indices": torch.from_numpy(val), "horas": hours,
                  "fechas": data.times[val].tolist()}, folder / "predicciones.pt")
    result = starter.measures(p, target, hours)
    base = starter.measures(prior[val], target, hours)["cada3h"]["score"]
    options = {k: list(v) if isinstance(v, tuple) else v for k, v in OPT.items()}
    starter.write_json({"modelo": NOMBRE, "corte": cut, "semilla": seed, "epocas": OPT["epocas"], "opciones": options,
                        "segundos": time.monotonic() - begin, "normal": result, "desfase": result}, metrics)
    r = result["cada3h"]
    print(f"{NOMBRE} {cut}_{seed} score={r['score']:.4f} (ridge solo {base:.4f}) RH={r['RH']:.2f} T={r['T']:.3f} "
          f"U={r['U']:.3f} V={r['V']:.3f} {time.monotonic() - begin:.0f}s", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cortes", nargs="+", default=[u.INNER, *ridge.CUTS])
    parser.add_argument("--semillas", nargs="+", type=int, default=list(starter.SEEDS))
    args = parser.parse_args()
    if DEV != "cuda":
        raise RuntimeError("Este experimento requiere CUDA")
    torch.set_num_threads(4)
    data = starter.Data(starter.DATA)
    for cut in args.cortes:
        for seed in args.semillas:
            run(data, cut, seed)
