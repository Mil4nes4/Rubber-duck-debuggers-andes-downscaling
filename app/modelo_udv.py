"""Inferencia de la U-Net ``udv_e45`` (viento como velocidad x dirección) para la página.

Copia autocontenida de la red y de la predicción de ``train/gpu_estudio/unet_dirvel.py`` +
``unet_residual.py`` (variante sin la parte orográfica): no importa ``train/`` ni lee ``data/``.
Todo lo necesario (pesos de cada semilla, normalización, climatologías, relieve y grillas) viene
en el checkpoint que arma ``tools/exportar_udv.py`` (``models/modelo_udv_e45.pt``).

Rezagos de la red: t-2, t-1 y t (solo horas anteriores). Si falta una hora anterior se usa la
más cercana a t, igual que en el entrenamiento. Con varias semillas se promedia la salida final.

Uso:
    m = ModeloUDV("models/modelo_udv_e45.pt")
    y = m.predecir(X, horas_utc)   # X (N,17,13,4) RH %, T K, U, V -> y (N,70,35,4) mismas unidades
"""
from __future__ import annotations

import datetime as dt
from pathlib import Path

import numpy as np
import torch
from torch import nn
import torch.nn.functional as F

ESQUEMA = "udv_e45/1"


# ---------- red (copia de unet_residual.UNet con 5 salidas, como unet_dirvel.build) ----------

def _relieve(dem: torch.Tensor) -> torch.Tensor:
    def suavizado(k):
        return F.avg_pool2d(F.pad(dem[None, None], (k // 2,) * 4, mode="replicate"), k, 1)[0, 0]
    norte, este = torch.gradient(dem, spacing=3000.0)
    mapas = (dem, norte, este, dem - suavizado(5), dem - suavizado(13), suavizado(9))
    return torch.stack([(m - m.mean()) / m.std() for m in mapas])


class _Bloque(nn.Module):
    def __init__(self, i, o, emb, drop):
        super().__init__()
        self.a, self.b = nn.Conv2d(i, o, 3, padding=1), nn.Conv2d(o, o, 3, padding=1)
        self.film, self.norm, self.drop = nn.Linear(emb, 2 * o), nn.GroupNorm(8, o), nn.Dropout2d(drop)
        self.skip = nn.Conv2d(i, o, 1) if i != o else nn.Identity()

    def forward(self, x, e):
        gain, bias = self.film(e)[:, :, None, None].chunk(2, 1)
        y = self.norm(F.gelu(self.a(x))) * (1 + gain) + bias
        return self.skip(x) + self.b(self.drop(F.gelu(y)))


class _UNet(nn.Module):
    def __init__(self, grilla, rezagos, w, drop, salidas=5, static=16, emb=64):
        super().__init__()
        ter = _relieve(grilla["dem"])
        self.register_buffer("grid", grilla["interpolation"], persistent=False)
        self.register_buffer("ter", ter[None], persistent=False)
        m = w + w // 2
        self.hour = nn.Sequential(nn.Embedding(24, emb), nn.GELU(), nn.Linear(emb, emb))
        self.inp = nn.Conv2d(4 * rezagos, w, 3, padding=1)
        self.enc = nn.ModuleList([_Bloque(w, w, emb, drop) for _ in range(2)])
        self.static = nn.Parameter(torch.zeros(1, static, 70, 35))
        self.join = nn.Conv2d(w + 4 + len(ter) + static, w, 3, padding=1)
        self.d1, self.d2, self.d3 = _Bloque(w, w, emb, drop), _Bloque(w, m, emb, drop), _Bloque(m, 2 * w, emb, drop)
        self.u2, self.u1 = _Bloque(2 * w + m, m, emb, drop), _Bloque(m + w, w, emb, drop)
        self.out = nn.Conv2d(w, salidas, 1)

    def forward(self, x, hour):
        n, lags, lat, lon, _ = x.shape
        e = self.hour(hour)
        z = self.inp(x.permute(0, 1, 4, 2, 3).reshape(n, 4 * lags, lat, lon))
        for block in self.enc:
            z = block(z, e)
        z = torch.cat([z, x[:, -1].permute(0, 3, 1, 2)], 1)      # el último rezago es la hora objetivo
        z = F.grid_sample(z, self.grid.expand(n, -1, -1, -1), align_corners=True, padding_mode="border")
        z = self.join(torch.cat([z, self.ter.expand(n, -1, -1, -1), self.static.expand(n, -1, -1, -1)], 1))
        a = self.d1(z, e)
        b = self.d2(F.avg_pool2d(a, 2, ceil_mode=True), e)
        c = self.d3(F.avg_pool2d(b, 2, ceil_mode=True), e)
        b = self.u2(torch.cat([F.interpolate(c, size=b.shape[-2:], mode="bilinear"), b], 1), e)
        a = self.u1(torch.cat([F.interpolate(b, size=a.shape[-2:], mode="bilinear"), a], 1), e)
        return self.out(a).permute(0, 2, 3, 1)


def _interpolado(x, grid):
    return F.grid_sample(x.permute(0, 3, 1, 2), grid.expand(len(x), -1, -1, -1),
                         align_corners=True, padding_mode="border").permute(0, 2, 3, 1)


def _tabla_rezagos(horas, rezagos) -> torch.Tensor:
    """Fila de cada rezago; si falta la hora se usa la disponible más cercana a t (como en train)."""
    fechas = [dt.datetime.strptime(h, "%Y%m%d%H") for h in horas]
    pos = {f: i for i, f in enumerate(fechas)}
    tabla = []
    for f in fechas:
        fila = []
        for lag in rezagos:
            h = int(lag)
            while f + dt.timedelta(hours=h) not in pos:
                h += 1
            fila.append(pos[f + dt.timedelta(hours=h)])
        tabla.append(fila)
    return torch.tensor(np.array(tabla))


# ---------- cargador con la misma interfaz que ModeloEnsamble ----------

class ModeloUDV:
    def __init__(self, ruta: str | Path, ckpt: dict | None = None):
        c = ckpt if ckpt is not None else torch.load(ruta, map_location="cpu", weights_only=False)
        if c.get("schema") != ESQUEMA:
            raise ValueError(f"{ruta}: checkpoint sin schema '{ESQUEMA}' (exportar con tools/exportar_udv.py)")
        op = c["opciones"]
        if op.get("oro") or op.get("diario") or not op.get("dirvel"):
            raise NotImplementedError("solo se admite la variante udv_e45 (sin orografía, sin modo diario)")
        self.grilla = {k: torch.as_tensor(v, dtype=torch.float32) for k, v in c["grilla"].items()}
        self.rezagos = tuple(int(r) for r in op["lags"])
        comun = c.get("normalizacion")
        self.miembros = []
        for m in c["miembros"]:
            stats = {k: torch.as_tensor(v, dtype=torch.float32) for k, v in (m.get("normalizacion") or comun).items()}
            red = _UNet(self.grilla, len(self.rezagos), op["ancho"], op["dropout"])
            red.load_state_dict(m["state_dict"])
            red.eval()
            self.miembros.append((red, stats))
        n = len(self.miembros)
        semillas = ", ".join(str(m["semilla"]) for m in c["miembros"])
        self.nombre = c.get("modelo", "udv_e45")
        self.descripcion = (f"U-Net {self.nombre} (promedio de {n} semillas: {semillas})" if n > 1
                            else f"U-Net {self.nombre} (semilla {semillas})")

    @property
    def wrf_lats(self) -> np.ndarray:
        return self.grilla["wrf_lats"].numpy()

    @property
    def wrf_lons(self) -> np.ndarray:
        return self.grilla["wrf_lons"].numpy()

    @torch.inference_mode()
    def predecir(self, X: np.ndarray, horas_utc, lote: int = 64) -> np.ndarray:
        horas = [str(h) for h in np.asarray(horas_utc).astype(str)]
        x = torch.as_tensor(np.asarray(X, dtype=np.float32))
        hh = torch.tensor([int(h[-2:]) for h in horas])
        tabla = _tabla_rezagos(horas, self.rezagos)
        grid = self.grilla["interpolation"]
        local = _interpolado(x, grid)
        total = None
        for red, s in self.miembros:
            z = (x - s["mu_x"]) / s["sd_x"]
            partes = []
            for i in range(0, len(horas), lote):
                b = torch.arange(i, min(i + lote, len(horas)))
                o = red(z[tabla[b]], hh[b])
                h = hh[b]
                rt = (s["clim"][h] + local[b] - s["gfs_clim"][h])[..., :2] + o[..., :2] * s["anomaly_sd"][:2]
                vel = (s["spd_clim"][h] + o[..., 2] * s["spd_sd"]).clamp_min(0)
                partes.append(torch.cat([rt, vel[..., None] * o[..., 3:]], -1))
            p = torch.cat(partes)
            p[..., 0].clamp_(0, 100)       # como unet_dirvel.predict, por semilla
            total = p if total is None else total + p
        y = total / len(self.miembros)
        return y.numpy()


def cargar(ruta: str | Path):
    """ModeloUDV si el checkpoint es udv_e45; si no, el ensamble del contrato (ModeloEnsamble)."""
    c = torch.load(ruta, map_location="cpu", weights_only=False)
    if c.get("schema") == ESQUEMA:
        return ModeloUDV(ruta, c)
    from modelo_ensamble import ModeloEnsamble
    return ModeloEnsamble(ruta)
