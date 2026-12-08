# Registro de experimentos

Validación: cortes temporales may16, jun01 y jun16 (2 semanas cada uno, ajuste solo con fechas anteriores), horas UTC múltiplos de 3. Score = 1 − media(RMSE / REF oficial). "Por semilla": media de los scores con semillas 0/37/73. "Prom. semillas": score del promedio de las predicciones de las semillas, que es lo que usa el ajuste final.

## Historial anterior (sesiones previas, verificado)

| # | Idea | Cambio | Antes → después | Decisión |
|---|---|---|---|---|
| 1 | Baseline | Starter CNN | — → 0,4422 | base |
| 2 | Ensamble lineal | + 25 % ridge | 0,4422 → 0,4657 | sí |
| 3 | Peso temporal | peso ×2 desde mayo | 0,4657 → 0,4689 | sí |
| 4 | Hora | hora one-hot | 0,4689 → 0,4707 | sí |
| 5 | Más épocas | starter 50 épocas | 0,4657 → 0,4642 | no |
| 6 | Diversidad | 2 CNN + ridge | 0,4707 → 0,4773 | sí |
| 7 | Diversidad | 3 CNN (con residuo GFS) + ridge | 0,4773 → 0,486357 | sí |
| 8 | Arquitectura | red de dos etapas, 12 h, pérdida RMSE (piloto jun16) | 0,4713 → 0,434–0,440 | no |
| 9 | Calibración viento | ridge U/V sobre el ensamble | 0,486357 → 0,485681 | no |
| 10 | Ridge λ | λ 0,01 → 0,05 | 0,4395 → 0,4462 | sí |
| 11 | U-Net residual FiLM + 3 CNN + ridge, pesos por variable (tramo abr30) | nueva familia | 0,486357 → **0,499952** (prom. semillas 0,5018) | **sí, receta actual** |
| 12 | Pesos comunes en vez de por variable | | 0,499952 → 0,500435 | empate (≤ DE) |
| 13 | Pérdida RMSE, dropout 0,35, rezagos −6/−3/0, sin mixup, ancho 112 | U-Net, tramo interno | 0,4727 → 0,469–0,4749 | no |
| 14 | Adaptar media de entrada al tramo (α=1) | | 0,5004 → 0,5005 | no |
| 15 | Historial desde 00 UTC en ridge, ruido de entrada, MOS por celda, RBF | pilotos | peor | no |

## Esta sesión (2026-12-04)

| # | Idea | Cambio | Antes → después | Decisión |
|---|---|---|---|---|
| 16 | Verificación | reproducir 11 desde predicciones guardadas | 0,499952 / 0,5018 reproducidos exactos | ok |

Desde aquí, todas las cifras son "prom. semillas" (la base es 0,50178), media de los 3 cortes. "Origen móvil": para evaluar un corte se usan las predicciones fuera de muestra de todos los tramos anteriores (abr30 → may16 → jun01).

| # | Idea | Cambio | Antes → después | Decisión |
|---|---|---|---|---|
| 17 | Stacking no lineal | + corrección LightGBM del residuo (origen móvil) | 0,50178 → 0,47956 | no (sobreajuste a sesgos de tramo) |
| 18 | Pesos móviles | pesos reajustados con fuentes promediadas por semilla y origen móvil (`mov`) | 0,50178 → 0,50249 | pequeña, 2/3 cortes |
| 19 | Pesos solo horas 3h | sobre `mov` | 0,50249 → 0,50256 | ruido |
| 20 | Pesos por hora | sobre `mov` | 0,50249 → 0,50261 | ruido |
| 21 | Sesgo por hora × 0,5 | sobre `mov` | 0,50249 → 0,50261 | ruido |
| 22 | Sesgo por hora y celda × 0,5 | sobre `mov` | 0,50249 → 0,50068 | no |
| 23 | Solo tramo previo | sobre `mov` | 0,50249 → 0,50192 | no |
| 24 | Más semillas CNN previas | CNN 3 → 5 semillas (11, 23), `mov` | 0,50249 → 0,50244 | sin efecto |
| 25 | Más semillas U-Net | U-Net 3 → 4 semillas (+11), `mov` | 0,50249 → 0,50315 | sí, gana 3/3 cortes |
| 26 | Peso temporal exponencial | `ures_exp30` (vida media 30 d), piloto tramo interno, 3 sem. | 0,4727 → 0,4721 | no |
| 27 | Peso ×4 desde mayo | `ures_esc4`, piloto tramo interno | 0,4727 → 0,4723 | no |
| 28 | Peso ×2 en horas múltiplo de 3 | `ures_3h`, piloto tramo interno | 0,4727 → 0,4727 | no |
| 29 | Más épocas U-Net | `ures_e45` (45 en vez de 30), piloto tramo interno | 0,4727 → 0,4744 (prom. semillas 0,4801 → **0,4842**) | **promover a la matriz** |
| 30 | Más semillas U-Net | `ures_w80` con 6 semillas (+11, 23, 5), dia/w48 con 4, `mov` | 0,50315 → **0,50354** | sí, gana 3/3 cortes |
| 31 | Suavizado espacial 3×3 (factor elegido en tramos previos) | post-proceso sobre 30 | 0,50354 → 0,50356 | ruido |
| 32 | Suavizado temporal con la hora anterior | post-proceso sobre 30 | 0,50354 → 0,50354 (elige 0) | no |
| 33 | `ures_e45` en los 3 cortes, 5 semillas | prom. semillas frente a w80 | +0,0017 / +0,0009 / +0,0052 por corte | sí |
| 34 | `ures_dia` con 6 semillas | sobre 30 | 0,50354 → 0,50382 | pequeña |
| 35 | **`ures_e45` (5 sem.) reemplaza a w80 en la mezcla** | sobre 34 | 0,50382 → **0,50485** (0,5168 / 0,5060 / 0,4917) | sí |
| 36 | MC-dropout (16 pasadas) en inferencia | miembro e45 solo, 3 sem. | prom. semillas +0,0028 / +0,0044 / −0,0004 | prometedor solo |
| 37 | MC-dropout en las 3 U-Net de la mezcla | sobre 35 | 0,50485 → 0,50408 (con deterministas además: 0,50480) | no |
| 38 | 60 épocas | `ures_e60` frente a e45, piloto tramo interno | prom. 0,4842 → 0,4836 | no |
| 39 | Ancho 112 | `ures_e45_w112` frente a e45 | prom. 0,4842 → 0,4807 | no |
| 40 | lr 2e-3 | `ures_e45_lr2` frente a e45 | prom. 0,4842 → 0,4812 | no |
| 41 | 45 épocas en el miembro diario | `ures_e45_dia` frente a `ures_dia` | prom. 0,4737 → 0,4791 | promover a la matriz |
| 42 | CSV de respaldo de 35 | `ajustar_final.py --nombre final_e45` | `submission_final_e45.csv` válido (646 800 filas) | ok |
| 43 | `ures_e45_dia` en los 3 cortes, 5 semillas | prom. semillas frente a `ures_dia` | +0,0018 / +0,0008 / +0,0036 por corte | sí |
| 44 | Más semillas e45 | e45 con 8 semillas (+5, 61, 97) sobre 35 | 0,50485 → 0,50475 | no (saturado) |
| 45 | **`ures_e45_dia` reemplaza a `ures_dia`** | sobre 35 | 0,50485 → **0,50612** (0,5194 / 0,5059 / 0,4930) | sí |
| 46 | e45_dia y dia juntos | sobre 45 | 0,50612 → 0,50612 (dia recibe peso ~0) | no |
| 47 | GFS de las 00 UTC en e45 | `ures_e45_init`, piloto interno | por semilla (0/37/73) 0,4744 → 0,4635 | no |
| 48 | GFS futuro en el ridge (t+1, t+3) | ridge λ=0,05, `ridge_futuro.py` | +0,0017 / +0,0027 / +0,0006 / +0,0007 (abr30 / 3 cortes) | sí |
| 49 | GFS futuro en el ridge (t+1, t+2, t+3, t+6) | ídem | +0,0020 / +0,0048 / +0,0006 / +0,0013 | sí |
| 50 | GFS futuro en el ridge hasta t+12 | ídem | +0,0009 / +0,0046 / −0,0009 / +0,0015 | no |
| 51 | **ridge f1_2_3_6 en la mezcla** | sobre 45 (con f1_3: 0,50637) | 0,50612 → **0,50664** (0,5205 / 0,5063 / 0,4931) | sí |
| 52 | Ridge f1_2_3_6 con λ=0,1 / 0,2 | solo ridge (abr30 elige 0,1) | λ 0,1: +0,0022 / +0,0043 / +0,0033 / +0,0011; λ 0,2 peor en abr30 | ridge solo mejor |
| 53 | Ridge f1_2_3_6 λ=0,1 en la mezcla | sobre 51 | 0,50664 → 0,50636 | no |
| 54 | U-Net sin residuo GFS | `ures_e45_sinres`, piloto interno | prom. 0,4842 → 0,4719 | no |
| 55 | GFS futuro en U-Net (t+1, t+2, t+3) | `ures_e45_fut3`, piloto interno | prom. 0,4842 → 0,4772 | no |
| 56 | GFS futuro en U-Net (t+1, t+3, t+6) | `ures_e45_fut6` | prom. 0,4842 → 0,4729 | no |
| 57 | GFS futuro en U-Net diaria | `ures_e45_dia_fut3` frente a e45_dia | prom. 0,4791 → 0,4713 | no (3.er intento de entradas U-Net sin mejora: cambio de estrategia) |
| 58 | PCA del campo GFS en t+3 y t+6 en el ridge | sobre ridge f1_2_3_6 | ridge solo −0,0121 / −0,0012 / −0,0043 / −0,0046 | no |
| 59 | Ridge original como fuente extra | sobre 51 | 0,50664 → 0,50664 (peso 0) | no |
| 60 | Ridges λ=0,1 y hasta t+12 como fuentes extra | sobre 51 | 0,50664 → 0,50673 | ruido, no |
| 61 | Pesos por banda de altitud (2/3/5 bandas) | sobre 51, `prueba_pesos_region.py` | 0,50664 → 0,50673 / 0,50656 / 0,50622 | no (mezcla saturada) |
| 62 | CSV de la receta 51 | `ajustar_final.py --nombre final_r6 --ridge f1_2_3_6` | `submission_final_r6.csv` válido; corr. ≥0,9994 con el de 42 | ok |
| 63 | Miembro LightGBM por celda (GFS t−2…t+6, PCA, clim. por celda) | `lgbm_celda.py`, solo: 0,4554 / 0,4501 / 0,4458 / 0,4169; en mezcla sobre 51 | 0,50664 → 0,50648 | no |
| 64 | **`ures_e45_dia` con 8 semillas (+5, 61, 97)** | sobre 51 (con 6 semillas: 0,50681) | 0,50664 → **0,50702** (0,5209 / 0,5067 / 0,4935) | **sí, mejor actual** |
| 65 | e45 también con 8 semillas | sobre 64 | 0,50702 → 0,50696 | no |
| 66 | CSV de la receta 64 | `ajustar_final.py --nombre final_r6d8 --ridge f1_2_3_6` | `submission_final_r6d8.csv` válido | respaldo |
| 67 | `ures_e45_dia` con 12 semillas (+3, 17, 29, 41) | sobre 64 | 0,50702 → 0,50715 (0,5213 / 0,5068 / 0,4934) | ruido (2/3 cortes); **CSV final: `final_r6d12/submission_final_r6d12.csv` (válido)** |

Nota sobre el GFS futuro: el GFS es un pronóstico; en el producto (Open-Meteo) y en `test.npz` las horas posteriores a la hora objetivo están disponibles. Solo se usan entradas GFS, nunca WRF, así que no hay fuga del objetivo.

**Mejor medido hasta ahora: 0,50715** (prom. semillas, media de may16/jun01/jun16; por corte 0,5213 / 0,5068 / 0,4934; CSV `final_r6d12`), frente a 0,50178 de la receta anterior.
