# Fase 01 — Diagnóstico forense del sistema

Fecha: 2026-12-08 · Script: `tools/auditoria_forense.py` (sin entrenamiento; solo predicciones guardadas + `train.npz`) · Cifras crudas: `docs/bitacora_fases/auditoria_numeros.json`.
Métrica: `1 − mean(RMSE/REF)`, REF = [25.360, 2.0652, 2.6776, 2.0876], solo horas UTC % 3 == 0.

## 0. Alertas previas (afectan a las compuertas)

1. **La línea base de las reglas no se reproduce.** `00_REGLAS_MAESTRAS.md` cita una media OOF de `0.52040` (base `0.51799`) para `final_r6d12`. Con `may16.pt / jun01.pt / jun16.pt` la media medida es **0.50715** (0.52126 / 0.50677 / 0.49341), igual que `LEEME.txt` y `MODELO_FINAL.md`. Compuerta usada en adelante: **media > 0.50715 y jun16 > 0.49341**, salvo que alguien muestre de dónde sale 0.52040.
2. **`pred_val_orografico.npz` no es OrographicV2.** Lo escribe `train/modelo_orografico.py` (v1, 03:15; `modelo_orografico_v2.py` es de las 13:10 y no guarda predicciones de validación). Además es una mezcla `w·OrographicUNet + (1−w)·ridge` con **w elegido sobre el propio jun16** (fuga de selección), así que su score es optimista. No hay predicciones de V2 en ningún corte.
3. **No hay DEM del GFS en `static.npz`.** Para `Δz = DEM_wrf − DEM_gfs` se usa un proxy: la media del DEM WRF dentro de cada caja de 0.25° del GFS, interpolada de forma bilineal. Contraste: `Δz_eff = (T_gfs_bil − T_wrf)/6.5 K/km` medido en los datos anteriores a may16. Corr(proxy, eff) = 0.585.
4. **Dominio = Áncash** (−10.26…−8.40°, −78.03…−77.10°): costa y vertiente occidental, Cordillera Negra/Blanca, Callejón de Huaylas y la cuenca del Marañón al este. **No hay vertiente amazónica**; se usa `vertiente_or_maranon` (80 celdas).

## 1. Contribución al error por variable

### Corte jun16 (Wilson `final_r6d12`)
| Variable | RMSE actual | REF | Error relativo (RMSE/REF) | Peso en la pérdida total (%) |
|---|---:|---:|---:|---:|
| RH | 8.802 | 25.3600 | 0.3471 | 17.1 |
| T | 0.827 | 2.0652 | 0.4003 | 19.8 |
| U | 1.532 | 2.6776 | 0.5720 | 28.2 |
| V | 1.476 | 2.0876 | 0.7070 | **34.9** |

**El viento (U+V) es el 63 % del error.** V solo es el 35 %.

### Los 3 cortes y las referencias
| Modelo | may16 | jun01 | jun16 | Media |
|---|---:|---:|---:|---:|
| Wilson `final_r6d12` | 0.52126 | 0.50677 | 0.49341 | **0.50715** |
| Orográfico v1 + ridge (in-sample w) | — | — | 0.44822 | — |
| MOS (GFS bilineal + residuo medio celda×hora) | 0.33965 | 0.31572 | 0.31715 | 0.32417 |
| Climatología horaria pre-corte | 0.22028 | 0.06300 | 0.15485 | 0.14604 |
| GFS bilineal crudo | −0.09787 | −0.12320 | −0.13252 | −0.11786 |

### Deriva may16 → jun16 (caída total −0.02785)
| Var | RMSE/REF may16 → jun01 → jun16 | Impacto en score | % de la caída | Skill vs climatología del corte |
|---|---|---:|---:|---|
| **V** | 0.639 → 0.661 → 0.707 | **−0.01710** | **61 %** | 0.226 / 0.211 / 0.223 (constante) |
| T | 0.374 → 0.406 → 0.400 | −0.00659 | 24 % | 0.526 / 0.573 / 0.591 (mejora) |
| U | 0.560 → 0.569 → 0.572 | −0.00294 | 11 % | 0.236 / 0.306 / 0.309 |
| RH | 0.342 → 0.338 → 0.347 | −0.00123 | 4 % | 0.556 / 0.704 / 0.478 |

**Conclusión:** V es la variable que más se degrada, pero su skill frente a la climatología se mantiene en ~0.22. La caída de V viene de que la segunda quincena de junio es más difícil (σ de V en el WRF sube de 2.41 a 2.66 m/s y el RMSE de la climatología pasa de 1.72 a 1.90), no de que el modelo derive. En T el skill incluso mejora. **No hay una "deriva estacional del modelo" que corregir; hay un periodo con más varianza de viento.**

## 2. Horas UTC críticas (media de los 3 cortes; hora local = UTC − 5)
- RH: **12 UTC (10.80)**, 09 UTC (10.40), 06 UTC (9.26) → madrugada, enfriamiento radiativo. Mínimo en 00 UTC (4.67).
- T: **09 UTC (0.984)**, 06 UTC (0.922), 12 UTC (0.919) → madrugada.
- U: **21 UTC (1.740)**, 12 UTC (1.692), 09 UTC (1.654).
- V: **21 UTC (1.775)**, 12 UTC (1.516), 09 UTC (1.503) → 16 h local: viento de ladera o valle por la tarde.

Reparto del error normalizado por hora: 00: 1.0 % · 03: 11.5 % · 06: 14.1 % · 09: 15.6 % · 12: 15.7 % · 15: 12.6 % · 18: 12.3 % · **21: 17.3 %**. El error está repartido entre todas las horas salvo las 00 UTC. Esa hora casi no tiene error (RMSE de T 0.30, de U 0.25) porque es el reinicio diario del WRF. Ninguna hora concentra el error lo suficiente como para justificar un tratamiento aparte.

## 3. Regiones topográficas críticas (top 20 % de celdas por error)
Spearman entre el RMSE/REF por celda de Wilson y cada covariable (n = 2450):

| Covariable | RH | T | U | V | Índice Wilson | Índice GFS crudo |
|---|---:|---:|---:|---:|---:|---:|
| dem | +0.365 | −0.171 | +0.132 | +0.125 | +0.156 | +0.004 |
| Δz proxy | +0.340 | +0.017 | +0.116 | +0.178 | +0.227 | +0.141 |
| \|Δz_eff\| | +0.107 | +0.030 | +0.172 | +0.147 | +0.164 | **+0.687** |
| pendiente | +0.015 | +0.106 | +0.076 | +0.027 | +0.090 | +0.192 |
| TPI | +0.236 | +0.013 | +0.072 | +0.122 | +0.149 | +0.089 |
| longitud | −0.285 | −0.204 | −0.240 | −0.205 | **−0.343** | −0.375 |

- **Relación con Δz:** el error del GFS crudo sigue a \|Δz\| (ρ = 0.69), pero el de Wilson casi no (ρ = 0.16). **La red ya absorbió la corrección orográfica de primer orden.** El top 20 % tiene un Δz medio de +181 m (el resto, −29 m): son celdas algo más altas que su caja GFS, sobre todo en RH (ρ = +0.34).
- **Relación con pendiente y valles:** débil. Pendiente media 0.138 en el top frente a 0.117 en el resto. El TPI del top es **+77 m** (crestas, no valles). Los valles interandinos están **sub-representados** (lift 0.78).
- **Región:** la **costa y vertiente occidental** es la peor (score equivalente 0.466 y lift 1.45 en el top 20 %; RMSE de T 0.99 y de V 1.51). Le siguen el valle interandino (0.507), la alta montaña (0.508) y las laderas (0.518). El Marañón es la mejor región (0.621). El top 20 % concentra el 37.9 % del error cuadrático normalizado.
- **Altitud:** el RMSE de RH crece con la altura (7.5 → 10.0 de <1500 a >4600 m). En T ocurre lo contrario (0.90 → 0.75).

## 4. Sesgo sistemático (Bias = Pred − Real) de mayo a junio
| Corte | Sesgo RH | Sesgo T | Sesgo U | Sesgo V | % del MSE de RH que es sesgo global | % MSE sesgo hora×celda (RH/T/U/V) |
|---|---:|---:|---:|---:|---:|---|
| may16 | +0.99 | +0.119 | −0.011 | +0.053 | 1.3 | 30.8 / 22.0 / 16.3 / 18.4 |
| jun01 | −1.55 | +0.063 | −0.067 | −0.059 | 3.3 | 24.5 / 16.4 / 12.5 / 17.0 |
| jun16 | **−3.24** | +0.154 | −0.062 | −0.062 | **13.5** | 31.1 / 17.7 / 14.4 / 15.6 |

- **Tendencia:** solo RH tiene un sesgo que crece (+1.0 → −1.6 → −3.2: el modelo predice más seco que el WRF), y en jun16 el sesgo es peor en altura (−4.3 entre 4000 y 4600 m). T, U y V no tienen sesgo relevante (≤ 3.5 % del MSE).
- **Causa (régimen, no tendencia):** la diferencia media WRF − GFS de RH por quincena fue ≈ 0 en marzo y abril, −6.1 en may01, −9.7 en may16, **−16.1 en jun01** y −8.6 en jun16. El modelo aprendió de un jun01 muy seco y se pasó de seco en jun16. A escala diaria, el sesgo de RH casi no depende de la RH del GFS (ρ = −0.16, 44 días), así que no se puede predecir con un predictor simple.
- **Ganancia por corregir la deriva:**
  - Oráculo (sesgo medido dentro del mismo corte, inalcanzable): global +0.0018 / +0.0020 / +0.0081; por hora×celda +0.044 a +0.053.
  - **Realista** (sesgo del corte anterior aplicado al siguiente): may16→jun01 **−0.0026** (α = 1) y −0.0009 (α = 0.5); jun01→jun16 **+0.0058** (α = 1) y +0.0034 (α = 0.5). Por hora×celda **−0.045 / −0.022**. **El signo cambia entre transiciones.** El experimento #21–#22 de Wilson ya lo había visto (ruido o pérdida).
  - **Veredicto: ganancia esperada de la corrección de deriva ≈ 0 ± 0.004, con signo impredecible. No es explotable.**
- **Riesgo para Kaggle:** el test (2024-07-02 a 2024-08-04, 792 h) tiene una RH media del GFS de **70.2 %, más seca que cualquier quincena de entrenamiento** (la mínima es jun01, con 71.9 %). La RH del test es una extrapolación y la validación local no puede medir ese riesgo.

## 5. Orográfico (v1) + ridge frente a Wilson en jun16
| Var | Corr. de residuos | RMSE Wilson | RMSE Oro | w_oro óptimo (in-sample) |
|---|---:|---:|---:|---:|
| RH | 0.927 | 8.802 | 9.500 | 0.00 |
| T | 0.926 | 0.827 | 0.907 | 0.10 |
| U | 0.950 | 1.532 | 1.682 | 0.00 |
| V | 0.955 | 1.476 | 1.597 | 0.00 |

Incluso eligiendo los pesos sobre el propio jun16, la mezcla da 0.49347 frente a 0.49341 de Wilson (+0.00006). **El Orográfico v1 es peor en las 4 variables y no aporta diversidad.**

## 6. Conclusiones de la autopsia
1. El error está en **el viento**: V (35 %) y U (28 %). Su skill frente a la climatología es solo 0.22–0.31, frente a 0.5–0.6 en T y RH. El peor momento son las **21 UTC** y la peor región, la **vertiente occidental**.
2. La caída may→jun es sobre todo **dificultad intrínseca del periodo** (más varianza de V), no una deriva corregible.
3. La señal orográfica de primer orden (Δz) **ya está absorbida**. Las celdas con más error no son valles ni pendientes fuertes.
4. El sesgo de RH es de **régimen** y cambia de signo entre cortes. Corregirlo con datos pasados no es fiable.
5. El Orográfico v1 no aporta nada a la mezcla. V2 no tiene validación.
6. El 15–31 % del MSE es sesgo por hora×celda dentro de cada corte, pero **no se transfiere** al siguiente. Lo que queda es error que depende del tiempo meteorológico y está a escala sub-GFS.
