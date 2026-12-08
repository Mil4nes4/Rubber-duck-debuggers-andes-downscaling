from pathlib import Path
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]

ruta_wilson = ROOT / "submission_final_r6d12.csv"
ruta_piero = ROOT / "submission_orografico.csv"

assert ruta_wilson.exists(), f"No se encontró {ruta_wilson}"
assert ruta_piero.exists(), f"No se encontró {ruta_piero}"

w = pd.read_csv(ruta_wilson)
p = pd.read_csv(ruta_piero)

# Verificar que los IDs estén exactamente en el mismo orden
assert (w["id"] == p["id"]).all(), "Los IDs de ambos CSV no coinciden"

for peso_piero, nombre in [(0.20, "submission_blend_80_20.csv"), (0.30, "submission_blend_70_30.csv")]:
    peso_wilson = 1.0 - peso_piero
    blend = w.copy()
    for col in ["RH", "T", "U", "V"]:
        blend[col] = (peso_wilson * w[col] + peso_piero * p[col]).round(3)
    blend["RH"] = blend["RH"].clip(0, 100)
    assert not blend.isna().any().any(), f"Hay valores NaN en {nombre}"
    salida = ROOT / nombre
    blend.to_csv(salida, index=False)
    print(f"Generado: {salida} | Medias: {blend[['RH', 'T', 'U', 'V']].mean().round(3).to_dict()}")