"""MC-dropout en inferencia: promedio de N pasadas con dropout activo frente a la pasada determinista.

Usa los checkpoints ya entrenados de cada corte (results/ablaciones/<miembro>/<corte>_<semilla>/modelo.pt).
GroupNorm no depende del lote, así que model.train() solo activa Dropout2d.
"""
import argparse

import numpy as np
import torch

import starter
import unet_residual as u
import unet_variantes2  # noqa: F401  (registra variantes nuevas)


@torch.inference_mode()
def predict_mc(checkpoint, x, times, rows, passes, seed=0):
    opt = checkpoint["opciones"]
    stats = {k: v.to(u.DEV) for k, v in checkpoint["normalizacion"].items()}
    model = u.build(checkpoint["grilla"], opt)
    model.load_state_dict(checkpoint["state_dict"])
    model.train()
    torch.manual_seed(seed)
    x = torch.as_tensor(x).float().to(u.DEV)
    hours = torch.tensor([int(t[-2:]) for t in times], device=u.DEV)
    table = u.lag_index(times, opt["lags"], opt["diario"]).to(u.DEV)
    z = (x - stats["mu_x"]) / stats["sd_x"]
    grid = checkpoint["grilla"]["interpolation"].to(u.DEV)
    pieces = []
    for s in range(0, len(rows), 64):
        b = torch.as_tensor(rows[s:s + 64], device=u.DEV)
        out = sum(model(z[table[b]], hours[b]).float() for _ in range(passes)) / passes
        p = stats["clim"][hours[b]] + out * stats["anomaly_sd"]
        if opt["residuo"]:
            p = p + u.interpolated(x[b], grid) - stats["gfs_clim"][hours[b]]
        pieces.append(p)
    p = torch.cat(pieces)
    p[..., 0].clamp_(0, 100)
    return p.cpu()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--miembro", default="ures_e45")
    parser.add_argument("--semillas", nargs="+", type=int, default=[0, 37, 73])
    parser.add_argument("--pasadas", type=int, default=16)
    parser.add_argument("--cortes", nargs="+", default=["may16", "jun01", "jun16"])
    args = parser.parse_args()
    data = starter.Data(starter.DATA)
    for cut in args.cortes:
        det, mc, sd, smc = [], [], 0, 0
        for seed in args.semillas:
            folder = u.RESULTS / args.miembro / f"{cut}_{seed}"
            item = starter.read(folder / "predicciones.pt")
            rows = item["indices"].numpy()
            target, hours = torch.as_tensor(data.y[rows]).float(), item["horas"]
            p = predict_mc(starter.read(folder / "modelo.pt"), data.x, data.times, rows, args.pasadas, seed)
            det.append(starter.measures(item["normal"], target, hours)["cada3h"]["score"])
            mc.append(starter.measures(p, target, hours)["cada3h"]["score"])
            sd = sd + item["normal"] / len(args.semillas)
            smc = smc + p / len(args.semillas)
        a = starter.measures(sd, target, hours)["cada3h"]["score"]
        b = starter.measures(smc, target, hours)["cada3h"]["score"]
        print(f"{cut} por semilla det={np.round(det, 4)} mc={np.round(mc, 4)} | prom semillas det={a:.4f} mc={b:.4f}", flush=True)


if __name__ == "__main__":
    main()
