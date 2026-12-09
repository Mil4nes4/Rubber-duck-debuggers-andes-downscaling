# Fase 03 — Features físicas (piloto 4′ aprobado)

Fecha: 2026-12-08 · Script: `tools/ridge_fisico.py` · Salidas: `results_fases/ridge_*_<corte>.npz`, `results_fases/ablacion_ridge.txt`.

## 0. Línea base: aclaración de la métrica (afecta a todas las cifras)
Los valores 0.51799 y 0.52040 vienen de `score_3h` en `train/modelo_orografico_v2.py:282`, que hace `mean(axis=(0,1))` sobre arrays `(N,70,35,4)`. Eso calcula un **RMSE por columna de longitud** (35×4) y luego lo promedia. Como la media de raíces es menor que la raíz de la media (desigualdad de Jensen), **siempre sale más alto que la métrica de Kaggle**, que usa un RMSE global por variable.

| Wilson `final_r6d12` | may16 | jun01 | jun16 | Media |
|---|---:|---:|---:|---:|
| Métrica oficial (RMSE global por variable) | 0.52126 | 0.50677 | 0.49341 | **0.50715** |
| Cálculo por longitud (`score_3h` de V2) | 0.53160 | 0.51968 | 0.50268 | 0.51799 |

El cálculo por longitud reproduce exactamente las cifras de `prompt.md`. **Todas las cifras de esta bitácora usan la métrica oficial.** Hay que corregir `score_3h` en `modelo_orografico_v2.py` (debe ser `axis=(0,1,2)`).

## 1. Qué se implementó
Se parte del ridge por celda `f1_2_3_6` de Wilson (λ = 0.05; GFS en t, t−1, t−2, t+1, t+2, t+3, t+6; gradientes; PCA30; intercepto por celda e interacción horaria). Se añaden columnas por celda al final, sin tocar las 4 primeras columnas "locales":

| Grupo | Columnas |
|---|---|
| viento | \|V\|, U·V, U², V², forzamiento orográfico U·∂z/∂x + V·∂z/∂y |
| tend | T(t) − T(t−3), T(t+3) − T(t) |
| brisa | contraste de T del GFS interpolado entre las celdas < 1000 m y las > 3500 m (por hora), y ese contraste × cos/sin(2πh/24) |
| q | humedad específica del GFS en la celda (adicional; RH se mantiene) |

Ajuste solo con fechas anteriores a cada corte (se comprueba con `assert max(times[train]) < min(times[val])`). Tarda unos 15 s por corte en CPU.

## 2. Compuerta A: ridge físico frente a ridge `f1_2_3_6` (métrica oficial, horas 3h)
| Configuración | may16 | jun01 | jun16 | Media | Δ media | ¿Pasa? |
|---|---:|---:|---:|---:|---:|---|
| `f1_2_3_6` (reproducido) | 0.46695 | 0.44087 | 0.43750 | 0.44844 | — | — |
| viento + tend + brisa + q | 0.47022 | 0.44538 | 0.44127 | 0.45229 | +0.00384 | sí (3/3) |
| **viento + tend + brisa (= `ridge_fisico`)** | **0.47030** | **0.44548** | **0.44141** | **0.45240** | **+0.00395** | **sí (3/3)** |

### Ablación (Δ frente a `f1_2_3_6`: may16 / jun01 / jun16)
| Variante | Δ | Lectura |
|---|---|---|
| sin viento | +0.00184 / +0.00120 / +0.00145 | el viento es el grupo que más aporta |
| sin tend | +0.00271 / +0.00445 / +0.00300 | tend suma en combinación |
| sin brisa | +0.00208 / +0.00319 / +0.00292 | la brisa suma ~0.001 |
| **sin q** | **+0.00335 / +0.00461 / +0.00390** | **q resta en los 3 cortes → se descarta** |
| solo viento | +0.00149 / +0.00330 / +0.00222 | pasa |
| solo tend | +0.00068 / −0.00002 / +0.00080 | no pasa sola |
| solo brisa | +0.00124 / +0.00128 / +0.00085 | pasa |
| solo q | +0.00002 / −0.00013 / −0.00013 | no pasa (coincide con la Q1 de la Fase 02) |

RMSE de jun16 (RH, T, U, V): `f1_2_3_6` 9.671 / 0.926 / 1.716 / 1.627 → `ridge_fisico` 9.618 / 0.913 / 1.706 / 1.619.

## 3. Puntos del SKILL.md de la Fase 03 no ejecutados (y por qué)
- `T_phys` con Γ(hora) y `RH_phys` con q conservada: en la Fase 02 (Q1) se midió que con Γ fijo la T empeora, que el intercepto por celda×hora absorbe Γ·Δz y que la RH con q empeora. La ablación de q lo confirma.
- Climatología con vida media de 25 días: descartada en la Fase 02 (el sesgo cambia de signo entre cortes; el experimento #26 de Wilson ya falló).
- Vorticidad, divergencia y número de Froude: no estaban en el alcance aprobado en `prompt.md`. Se pueden probar en el mismo script en unos 45 s por variante.
