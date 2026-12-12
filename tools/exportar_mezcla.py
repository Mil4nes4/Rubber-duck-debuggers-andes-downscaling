"""Arma models/mezcla/<miembro>.pt (schema 'mezcla/1', ver app/modelo_mezcla.py) con los checkpoints
de train/gpu_estudio/results/ajuste_exploracion/modelos_finales/ (rama modelo/wilson-fable).

Los pesos de las redes (state_dict) se guardan en float16 (pesan la mitad; app/modelo_mezcla.py los vuelve
a float32). Un archivo por miembro con todas sus semillas.

Uso: python tools/exportar_mezcla.py CARPETA_MODELOS_FINALES udv_oro=0,37,73 oro_v2=0,17,37 ...
     (CARPETA tiene <miembro>_<semilla>.pt o <miembro>_<semilla>/modelo.pt)
"""
import argparse
from pathlib import Path

import torch

RAIZ = Path(__file__).resolve().parents[1]


def _f16(v):
    if isinstance(v, torch.Tensor) and v.is_floating_point():
        return v.half()
    if isinstance(v, dict):
        return {k: _f16(w) for k, w in v.items()}
    return v


def _ruta(carpeta: Path, miembro: str, semilla: str) -> Path:
    for p in (carpeta / f"{miembro}_{semilla}.pt", carpeta / f"{miembro}_{semilla}" / "modelo.pt"):
        if p.exists():
            return p
    raise SystemExit(f"ERROR: falta {miembro} semilla {semilla} en {carpeta}")


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("carpeta", type=Path)
    ap.add_argument("miembros", nargs="+", help="miembro=semilla,semilla,...")
    ap.add_argument("--salida", type=Path, default=RAIZ / "models" / "mezcla")
    a = ap.parse_args()
    a.salida.mkdir(parents=True, exist_ok=True)
    for spec in a.miembros:
        miembro, semillas = spec.split("=")
        cks = []
        for s in semillas.split(","):
            c = torch.load(_ruta(a.carpeta, miembro, s), map_location="cpu", weights_only=False)
            c = {k: c[k] for k in ("state_dict", "normalizacion", "grilla", "semilla", "opciones") if k in c}
            c["state_dict"] = _f16(c["state_dict"])   # grilla y normalización quedan en float32
            cks.append(c)
        destino = a.salida / f"{miembro}.pt"
        torch.save({"schema": "mezcla/1", "miembro": miembro, "semillas": cks,
                    "origen": "train/gpu_estudio/results/ajuste_exploracion/modelos_finales (modelo/wilson-fable)"},
                   destino)
        print(f"{destino}: {len(cks)} semillas, {destino.stat().st_size / 2**20:.1f} MB")


if __name__ == "__main__":
    main()
