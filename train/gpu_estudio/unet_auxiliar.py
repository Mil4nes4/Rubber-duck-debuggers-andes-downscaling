"""U-Net e45 con salidas auxiliares (multitarea). Modos combinables con '+':
  uvaux: además de las 4 salidas normales, velocidad y dirección del viento
  hora:  además, las 4 variables en t-1 y t+1
  grueso: además, las 4 variables promediadas en bloques de 10x10 celdas (30 km)
Uso: python x_aux.py modo corte semilla"""
import sys, time, datetime as dt
import numpy as np, torch
from torch import nn
import torch.nn.functional as F
import ridge, starter
import unet_residual as u, unet_variantes2 as v2
modo, cut, seed = sys.argv[1].split("+"), sys.argv[2], int(sys.argv[3]); dev = "cuda"; torch.set_num_threads(4)
data = starter.Data(starter.DATA); opt = u.VARIANTES["ures_e45"]; EP = opt["epocas"]
train, val = u.split(data, cut)
torch.manual_seed(seed); rng = np.random.RandomState(seed)
x = torch.as_tensor(data.x).float().to(dev); y = torch.as_tensor(data.y).float().to(dev)
hours = torch.from_numpy(data.hours).to(dev); tr = torch.from_numpy(train).to(dev)
local = u.interpolated(x, data.grid["interpolation"].to(dev))
mu, sd = x[tr].mean((0, 1, 2)), x[tr].std((0, 1, 2)); z = (x - mu) / sd
clim, gclim = u.hourly_mean(y[tr], hours[tr]), u.hourly_mean(local[tr], hours[tr])
asd = (y[tr] - clim[hours[tr]]).std((0, 1, 2))
res = ((y - clim[hours]) - (local - gclim[hours])) / asd
sc = asd / ridge.REF.to(dev); sc = sc / sc.mean(); wv = sc[2:].mean()
partes, pesos = [res], [sc]
if "uvaux" in modo:
    spd = y[..., 2:].norm(dim=-1); sclim = u.hourly_mean(spd[tr], hours[tr]); ssd = (spd[tr] - sclim[hours[tr]]).std()
    partes += [((spd - sclim[hours]) / ssd)[..., None], y[..., 2:] / spd.clamp_min(0.2)[..., None]]
    pesos += [torch.stack([wv, wv, wv])]
if "hora" in modo:
    dates = [dt.datetime.strptime(t, "%Y%m%d%H") for t in data.times]; where = {d: i for i, d in enumerate(dates)}
    prev = torch.tensor([where.get(d - dt.timedelta(hours=1), i) for i, d in enumerate(dates)], device=dev)
    nxt = torch.tensor([where.get(d + dt.timedelta(hours=1), i) for i, d in enumerate(dates)], device=dev)
    partes += [res[prev], res[nxt]]; pesos += [0.5 * sc, 0.5 * sc]
if "grueso" in modo:
    g = F.avg_pool2d(res.permute(0, 3, 1, 2), 10, 10, ceil_mode=True)
    g = F.interpolate(g, size=(70, 35), mode="nearest").permute(0, 2, 3, 1)
    partes += [g * 3]; pesos += [sc]          # x3: el promedio de bloque tiene menos varianza
target = torch.cat(partes, -1); cw = torch.cat(pesos); nout = target.shape[-1]
table = u.lag_index(data.times, opt["lags"], opt["diario"]).to(dev)
model = u.build(data.grid, opt); model.out = nn.Conv2d(opt["ancho"], nout, 1).to(dev)
avg = [p.detach().clone() for p in model.parameters()]
optim = torch.optim.AdamW(model.parameters(), lr=opt["lr"], weight_decay=opt["wd"])
steps = EP * int(np.ceil(len(train) / u.BATCH)); sched = torch.optim.lr_scheduler.OneCycleLR(optim, opt["lr"], total_steps=steps)
recent = torch.from_numpy(np.where(data.times >= "2024050100", 2.0, 1.0).astype(np.float32)).to(dev)
same = {k: train[data.hours[train] == k] for k in range(24)}; order = train.copy(); t0 = time.time()
for ep in range(1, EP + 1):
    model.train(); rng.shuffle(order)
    for s in range(0, len(order), u.BATCH):
        picked = order[s:s + u.BATCH]; b = torch.from_numpy(picked).to(dev)
        other = torch.from_numpy(np.array([rng.choice(same[data.hours[i]]) for i in picked])).to(dev)
        lam = torch.from_numpy(rng.beta(0.4, 0.4, len(picked)).astype(np.float32)).to(dev)
        lam = torch.maximum(lam, 1 - lam)[:, None, None, None]
        xb = lam[..., None] * z[table[b]] + (1 - lam[..., None]) * z[table[other]]
        yb = lam * target[b] + (1 - lam) * target[other]
        sq = (model(xb, hours[b]) - yb).square()
        w = recent[b] / recent[b].sum()
        loss = ((sq * cw).sum(-1).mean((1, 2)) * w).sum() / 4
        optim.zero_grad(); loss.backward(); nn.utils.clip_grad_norm_(model.parameters(), 1.0); optim.step(); sched.step()
        torch._foreach_lerp_(avg, [p.detach() for p in model.parameters()], opt["ema"])
    if ep % 5 == 0 or ep == 1: print(f"epoca {ep} {loss.item():.4f} {time.time()-t0:.0f}s", flush=True)
with torch.no_grad():
    for p, q in zip(model.parameters(), avg): p.copy_(q)
model.eval(); vt = torch.from_numpy(val).to(dev); outs = []
with torch.inference_mode():
    for s in range(0, len(val), 64):
        b = vt[s:s + 64]; o = model(z[table[b]], hours[b])
        p = clim[hours[b]] + o[..., :4] * asd + local[b] - gclim[hours[b]]
        if "uvaux" in modo:
            sp = (sclim[hours[b]] + o[..., 4] * ssd).clamp_min(0)
            p = torch.cat([p, sp[..., None] * o[..., 5:7]], -1)
        outs.append(p)
p = torch.cat(outs).cpu(); p[..., 0].clamp_(0, 100)
yv, hv = torch.as_tensor(data.y[val]).float(), torch.from_numpy(data.hours[val])
variantes = {"normal": p[..., :4]}
if "uvaux" in modo:
    variantes["vel_dir"] = torch.cat([p[..., :2], p[..., 4:6]], -1)
    variantes["media"] = torch.cat([p[..., :2], (p[..., 2:4] + p[..., 4:6]) / 2], -1)
nombre = "+".join(modo)
for k, q in variantes.items():
    r = starter.measures(q, yv, hv)["cada3h"]
    print(f"RESULTADO aux[{nombre}] {cut}_{seed} salida={k} score={r['score']:.4f} RH={r['RH']:.2f} T={r['T']:.3f} U={r['U']:.3f} V={r['V']:.3f}", flush=True)
mejor = "media" if "uvaux" in modo else "normal"
folder = u.RESULTS / ("uaux_" + nombre.replace("+", "_")) / f"{cut}_{seed}"; folder.mkdir(parents=True, exist_ok=True)
starter.save({"normal": variantes[mejor], "indices": torch.from_numpy(val), "horas": hv, "fechas": data.times[val].tolist()}, folder / "predicciones.pt")
