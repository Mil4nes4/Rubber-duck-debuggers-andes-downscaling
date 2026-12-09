"""Los miembros de solo viento (nombre terminado en «_w») no entran en la mezcla de RH ni de T.

Sus salidas de RH y T no se entrenan; sin esta máscara el simplex les puede dar un peso pequeño por azar.
`instalar()` envuelve prueba_stacking.gram_weights: en RH y T los pesos se calculan sin esas fuentes.
"""
import sys

import prueba_stacking as ps


def indices_viento(argv=None):
    argv = sys.argv if argv is None else argv
    if "--unet" not in argv:
        return []
    names = []
    for item in argv[argv.index("--unet") + 1:]:
        if item.startswith("--"):
            break
        names.append(item.split("=")[0])
    return [i for i, n in enumerate(names) if n.endswith("_w")]


def instalar():
    masked = indices_viento()
    original = ps.gram_weights

    def gram_weights(errs):
        w = original(errs)
        if masked:
            keep = [i for i in range(errs[0].shape[0]) if i not in masked]
            sub = original([e[keep] for e in errs])
            for v in (0, 1):
                w[:, v] = 0
                w[keep, v] = sub[:, v]
        return w

    ps.gram_weights = gram_weights
    return masked
