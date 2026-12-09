# Fase 05 — Mezcla fuera de muestra y comprobaciones finales

Fecha: 2026-12-08 · Scripts: `tools/mezcla_oof.py`, `tools/fase05_checks.py` · Salidas: `results_fases/mezcla_3sem.txt`, `results_fases/fase05_3sem.txt`, `docs/bitacora_fases/mezcla_numeros.json`.

Pesos por variable en el símplex (paso 0.05). Dos protocolos:
- **LOCO** (dejar un corte fuera): pesos ajustados con los otros 2 cortes; es el protocolo del equipo.
- **Origen móvil** (más estricto): jun01 se evalúa con pesos de may16, y jun16 con pesos de may16 + jun01.

Métrica oficial. V2 = promedio de 3 semillas fuera de muestra.

## Resultados (compuerta: media > 0.50715 y jun16 > 0.49341)
| Mezcla | LOCO may16 | LOCO jun01 | LOCO jun16 | LOCO media | Δ media | Δ jun16 | Móvil jun01 (Δ) | Móvil jun16 (Δ) | ¿Pasa? |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Wilson (referencia) | 0.52126 | 0.50677 | 0.49341 | 0.50715 | — | — | — | — | — |
| Wilson + `ridge_fisico` | 0.52126 | 0.50677 | 0.49341 | 0.50715 | 0 | 0 | 0 | 0 | no (peso 0) |
| Wilson + V2 | 0.52428 | 0.50738 | 0.49690 | 0.50952 | +0.00237 | +0.00349 | +0.00060 | +0.00349 | sí |
| Wilson + `ridge_fisico` + V2 | 0.52412 | 0.50761 | 0.49691 | 0.50954 | +0.00240 | +0.00350 | +0.00062 | +0.00350 | sí |
| **`wilson_swap` + V2** | **0.52443** | **0.50766** | **0.49720** | **0.50976** | **+0.00262** | **+0.00379** | **+0.00092** | **+0.00379** | **sí (mejor)** |

**Mezcla candidata: `wilson_swap` + OrographicV2.**

Pesos con los 3 cortes, en el orden [`wilson_swap`, V2]:

| Variable | `wilson_swap` | V2 |
|---|---:|---:|
| RH | 0.55 | 0.45 |
| T | 0.60 | 0.40 |
| U | 0.70 | 0.30 |
| V | 0.75 | 0.25 |

Supera a cada modelo individual en los 3 cortes: Wilson, V2, `ridge_fisico` y `wilson_swap`.

## Comprobaciones finales (`fase05_checks.py`)
- **Pesos distintos para día (12–21 UTC) y noche (00–09 UTC):** LOCO 0.52432 / 0.50774 / 0.49702, media 0.50969 frente a 0.50976 con pesos únicos. **Peor en jun16 → descartado.**
- **Recorte de RH a [1, 100]:** efecto de +0.000001 (60 celdas-hora < 1 en jun01). Se aplicará en el CSV por seguridad.
- **Deriva en jun16, media y desviación (pred / WRF):**

  | Variable | Media pred | Media WRF | Desv. pred | Desv. WRF |
  |---|---:|---:|---:|---:|
  | RH | 63.94 | 67.10 | 18.71 | 19.96 |
  | T | 281.94 | 281.81 | 5.51 | 5.65 |
  | U | −0.27 | −0.21 | 2.35 | 2.84 |
  | V | −0.33 | −0.27 | 2.16 | 2.66 |

  - Se mantiene el sesgo seco de RH ya documentado (−3.2).
  - El viento queda suavizado (desviación un 17–19 % menor), algo esperable al minimizar el RMSE.
  - No hay deriva extrema.

## Compuerta de la Fase 05 (SKILL.md)
| Requisito | Resultado | Estado |
|---|---|---|
| Superar a cada modelo individual en los 3 cortes | sí | ✅ |
| LOCO ≥ 0.526 | 0.50976 | ❌ (faltan 0.016) |
| jun16 > 0.514 | 0.49720 | ❌ |

**Expectativa en Kaggle:** el público actual de `final_r6d12` es 0.51147, unos +0.004 sobre la validación local. Con +0.0026 locales, lo esperable es **~0.513–0.515**. Es mejor que el piso del equipo (0.51253), pero **no llega a 0.526**. Riesgo: el test es más seco que cualquier quincena de entrenamiento.

## Para generar el CSV (pendiente de aprobación; no se ha generado)
1. `ridge_f1_2_3_6` y `ridge_fisico` ajustados con todo train → predicción del test.
   `wilson_swap_test = submission_final_r6d12 + w_ridge·(ridge_fisico − ridge_f1_2_3_6)`.
2. V2 de test con las 5 semillas de `models/modelo_orografico_v2_final.pt` (100 % train; válido para test).
3. Mezclar por variable con los pesos de la tabla anterior, recortar RH a [1, 100] y verificar con `tools/verificar_submission.py`.
4. Nota: con 5 semillas V2 debería ser algo mejor que con las 3 validadas. Los pesos se fijaron con 3 semillas, lo que es conservador.
