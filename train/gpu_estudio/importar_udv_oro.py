"""Importa la fuente udv_oro entrenada por el equipo en otra máquina (orografico_dirvel.py, misma semilla y datos).

Validación: copia ablaciones/udv_oro/<corte>_<semilla>/predicciones.pt tras comprobar índices y score.
Test: arma un checkpoint en el formato de unet_dirvel (state_dict recibido + normalización recalculada con
todo train) y comprueba que su predicción sobre test.npz coincide con el .npy recibido.
Uso: python importar_udv_oro.py <carpeta_validacion> <carpeta_test>
"""
import sys
from pathlib import Path

import numpy as np
import torch

import mezcla_unet as mz
import starter
import unet_dirvel as ud
import unet_residual as u

NOMBRE = "udv_oro"


def stats_all(data):
    dev = ud.DEV
    x = torch.as_tensor(data.x).float().to(dev)
    y = torch.as_tensor(data.y).float().to(dev)
    hours = torch.from_numpy(data.hours).to(dev)
    local = u.interpolated(x, data.grid["interpolation"].to(dev))
    stats = {"mu_x": x.mean((0, 1, 2)), "sd_x": x.std((0, 1, 2)),
             "clim": u.hourly_mean(y, hours), "gfs_clim": u.hourly_mean(local, hours)}
    stats["anomaly_sd"] = (y - stats["clim"][hours]).std((0, 1, 2))
    spd = y[..., 2:].norm(dim=-1)
    stats["spd_clim"] = u.hourly_mean(spd, hours)
    stats["spd_sd"] = (spd - stats["spd_clim"][hours]).std()
    return {k: v.cpu() for k, v in stats.items()}


def main(val_root, test_root):
    data = starter.Data(starter.DATA)
    for folder in sorted((val_root / "ablaciones" / NOMBRE).iterdir()):
        cut, seed = folder.name.rsplit("_", 1)
        r = torch.load(folder / "predicciones.pt", weights_only=True, map_location="cpu")
        val = u.split(data, cut)[1]
        assert torch.equal(r["indices"], torch.from_numpy(val)), folder.name
        p = r["normal"].float()
        assert p.shape == (len(val), 70, 35, 4) and p.isfinite().all()
        hours = torch.from_numpy(data.hours[val])
        score = starter.measures(p, torch.as_tensor(data.y[val]).float(), hours)["cada3h"]["score"]
        out = u.RESULTS / NOMBRE / folder.name
        out.mkdir(parents=True, exist_ok=True)
        starter.save({"normal": p, "desfase": p, "indices": r["indices"], "horas": hours,
                      "fechas": data.times[val].tolist()}, out / "predicciones.pt")
        print(f"validación {folder.name}: score {score:.4f}", flush=True)
    with np.load(starter.DATA / "test.npz") as z:
        x, times = z["X"], z["times"].astype(str)
    assert (np.load(test_root / "test" / "times.npy") == times).all()
    stats = stats_all(data)
    for path in sorted((test_root / "state_dict").glob("udvoro_modelo_*.pt")):
        seed = int(path.stem.rsplit("_", 1)[1])
        state = torch.load(path, weights_only=True, map_location="cpu")
        ck = {"schema": 1, "state_dict": state, "normalizacion": stats, "grilla": data.grid, "semilla": seed,
              "opciones": ud.VARIANTES[NOMBRE], "n_horas": len(data.times), "origen": "entrenado por el equipo con orografico_dirvel.py"}
        out = mz.RES / "ajuste_exploracion" / "modelos_finales" / f"{NOMBRE}_{seed}"
        out.mkdir(parents=True, exist_ok=True)
        starter.save(ck, out / "modelo.pt")
        mine = ud.predict(starter.read(out / "modelo.pt"), x, times, np.arange(len(times))).numpy()
        theirs = np.load(test_root / "test" / f"test_{seed}.npy")
        d = np.abs(mine - theirs)
        print(f"test semilla {seed}: diferencia máxima {d.max(0).max(0).max(0).round(4)} media {d.mean():.5f}", flush=True)


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))
