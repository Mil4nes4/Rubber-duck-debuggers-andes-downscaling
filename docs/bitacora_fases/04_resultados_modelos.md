# Fase 04 — Resultados de modelos (métrica oficial, horas 3h)

Fecha: 2026-12-08 · Scripts: `tools/ridge_fisico.py`, `tools/v2_oof.py` · Salidas: `results_fases/`.

## OrographicV2 fuera de muestra (`tools/v2_oof.py`)
`models/modelo_orografico_v2_final.pt` se entrenó con el 100 % de train, así que **no sirve para validar**: predecir los cortes con él sería fuga. V2 se reentrenó con `fit_v2` (sin cambios) solo con fechas anteriores a cada corte, con las semillas 0, 37 y 73 (las de `SEEDS_VAL`). En la RTX 3050 tarda **231–354 s por semilla y corte**, por encima del límite de 4 min de las reglas; 9 ajustes llevaron unos 43 min.

| Modelo | may16 | jun01 | jun16 | Media | (cálculo por longitud) |
|---|---:|---:|---:|---:|---:|
| Wilson `final_r6d12` | 0.52126 | 0.50677 | 0.49341 | 0.50715 | (0.51799) |
| OrographicV2, 1 semilla (0) | 0.50260 | 0.47861 | 0.47974 | 0.48699 | (0.49814) |
| **OrographicV2, promedio de 3 semillas** | 0.51394 | 0.49368 | 0.49157 | **0.49973** | (0.51091) |
| ridge `f1_2_3_6` | 0.46695 | 0.44087 | 0.43750 | 0.44844 | (0.45936) |
| **`ridge_fisico`** (viento + tend + brisa) | 0.47030 | 0.44548 | 0.44141 | **0.45240** | (0.46345) |
| **`wilson_swap`** (Wilson con `ridge_fisico` en lugar de `f1_2_3_6`) | 0.52153 | 0.50732 | 0.49388 | **0.50758** | (0.51843) |

- Correlación de residuos entre Wilson y V2 (3 semillas) en jun16, RH/T/U/V: 0.957 / 0.947 / 0.966 / 0.967. Es alta, pero los errores difieren lo suficiente como para que la mezcla mejore.
- Promediar semillas de V2 vale mucho: pasar de 1 a 3 semillas sube su media en +0.0127.
- `wilson_swap` = `Wilson + w_ridge·(ridge_fisico − ridge_f1_2_3_6)`, con los pesos documentados en `MODELO_FINAL.md` (0.15 / 0.18 / 0.14 / 0.13). **No tiene ningún parámetro ajustado.** Es exacto porque la mezcla de Wilson es lineal, salvo el recorte de RH y porque los pesos de cada corte salen de origen móvil y difieren un poco de los finales. Mejora a Wilson en los 3 cortes.

## Uso del ridge físico en la mezcla
- **Como miembro adicional** (Wilson + `ridge_fisico`): recibe peso 0 en el símplex. La mezcla de Wilson ya contiene un ridge muy correlacionado.
- **Como sustituto del ridge de Wilson** (`wilson_swap`): +0.00026 / +0.00055 / +0.00048 (media **+0.00043**). Pasa la compuerta.
- Variante con el coeficiente del delta ajustado por LOCO (0.32–0.60, estable entre pliegues): media +0.00085, jun16 +0.00106. **No se adopta**: añade 4 parámetros ajustados sobre 2 cortes para ganar +0.0004.

## Familias del SKILL.md de la Fase 04 no ejecutadas
- **Familia A** (`SpatioTemporalPhysUNet`): descartada en la Fase 02. Supera el presupuesto en la 3050 (V2, que es 2D, ya tarda 4–6 min por semilla) y los experimentos #8, #47 y #55–57 de Wilson empeoraron.
- **Familia B** (MLP o kernel): la parte lineal con términos no lineales ya se cubrió con `ridge_fisico`. La versión MLP no estaba en el alcance aprobado.
