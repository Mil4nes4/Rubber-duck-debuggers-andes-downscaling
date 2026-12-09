"""ajustar_final_especialistas.py con el ridge físico de Piero (ridge_fisico_mezcla.py) como ridge de la mezcla.

Uso: igual que ajustar_final_especialistas.py, con --ridge f1_2_3_6_fisico. Las columnas físicas se calculan
para cada conjunto de datos (train completo y test) la primera vez que el ridge las pide.
"""
import unet_dirvel_especialistas  # noqa: F401  (mismo orden de importación que ajustar_final_especialistas.py)
import ajustar_final_apilado as afa
import mascara_viento

import torch  # noqa: E402

import ridge  # noqa: E402
import ridge_fisico_mezcla as rfm  # noqa: E402
import ridge_fisico_piero as rp  # noqa: E402
import ridge_futuro as rf  # noqa: E402

_extra = {}


def features(data, p, rows, cells, projection):
    base = rf.features(data, p, rows, cells, projection)
    if id(data) not in _extra:
        _extra[id(data)] = (data, rp.build_extra(data, rfm.GRUPOS))
    extra = _extra[id(data)][1]
    rows = torch.as_tensor(rows)
    return torch.cat([base, extra[rows][:, cells].transpose(0, 1)], -1)


if __name__ == "__main__":
    ridge.features = features
    print("fuentes de solo viento (sin peso en RH ni T):", mascara_viento.instalar())
    afa.af.main()
