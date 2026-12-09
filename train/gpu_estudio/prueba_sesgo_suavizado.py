"""Mejorar el estimador del sesgo reciente (ajuste cruzado) quitándole ruido.

El sesgo lento es suave en el espacio y en buena parte común a todas las horas (#80), pero el estimado
por celda y hora sale de solo 14 días. Se prueban: suavizado espacial gaussiano, suavizado entre horas
vecinas, separar la parte fija por celda de la parte por hora, y factores distintos por variable.
Se mide en los 3 cortes (origen móvil en los pesos) y con 2-4 semanas de adelanto.
Uso: python prueba_sesgo_suavizado.py
"""
import numpy as np
import torch
import torch.nn.functional as F

import adelanto_fuentes as af
import analisis_adelanto as aa
import mezcla_unet as mz
import prueba_mas_semillas as ms
import prueba_pesos_region as pr
import prueba_stacking as ps
import ridge
import sesgo_cruzado as sc
import starter


def gauss(bias, sigma):
    """bias: 24 x 70 x 35 x 4 -> suavizado espacial con borde reflejado."""
    if sigma <= 0:
        return bias
    r = int(3 * sigma + 0.5)
    k = torch.exp(-torch.arange(-r, r + 1).float() ** 2 / (2 * sigma ** 2))
    k = k / k.sum()
    x = bias.permute(0, 3, 1, 2).reshape(-1, 1, 70, 35)
    x = F.conv2d(F.pad(x, (0, 0, r, r), mode="reflect"), k[None, None, :, None])
    x = F.conv2d(F.pad(x, (r, r, 0, 0), mode="reflect"), k[None, None, None, :])
    return x.reshape(24, 4, 70, 35).permute(0, 2, 3, 1)


def hours_smooth(bias, w):
    """Promedio circular con las horas vecinas: (w, 1-2w, w)."""
    if w <= 0:
        return bias
    return w * torch.roll(bias, 1, 0) + (1 - 2 * w) * bias + w * torch.roll(bias, -1, 0)


def variants(b):
    out = {"crudo x0.3": 0.3 * b}
    for s in (1.0, 2.0, 3.0):
        g = gauss(b, s)
        for f in (0.3, 0.5, 0.7):
            out[f"espacial s{s:g} x{f}"] = f * g
    for s in (1.0, 2.0):
        g = hours_smooth(gauss(b, s), 0.25)
        for f in (0.5, 0.7):
            out[f"espacial s{s:g} + horas x{f}"] = f * g
    g = gauss(b, 2.0)
    fixed = g.mean(0, keepdim=True)
    for f1, f2 in ((0.7, 0.3), (0.9, 0.3), (0.9, 0.5), (1.0, 0.0)):
        out[f"fija x{f1} + horaria x{f2} (s2)"] = f1 * fixed + f2 * (g - fixed)
    for fv in ((0.7, 0.5, 0.3, 0.3), (0.7, 0.7, 0.3, 0.3), (0.5, 0.7, 0.5, 0.5), (0.9, 0.7, 0.5, 0.5)):
        out[f"s2 por variable {fv}"] = g * torch.tensor(fv)
    return out


def main():
    torch.set_num_threads(4)
    pr.patch_ridge()
    ms.POR_MIEMBRO.update(af.UNETS)
    data = starter.Data(starter.DATA)
    seeds = sorted({s for v in af.UNETS.values() for s in v})
    near = {}
    for w in af.ORDEN:
        idx, hours, st = ms.cut_sources(w, seeds, unames=list(af.UNETS))
        near[w] = {"st": st, "y": torch.as_tensor(data.y[idx.numpy()]).float(), "hours": hours}
    table = {}
    for k, cut in enumerate(ridge.CUTS, start=1):
        wk = ps.gram_weights([near[w]["st"] - near[w]["y"] for w in af.ORDEN[:k]])
        n = near[cut]
        base = mz.blend(n["st"], wk)
        b = starter.read(sc.ROOT / f"{cut}_ures_e45_0.pt")["sesgo"]
        truth = aa.cell_hour_bias(base - n["y"], n["hours"])
        row = {"sin corregir": aa.score(base, n["y"], n["hours"])}
        for name, corr in variants(b).items():
            row[name] = aa.score(base - corr[n["hours"]], n["y"], n["hours"])
        table[cut] = row
        g = gauss(b, 2.0)
        print(cut, "corr con el sesgo real: crudo",
              [round(float(np.corrcoef(b[..., v].flatten(), truth[..., v].flatten())[0, 1]), 2) for v in range(4)],
              "| suavizado s2",
              [round(float(np.corrcoef(g[..., v].flatten(), truth[..., v].flatten())[0, 1]), 2) for v in range(4)], flush=True)
    print(f"{'variante':46s} may16   jun01   jun16   media")
    for name in table["may16"]:
        vals = [table[c][name] for c in ridge.CUTS]
        print(f"{name:46s} " + "  ".join(f"{v:.4f}" for v in vals) + f"  {np.mean(vals):.5f}")
    w_all = ps.gram_weights([near[w]["st"] - near[w]["y"] for w in af.ORDEN])
    print("\ncon 2-4 semanas de adelanto (modelos hasta c, sesgo cruzado de c, tramo posterior al siguiente):")
    lead = {}
    for c, t in (("may16", "jun01"), ("jun01", "jun16")):
        p = mz.blend(starter.read(af.ROOT / f"{c}_a_{t}.pt")["st"], w_all)
        n = near[t]
        b = starter.read(sc.ROOT / f"{c}_ures_e45_0.pt")["sesgo"]
        row = {"sin corregir": aa.score(p, n["y"], n["hours"])}
        for name, corr in variants(b).items():
            row[name] = aa.score(p - corr[n["hours"]], n["y"], n["hours"])
        g = gauss(b, 2.0)
        for f in (1.0, 1.3):
            row[f"espacial s2 x{f}"] = aa.score(p - f * g[n["hours"]], n["y"], n["hours"])
        lead[(c, t)] = row
    for name in lead[("may16", "jun01")]:
        vals = [lead[k][name] for k in lead]
        print(f"{name:46s} " + "  ".join(f"{v:.4f}" for v in vals) + f"  {np.mean(vals):.5f}")


if __name__ == "__main__":
    main()
