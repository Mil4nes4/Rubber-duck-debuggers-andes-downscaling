# Regeneración del ensamble de Wilson (`modelo/wilson-fable`) + sustitución por `ridge_fisico`

Fecha: 2026-12-08 · Scripts: `tools/regenerar_wilson_fable.py`, `tools/aplicar_swap.py`.

## 1. Extracción
- Se trajeron con `git checkout origin/modelo/wilson-fable -- train/gpu_estudio/` 325 archivos. Solo 3 archivos versionados cambian: `MODELO_FINAL.md`, `cnn.py` y `registro_experimentos.md`. `ridge.py` y `ridge_futuro.py` no cambian, y no se tocó ningún archivo de `tools/`, `docs/` ni `results_fases/`.
- Los archivos quedan preparados en el índice de `model_piero`, sin commit.
- Nota: el primer intento con `FETCH_HEAD` no hizo nada, porque un fetch del IDE lo había sobrescrito.

## 2. Qué receta se regeneró (atención a la etiqueta)
- Según `MODELO_FINAL.md`, el **0.51253 de Kaggle es la versión `sesgo04`**: `final_fable_s5` con una corrección de sesgo simple ×0.4, **sin oro_v2**.
- La receta con oro_v2, udv_oro y sesgo cruzado es **`final_equipo_udv_oro` + `cruzado03`**. Valida en 0.51304 con el protocolo de Wilson y **todavía no se ha enviado a Kaggle**. Es la que se regeneró, porque es la que define `final_equipo_udv_oro/receta.json`.
- No se aplicó el especialista de las 00 UTC (`_h00`, que valida en 0.51381).

## 3. Verificación de la regeneración
- Pesos fijos de `receta.json`, checkpoints `.pt` de la rama, `ridge_f1_2_3_6.pt` de la receta y sesgo `todo_ures_e45_0.pt` ×0.3, siguiendo el mismo orden que `corregir_sesgo_cruzado_final.py`.
- Con la misma estadística que guarda la receta (`picked.mean(0)` / `std(0)` en float32), la diferencia máxima es **4.96·10⁻⁵ en la media y 1.5·10⁻⁵ en la desviación**, en las 4 variables. Es el nivel de ruido de float32/GPU.
- El campo `media_test` de T en la receta (281.849) es un artefacto de acumular en float32. La media real de T del CSV es 281.986, y el `final_r6d12` de Wilson tiene el mismo artefacto (log 281.847 frente a 282.010 en el CSV).

## 4. Sustitución del ridge (`ridge_fisico` entrenado con el 100 % de train)
- `final = base + w_ridge·(ridge_fisico − ridge_f1_2_3_6)`, con `w_ridge` = 0.1164 / 0.1624 / 0.1152 / 0.1168 (`receta.json`). RH se recorta a [1, 100].
- Control: el `f1_2_3_6` reentrenado con nuestro código reproduce el de Wilson (diferencia máxima 2.6·10⁻⁴).
- **OrographicV2 no se añade**: `oro_v2` (5 semillas) y `udv_oro` ya están dentro de la mezcla con su peso optimizado, y no hay predicciones de validación de esta mezcla nueva para demostrar que añadirlo otra vez sume.
- **Validación disponible del cambio:** en la mezcla `final_r6d12` dio +0.00026 / +0.00055 / +0.00048 (media +0.00043). En esta mezcla nueva el peso del ridge es menor, así que se espera **≈ +0.0003 a +0.0004**. **Esto no se pudo validar directamente**: las predicciones de validación de los miembros no vienen en la rama.

## 5. `verificar_submission.py`: ambos CSV son VÁLIDOS (646 800 filas)

**Media ± desviación por variable:**

| CSV | RH | T | U | V |
|---|---:|---:|---:|---:|
| `submission_final_r6d12.csv` (Kaggle 0.51147) | 54.718 ± 22.105 | 282.010 ± 5.722 | −1.080 ± 2.796 | −0.597 ± 2.395 |
| `submission_base_wilson_fable.csv` | 54.996 ± 22.128 | 281.986 ± 5.738 | −1.074 ± 2.809 | −0.580 ± 2.413 |
| `submission_wilson_fable_swap_fisico.csv` | 55.004 ± 22.126 | 281.986 ± 5.738 | −1.073 ± 2.812 | −0.578 ± 2.414 |

**Valores de RH fuera de [1, 100]:**

| CSV | RH fuera de [1, 100] |
|---|---|
| `submission_final_r6d12.csv` | — |
| `submission_base_wilson_fable.csv` | 938 (aviso; Wilson recorta a 0) |
| `submission_wilson_fable_swap_fisico.csv` | 0 |

**Diferencias con el CSV base (RMS/REF):**

| Comparación | RH | T | U | V |
|---|---:|---:|---:|---:|
| swap − base | 0.005 | 0.009 | 0.011 | 0.012 |
| r6d12 − base | 0.053 | 0.059 | 0.094 | 0.089 |

El cambio del swap es ~10× menor que la diferencia entre `r6d12` y la mezcla nueva. Correlación del swap con la base ≥ 0.99994.

## 6. Especialista de las 00 UTC (`tools/aplicar_h00.py`, receta #113/#115 de Wilson)
- Configuración reproducida en el tramo interno abr30, sin auditoría: 9 nodos GFS, λ = 0.3, sin CP. **Coincide** con la documentada.
- Pesos por variable tomados del registro #115: RH 0 (sin tocar), T 0.955, U 0.908, V 0.949. No se pueden recalcular, porque necesitan `auditoria.pt` y las predicciones de validación de los miembros, que no vienen en la rama.
- Ajuste con las 123 filas de las 00 UTC de train. El registro dice 134, pero son días del calendario: faltan 11 días en `train.npz`.
- Solo cambian las 80 850 filas de las 00 UTC. Validación de Wilson: 0.51304 → 0.51381 (+0.00077, mejora en los 3 cortes).
- Ambos CSV son VÁLIDOS:

  | CSV | T | U | V |
  |---|---:|---:|---:|
  | `submission_base_wilson_fable_h00.csv` | 281.999 ± 5.735 | −1.069 ± 2.812 | −0.576 ± 2.415 |
  | `submission_wilson_fable_swap_fisico_h00.csv` (RH ≥ 1) | 281.998 ± 5.735 | −1.068 ± 2.815 | −0.574 ± 2.416 |

  En el CSV base quedan 938 valores de RH < 1.
- Diferencia frente a la base sin h00 (RMS/REF, T/U/V): 0.040 / 0.029 / 0.029. Solo en las filas de las 00 UTC.
- No aplicado: el factor 0.8 del sesgo de RH a las 00 UTC (#120, +0.00015 → 0.51396, `_rh08`).
