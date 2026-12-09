"""Arma models/modelo_udv_e45.pt (schema 'udv_e45/1', ver app/modelo_udv.py) con los checkpoints de
train/gpu_estudio/unet_dirvel.py de una o varias semillas. Guarda grilla y normalización una sola vez
si coinciden entre semillas (si no, cada miembro lleva la suya). Si el total pasa de --max-mb, se
queda solo con la primera semilla.

Uso: python tools/exportar_udv.py RUTA/udv_e45_0/modelo.pt [RUTA/udv_e45_37/modelo.pt ...]
"""
import argparse
import io
from pathlib import Path

import torch

RAIZ = Path(__file__).resolve().parents[1]


def armar(cks):
    base = cks[0]
    iguales = all(torch.equal(base["normalizacion"][k], c["normalizacion"][k])
                  for c in cks[1:] for k in base["normalizacion"])
    miembros = [{"semilla": c["semilla"], "state_dict": c["state_dict"],
                 **({} if iguales else {"normalizacion": c["normalizacion"]})} for c in cks]
    op = {k: list(v) if isinstance(v, tuple) else v for k, v in base["opciones"].items()}
    return {"schema": "udv_e45/1", "modelo": "udv_e45", "opciones": op, "grilla": base["grilla"],
            "normalizacion": base["normalizacion"] if iguales else None, "miembros": miembros,
            "n_horas": base.get("n_horas"), "origen": "train/gpu_estudio/unet_dirvel.py (rama modelo/wilson-fable)"}


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("checkpoints", nargs="+", type=Path)
    ap.add_argument("--salida", type=Path, default=RAIZ / "models" / "modelo_udv_e45.pt")
    ap.add_argument("--max-mb", type=float, default=50)
    a = ap.parse_args()
    cks = [torch.load(p, map_location="cpu", weights_only=False) for p in a.checkpoints]
    for c in cks:
        if not c["opciones"].get("dirvel") or c["opciones"].get("oro"):
            raise SystemExit("ERROR: no es un checkpoint udv_e45")
    out = armar(cks)
    buf = io.BytesIO()
    torch.save(out, buf)
    if buf.tell() > a.max_mb * 2**20 and len(cks) > 1:
        print(f"{buf.tell() / 2**20:.1f} MB > {a.max_mb} MB: se guarda solo la semilla {cks[0]['semilla']}")
        out = armar(cks[:1])
        buf = io.BytesIO()
        torch.save(out, buf)
    a.salida.write_bytes(buf.getvalue())
    print(f"{a.salida}: {len(out['miembros'])} semillas, {buf.tell() / 2**20:.1f} MB, "
          f"normalización {'común' if out['normalizacion'] is not None else 'por semilla'}")


if __name__ == "__main__":
    main()
