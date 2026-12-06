"""Inferencia del ensamble del estudio GPU (CNN del starter + ajuste lineal por celda).

Carga un checkpoint autosuficiente guardado por ``train/gpu_estudio/estudio.py`` (``final_fit``):
trae los pesos de la CNN, la normalización, la climatología, el relieve y las grillas, y,
si es un ensamble, el ajuste lineal (PCA + ridge por celda) y el peso de la CNN. No necesita
``data/``. Reutiliza el código del estudio para no duplicar la arquitectura.

Uso:
    m = ModeloEnsamble("models/modelo_final.pt")
    y = m.predecir(X, horas_utc)   # X (N,17,13,4) RH %, T K, U, V -> y (N,70,35,4) en las mismas unidades
"""
from __future__ import annotations

import datetime as dt
import sys
from pathlib import Path

import numpy as np
import torch

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "train" / "gpu_estudio"))
import ridge  # noqa: E402
import starter  # noqa: E402


class _Entrada:
    """Imita lo que ``ridge.predict`` lee de ``ridge.Dataset``, a partir de un pronóstico."""

    def __init__(self, x: torch.Tensor, horas: np.ndarray, grilla: dict, celdas: int):
        fechas = [dt.datetime.strptime(h, "%Y%m%d%H") for h in horas]
        pos = {f: i for i, f in enumerate(fechas)}
        primera = [pos.get(f - dt.timedelta(hours=1), i) for i, f in enumerate(fechas)]
        segunda = [pos.get(f - dt.timedelta(hours=2), primera[i]) for i, f in enumerate(fechas)]
        self.x = x
        self.hours = torch.tensor([f.hour for f in fechas])
        self.lags = torch.tensor(np.column_stack([np.arange(len(fechas)), primera, segunda]))
        self.grid = grilla
        self.y = torch.empty(0, celdas)  # solo se usa su segunda dimensión
        self.prepared = ridge.Dataset.prepare(self, x)
        self.posiciones = pos
        self.fechas = fechas


class ModeloEnsamble:
    def __init__(self, ruta: str | Path):
        c = torch.load(ruta, map_location="cpu", weights_only=False)
        if c.get("schema") != 1:
            raise ValueError(f"{ruta}: checkpoint sin 'schema' 1 (no es del estudio GPU)")
        self.ckpt = c
        g = c["grilla"]
        self.grilla = {k: torch.as_tensor(v, dtype=torch.float32) for k, v in g.items()}
        self.stats = {k: torch.as_tensor(v, dtype=torch.float32) for k, v in c["normalizacion"].items()}
        arq = c["arquitectura"]
        self.opciones = {"lags": tuple(arq["rezagos"]), "onehot": arq.get("hora") == "onehot"}
        if arq.get("canales", 14) != 4 * len(self.opciones["lags"]) + (24 if self.opciones["onehot"] else 2):
            self.opciones["derived"] = True
            raise NotImplementedError("checkpoint con rasgos derivados del GFS: falta implementarlo aquí")
        self.red = starter.build(self.grilla, self.stats, self.opciones)
        self.red.load_state_dict(c["state_dict"])
        self.red.eval()
        self.lineal = c.get("lineal")
        self.peso_cnn = float(c.get("peso_cnn", 1.0)) if self.lineal is not None else 1.0
        self.nombre = c.get("modelo", "desconocido")
        self.descripcion = (f"ensamble {self.peso_cnn:.0%} CNN ({self.nombre}) + "
                            f"{1 - self.peso_cnn:.0%} lineal") if self.lineal is not None else f"CNN ({self.nombre})"

    @property
    def wrf_lats(self) -> np.ndarray:
        return self.grilla["wrf_lats"].numpy()

    @property
    def wrf_lons(self) -> np.ndarray:
        return self.grilla["wrf_lons"].numpy()

    @torch.inference_mode()
    def predecir(self, X: np.ndarray, horas_utc) -> np.ndarray:
        horas = np.asarray(horas_utc).astype(str)
        x = torch.as_tensor(np.asarray(X, dtype=np.float32))
        e = _Entrada(x, horas, {**self.grilla, "interpolation": ridge.interpolation_grid(self.grilla)},
                     self.grilla["dem"].numel())
        # CNN: ventanas con los rezagos del entrenamiento (si falta una hora se repite la actual)
        idx = np.array([[e.posiciones.get(f - dt.timedelta(hours=lag), i) for lag in self.opciones["lags"]]
                        for i, f in enumerate(e.fechas)])
        xv = (x[torch.from_numpy(idx)] - self.stats["mu_x"]) / self.stats["sd_x"]
        cnn = starter.predict(self.red, (xv, e.hours, None), self.stats)
        if self.lineal is None:
            y = cnn
        else:
            base = ridge.predict(e, self.lineal, torch.arange(len(horas))).reshape_as(cnn)
            base[..., 0].clamp_(0, 100)
            y = self.peso_cnn * cnn + (1 - self.peso_cnn) * base
        y[..., 0].clamp_(0, 100)
        return y.numpy()
