"""Predicciones fuera de muestra de OrographicV2 por corte (entrena solo con fechas < inicio del corte).

Guarda results_fases/v2_oof_<corte>_s<semilla>.npz (pred float32 (N,70,35,4), indices). Reanudable.
Uso: .venv/Scripts/python.exe tools/v2_oof.py [semillas...]
"""
import sys
import time
from pathlib import Path

import numpy as np
import torch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "train"))
sys.path.insert(0, str(ROOT / "train" / "gpu_estudio"))
import modelo_orografico_v2 as v2  # noqa: E402
import ridge  # noqa: E402

OUT = ROOT / "results_fases"
OUT.mkdir(exist_ok=True)
seeds = [int(s) for s in sys.argv[1:]] or [0, 37, 73]
data = v2.starter.Data(ROOT / "data")
for s in seeds:
    for cut in ["jun16", "jun01", "may16"]:
        f = OUT / f"v2_oof_{cut}_s{s}.npz"
        if f.exists():
            continue
        idx = torch.load(ROOT / f"{cut}.pt", weights_only=True)["indices"].numpy()
        start, _ = ridge.CUTS[cut]
        tr = np.flatnonzero(data.times < start)
        assert max(data.times[tr]) < min(data.times[idx])
        t0 = time.time()
        ck = v2.fit_v2(data, tr, seed=s)
        p = v2.predict_v2(ck, data.x, data.times, idx)
        np.savez_compressed(f, pred=p.astype(np.float32), indices=idx)
        print(f"{cut} s{s}: {time.time() - t0:.0f}s", flush=True)
print("FIN")
