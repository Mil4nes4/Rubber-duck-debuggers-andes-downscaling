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
| 68 | Modelo de secuencia diaria (`unet_secuencia.py`): día WRF completo, pesos compartidos entre horas, conv. temporal k=3 | piloto abr30, semilla 0, `useq_e45` | 0,4618 (frente a 0,4702 de `ures_e45_dia`) | base de la familia; subajusta (pérdida de ajuste 0,297 frente a 0,249) |
| 69 | Secuencia con 60 épocas / lote de 2 días | `useq_e60`, `useq_e45_b2`, semilla 0 | 0,4618 → 0,4610 / 0,4629 | no |
| 70 | Secuencia con cuadros GFS de contexto después de las 23 UTC | `useq_e45_d3` (+3 h), `_d6` (+6 h), `_a3d3` (−3/+3 h), semilla 0 | 0,4618 → 0,4694 / 0,4648 / 0,4660 | sí: `_d3`; prom. de 3 semillas en abr30 0,4758 (frente a 0,4791 de `_dia`) |
| 71 | `useq_e45_d3` (3 semillas) como miembro de la mezcla | sobre 67 | 0,50715 → **0,50766** (0,5214 / 0,5073 / 0,4943) | sí (3/3 cortes), ganancia pequeña |
| 72 | Pseudo-etiquetas (`pseudo_etiquetas.py`): alumno `ures_e45_ps` con train + predicción del maestro en el tramo | piloto abr30, 3 semillas | una semilla 0,4744 → 0,4854; prom. 3 semillas 0,4842 → 0,4871; maestro 0,4881 | el alumno reproduce al maestro sin superarlo; falta medir en mezcla |
| 73 | Diagnóstico: oráculo que quita el sesgo medio del día (mezcla 67) | por dominio (4 números/día) y por celda | dominio: +0,005 a +0,015; por celda: 0,565 / 0,588 / 0,579 / 0,586 | el error restante es sobre todo el «tipo de día» del WRF |
| 74 | Diagnóstico: predecir el sesgo diario del dominio con agregados GFS (hoy, ayer, medias de 3/7/15 días), ridge dejando un tramo fuera | 60 días fuera de muestra | R² entre −3 y +0,09 en las 4 variables | no predecible con el GFS: límite de información |
| 75 | Alumno `ures_e45_ps` (3 semillas, 3 cortes) como miembro de la mezcla | sobre 67 y sobre 71 | 0,50715 → 0,50715; 0,50766 → 0,50766 (peso 0 en las 4 variables) | no: no aporta información nueva |
| 76 | `useq_e45_d3` con 5 semillas (+11, 23) | sobre 71 | 0,50766 → **0,50781** (0,5214 / 0,5075 / 0,4945) | sí (3/3 cortes) |
| 77 | Búsqueda aleatoria de hiperparámetros de `useq_e45_d3` (`busqueda_hp.py`): 12 pruebas, semillas 0 y 37, tramo abr30 | ancho, dropout, wd, mixup, EMA, épocas, lr, contexto, k temporal, días por lote | base 0,4736; mejor prueba 0,4746 (+0,0010); con 35 épocas −0,004 a −0,010 | no: ninguna supera el umbral de +0,003; detalle en `results/busqueda_hp_useq_e45_d3.csv` |
| 78 | CSV de la receta 76 (`ajustar_final_fable.py --nombre final_fable_s5`) | 5 semillas de `useq_e45_d3` con todo train | `submission_final_fable_s5.csv` válido | respaldo (validación 0,50781) |
| 79 | Diagnóstico de adelanto (`diagnostico_adelanto.py`, `adelanto_fuentes.py`): cada fuente ajustada hasta un corte predice tramos posteriores | sin reajustar; 7 fuentes | la mezcla cae de 0,509 / 0,497 (adelanto 0–2 sem.) a 0,474 / 0,463 (2–4 sem.) y a 0,426 (4–6 sem.); todas las fuentes caen parecido | hallazgo: el test llega a 5 semanas y nuestra validación solo cubre 2 |
| 80 | La caída por adelanto es un sesgo lento por celda y hora (`analisis_adelanto.py`, `analisis_persistencia.py`) | oráculo que quita ese sesgo; persistencia entre quincenas | modelo de abr30 en jun16: 0,300 → 0,472 sin el sesgo; correlación del sesgo de un mismo modelo entre quincenas 0,5–0,9; entre fuentes 0,6–0,97 | el patrón es común a las fuentes, suave en el espacio y persistente |
| 81 | Cambiar pesos de la mezcla según el adelanto | pesos oráculo en el propio tramo | +0,001 a +0,013 como techo; con pesos de otros tramos, −0,001 a −0,006 | no |
| 82 | Predecir el sesgo lento con el desplazamiento del GFS del tramo (`analisis_sesgo_gfs.py`) o con el sesgo de otro corte | regresión por hora; corrección cruzada | correlación 0,0–0,4; scores sin cambio o peores | no: no se deduce del GFS ni de la tendencia previa |
| 83 | Corrección con el sesgo de las últimas 2 semanas de ajuste, dentro de muestra (`sesgo_reciente.py`) | sobre 76, factor 0,25–0,5 | 0,50781 → **0,50879** (x0,25; 0,5230 / 0,5082 / 0,4952); con adelanto de 2–4 sem. 0,4686 → 0,4698 | sí (3/3 cortes), pequeña; CSV `submission_final_fable_s5_sesgo04.csv` válido |
| 84 | Combinar la mezcla con la del corte anterior corregida por su sesgo medido (`analisis_combinar_anterior.py`, `analisis_adelanto2.py`) | pesos 0,2–0,5 | 0,5097 → 0,5101 como máximo | no |
| 85 | Variantes de entrenamiento frente al adelanto (`diagnostico_adelanto_variantes.py`): peso exponencial, ×4, dropout 0,35, RMSE, sin mixup, sin residuo, diaria, secuencia, pseudo-etiquetas | modelos de abr30 en may16 / jun01 / jun16 | todas 0,39–0,40 / 0,34–0,36 / 0,29–0,31; sin residuo 0,37 / 0,30 / 0,24 | ninguna opción aguanta mejor; solo el residuo sobre GFS ayuda |
| 86 | U-Net con código de régimen por quincena (`unet_regimen.py`, `ures_e45_reg14`) | piloto semilla 0, abr30 y may16 | 0,4737 → 0,4734; 0,4894 → 0,4884 | no: la red casi no usa el código (dentro de muestra +0,006) |
| 87 | Amortiguar la corrección de la mezcla hacia «climatología + anomalía GFS» con adelanto (`analisis_amortiguar.py`) | alfa 0,7–0,95; parte lenta beta 0,15–0,5 | sin mejora consistente (±0,001); la propia base cae de 0,34 a 0,23 con adelanto | no: la relación media WRF−GFS también deriva |
| 88 | ¿`sample_submission.csv` trae información del test? | comparación con la climatología horaria de train | idéntico (dif. RMS 0,003) | no hay fuga ni información extra |
| 89 | Sesgo reciente por ajuste cruzado (`sesgo_cruzado.py`): `ures_e45` ajustada sin los días pares / impares de las últimas 2 semanas; sesgo fuera de muestra por celda y hora restado a la mezcla | sobre 76, factor 0,15–0,5 | 0,50781 → **0,50981** (x0,35; 0,5236 / 0,5085 / 0,4973); x0,25 da 0,50969 | sí (3/3 cortes); mejor que el sesgo dentro de muestra (#83) |
| 90 | CSV de la receta 89 con todo train (`sesgo_cruzado.py --generar --corte todo`, `corregir_sesgo_cruzado_final.py --factor 0.3`) | sesgo medido en 17–30 jun | `submission_final_fable_s5_cruzado03.csv` válido | **CSV final** |
| 91 | Recencia exponencial de 30 días en las U-Net, medida en los cortes de junio (propuesta del equipo; `unet_recencia.py`) | `ures_e45_exp30` y `ures_e45_dia_exp30`, semillas 0/37/73, jun01 y jun16 | prom. de 3 semillas: e45 0,4911 → 0,4913 (jun01) y 0,4923 → 0,4894 (jun16); dia 0,4825 → 0,4825 y 0,4849 → 0,4856 | no: sin ganancia en e45 (0/3 semillas en jun16) y dentro del ruido en dia |
| 92 | Contraer U y V de la mezcla hacia la climatología horaria por celda (propuesta del equipo; `prueba_contraer_viento.py`) | f = 0,95 / 0,9 / 0,85 / 0,8 sobre la mezcla con sesgo cruzado | 0,50979 → 0,50943 / 0,50847 / 0,50692 / 0,50477; con f de origen móvil 0,50915; f óptimo en cada tramo 0,89–1,11; con adelanto, entre −0,007 y +0,005 | no: la mezcla ya tiene la amplitud bien calibrada (el ridge solo no) |
| 93 | Quitar ruido al sesgo cruzado (`prueba_sesgo_suavizado.py`): suavizado espacial, entre horas, parte fija por celda, factores por variable | sobre 89 | 0,50979 → 0,5096 como máximo; con adelanto 0,4698 → 0,4695 | no: el estimador crudo con factor 0,3 es el mejor |
| 94 | Sesgo cruzado ponderado por cercanía al corte (`prueba_sesgo_ponderado.py`) | vida media 3 / 5 / 8 días; solo últimos 7 días | 0,50979 → 0,50918 / 0,50962 / 0,50976 / 0,50827 | no |
| 95 | Sesgo cruzado con 28 días en vez de 14 (`sesgo_cruzado.py --dias 28`) | 6 ajustes de `ures_e45` | 0,50981 → 0,50912 (x0,35) | no: 14 días es mejor |
| 96 | Pesos de importancia hacia el periodo objetivo por parecido del GFS (`unet_peso_test.py`) | clasificador logístico sobre 12 CP del GFS | los pesos salen como un escalón por mes (último mes ×5–7); equivale a la recencia de #85 y #91 | no se entrenó: misma idea ya descartada |
| 97 | Recencia exponencial en el ridge f1_2_3_6 (propuesta del equipo; `ridge_recencia.py`): mínimos cuadrados ponderados, vida media 20 / 30 / 45 / 60 días | ridge solo, en la mezcla sobre 76 y sobre 89 (`sesgo_cruzado_ridge.py`) | ridge solo con 30 d: +0,0055 / +0,0108 / +0,0064 / +0,0098 (abr30 / 3 cortes); mezcla sin sesgo 0,50781 → 0,50898 / 0,50880 / 0,50855 / 0,50839; con sesgo cruzado 0,50981 → 0,5101 (20 y 30 d) / 0,50995 (60 d); por corte con 30 d y factor 0,25: +0,0009 / −0,0001 / +0,0003 | no: se solapa con la corrección de sesgo; +0,0003 queda dentro del ruido (1/3 cortes) |
| 98 | Ridge con recencia a 2–6 semanas del ajuste (`ridge_recencia_adelanto.py`) | ajuste en abr30 / may16 / jun01 y predicción de tramos posteriores; sin peso → 20 / 30 / 60 d | abr30→jun01 0,2521 → 0,2388 / 0,2471 / 0,2518; may16→jun01 0,3644 → 0,3537 / 0,3643 / 0,3686; may16→jun16 0,3483 → 0,3481 / 0,3534 / 0,3538; jun01→jun16 0,4061 → 0,4102 / 0,4126 / 0,4117 | la ganancia de la recencia no se mantiene con adelanto (20 d empeora); la caída del ridge por quincena se frena en junio (0,109 / 0,103 / 0,035) |
| 99 | U-Net apilada sobre el ridge (`unet_apilado.py`, `ures_e45_st`): predice WRF − ridge f1_2_3_6 y recibe el ridge como 4 canales; ridge fuera de pliegue (6 bloques de días) en el ajuste | semillas 0/37/73 frente a `ures_e45`, por semilla | abr30 0,4787 / 0,4770 / 0,4801 frente a 0,4737 / 0,4752 / 0,4744; may16 0,4840 / 0,4877 / 0,4862 frente a 0,4894 / 0,4828 / 0,4870; jun01 0,4629 / 0,4570 / 0,4559 frente a 0,4798 / 0,4684 / 0,4736; jun16 0,4675 / 0,4711 / 0,4731 frente a 0,4825 / 0,4785 / 0,4809 | sola es peor en jun01 y jun16: hereda la deriva del ridge (RH) |
| 100 | `ures_e45_st` (3 semillas) como miembro de la mezcla (`sesgo_cruzado_miembros.py`) | sobre 76 y sobre 89 con factor 0,3 | sin sesgo 0,50781 → 0,50851 (0,5233 / 0,5067 / 0,4954); con sesgo 0,50977 → 0,51015 (+0,0018 / −0,0013 / +0,0006) | dudosa: +0,0004 de media, 2/3 cortes; pendiente de decidir junto con `udv_e45` |
| 101 | **Miembro de velocidad y dirección del equipo** (`x_dirvel.py`; módulo `unet_dirvel.py`, `udv_e45`): `ures_e45` con 5 salidas (RH y T residuales, anomalía de velocidad, vector de dirección), sin autocast | por semilla (0 / 37 / 73) frente a `ures_e45`; mezcla sobre 89 con factor 0,3 | abr30 0,4784 / 0,4748 / 0,4782 frente a 0,4737 / 0,4752 / 0,4744; may16 0,4935 / 0,4889 / 0,4923 frente a 0,4894 / 0,4828 / 0,4870; jun01 0,4831 / 0,4796 / 0,4790 frente a 0,4798 / 0,4684 / 0,4736; jun16 0,4836 / 0,4846 / 0,4826 frente a 0,4825 / 0,4785 / 0,4809. Mezcla 0,50977 → 0,51119 (3 semillas) → **0,51129** (5 semillas; 0,5233 / 0,5107 / 0,4999) | **sí** (gana en jun01 y jun16, empata en may16) |
| 102 | `ures_e45_st` junto a `udv_e45` | sobre 101 con 3 semillas | 0,51119 → 0,51123 (+0,0015 / −0,0017 / +0,0003) | no: descartada la U-Net apilada |
| 103 | ¿La mejora de 101 viene de quitar el autocast? (`unet_fp32.py`) | `ures_e45` y `ures_e45_dia` sin autocast, corte jun01 | e45 semilla 37: 0,4684 → 0,4693 (udv 0,4796); dia semilla 0: 0,4641 → 0,4667 | no: la mejora viene de la salida de velocidad y dirección |
| 104 | CSV de la receta 101 (`ajustar_final_apilado.py --nombre final_fable_udv`, `corregir_sesgo_cruzado_final.py --factor 0.3`) | `udv_e45` con 5 semillas y todo train | `submission_final_fable_udv_cruzado03.csv` válido (646 800 filas) | respaldo (validación 0,51129) |
| 105 | **Modelo orográfico V2 del equipo como fuente** (`train/modelo_orografico_v2.py` de la rama `model_piero`; `orografico_fuente.py`, `oro_v2`) | reentrenado en los 4 tramos, semillas 0 / 37 / 73; mezcla sobre 101 con factor 0,3 | por semilla: abr30 0,4667 / 0,4687 / 0,4673; may16 0,5041 / 0,5017 / 0,5030; jun01 0,4780 / 0,4748 / 0,4813; jun16 0,4797 / 0,4824 / 0,4805. Mezcla 0,51129 → **0,51224** (0,5241 / 0,5117 / 0,5009) | **sí** (3/3 cortes) |
| 106 | CSV de la receta 105 (`ajustar_final_apilado.py --nombre final_fable_udv_oro ... oro_v2=0,17,37,73,101`) | para test se usa el modelo orográfico ya ajustado con todo train por su autor (5 semillas), sin reentrenar | `submission_final_fable_udv_oro_cruzado03.csv` válido (646 800 filas) | respaldo (validación 0,51224) |
| 107 | **`udv_oro` del equipo como fuente** (`orografico_dirvel.py`: arquitectura orográfica V2 con salida de velocidad y dirección; entrenado en otra máquina, importado y verificado con `importar_udv_oro.py`) | 4 tramos, semillas 0 / 37 / 73; mezcla sobre 105 con factor 0,3 | por semilla: abr30 0,4781 / 0,4737 / 0,4747; may16 0,5006 / 0,4983 / 0,5011; jun01 0,4761 / 0,4780 / 0,4802; jun16 0,4839 / 0,4824 / 0,4833. Mezcla 0,51224 → **0,51304** (0,5254 / 0,5124 / 0,5013) | **sí** (3/3 cortes) |
| 108 | Salida de velocidad y dirección sobre el miembro diario (`unet_dirvel.py --variante udv_e45_dia`) | semillas 0 / 37 / 73 frente a `ures_e45_dia`; mezcla sobre 105 y sobre 107 | por semilla: abr30 0,4748 / 0,4744 / 0,4763 frente a 0,4702 / 0,4649 / 0,4711; may16 0,4985 / 0,4975 / 0,4954 frente a 0,4963 / 0,4957 / 0,4907; jun01 0,4686 / 0,4723 / 0,4715 frente a 0,4641 / 0,4681 / 0,4616; jun16 0,4740 / 0,4771 / 0,4731 frente a 0,4740 / 0,4738 / 0,4718. Mezcla sobre 105: 0,51224 → 0,51229 (+0,0009 / +0,0002 / −0,0009); sobre 107: 0,51304 → 0,51300 | no: mejora suelta, pero no aporta a la mezcla |
| 109 | CSV de la receta 107 (`ajustar_final_apilado.py --nombre final_equipo_udv_oro ... udv_oro=0,37,73,11,23`, `corregir_sesgo_cruzado_final.py --factor 0.3`) | `udv_oro` de test: 5 semillas ajustadas con todo train por el equipo; el checkpoint reconstruido reproduce sus predicciones de test (dif. media 0,0003, máxima 0,012 en RH) | `submission_final_equipo_udv_oro_cruzado03.csv` válido (646 800 filas) | **CSV final** |
| 110 | Auditoría de la mezcla #107 (`auditoria_mezcla_final.py`, `auditoria_dias.py`): error por variable, hora, día y fuente | solo lectura de predicciones guardadas | RMSE/REF 0,34 (RH) / 0,39 (T) / 0,57 (U) / 0,68 (V): el viento es el 63 % del error; V a las 18–21 UTC llega a 0,71–0,84; a las 00 UTC el error es 0,10–0,20 (el WRF se reinicia cada día desde el GFS); los 5 peores días de 44 aportan el 18 % del MSE (18–20 jun: score diario 0,31–0,42); residuos de las 7 U-Net correlacionados 0,90–0,98 | diagnóstico: la mezcla de U-Net está saturada; las 00 UTC tienen estructura propia sin explotar |
| 111 | Factor de la corrección de sesgo según el día de adelanto dentro del tramo | f = 0 … 1 en los días 0–3 / 3–7 / 7–11 / 11–16 | mejor f: 0,45 / 0,3 / 0,45 / 0,15, sin tendencia; ganancia máxima +0,0002 | no: se mantiene 0,3 uniforme |
| 112 | Persistencia del residuo diario por celda (para arrastrar el error del último día de train) | correlación entre el día d y el d+k | k=1: 0,05–0,40; k=2: −0,10 a +0,19; k=3: negativa | no: el test empieza 2 días después del último día de train |
| 113 | **Especialista de las 00 UTC** (`especialista_00utc.py`): ridge por celda solo con las 00 UTC; entradas: GFS interpolado y las 4 variables en los 9 nodos GFS más cercanos; configuración elegida en abr30; se mezcla con la mezcla #107 solo en las filas de las 00 UTC con peso por variable de origen móvil | sobre 107; con 24 CP en vez de nodos: +0,00067; con nodos: +0,00096; con nodos y sin tocar RH: +0,00077 | 0,51304 → **0,51381** (0,5262 / 0,5135 / 0,5019), RH sin tocar; a las 00 UTC el RMSE/REF de T/U/V baja de 0,13 / 0,10 / 0,12 a 0,09 / 0,06 / 0,06 | sí (3/3 cortes), sin GPU |
| 114 | El especialista con 2–8 semanas de adelanto (`especialista_00utc_adelanto.py`) | ajuste hasta abr30 / may16 / jun01 y predicción de tramos posteriores | T/U/V: 0,09 / 0,06 / 0,06 → 0,10–0,12 / 0,06–0,08 / 0,06–0,10 (sigue por debajo de la mezcla); RH: 0,14–0,19 → 0,21–0,30 | T/U/V estables; RH deriva, por eso se deja fuera (`--tope 0 1 1 1`) |
| 115 | CSV de la receta 113 (`especialista_00utc.py --nombre final_equipo_udv_oro --tope 0 1 1 1`) | especialista ajustado con las 134 filas 00 UTC de train; pesos finales T 0,955 / U 0,908 / V 0,949 | `submission_final_equipo_udv_oro_cruzado03_h00.csv` válido (646 800 filas; solo cambian las 80 850 filas de las 00 UTC) | **CSV candidato** (validación 0,51381) |
| 116 | RH a las 00 UTC con otro objetivo en el especialista (`especialista_00utc_rh.py`): presión de vapor o punto de rocío, convertidos a RH con la T predicha; también la presión de vapor GFS como entrada | RMSE/REF de RH a las 00, configuración elegida en abr30 | sin adelanto (3 cortes): RH directo 0,1689; +e 0,1701; presión de vapor 0,1683; punto de rocío 0,1692; con 2–8 semanas de adelanto: 0,2470 / 0,2435 / 0,2392 / 0,2292 | no: ninguna quita la deriva de RH |
| 117 | RH a las 00 UTC con el especialista ajustado solo con los últimos 21–60 días (`especialista_00utc_rh_reciente.py`) | frente a todo el historial | sin adelanto 0,1674 → 0,160–0,164; con adelanto 0,248 → 0,230–0,246 | no: sigue derivando |
| 118 | Ridge por hora con nodos GFS vecinos en t, 00 UTC y t+3, como fuente extra a las 03 UTC (`especialista_hora.py`) | peso por variable de origen móvil sobre 107 | +0,00017 / −0,00061 / −0,00021 (media −0,00022); el ridge solo queda en 0,32–0,38 / 0,38–0,45 / 0,61–0,68 / 0,56–0,72 frente a 0,29–0,33 / 0,35–0,39 / 0,58–0,60 / 0,55–0,63 de la mezcla | no: a las 3 h de corrida el WRF ya no es una función lineal del GFS; no se probó a las 06 |
| 119 | Factor del sesgo cruzado por hora y variable, por variable o por hora, de origen móvil (`prueba_sesgo_por_hora.py`) | encogido a mitad de camino del 0,3 | +0,00017 / +0,00009 / −0,00085 (jun01 y jun16) | no: ruido, salvo RH a las 00 UTC (#120) |
| 120 | **Factor 0,8 del sesgo cruzado solo para RH a las 00 UTC** (`prueba_rh00_factor.py`): a esa hora el error de RH es casi todo sesgo lento (factor óptimo 0,95 / 1,06 / 0,77 en los tres cortes) | sobre 107; f = 0,5 … 1,0 | +0,00010 / +0,00018 / +0,00016 (media +0,00015); RH a las 00: 0,146 / 0,196 / 0,168 → 0,139 / 0,186 / 0,158; cualquier f entre 0,5 y 1 mejora los 3 cortes | sí, pequeña (3/3); con 113: **0,51396**; CSV `submission_final_equipo_udv_oro_cruzado03_h00_rh08.csv` válido |
| 121 | Especialistas por variable sobre `udv_oro` (`unet_dirvel_especialistas.py`): pérdida solo en viento (`udv_oro_w`), solo en RH y T (`udv_oro_rt`), solo viento más un término sobre U y V reconstruidos (`udv_oro_wuv`) | piloto abr30, semilla 0, frente a `udv_oro` (reentrenado aquí como `udv_oro_base`: reproduce exacto 0,4781) | U / V: base 1,643 / 1,485; solo viento 1,631 / 1,479; con término U,V 1,664 / 1,500. RH / T: base 8,48 / 0,885; solo RH y T 8,61 / 0,884 | solo viento: seguir; los otros dos: no |
| 122 | **`udv_oro_w` (solo viento, 3 semillas, 4 tramos) como miembro de la mezcla**, sin peso en RH ni T (`mascara_viento.py`, `auditoria_especialistas.py`, `medir_receta_final.py`) | sobre 120 (receta completa) | 0,51396 → **0,51442** (0,52633 / 0,51469 / 0,50225; +0,00009 / +0,00106 / +0,00023); por semilla la mejora en U y V frente a `udv_oro` va de 0 a 2 % | sí (3/3 cortes), pequeña |
| 123 | CSV de la receta 122 (`entrenar_finales.py --variante udv_oro_w`, `ajustar_final_especialistas.py --nombre final_equipo_w`, sesgo ×0,3, especialista de las 00 UTC, RH a las 00 con factor 0,8) | `udv_oro_w` con 5 semillas y todo train; pesos finales en U / V: `udv_oro_w` 0,295 / 0,210 | `final_equipo_w/submission_final_equipo_w_cruzado03_h00_rh08.csv` válido (646 800 filas); frente al CSV de 120 solo cambian U y V (corr. 0,9995 / 0,9997) | **CSV candidato** (validación 0,51442) |
| 124 | `udv_e45_w` (solo viento sobre la U-Net `udv_e45`, 3 semillas, 4 tramos) como miembro extra de la mezcla, sin peso en RH ni T (`auditoria_especialistas.py`, `medir_receta_final.py`) | sobre 122 (receta completa) | piloto abr30 s0 U / V 1,620 / 1,471 frente a `udv_e45` 1,628 / 1,488; en la mezcla 0,51442 → 0,51445 (0,52639 / 0,51483 / 0,50214; +0,00006 / +0,00014 / −0,00011) | no: diferencia dentro del ruido (2/3 cortes, empeora jun16); no se entrena ni se genera CSV |
| 125 | **Ridge físico de Piero** (rama `model_piero`, `tools/ridge_fisico.py`, commit 9319330: f1_2_3_6 + viento, tendencias, brisa, advección e inversión) **como ridge de la mezcla** en lugar de f1_2_3_6 (`ridge_fisico_piero.py`, `ridge_fisico_mezcla.py`, `auditoria_ridge_fisico.py`, `medir_receta_final.py`) | sobre 122 (receta completa; pesos del símplex reajustados, sesgo cruzado sin recalcular) | ridge solo: abr30 +0,00166, may16 +0,00427, jun01 +0,00474, jun16 +0,00435 (reproduce la bitácora de Piero: may16 0,47122); mezcla 0,51442 → **0,51474** (0,52668 / 0,51516 / 0,50236; +0,00035 / +0,00047 / +0,00011) | sí (3/3 cortes) |
| 126 | CSV de la receta 125 (`ajustar_final_ridge_fisico.py --nombre final_equipo_wf --ridge f1_2_3_6_fisico`, sesgo ×0,3, especialista de las 00 UTC con `aud_fis.pt`, RH a las 00 ×0,8) | mismos miembros y semillas que 123; peso del ridge 0,136 / 0,199 / 0,120 / 0,127 | `final_equipo_wf/submission_final_equipo_wf_cruzado03_h00_rh08.csv` válido (646 800 filas, ids del sample, sin nulos, RH 0–100); frente al CSV de 123 dif. RMS/REF 0,008 / 0,014 / 0,013 / 0,014, corr. ≥ 0,9999 | **CSV definitivo** (validación 0,51474) |

Nota sobre el GFS futuro: el GFS es un pronóstico; en el producto (Open-Meteo) y en `test.npz` las horas posteriores a la hora objetivo están disponibles. Solo se usan entradas GFS, nunca WRF, así que no hay fuga del objetivo.

**Mejor medido hasta ahora: 0,51474** (prom. semillas, media de may16/jun01/jun16; por corte 0,52668 / 0,51516 / 0,50236; CSV `final_equipo_wf/submission_final_equipo_wf_cruzado03_h00_rh08.csv`, con el ridge físico de Piero). Antes 0,51442 (`final_equipo_w/..._cruzado03_h00_rh08.csv`). Pasos previos: 0,51304 (`final_equipo_udv_oro/..._cruzado03.csv`), 0,51381 (`..._cruzado03_h00.csv`), 0,51396 (`..._cruzado03_h00_rh08.csv`). Envíos medidos en Kaggle: `final_r6d12` (0,50715 local) 0,51147; `final_fable_s5_sesgo04` (0,50879 local) 0,51253.
