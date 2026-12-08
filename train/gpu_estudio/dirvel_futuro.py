"""Variante de x_dirvel.py; modo fut = añade el GFS de t+1..t+3, huber = perdida Huber. Uso: python dirvel_futuro.py modo corte semilla
Base: U-Net e45 que predice RH,T como siempre y el viento como velocidad + dirección (vector unitario).
Uso: python x_dirvel.py corte semilla"""
import sys, time
import numpy as np, torch
from torch import nn
import ridge, starter
import unet_residual as u, unet_variantes2 as v2
modo, cut, seed = sys.argv[1].split('+'), sys.argv[2], int(sys.argv[3]); import datetime as dt; import torch.nn.functional as F; dev = "cuda"; torch.set_num_threads(4)
data = starter.Data(starter.DATA); opt = dict(u.VARIANTES["ures_e45"]); EP = opt["epocas"]
train, val = u.split(data, cut)
torch.manual_seed(seed); rng = np.random.RandomState(seed)
x = torch.as_tensor(data.x).float().to(dev); y = torch.as_tensor(data.y).float().to(dev)
hours = torch.from_numpy(data.hours).to(dev); tr = torch.from_numpy(train).to(dev)
local = u.interpolated(x, data.grid["interpolation"].to(dev))
mu, sd = x[tr].mean((0, 1, 2)), x[tr].std((0, 1, 2)); z = (x - mu) / sd
clim, gclim = u.hourly_mean(y[tr], hours[tr]), u.hourly_mean(local[tr], hours[tr])
asd = (y[tr] - clim[hours[tr]]).std((0, 1, 2))
res = ((y - clim[hours]) - (local - gclim[hours])) / asd            # RH,T residuales (se usan los 2 primeros)
spd = y[..., 2:].norm(dim=-1); sclim = u.hourly_mean(spd[tr], hours[tr]); ssd = (spd[tr] - sclim[hours[tr]]).std()
unit = y[..., 2:] / spd.clamp_min(0.2)[..., None]
target = torch.cat([res[..., :2], ((spd - sclim[hours]) / ssd)[..., None], unit], -1)   # 5 canales
table = u.lag_index(data.times, opt["lags"], opt["diario"]).to(dev)
if "fut" in modo:   # GFS de las 3 horas siguientes (es pronostico, esta disponible); si falta, la mas cercana
    dates = [dt.datetime.strptime(t, "%Y%m%d%H") for t in data.times]; where = {d: i for i, d in enumerate(dates)}; rows = []
    for d in dates:
        row = []
        for h in (3, 2, 1):
            while d + dt.timedelta(hours=h) not in where: h -= 1
            row.append(where[d + dt.timedelta(hours=h)])
        rows.append(row)
    table = torch.cat([torch.tensor(rows, device=dev), table], 1); opt["lags"] = ("f3", "f2", "f1") + tuple(opt["lags"])
model = u.build(data.grid, opt); model.out = nn.Conv2d(opt["ancho"], 5, 1).to(dev)
avg = [p.detach().clone() for p in model.parameters()]
optim = torch.optim.AdamW(model.parameters(), lr=opt["lr"], weight_decay=opt["wd"])
steps = EP * int(np.ceil(len(train) / u.BATCH)); sched = torch.optim.lr_scheduler.OneCycleLR(optim, opt["lr"], total_steps=steps)
recent = torch.from_numpy(np.where(data.times >= "2024050100", 2.0, 1.0).astype(np.float32)).to(dev)
sc = asd / ridge.REF.to(dev); sc = sc / sc.mean(); wv = sc[2:].mean()
cw = torch.stack([sc[0], sc[1], wv, wv, wv])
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
        sq = (model(xb, hours[b]) - yb).square() if 'huber' not in modo else 2 * F.huber_loss(model(xb, hours[b]), yb, reduction='none', delta=1.0)
        wdir = (lam[..., 0] * spd[b] + (1 - lam[..., 0]) * spd[other]) / spd[tr].mean()   # la dirección pesa según la velocidad
        sq = torch.cat([sq[..., :3], sq[..., 3:] * wdir[..., None]], -1)
        w = recent[b] / recent[b].sum()
        loss = ((sq * cw).mean((1, 2, 3)) * w).sum()
        optim.zero_grad(); loss.backward(); nn.utils.clip_grad_norm_(model.parameters(), 1.0); optim.step(); sched.step()
        torch._foreach_lerp_(avg, [p.detach() for p in model.parameters()], opt["ema"])
    if ep % 5 == 0 or ep == 1: print(f"epoca {ep} {loss.item():.4f} {time.time()-t0:.0f}s", flush=True)
with torch.no_grad():
    for p, q in zip(model.parameters(), avg): p.copy_(q)
model.eval(); vt = torch.from_numpy(val).to(dev); outs = []
with torch.inference_mode():
    for s in range(0, len(val), 64):
        b = vt[s:s + 64]; o = model(z[table[b]], hours[b])
        rt = clim[hours[b]][..., :2] + o[..., :2] * asd[:2] + (local[b] - gclim[hours[b]])[..., :2]
        sp = (sclim[hours[b]] + o[..., 2] * ssd).clamp_min(0)
        outs.append((rt, sp, o[..., 3:]))
rt = torch.cat([o[0] for o in outs]); sp = torch.cat([o[1] for o in outs]); d = torch.cat([o[2] for o in outs])
yv, hv = torch.as_tensor(data.y[val]).float(), torch.from_numpy(data.hours[val])
for nombre, uv in (("velocidad x direccion normalizada", sp[..., None] * d / d.norm(dim=-1, keepdim=True).clamp_min(1e-3)), ("velocidad x direccion sin normalizar", sp[..., None] * d)):
    p = torch.cat([rt, uv], -1).cpu(); p[..., 0].clamp_(0, 100)
    r = starter.measures(p, yv, hv)["cada3h"]
    if "sin" in nombre:   # mismo formato que las demás fuentes de la mezcla
        folder = u.RESULTS / ("udv_" + "_".join(modo)) / f"{cut}_{seed}"; folder.mkdir(parents=True, exist_ok=True)
        starter.save({"normal": p, "indices": torch.from_numpy(val), "horas": hv, "fechas": data.times[val].tolist()}, folder / "predicciones.pt")
    print(f"RESULTADO var[{"+".join(modo)}] {cut}_{seed} [{nombre}] score={r['score']:.4f} RH={r['RH']:.2f} T={r['T']:.3f} U={r['U']:.3f} V={r['V']:.3f}", flush=True)
