"""RMSE por variable (horas 3h) de las predicciones guardadas de una o más variantes en un tramo."""
import sys

import torch

import mezcla_unet as mz
import starter

data = starter.Data(starter.DATA)
cut = sys.argv[1]
for name in sys.argv[2:]:
    ps = []
    for folder in sorted((mz.RES / "ablaciones" / name).glob(f"{cut}_*")):
        if not (folder / "predicciones.pt").exists():
            continue
        item = starter.read(folder / "predicciones.pt")
        y = torch.as_tensor(data.y[item["indices"].numpy()]).float()
        r = starter.measures(item["normal"], y, item["horas"])["cada3h"]
        ps.append(item["normal"])
        print(f"{name:14s} {folder.name:22s} score={r['score']:.4f} RH={r['RH']:.2f} T={r['T']:.3f} U={r['U']:.3f} V={r['V']:.3f}")
    if len(ps) > 1:
        r = starter.measures(torch.stack(ps).mean(0), y, item["horas"])["cada3h"]
        print(f"{name:14s} promedio de {len(ps)} semillas   score={r['score']:.4f} RH={r['RH']:.2f} T={r['T']:.3f} U={r['U']:.3f} V={r['V']:.3f}")
