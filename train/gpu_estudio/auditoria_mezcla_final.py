"""Auditoría de la mezcla final (receta #107/#109): dónde está el error que queda.

Solo lee predicciones guardadas (CPU). Desglosa por variable, por día de adelanto dentro del tramo, por hora,
mide la persistencia del residuo entre días, el factor de sesgo según el adelanto, la diversidad entre fuentes
y el acople entre el error de RH y el de T.
"""
import argparse

import numpy as np
import torch

import ajustar_final as af
import analisis_adelanto as aa
import mezcla_unet as mz
import prueba_mas_semillas as ms
import prueba_pesos_region as pr
import prueba_stacking as ps
import ridge
import sesgo_cruzado as sc
import starter

RECETA = ["ures_e45=0,37,73,11,23", "ures_e45_dia=0,37,73,11,23,5,61,97,3,17,29,41", "ures_w48=0,37,73,11",
          "useq_e45_d3=0,37,73,11,23", "udv_e45=0,37,73,11,23", "oro_v2=0,37,73", "udv_oro=0,37,73"]
V = ("RH", "T", "U", "V")


def ratios(e):
    return (e.square().mean((0, 1, 2), dtype=torch.float64).sqrt() / ridge.REF).numpy()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--unet", nargs="+", default=RECETA)
    parser.add_argument("--guardar", default="")
    args = parser.parse_args()
    torch.set_num_threads(4)
    np.set_printoptions(precision=4, suppress=True, linewidth=200)
    members = af.parse_members(args.unet)
    pr.RIDGE = "f1_2_3_6"
    pr.patch_ridge()
    ms.POR_MIEMBRO.update(members)
    data = starter.Data(starter.DATA)
    seeds = sorted({s for v in members.values() for s in v})
    names = [*members, *mz.PREVIAS, "ridge05"]
    near = {}
    for w in ps.WINDOWS:
        idx, hours, st = ms.cut_sources(w, seeds, unames=list(members))
        near[w] = {"st": st, "y": torch.as_tensor(data.y[idx.numpy()]).float(), "hours": hours, "idx": idx.numpy()}
    out = {}
    for k, cut in enumerate(ridge.CUTS, start=1):
        weights = ps.gram_weights([near[w]["st"] - near[w]["y"] for w in ps.WINDOWS[:k]])
        n = near[cut]
        base = mz.blend(n["st"], weights)
        cross = starter.read(sc.ROOT / f"{cut}_{sc.NOMBRE}_0.pt")["sesgo"][n["hours"]]
        times = data.times[n["idx"]]
        day = np.array([(np.datetime64(f"{t[:4]}-{t[4:6]}-{t[6:8]}") - np.datetime64(
            f"{ridge.CUTS[cut][0][:4]}-{ridge.CUTS[cut][0][4:6]}-{ridge.CUTS[cut][0][6:8]}")).astype(int) for t in times])
        out[cut] = {"base": base, "cross": cross, "y": n["y"], "hours": n["hours"], "day": torch.as_tensor(day), "st": n["st"]}
    if args.guardar:
        torch.save(out, args.guardar)

    print("\n== 1. RMSE/REF por variable (mezcla con sesgo x0,3, horas 3h) ==")
    for cut, o in out.items():
        k = o["hours"] % 3 == 0
        p = o["base"] - 0.3 * o["cross"]
        p[..., 0].clamp_(0, 100)
        print(cut, ratios((p - o["y"])[k]), "score", round(aa.score(o["base"] - 0.3 * o["cross"], o["y"], o["hours"]), 5))

    print("\n== 2. Score por día de adelanto dentro del tramo, según el factor de sesgo ==")
    groups = [(0, 3), (3, 7), (7, 11), (11, 16)]
    factors = [0.0, 0.15, 0.3, 0.45, 0.6, 0.8, 1.0]
    print("dias    " + "  ".join(f"f={f:<4g}" for f in factors))
    acc = np.zeros((len(groups), len(factors)))
    for cut, o in out.items():
        for gi, (a, b) in enumerate(groups):
            s = (o["day"] >= a) & (o["day"] < b)
            row = [aa.score(o["base"][s] - f * o["cross"][s], o["y"][s], o["hours"][s]) for f in factors]
            acc[gi] += np.array(row) / len(out)
            print(f"{cut} {a:2d}-{b:2d}", np.round(row, 4))
    for gi, (a, b) in enumerate(groups):
        print(f"media {a:2d}-{b:2d}", np.round(acc[gi], 4), "mejor f:", factors[int(acc[gi].argmax())])

    print("\n== 3. Persistencia del residuo medio diario por celda (correlación entre el día d y el d+k) ==")
    for cut, o in out.items():
        e = o["base"] - o["y"]
        days = sorted(set(o["day"].tolist()))
        daily = torch.stack([e[o["day"] == d].mean(0) for d in days])            # días x 70 x 35 x 4
        daily = daily - daily.mean(0, keepdim=True)                                # quita la parte fija del tramo
        line = []
        for lag in (1, 2, 3, 5, 7):
            a, b = daily[:-lag], daily[lag:]
            line.append(((a * b).sum((0, 1, 2)) / (a.square().sum((0, 1, 2)) * b.square().sum((0, 1, 2))).sqrt()).numpy())
        frac = (daily.square().mean((0, 1, 2)) / e.square().mean((0, 1, 2))).numpy()
        fixed = (e.mean(0).square().mean((0, 1)) / e.square().mean((0, 1, 2))).numpy()
        print(cut, "lag1", line[0], "lag2", line[1], "lag3", line[2], "lag7", line[4])
        print("     fracción del MSE: sesgo fijo del tramo por celda", fixed, "| sesgo diario por celda (sin la parte fija)", frac)

    print("\n== 4. Fuentes: RMSE/REF de cada una y correlación de residuos con la mezcla (jun01+jun16) ==")
    es = torch.cat([(out[c]["st"] - out[c]["y"])[:, out[c]["hours"] % 3 == 0] for c in ("jun01", "jun16")], 1)
    eb = torch.cat([(out[c]["base"] - out[c]["y"])[out[c]["hours"] % 3 == 0] for c in ("jun01", "jun16")])
    for i, name in enumerate(names):
        r = (es[i].square().mean((0, 1, 2)).sqrt() / ridge.REF).numpy()
        c = ((es[i] * eb).sum((0, 1, 2)) / (es[i].square().sum((0, 1, 2)) * eb.square().sum((0, 1, 2))).sqrt()).numpy()
        print(f"  {name:24s} rmse/ref {r}  corr {c}")
    print("  mezcla                   rmse/ref", (eb.square().mean((0, 1, 2)).sqrt() / ridge.REF).numpy())
    flat = es.reshape(len(names), -1, 4)
    for v in range(4):
        cm = np.corrcoef(flat[:7, ::7, v].numpy())
        print(f"  corr. entre U-Net ({V[v]}):", np.round(cm[np.triu_indices(7, 1)], 2))

    print("\n== 5. Acople de errores entre variables y varianza predicha (jun01+jun16) ==")
    f = eb.reshape(-1, 4)
    print("  corr. de residuos:\n", np.corrcoef(f[::5].T.numpy()))
    pb = torch.cat([out[c]["base"][out[c]["hours"] % 3 == 0] for c in ("jun01", "jun16")])
    yb = torch.cat([out[c]["y"][out[c]["hours"] % 3 == 0] for c in ("jun01", "jun16")])
    print("  desv. pred / desv. real (anomalía respecto de la media por celda):",
          ((pb - pb.mean(0)).std((0, 1, 2)) / (yb - yb.mean(0)).std((0, 1, 2))).numpy())
    print("  RMSE/REF por hora UTC:")
    hb = torch.cat([out[c]["hours"][out[c]["hours"] % 3 == 0] for c in ("jun01", "jun16")])
    for h in range(0, 24, 3):
        print(f"   {h:02d}", ratios(eb[hb == h]))
    print("  RH: fracción de celdas-hora con WRF >= 99 %:", float((yb[..., 0] >= 99).float().mean()),
          "| RMSE RH allí", float((eb[..., 0][yb[..., 0] >= 99]).square().mean().sqrt()),
          "| resto", float((eb[..., 0][yb[..., 0] < 99]).square().mean().sqrt()))
