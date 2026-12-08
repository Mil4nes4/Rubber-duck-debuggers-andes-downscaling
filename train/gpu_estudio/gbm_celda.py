"""Miembro de otra familia: arboles (XGBoost en GPU) por celda sobre el mismo residuo que las U-Net.
Uso: python x_gbm.py corte"""
import sys, time, datetime as dt
import numpy as np, torch, xgboost as xgb
import ridge, starter
import unet_residual as u
cut = sys.argv[1]; dev = "cuda"; t0 = time.time()
data = starter.Data(starter.DATA); train, val = u.split(data, cut)
x = torch.as_tensor(data.x).float().to(dev); y = torch.as_tensor(data.y).float().to(dev)
hours = torch.from_numpy(data.hours).to(dev); tr = torch.from_numpy(train).to(dev)
local = u.interpolated(x, data.grid["interpolation"].to(dev))
clim, gclim = u.hourly_mean(y[tr], hours[tr]), u.hourly_mean(local[tr], hours[tr])
res = (y - clim[hours]) - (local - gclim[hours])
tab = u.lag_index(data.times, ("init", -6, -3, -1), True).to(dev)
dates = [dt.datetime.strptime(t, "%Y%m%d%H") for t in data.times]; where = {d: i for i, d in enumerate(dates)}; rows = []
for d in dates:
    row = []
    for h in (1, 3):
        while d + dt.timedelta(hours=h) not in where: h -= 1
        row.append(where[d + dt.timedelta(hours=h)])
    rows.append(row)
tab = torch.cat([tab, torch.tensor(rows, device=dev)], 1)
ter = u.terrain(data.grid["dem"]).to(dev).permute(1, 2, 0)                      # 70,35,k
lat, lon = torch.meshgrid(data.grid["wrf_lats"], data.grid["wrf_lons"], indexing="ij")
est = torch.cat([ter, lat[..., None].to(dev), lon[..., None].to(dev)], -1)
def feats(idx):
    n = len(idx); h = hours[idx]; f = [local[idx], local[idx] - gclim[h], clim[h]]
    f += [local[tab[idx, j]] - local[idx] for j in range(tab.shape[1])]
    f += [x[idx].mean((1, 2))[:, None, None, :].expand(n, 70, 35, 4), local[idx][..., 2:].norm(dim=-1, keepdim=True)]
    ang = h.float() * (2 * np.pi / 24)
    f += [torch.stack([h.float(), ang.sin(), ang.cos()], -1)[:, None, None, :].expand(n, 70, 35, 3), est[None].expand(n, -1, -1, -1)]
    return torch.cat(f, -1)
rng = np.random.RandomState(0); Xs, Ys = [], []
for s in range(0, len(train), 128):
    idx = tr[s:s + 128]; F = feats(idx).reshape(-1, feats(idx[:1]).shape[-1]); R = res[idx].reshape(-1, 4)
    keep = torch.from_numpy(rng.rand(len(F)) < 0.4).to(dev); Xs.append(F[keep].cpu().numpy()); Ys.append(R[keep].cpu().numpy())
X, Yt = np.concatenate(Xs), np.concatenate(Ys); del Xs, Ys
vt = torch.from_numpy(val).to(dev); Xv = np.concatenate([feats(vt[s:s + 128]).reshape(-1, X.shape[1]).cpu().numpy() for s in range(0, len(val), 128)])
print("filas", X.shape, Xv.shape, f"{time.time()-t0:.0f}s", flush=True)
del x, y, local, res; torch.cuda.empty_cache()
dv = xgb.DMatrix(Xv); out = []
for k in range(4):
    m = xgb.train({"device": "cuda", "tree_method": "hist", "max_depth": 9, "eta": 0.06, "subsample": 0.7, "colsample_bytree": 0.7, "min_child_weight": 50, "lambda": 5.0, "max_bin": 128},
                  xgb.QuantileDMatrix(X, Yt[:, k], max_bin=128), 700)
    out.append(m.predict(dv)); print("variable", k, f"{time.time()-t0:.0f}s", flush=True)
r = torch.from_numpy(np.stack(out, -1).reshape(len(val), 70, 35, 4))
x = torch.as_tensor(data.x).float().to(dev); local = u.interpolated(x, data.grid["interpolation"].to(dev)); hv = hours[vt]
p = (r.to(dev) + clim[hv] + local[vt] - gclim[hv]).cpu(); p[..., 0].clamp_(0, 100)
yv = torch.as_tensor(data.y[val]).float(); q = starter.measures(p, yv, hv.cpu())["cada3h"]
folder = u.RESULTS / "gbm" / f"{cut}_0"; folder.mkdir(parents=True, exist_ok=True)
starter.save({"normal": p, "indices": torch.from_numpy(val), "horas": hv.cpu(), "fechas": data.times[val].tolist()}, folder / "predicciones.pt")
print(f"RESULTADO gbm {cut} score={q['score']:.4f} RH={q['RH']:.2f} T={q['T']:.3f} U={q['U']:.3f} V={q['V']:.3f} {time.time()-t0:.0f}s", flush=True)
