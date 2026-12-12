"""Mezcla por variable de los miembros U-Net del envío final (rama modelo/wilson-fable) para la página.

Versión reducida: solo los miembros cuyos pesos existen y que corren con el GFS de Open-Meteo
(sin WRF ni datos del concurso). El código de inferencia es una copia sin cambios de
``train/gpu_estudio`` (carpeta ``app/mezcla_src``); los checkpoints van en ``models/mezcla/``
(un archivo por miembro con todas sus semillas, ver ``tools/exportar_mezcla.py``).

Pesos por variable (RH, T, U, V): los del envío final (``results/ajuste_exploracion/final_equipo_wf/
receta.json`` de la rama modelo/wilson-fable), quitando los miembros que no se incluyen (secuencia,
CNN previas, ridge físico) y renormalizando cada variable a 1.
Lo que falta respecto del CSV de Kaggle está en ``models/MEZCLA.md``.

Uso:
    m = ModeloMezcla("models/mezcla")
    y = m.predecir(X, horas_utc)    # X (N,17,13,4) -> y (N,70,35,4), RH %, T K, U, V m/s
"""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
import torch

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI / "mezcla_src"))

ESQUEMA = "mezcla/1"
VARIABLES = ("RH", "T", "U", "V")

# Pesos del envío final (final_equipo_wf/receta.json), antes de renormalizar. Miembros no incluidos:
# useq_e45_d3 (0,180 / 0 / 0,073 / 0,064), CNN previas (0,144 / 0,205 / 0,075 / 0,123),
# ridge físico (0,136 / 0,199 / 0,120 / 0,127) y ures_w48 (~0).
PESOS_RECETA = {
    "udv_oro": (0.26240, 0.39428, 0.00650, 0.08074),
    "udv_oro_w": (0.0, 0.0, 0.28931, 0.20578),
    "udv_e45": (0.08892, 0.14579, 0.29886, 0.15467),
    "oro_v2": (0.18800, 0.05525, 0.03553, 0.03229),
    "ures_e45": (0.0, 0.00032, 0.05958, 0.15909),
    "ures_e45_dia": (0.0, 0.0, 0.04234, 0.05390),
}


def _predictor(ck):
    """Función de predicción de la fuente según las opciones del checkpoint (como ajustar_final_apilado)."""
    import orografico_fuente as og
    import unet_dirvel as ud
    import unet_residual as u
    op = ck["opciones"]
    if op.get("dirvel"):
        return ud.predict
    if op.get("orografico"):
        return og.predict
    if op.get("secuencia"):
        import unet_secuencia as us
        return us.predict_any
    return u.predict


def _a32(ck):
    """Los checkpoints se guardan en float16 para que pesen la mitad; se vuelven a float32 al cargar."""
    def conv(v):
        if isinstance(v, torch.Tensor) and v.dtype == torch.float16:
            return v.float()
        if isinstance(v, dict):
            return {k: conv(w) for k, w in v.items()}
        return v
    return conv(ck)


class ModeloMezcla:
    def __init__(self, carpeta: str | Path):
        carpeta = Path(carpeta)
        archivos = sorted(carpeta.glob("*.pt"))
        if not archivos:
            raise FileNotFoundError(f"{carpeta}: no hay miembros de la mezcla")
        self.miembros = {}
        for a in archivos:
            c = torch.load(a, map_location="cpu", weights_only=False)
            if c.get("schema") != ESQUEMA:
                raise ValueError(f"{a}: checkpoint sin schema '{ESQUEMA}'")
            if c["miembro"] not in PESOS_RECETA:
                continue
            self.miembros[c["miembro"]] = [_a32(s) for s in c["semillas"]]
        w = torch.tensor([PESOS_RECETA[m] for m in self.miembros], dtype=torch.float32)
        suma = w.sum(0)
        if (suma <= 0).any():
            raise ValueError("alguna variable queda sin miembros con peso")
        self.pesos = w / suma                       # (miembros, 4), cada columna suma 1
        ck0 = next(iter(self.miembros.values()))[0]
        self.grilla = ck0["grilla"]
        self.nombre = "mezcla"
        partes = [f"{m} ×{len(s)}" for m, s in self.miembros.items()]
        self.descripcion = ("Mezcla por variable del envío final, versión para GFS en vivo: " + ", ".join(partes))

    @property
    def wrf_lats(self) -> np.ndarray:
        return np.asarray(self.grilla["wrf_lats"], dtype=np.float32)

    @property
    def wrf_lons(self) -> np.ndarray:
        return np.asarray(self.grilla["wrf_lons"], dtype=np.float32)

    def predecir_miembros(self, X, horas_utc) -> dict[str, np.ndarray]:
        """Promedio de semillas de cada miembro, (N,70,35,4)."""
        x = np.asarray(X, dtype=np.float32)
        t = np.asarray([str(h) for h in np.asarray(horas_utc).astype(str)])
        filas = np.arange(len(t))
        salida = {}
        for nombre, semillas in self.miembros.items():
            total = None
            for ck in semillas:
                with torch.inference_mode():
                    p = torch.as_tensor(_predictor(ck)(ck, x, t, filas)).float().cpu()
                total = p if total is None else total + p
            salida[nombre] = (total / len(semillas)).numpy()
        return salida

    def predecir(self, X, horas_utc) -> np.ndarray:
        partes = self.predecir_miembros(X, horas_utc)
        y = sum(p * self.pesos[i].numpy() for i, p in enumerate(partes.values()))
        y[..., 0] = np.clip(y[..., 0], 0, 100)
        return y.astype(np.float32)


def es_mezcla(ruta: str | Path) -> bool:
    ruta = Path(ruta)
    return ruta.is_dir() and any(ruta.glob("*.pt"))
