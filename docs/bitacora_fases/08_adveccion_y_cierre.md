# Advección e inversión en el ridge físico + cierre

Fecha: 2026-12-08 · Script: `tools/ridge_fisico.py --grupos ...` (grupos nuevos `adveccion` e `inversion`).

## Términos añadidos
- **`adveccion`** (en la malla GFS antes de interpolar): −U·∂T/∂x − V·∂T/∂y (K/h), −U·∂RH/∂x − V·∂RH/∂y (%/h), \|∇T\| y \|∇RH\| (por km).
- **`inversion`**: amplitud térmica del día UTC (T media del dominio GFS, máximo − mínimo) × Δz (proxy de la Fase 01, en km) × indicador nocturno (00–12 UTC). En un ridge por celda, el Δz fijo de cada celda solo escala la columna, así que equivale a amplitud × noche con un coeficiente por celda.

## Ridge solo (Δ frente a `ridge_fisico` = viento + tend + brisa: 0.47030 / 0.44548 / 0.44141)
| Variante | may16 | jun01 | jun16 | Media |
|---|---:|---:|---:|---:|
| + advección + inversión | +0.00092 | +0.00013 | +0.00044 | 0.45289 |
| + solo advección | +0.00046 | −0.00054 | −0.00013 | 0.45233 |
| + solo inversión | +0.00047 | +0.00062 | +0.00058 | 0.45296 |

## Sustituido dentro de la mezcla `final_r6d12` (pesos documentados 0.15 / 0.18 / 0.14 / 0.13)
| Ridge sustituido | may16 | jun01 | jun16 | Media |
|---|---:|---:|---:|---:|
| `ridge_fisico` | 0.52153 | 0.50732 | 0.49388 | 0.50758 |
| + solo inversión | 0.52162 | 0.50730 (−) | 0.49393 | 0.50762 |
| **+ advección + inversión** | **0.52178** | **0.50746** | **0.49394** | **0.50773** (+0.00015, 3/3) |

**Decisión:** se adopta advección + inversión, la variante pedida. Pasa la regla en los 3 cortes tanto con el ridge solo como dentro de la mezcla. Solo inversión gana con el ridge solo, pero pierde jun01 dentro de la mezcla. La ganancia está al nivel del ruido (+0.00006 en jun16 dentro de la mezcla).

## CSV oficial
`submission_wilson_fable_swap_fisico_adveccion_inversion_h00_rh08.csv`: sustitución del ridge + especialista de las 00 UTC + RH a las 00 con factor 0.8. Pasa `verificar_submission.py` (VÁLIDO) y es reproducible con `train/submission_notebook.ipynb`.
- Medias: RH 55.112, T 281.997, U −1.067, V −0.574.
- RMS/REF frente al respaldo `submission_wilson_fable_swap_fisico_h00_rh08.csv`: 0.0045 / 0.0069 / 0.0059 / 0.0066.
