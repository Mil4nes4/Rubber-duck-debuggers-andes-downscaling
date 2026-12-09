"""¿Persiste el sesgo por celda y hora de un mismo modelo de una quincena a la siguiente?

Para cada corte c: sesgo de la mezcla (modelos ajustados hasta c) en un tramo, aplicado como corrección
al tramo siguiente con los mismos modelos. Compara con la mezcla recién ajustada (adelanto mínimo).
Uso: python analisis_persistencia.py
"""
import numpy as np
import torch

import adelanto_fuentes as af
import analisis_adelanto as aa
import mezcla_unet as mz
import prueba_mas_semillas as ms
import prueba_pesos_region as pr
import prueba_stacking as ps
import starter


def main():
    torch.set_num_threads(4)
    pr.patch_ridge()
    ms.POR_MIEMBRO.update(af.UNETS)
    data = starter.Data(starter.DATA)
    seeds = sorted({s for v in af.UNETS.values() for s in v})
    st, ys, hs = {}, {}, {}
    for w in af.ORDEN:
        idx, hours, s = ms.cut_sources(w, seeds, unames=list(af.UNETS))
        st[(w, w)], ys[w], hs[w] = s, torch.as_tensor(data.y[idx.numpy()]).float(), hours
    w_all = ps.gram_weights([st[(w, w)] - ys[w] for w in af.ORDEN])
    for c, w in af.PARES:
        st[(c, w)] = starter.read(af.ROOT / f"{c}_a_{w}.pt")["st"]
    blend = {k: mz.blend(v, w_all) for k, v in st.items()}
    del st
    fresh = {w: aa.score(blend[(w, w)], ys[w], hs[w]) for w in af.ORDEN}
    for c in af.ORDEN[:-1]:
        later = af.ORDEN[af.ORDEN.index(c):]
        for a, b in zip(later[:-1], later[1:]):
            bias = aa.cell_hour_bias(blend[(c, a)] - ys[a], hs[a])
            target = aa.cell_hour_bias(blend[(c, b)] - ys[b], hs[b])
            corr = [float(np.corrcoef(bias[..., v].flatten(), target[..., v].flatten())[0, 1]) for v in range(4)]
            base = aa.score(blend[(c, b)], ys[b], hs[b])
            out = [aa.score(blend[(c, b)] - f * bias[hs[b]], ys[b], hs[b]) for f in (0.5, 0.75, 1.0)]
            cellb = (blend[(c, a)] - ys[a]).mean(0)
            hourb = torch.stack([(blend[(c, a)] - ys[a])[hs[a] == h].mean((0, 1, 2)) for h in range(24)])
            c1 = aa.score(blend[(c, b)] - cellb, ys[b], hs[b])
            c2 = aa.score(blend[(c, b)] - hourb[hs[b]][:, None, None, :], ys[b], hs[b])
            print(f"modelos hasta {c[:5]}: sesgo medido en {a[:5]} -> aplicado en {b}: sin corregir {base:.4f} | celda-hora x0,5 {out[0]:.4f} x0,75 {out[1]:.4f} x1 {out[2]:.4f}"
                  f" | solo celda {c1:.4f} | solo hora {c2:.4f} | recién ajustada {fresh[b]:.4f} | corr {np.round(corr, 2)}", flush=True)


if __name__ == "__main__":
    main()
