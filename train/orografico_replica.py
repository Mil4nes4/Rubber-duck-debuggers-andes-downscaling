"""Réplica del modelo orográfico V2 (train/modelo_orografico_v2.py de la rama model_piero, que debe estar en train/): un ajuste por corte y semilla, o resumen con promedio de semillas.
Uso: python orografico_replica.py corte semilla   |   python orografico_replica.py resumen"""
import sys
from pathlib import Path
import numpy as np, torch
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE)); sys.path.insert(0, str(HERE / "gpu_estudio"))
import ridge, starter
import modelo_orografico_v2 as m
OUT = HERE / "orografico_replica_out"; OUT.mkdir(exist_ok=True)
data = starter.Data(HERE.parent / "data")
def filas(cut):
    a, b = ridge.CUTS[cut]
    return np.flatnonzero(data.times < a), np.flatnonzero((data.times >= a) & (data.times < b))
if sys.argv[1] == "resumen":
    tot = []
    for cut in m.CORTES:
        tr, val = filas(cut); y = data.y[val].astype(np.float64); h = data.hours[val]
        ps = [np.load(f) for f in sorted(OUT.glob(f"{cut}_*.npy"))]
        if not ps: continue
        ind = [m.score_3h(p, y, h)[0] for p in ps]
        avg = np.mean(ps, 0); avg[..., 0] = np.clip(avg[..., 0], 0, 100)
        s, rm = m.score_3h(avg, y, h); tot.append(s)   # ojo: score_3h promedia el RMSE por columnas; usar mezcla_fuentes.py para la metrica oficial
        print(f"RESUMEN orografico_v2 {cut}: semillas {np.round(ind, 4)} promedio_de_{len(ps)}_semillas={s:.5f} RMSE={rm.round(3)}")
    print(f"RESUMEN media de cortes = {np.mean(tot):.5f}")
else:
    cut, seed = sys.argv[1], int(sys.argv[2])
    tr, val = filas(cut)
    ck = m.fit_v2(data, tr, seed=seed)
    p = m.predict_v2(ck, data.x, data.times, val)
    np.save(OUT / f"{cut}_{seed}.npy", p.astype(np.float32))
    s, rm = m.score_3h(p, data.y[val].astype(np.float64), data.hours[val])
    print(f"RESULTADO orografico_v2 {cut}_{seed} score={s:.5f} RMSE={rm.round(3)}", flush=True)
