# Mezcla con el modelo orográfico y la U-Net de velocidad y dirección

Medido el 8 de diciembre. Métrica oficial (RMSE global por variable, horas cada 3 h), cortes `may16`, `jun01`, `jun16`.
Base de comparación: predicciones de validación de `final_r6d12` (0,50715). Los pesos de cada mezcla son no negativos,
por variable, y se ajustan dejando fuera el corte que se puntúa (`mezcla_fuentes.py`).

## Resultado

| Mezcla | may16 | jun01 | jun16 | Media | Δ |
|---|---|---|---|---|---|
| `final_r6d12` | 0,52126 | 0,50677 | 0,49341 | 0,50715 | — |
| + orográfico V2 (3 semillas) | 0,52427 | 0,50747 | 0,49680 | 0,50951 | +0,0024 |
| + `udv_e45` (2 semillas) | 0,52067 | 0,50953 | 0,49719 | 0,50913 | +0,0020 |
| + orográfico V2 + `udv_e45` (3 semillas) | 0,52320 | 0,50943 | 0,49951 | 0,51071 | +0,0036 |
| + orográfico V2 + `udv_e45` + `udv_oro` (2 semillas) | 0,52386 | 0,50991 | 0,49960 | 0,51112 | +0,0040 |

Pesos con los tres cortes (base, orográfico, `udv_e45`): RH 0,48 / 0,40 / 0,12; T 0,53 / 0,25 / 0,21; U 0,39 / 0,26 / 0,34; V 0,49 / 0,22 / 0,29.
Con `udv_oro` como cuarta fuente (base, orográfico, `udv_e45`, `udv_oro`): RH 0,48 / 0,38 / 0,12 / 0,02; T 0,51 / 0,12 / 0,18 / 0,19; U 0,38 / 0,19 / 0,27 / 0,16; V 0,48 / 0,15 / 0,22 / 0,15.

Las ganancias del orográfico y de `udv_e45` se acumulan. Falta medirlo sobre la mezcla con corrección de sesgo,
aplicando la corrección a la mezcla completa.

## Fuentes sueltas (score por corte)

| Fuente | may16 | jun01 | jun16 |
|---|---|---|---|
| Orográfico V2, promedio de 3 semillas (0, 37, 73) | 0,51450 | 0,49350 | 0,49155 |
| Orográfico V2, por semilla | 0,5039 / 0,5014 / 0,5038 | 0,4792 / 0,4739 / 0,4819 | 0,4799 / 0,4827 / 0,4816 |
| `udv_e45`, promedio de 3 semillas | 0,50371 | 0,49706 | 0,49499 |
| `udv_e45`, por semilla (0 / 37 / 73) | 0,4934 / 0,4889 / 0,4922 | 0,4831 / 0,4797 / 0,4791 | 0,4835 / 0,4845 / 0,4827 |
| `udv_e45` en `abr30_calibracion` (0 / 37) | 0,4786 / 0,4746 | | |
| `udv_oro`, promedio de 2 semillas | 0,50887 | 0,48886 | 0,49068 |
| `udv_oro`, por semilla (0 / 37) | 0,5006 / 0,4983 | 0,4761 / 0,4780 | 0,4839 / 0,4824 |

`udv_oro` (`orografico_dirvel.py`) es la arquitectura del orográfico V2 con la salida de velocidad y dirección de `x_dirvel.py`.

## Sobre la métrica del script orográfico

`score_3h` en `modelo_orografico_v2.py` calcula el RMSE con `mean(axis=(0, 1))`, es decir, por columna de la grilla, y luego promedia.
Eso da un score más alto que la métrica oficial: `final_r6d12` sale 0,51799 en vez de 0,50715, y la mezcla 0,52040 en vez de 0,5095.
La ganancia relativa (+0,0024) sí coincide con la medida aquí. Los pesos por variable no se ven afectados.

Las predicciones de test del orográfico se reproducen desde `modelo_orografico_v2_final.pt` (5 semillas, todo train) con `predict_v2`;
coinciden con `submission_v2_validado.csv` (diferencia máxima 0,003, salvo el recorte de RH a 1 en lugar de 0).

## Descartado

| Prueba | Script | Resultado |
|---|---|---|
| `udv_e45` con el GFS de t+1..t+3 como entrada | `dirvel_futuro.py fut` | suelto 0,4902 / 0,4821 / 0,4832; en la mezcla de tres +0,00001 |
| XGBoost por celda sobre el mismo residuo (52 variables, 40 % de las celdas) | `gbm_celda.py` | suelto 0,4534 / 0,4579 / 0,4174; la mezcla baja de 0,51071 a 0,51001 |
| U-Net e45 con salidas auxiliares: velocidad y dirección como extra, horas t−1 y t+1, promedio en bloques de 30 km | `unet_auxiliar.py` | semilla 0, may16 / jun01: 0,4858 / 0,4793, 0,4870 / 0,4791 y 0,4833 / 0,4694; por debajo de `udv_e45` (0,4934 / 0,4831) |
| Dirección normalizada a módulo 1 antes de multiplicar por la velocidad | `x_dirvel.py` | peor en todos los cortes (p. ej. jun01 0,4640 frente a 0,4791) |

## Cómo repetirlo

1. `train/modelo_orografico_v2.py` de la rama `model_piero` en `train/`.
2. `python train/orografico_replica.py <corte> <semilla>` para los tres cortes y las semillas 0, 37, 73.
3. `python train/gpu_estudio/x_dirvel.py <corte> <semilla>` y, si se quiere la cuarta fuente, `python train/gpu_estudio/orografico_dirvel.py <corte> <semilla>`.
4. Predicciones de la mezcla base en `predicciones_wilson/<corte>.pt` (`indices`, `pred`).
5. `python train/gpu_estudio/mezcla_fuentes.py udv_oro`.

Para test: `python train/gpu_estudio/dirvel_final.py todo <semilla>` ajusta con todo train y guarda `udv_test/test_<semilla>.npy`.
