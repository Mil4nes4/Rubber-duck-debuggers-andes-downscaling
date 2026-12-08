"""Ajuste con todo train y prediccion de test (udv_test/test_<semilla>.npy). Uso: python dirvel_final.py todo semilla
Base: U-Net e45 que predice RH,T como siempre y el viento como velocidad + dirección (vector unitario).
Uso: python x_dirvel.py corte semilla"""
import sys, time
import numpy as np, torch
from torch import nn
import ridge, starter
import unet_residual as u, unet_variantes2 as v2
cut, seed = sys.argv[1], int(sys.argv[2]); dev = "cuda"; torch.set_num_threads(4)
data = starter.Data(starter.DATA); opt = u.VARIANTES["ures_e45"]; EP = opt["epocas"]
train = np.arange(len(data.times)); assert cut == 'todo'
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
        sq = (model(xb, hours[b]) - yb).square()
        wdir = (lam[..., 0] * spd[b] + (1 - lam[..., 0]) * spd[other]) / spd[tr].mean()   # la dirección pesa según la velocidad
        sq = torch.cat([sq[..., :3], sq[..., 3:] * wdir[..., None]], -1)
        w = recent[b] / recent[b].sum()
        loss = ((sq * cw).mean((1, 2, 3)) * w).sum()
        optim.zero_grad(); loss.backward(); nn.utils.clip_grad_norm_(model.parameters(), 1.0); optim.step(); sched.step()
        torch._foreach_lerp_(avg, [p.detach() for p in model.parameters()], opt["ema"])
    if ep % 5 == 0 or ep == 1: print(f"epoca {ep} {loss.item():.4f} {time.time()-t0:.0f}s", flush=True)
with torch.no_grad():
    for p, q in zip(model.parameters(), avg): p.copy_(q)
model.eval()
with np.load(starter.DATA / "test.npz") as te: xt = torch.as_tensor(te["X"]).float().to(dev); tt = te["times"].astype(str)
ht = torch.tensor([int(t[-2:]) for t in tt], device=dev); zt = (xt - mu) / sd
lt = u.interpolated(xt, data.grid["interpolation"].to(dev)); tab = u.lag_index(tt, opt["lags"], opt["diario"]).to(dev); outs = []
with torch.inference_mode():
    for s in range(0, len(tt), 64):
        b = torch.arange(s, min(s + 64, len(tt)), device=dev); o = model(zt[tab[b]], ht[b])
        rt = clim[ht[b]][..., :2] + o[..., :2] * asd[:2] + (lt[b] - gclim[ht[b]])[..., :2]
        sp = (sclim[ht[b]] + o[..., 2] * ssd).clamp_min(0)
        outs.append(torch.cat([rt, sp[..., None] * o[..., 3:]], -1))
p = torch.cat(outs).cpu(); p[..., 0].clamp_(0, 100)
import pathlib; out = pathlib.Path("udv_test"); out.mkdir(exist_ok=True)
np.save(out / f"test_{seed}.npy", p.numpy().astype(np.float32)); np.save(out / "times.npy", tt)
print(f"RESULTADO final semilla {seed} test {tuple(p.shape)} medias {p.mean((0, 1, 2)).tolist()} {time.time()-t0:.0f}s", flush=True)
