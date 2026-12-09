"""Ejecuta otro script con los pesos de la mezcla = 0,5 × (pesos con todas las horas) + 0,5 × (pesos solo con las
horas UTC múltiplo de 3, las que cuenta la métrica). Registro #145.
Uso: python con_pesos_3h.py <script.py> <argumentos del script...>
"""
import runpy
import sys

import prueba_mas_semillas as ms
import prueba_stacking as ps

MEZCLA = 0.5
HORAS = {}                      # n filas del tramo -> horas (los tramos tienen n distintos)


def instalar():
    original_sources = ms.cut_sources

    def cut_sources(cut, *a, **k):
        idx, hours, st = original_sources(cut, *a, **k)
        n = st.shape[1]
        assert n not in HORAS or bool((HORAS[n] == hours).all()), "dos tramos con el mismo número de filas"
        HORAS[n] = hours
        return idx, hours, st

    ms.cut_sources = cut_sources
    original = ps.gram_weights

    def gram_weights(errs):
        w_all = original(errs)
        w_3h = original([e[:, HORAS[e.shape[1]] % 3 == 0] for e in errs])
        return MEZCLA * w_3h + (1 - MEZCLA) * w_all

    ps.gram_weights = gram_weights


if __name__ == "__main__":
    instalar()
    script = sys.argv[1]
    sys.argv = sys.argv[1:]
    runpy.run_path(script, run_name="__main__")
