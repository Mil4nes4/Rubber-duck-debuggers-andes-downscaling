# Evaluación del starter y sus mejoras

El baseline de la organización es el starter completo de 25 épocas. Según el registro del equipo, la fila `submission_baseline_cnn.csv` obtuvo 0,42782 en el leaderboard público sobre el test de julio y agosto. La comparación de este estudio es local y usa la referencia climatológica oficial. La brecha con Kaggle puede reflejar el periodo, el subconjunto de horas, los datos de ajuste y la regla de selección de pesos. La lineal C histórica y el starter local de dos épocas pertenecen a evaluaciones anteriores.

## Protocolo

Se ajusta cada modelo con datos previos al corte y se evalúa en el tramo siguiente. Los cortes comienzan el 16 de mayo, 1 de junio y 16 de junio de 2024. El starter conserva la arquitectura de 64 canales, ventanas t-2, t-1 y t, climatología horaria y MSE de anomalías normalizadas. Se conserva AdamW, OneCycleLR y el tamaño de lote. El checkpoint corresponde a la última de 25 épocas, sin inspección de la validación durante el entrenamiento. La semilla 0 replica la del notebook. Las otras dos semillas se comparan de forma pareada.

Cada ablación cambia un elemento del starter. Los rezagos t-6, t-12 y t-24 se prueban por separado. Los rasgos derivados son gradientes espaciales por variable y rapidez del viento en t. La RMSE se calcula por variable en cada lote usando unidades físicas y la referencia oficial. El recorte de RH se evalúa sobre las predicciones de la CNN ya entrenada. Para EMA se usa el promedio acumulado hasta la última actualización. Se incluye una prueba de ponderación doble para mayo y junio.

La lineal C adaptada se incorpora al ensamble con pesos fijos de 75 % para la CNN y 25 % para la lineal. Los pesos se fijaron sin usar scores externos. La lineal usa RH acotada a [0,100]. La perturbación estacional enfría el GFS 1,5 K y reduce RH en 8 puntos, también en los rezagos. Se conserva el WRF observado para medir sensibilidad a la entrada.

## Resultados

El score es 1 menos el promedio de RMSE por variable dividido entre su referencia oficial. Cada fila con media de los tres cortes usa las semillas disponibles en común. Las deltas de las ablaciones y ensambles se calculan contra las réplicas correspondientes del starter. Se usa el subconjunto cada 3 h para la comparación principal porque coincide con el horario de Kaggle.

| Modelo | Corte | Semillas | Score | Score cada 3 h | Δ starter cada 3 h | RMSE RH | T | U | V | Score desfase | Δ desfase | Desfase cada 3 h | Δ desfase cada 3 h |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| starter | may16 | 3 | 0.4439 | 0.4577 | +0.0000 | 10.248 | 0.971 | 1.684 | 1.506 | 0.3533 | -0.0906 | 0.3665 | -0.0912 |
| starter | jun01 | 3 | 0.4242 | 0.4334 | +0.0000 | 10.366 | 1.023 | 1.735 | 1.568 | 0.3084 | -0.1158 | 0.3188 | -0.1146 |
| starter | jun16 | 3 | 0.4259 | 0.4354 | +0.0000 | 9.991 | 0.995 | 1.727 | 1.619 | 0.2780 | -0.1479 | 0.2894 | -0.1459 |
| starter | media cortes | 3 | 0.4313 | 0.4422 | +0.0000 | 10.202 | 0.996 | 1.715 | 1.565 | 0.3132 | -0.1181 | 0.3249 | -0.1173 |
| lineal | may16 | 0 | 0.4408 | 0.4583 | +0.0006 | 10.495 | 0.902 | 1.742 | 1.535 | 0.2129 | -0.2279 | 0.2300 | -0.2283 |
| lineal | jun01 | 0 | 0.4114 | 0.4271 | -0.0063 | 10.628 | 0.994 | 1.773 | 1.653 | 0.1435 | -0.2679 | 0.1588 | -0.2684 |
| lineal | jun16 | 0 | 0.4234 | 0.4330 | -0.0023 | 9.882 | 0.935 | 1.771 | 1.675 | 0.2252 | -0.1982 | 0.2305 | -0.2026 |
| lineal | media cortes | 0 | 0.4252 | 0.4395 | -0.0027 | 10.335 | 0.944 | 1.762 | 1.621 | 0.1939 | -0.2314 | 0.2064 | -0.2331 |
| hora_onehot | may16 | 3 | 0.4461 | 0.4628 | +0.0051 | 10.217 | 0.963 | 1.684 | 1.497 | 0.3579 | -0.0882 | 0.3762 | -0.0866 |
| hora_onehot | jun01 | 3 | 0.4204 | 0.4331 | -0.0004 | 10.424 | 1.043 | 1.748 | 1.565 | 0.3062 | -0.1142 | 0.3203 | -0.1127 |
| hora_onehot | jun16 | 3 | 0.4284 | 0.4394 | +0.0041 | 9.849 | 0.986 | 1.724 | 1.622 | 0.2834 | -0.1449 | 0.2964 | -0.1430 |
| hora_onehot | media cortes | 3 | 0.4316 | 0.4451 | +0.0029 | 10.163 | 0.998 | 1.719 | 1.561 | 0.3158 | -0.1158 | 0.3310 | -0.1141 |
| t6 | may16 | 3 | 0.4401 | 0.4552 | -0.0025 | 10.483 | 0.990 | 1.682 | 1.501 | 0.3680 | -0.0721 | 0.3824 | -0.0728 |
| t6 | jun01 | 3 | 0.4170 | 0.4248 | -0.0086 | 10.310 | 1.060 | 1.750 | 1.584 | 0.3214 | -0.0956 | 0.3325 | -0.0923 |
| t6 | jun16 | 3 | 0.4212 | 0.4303 | -0.0050 | 9.953 | 1.006 | 1.741 | 1.640 | 0.2926 | -0.1286 | 0.3036 | -0.1267 |
| t6 | media cortes | 3 | 0.4261 | 0.4368 | -0.0054 | 10.249 | 1.019 | 1.724 | 1.575 | 0.3273 | -0.0988 | 0.3395 | -0.0973 |
| t12 | may16 | 3 | 0.4352 | 0.4497 | -0.0080 | 10.313 | 1.036 | 1.663 | 1.524 | 0.3771 | -0.0580 | 0.3915 | -0.0582 |
| t12 | jun01 | 3 | 0.4062 | 0.4164 | -0.0170 | 10.616 | 1.109 | 1.749 | 1.600 | 0.3293 | -0.0769 | 0.3407 | -0.0757 |
| t12 | jun16 | 3 | 0.4206 | 0.4309 | -0.0045 | 9.735 | 1.028 | 1.740 | 1.641 | 0.3050 | -0.1156 | 0.3168 | -0.1141 |
| t12 | media cortes | 3 | 0.4206 | 0.4323 | -0.0098 | 10.221 | 1.057 | 1.718 | 1.588 | 0.3372 | -0.0835 | 0.3497 | -0.0827 |
| t24 | may16 | 3 | 0.4288 | 0.4436 | -0.0141 | 10.728 | 1.047 | 1.697 | 1.506 | 0.3496 | -0.0792 | 0.3636 | -0.0800 |
| t24 | jun01 | 3 | 0.4085 | 0.4186 | -0.0148 | 10.950 | 1.078 | 1.743 | 1.589 | 0.3259 | -0.0826 | 0.3378 | -0.0808 |
| t24 | jun16 | 3 | 0.4203 | 0.4295 | -0.0059 | 10.105 | 1.014 | 1.742 | 1.625 | 0.2960 | -0.1244 | 0.3067 | -0.1228 |
| t24 | media cortes | 3 | 0.4192 | 0.4305 | -0.0116 | 10.594 | 1.046 | 1.727 | 1.573 | 0.3238 | -0.0954 | 0.3360 | -0.0945 |
| gfs_derivados | may16 | 3 | 0.4372 | 0.4510 | -0.0067 | 10.481 | 0.992 | 1.691 | 1.516 | 0.3815 | -0.0557 | 0.3944 | -0.0566 |
| gfs_derivados | jun01 | 3 | 0.4188 | 0.4256 | -0.0078 | 10.328 | 1.046 | 1.752 | 1.579 | 0.3180 | -0.1009 | 0.3259 | -0.0997 |
| gfs_derivados | jun16 | 3 | 0.4235 | 0.4327 | -0.0027 | 9.846 | 1.005 | 1.737 | 1.634 | 0.2886 | -0.1349 | 0.2998 | -0.1329 |
| gfs_derivados | media cortes | 3 | 0.4265 | 0.4364 | -0.0057 | 10.218 | 1.014 | 1.727 | 1.576 | 0.3293 | -0.0972 | 0.3400 | -0.0964 |
| perdida_rmse | may16 | 3 | 0.4429 | 0.4578 | +0.0001 | 10.407 | 0.983 | 1.667 | 1.502 | 0.3660 | -0.0770 | 0.3795 | -0.0783 |
| perdida_rmse | jun01 | 3 | 0.4243 | 0.4336 | +0.0002 | 10.418 | 1.022 | 1.731 | 1.567 | 0.3081 | -0.1162 | 0.3191 | -0.1145 |
| perdida_rmse | jun16 | 3 | 0.4256 | 0.4351 | -0.0003 | 9.949 | 0.991 | 1.727 | 1.630 | 0.2861 | -0.1395 | 0.2977 | -0.1374 |
| perdida_rmse | media cortes | 3 | 0.4309 | 0.4422 | +0.0000 | 10.258 | 0.998 | 1.708 | 1.566 | 0.3201 | -0.1109 | 0.3321 | -0.1100 |
| rh_recorte | may16 | 3 | 0.4440 | 0.4578 | +0.0001 | 10.238 | 0.971 | 1.684 | 1.506 | 0.3533 | -0.0906 | 0.3666 | -0.0913 |
| rh_recorte | jun01 | 3 | 0.4242 | 0.4335 | +0.0001 | 10.361 | 1.023 | 1.735 | 1.568 | 0.3091 | -0.1151 | 0.3195 | -0.1139 |
| rh_recorte | jun16 | 3 | 0.4259 | 0.4354 | +0.0000 | 9.986 | 0.995 | 1.727 | 1.619 | 0.2780 | -0.1479 | 0.2895 | -0.1459 |
| rh_recorte | media cortes | 3 | 0.4314 | 0.4422 | +0.0001 | 10.195 | 0.996 | 1.715 | 1.565 | 0.3135 | -0.1179 | 0.3252 | -0.1170 |
| ema | may16 | 3 | 0.4439 | 0.4579 | +0.0001 | 10.252 | 0.972 | 1.683 | 1.504 | 0.3546 | -0.0893 | 0.3679 | -0.0899 |
| ema | jun01 | 3 | 0.4244 | 0.4337 | +0.0003 | 10.359 | 1.023 | 1.735 | 1.568 | 0.3089 | -0.1155 | 0.3193 | -0.1143 |
| ema | jun16 | 3 | 0.4259 | 0.4354 | +0.0001 | 9.986 | 0.995 | 1.727 | 1.619 | 0.2782 | -0.1477 | 0.2896 | -0.1458 |
| ema | media cortes | 3 | 0.4314 | 0.4423 | +0.0002 | 10.199 | 0.997 | 1.715 | 1.564 | 0.3139 | -0.1175 | 0.3256 | -0.1167 |
| peso_mayjun | may16 | 3 | 0.4496 | 0.4639 | +0.0062 | 10.279 | 0.956 | 1.662 | 1.488 | 0.3525 | -0.0971 | 0.3662 | -0.0977 |
| peso_mayjun | jun01 | 3 | 0.4243 | 0.4332 | -0.0002 | 10.344 | 1.016 | 1.746 | 1.568 | 0.3096 | -0.1147 | 0.3201 | -0.1131 |
| peso_mayjun | jun16 | 3 | 0.4326 | 0.4418 | +0.0064 | 9.807 | 0.981 | 1.709 | 1.607 | 0.2977 | -0.1348 | 0.3091 | -0.1326 |
| peso_mayjun | media cortes | 3 | 0.4355 | 0.4463 | +0.0041 | 10.143 | 0.984 | 1.706 | 1.554 | 0.3199 | -0.1156 | 0.3318 | -0.1145 |
| ensamble_starter | may16 | 3 | 0.4656 | 0.4802 | +0.0225 | 9.908 | 0.900 | 1.640 | 1.458 | 0.3692 | -0.0964 | 0.3824 | -0.0979 |
| ensamble_starter | jun01 | 3 | 0.4540 | 0.4647 | +0.0313 | 9.692 | 0.944 | 1.660 | 1.513 | 0.3232 | -0.1308 | 0.3337 | -0.1311 |
| ensamble_starter | jun16 | 3 | 0.4425 | 0.4521 | +0.0167 | 9.600 | 0.944 | 1.689 | 1.594 | 0.2922 | -0.1503 | 0.3016 | -0.1505 |
| ensamble_starter | media cortes | 3 | 0.4541 | 0.4657 | +0.0235 | 9.734 | 0.929 | 1.663 | 1.522 | 0.3282 | -0.1258 | 0.3392 | -0.1265 |
| ensamble_hora_onehot | may16 | 3 | 0.4683 | 0.4848 | +0.0271 | 9.870 | 0.890 | 1.639 | 1.450 | 0.3758 | -0.0925 | 0.3924 | -0.0924 |
| ensamble_hora_onehot | jun01 | 3 | 0.4524 | 0.4656 | +0.0322 | 9.687 | 0.952 | 1.667 | 1.513 | 0.3219 | -0.1305 | 0.3348 | -0.1308 |
| ensamble_hora_onehot | jun16 | 3 | 0.4443 | 0.4550 | +0.0196 | 9.499 | 0.939 | 1.687 | 1.594 | 0.2972 | -0.1471 | 0.3076 | -0.1474 |
| ensamble_hora_onehot | media cortes | 3 | 0.4550 | 0.4685 | +0.0263 | 9.685 | 0.927 | 1.664 | 1.519 | 0.3316 | -0.1234 | 0.3449 | -0.1235 |
| ensamble_t6 | may16 | 3 | 0.4643 | 0.4798 | +0.0220 | 10.062 | 0.908 | 1.635 | 1.452 | 0.3876 | -0.0767 | 0.4015 | -0.0783 |
| ensamble_t6 | jun01 | 3 | 0.4502 | 0.4600 | +0.0266 | 9.583 | 0.967 | 1.666 | 1.525 | 0.3348 | -0.1155 | 0.3458 | -0.1142 |
| ensamble_t6 | jun16 | 3 | 0.4401 | 0.4494 | +0.0140 | 9.541 | 0.949 | 1.697 | 1.607 | 0.3047 | -0.1353 | 0.3137 | -0.1357 |
| ensamble_t6 | media cortes | 3 | 0.4515 | 0.4631 | +0.0209 | 9.728 | 0.942 | 1.666 | 1.528 | 0.3424 | -0.1092 | 0.3537 | -0.1094 |
| ensamble_t12 | may16 | 3 | 0.4623 | 0.4776 | +0.0198 | 9.944 | 0.934 | 1.619 | 1.465 | 0.3955 | -0.0668 | 0.4094 | -0.0682 |
| ensamble_t12 | jun01 | 3 | 0.4438 | 0.4551 | +0.0217 | 9.822 | 0.991 | 1.667 | 1.535 | 0.3456 | -0.0982 | 0.3566 | -0.0985 |
| ensamble_t12 | jun16 | 3 | 0.4399 | 0.4499 | +0.0146 | 9.375 | 0.964 | 1.697 | 1.608 | 0.3158 | -0.1241 | 0.3251 | -0.1248 |
| ensamble_t12 | media cortes | 3 | 0.4487 | 0.4609 | +0.0187 | 9.714 | 0.963 | 1.661 | 1.536 | 0.3523 | -0.0964 | 0.3637 | -0.0972 |
| ensamble_t24 | may16 | 3 | 0.4565 | 0.4719 | +0.0141 | 10.256 | 0.947 | 1.644 | 1.455 | 0.3805 | -0.0760 | 0.3943 | -0.0776 |
| ensamble_t24 | jun01 | 3 | 0.4449 | 0.4563 | +0.0229 | 10.033 | 0.977 | 1.661 | 1.527 | 0.3401 | -0.1048 | 0.3518 | -0.1045 |
| ensamble_t24 | jun16 | 3 | 0.4397 | 0.4489 | +0.0135 | 9.679 | 0.955 | 1.697 | 1.594 | 0.3091 | -0.1306 | 0.3178 | -0.1311 |
| ensamble_t24 | media cortes | 3 | 0.4470 | 0.4590 | +0.0168 | 9.989 | 0.960 | 1.667 | 1.525 | 0.3433 | -0.1038 | 0.3546 | -0.1044 |
| ensamble_gfs_derivados | may16 | 3 | 0.4617 | 0.4764 | +0.0187 | 10.075 | 0.912 | 1.641 | 1.464 | 0.3920 | -0.0697 | 0.4051 | -0.0713 |
| ensamble_gfs_derivados | jun01 | 3 | 0.4515 | 0.4604 | +0.0270 | 9.645 | 0.955 | 1.668 | 1.521 | 0.3310 | -0.1205 | 0.3395 | -0.1208 |
| ensamble_gfs_derivados | jun16 | 3 | 0.4424 | 0.4517 | +0.0164 | 9.430 | 0.949 | 1.692 | 1.602 | 0.3024 | -0.1399 | 0.3114 | -0.1404 |
| ensamble_gfs_derivados | media cortes | 3 | 0.4518 | 0.4628 | +0.0207 | 9.717 | 0.939 | 1.667 | 1.529 | 0.3418 | -0.1100 | 0.3520 | -0.1108 |
| ensamble_perdida_rmse | may16 | 3 | 0.4655 | 0.4808 | +0.0230 | 10.036 | 0.905 | 1.627 | 1.455 | 0.3801 | -0.0854 | 0.3933 | -0.0875 |
| ensamble_perdida_rmse | jun01 | 3 | 0.4539 | 0.4645 | +0.0311 | 9.726 | 0.944 | 1.657 | 1.514 | 0.3231 | -0.1308 | 0.3339 | -0.1307 |
| ensamble_perdida_rmse | jun16 | 3 | 0.4424 | 0.4520 | +0.0166 | 9.560 | 0.941 | 1.689 | 1.601 | 0.2989 | -0.1436 | 0.3082 | -0.1438 |
| ensamble_perdida_rmse | media cortes | 3 | 0.4539 | 0.4658 | +0.0236 | 9.774 | 0.930 | 1.658 | 1.523 | 0.3340 | -0.1199 | 0.3451 | -0.1207 |
| ensamble_rh_recorte | may16 | 3 | 0.4657 | 0.4803 | +0.0226 | 9.903 | 0.900 | 1.640 | 1.458 | 0.3692 | -0.0964 | 0.3824 | -0.0979 |
| ensamble_rh_recorte | jun01 | 3 | 0.4540 | 0.4647 | +0.0313 | 9.689 | 0.944 | 1.660 | 1.513 | 0.3237 | -0.1304 | 0.3341 | -0.1306 |
| ensamble_rh_recorte | jun16 | 3 | 0.4426 | 0.4521 | +0.0167 | 9.598 | 0.944 | 1.689 | 1.594 | 0.2923 | -0.1503 | 0.3016 | -0.1505 |
| ensamble_rh_recorte | media cortes | 3 | 0.4541 | 0.4657 | +0.0235 | 9.730 | 0.929 | 1.663 | 1.522 | 0.3284 | -0.1257 | 0.3394 | -0.1263 |
| ensamble_ema | may16 | 3 | 0.4655 | 0.4802 | +0.0225 | 9.913 | 0.901 | 1.640 | 1.457 | 0.3703 | -0.0953 | 0.3835 | -0.0967 |
| ensamble_ema | jun01 | 3 | 0.4541 | 0.4649 | +0.0315 | 9.689 | 0.944 | 1.660 | 1.512 | 0.3235 | -0.1306 | 0.3340 | -0.1309 |
| ensamble_ema | jun16 | 3 | 0.4425 | 0.4521 | +0.0167 | 9.597 | 0.944 | 1.689 | 1.594 | 0.2924 | -0.1501 | 0.3017 | -0.1503 |
| ensamble_ema | media cortes | 3 | 0.4541 | 0.4657 | +0.0235 | 9.733 | 0.930 | 1.663 | 1.521 | 0.3287 | -0.1253 | 0.3397 | -0.1260 |
| ensamble_peso_mayjun | may16 | 3 | 0.4704 | 0.4854 | +0.0276 | 9.924 | 0.889 | 1.621 | 1.443 | 0.3693 | -0.1011 | 0.3824 | -0.1029 |
| ensamble_peso_mayjun | jun01 | 3 | 0.4533 | 0.4637 | +0.0303 | 9.691 | 0.946 | 1.667 | 1.512 | 0.3202 | -0.1330 | 0.3308 | -0.1330 |
| ensamble_peso_mayjun | jun16 | 3 | 0.4483 | 0.4575 | +0.0221 | 9.453 | 0.934 | 1.672 | 1.581 | 0.3078 | -0.1404 | 0.3170 | -0.1405 |
| ensamble_peso_mayjun | media cortes | 3 | 0.4573 | 0.4689 | +0.0267 | 9.689 | 0.923 | 1.654 | 1.512 | 0.3324 | -0.1249 | 0.3434 | -0.1255 |

### RMSE a las 00 UTC

| Modelo | Corte | RH | T | U | V |
|---|---|---:|---:|---:|---:|
| starter | may16 | 6.345 | 0.858 | 0.704 | 0.734 |
| starter | jun01 | 8.536 | 0.816 | 1.022 | 0.766 |
| starter | jun16 | 6.969 | 0.608 | 0.670 | 0.558 |
| starter | media cortes | 7.283 | 0.760 | 0.799 | 0.686 |
| lineal | may16 | 5.633 | 0.428 | 0.771 | 0.720 |
| lineal | jun01 | 8.021 | 0.552 | 0.822 | 0.758 |
| lineal | jun16 | 6.962 | 0.430 | 0.603 | 0.589 |
| lineal | media cortes | 6.872 | 0.470 | 0.732 | 0.689 |
| hora_onehot | may16 | 5.240 | 0.650 | 0.548 | 0.466 |
| hora_onehot | jun01 | 7.612 | 0.800 | 0.846 | 0.576 |
| hora_onehot | jun16 | 5.239 | 0.521 | 0.507 | 0.395 |
| hora_onehot | media cortes | 6.030 | 0.657 | 0.634 | 0.479 |
| t6 | may16 | 6.325 | 0.841 | 0.703 | 0.719 |
| t6 | jun01 | 8.717 | 0.904 | 1.021 | 0.830 |
| t6 | jun16 | 7.114 | 0.653 | 0.701 | 0.592 |
| t6 | media cortes | 7.385 | 0.799 | 0.808 | 0.713 |
| t12 | may16 | 6.224 | 0.884 | 0.660 | 0.664 |
| t12 | jun01 | 8.875 | 0.976 | 0.942 | 0.785 |
| t12 | jun16 | 6.690 | 0.654 | 0.662 | 0.539 |
| t12 | media cortes | 7.263 | 0.838 | 0.754 | 0.663 |
| t24 | may16 | 6.005 | 0.892 | 0.706 | 0.771 |
| t24 | jun01 | 9.143 | 0.918 | 1.037 | 0.814 |
| t24 | jun16 | 7.261 | 0.659 | 0.686 | 0.594 |
| t24 | media cortes | 7.469 | 0.823 | 0.810 | 0.727 |
| gfs_derivados | may16 | 6.501 | 0.865 | 0.797 | 0.730 |
| gfs_derivados | jun01 | 9.174 | 0.848 | 1.111 | 0.787 |
| gfs_derivados | jun16 | 7.029 | 0.642 | 0.687 | 0.582 |
| gfs_derivados | media cortes | 7.568 | 0.785 | 0.865 | 0.700 |
| perdida_rmse | may16 | 6.561 | 0.835 | 0.698 | 0.679 |
| perdida_rmse | jun01 | 8.829 | 0.828 | 0.967 | 0.772 |
| perdida_rmse | jun16 | 6.863 | 0.614 | 0.663 | 0.546 |
| perdida_rmse | media cortes | 7.418 | 0.759 | 0.776 | 0.666 |
| rh_recorte | may16 | 6.344 | 0.858 | 0.704 | 0.734 |
| rh_recorte | jun01 | 8.536 | 0.816 | 1.022 | 0.766 |
| rh_recorte | jun16 | 6.969 | 0.608 | 0.670 | 0.558 |
| rh_recorte | media cortes | 7.283 | 0.760 | 0.799 | 0.686 |
| ema | may16 | 6.333 | 0.857 | 0.701 | 0.731 |
| ema | jun01 | 8.509 | 0.815 | 1.021 | 0.763 |
| ema | jun16 | 6.966 | 0.607 | 0.669 | 0.557 |
| ema | media cortes | 7.269 | 0.759 | 0.797 | 0.684 |
| peso_mayjun | may16 | 6.927 | 0.791 | 0.724 | 0.713 |
| peso_mayjun | jun01 | 8.355 | 0.788 | 1.034 | 0.783 |
| peso_mayjun | jun16 | 6.782 | 0.619 | 0.680 | 0.566 |
| peso_mayjun | media cortes | 7.355 | 0.732 | 0.812 | 0.687 |
| ensamble_starter | may16 | 5.553 | 0.674 | 0.606 | 0.650 |
| ensamble_starter | jun01 | 7.543 | 0.627 | 0.817 | 0.659 |
| ensamble_starter | jun16 | 6.501 | 0.502 | 0.554 | 0.474 |
| ensamble_starter | media cortes | 6.532 | 0.601 | 0.659 | 0.595 |
| ensamble_hora_onehot | may16 | 4.699 | 0.513 | 0.492 | 0.429 |
| ensamble_hora_onehot | jun01 | 6.663 | 0.607 | 0.671 | 0.503 |
| ensamble_hora_onehot | jun16 | 4.970 | 0.442 | 0.430 | 0.342 |
| ensamble_hora_onehot | media cortes | 5.444 | 0.521 | 0.531 | 0.425 |
| ensamble_t6 | may16 | 5.523 | 0.665 | 0.600 | 0.636 |
| ensamble_t6 | jun01 | 7.657 | 0.691 | 0.827 | 0.697 |
| ensamble_t6 | jun16 | 6.618 | 0.539 | 0.577 | 0.502 |
| ensamble_t6 | media cortes | 6.599 | 0.632 | 0.668 | 0.612 |
| ensamble_t12 | may16 | 5.473 | 0.692 | 0.577 | 0.597 |
| ensamble_t12 | jun01 | 7.833 | 0.725 | 0.768 | 0.665 |
| ensamble_t12 | jun16 | 6.265 | 0.531 | 0.550 | 0.454 |
| ensamble_t12 | media cortes | 6.524 | 0.649 | 0.631 | 0.572 |
| ensamble_t24 | may16 | 5.290 | 0.701 | 0.607 | 0.677 |
| ensamble_t24 | jun01 | 7.999 | 0.692 | 0.824 | 0.694 |
| ensamble_t24 | jun16 | 6.706 | 0.539 | 0.566 | 0.500 |
| ensamble_t24 | media cortes | 6.665 | 0.644 | 0.666 | 0.623 |
| ensamble_gfs_derivados | may16 | 5.633 | 0.679 | 0.683 | 0.644 |
| ensamble_gfs_derivados | jun01 | 8.033 | 0.646 | 0.880 | 0.667 |
| ensamble_gfs_derivados | jun16 | 6.492 | 0.534 | 0.570 | 0.497 |
| ensamble_gfs_derivados | media cortes | 6.719 | 0.620 | 0.711 | 0.602 |
| ensamble_perdida_rmse | may16 | 5.732 | 0.657 | 0.613 | 0.606 |
| ensamble_perdida_rmse | jun01 | 7.723 | 0.635 | 0.780 | 0.663 |
| ensamble_perdida_rmse | jun16 | 6.410 | 0.507 | 0.553 | 0.466 |
| ensamble_perdida_rmse | media cortes | 6.622 | 0.600 | 0.648 | 0.579 |
| ensamble_rh_recorte | may16 | 5.552 | 0.674 | 0.606 | 0.650 |
| ensamble_rh_recorte | jun01 | 7.543 | 0.627 | 0.817 | 0.659 |
| ensamble_rh_recorte | jun16 | 6.501 | 0.502 | 0.554 | 0.474 |
| ensamble_rh_recorte | media cortes | 6.532 | 0.601 | 0.659 | 0.595 |
| ensamble_ema | may16 | 5.546 | 0.673 | 0.604 | 0.648 |
| ensamble_ema | jun01 | 7.526 | 0.626 | 0.815 | 0.657 |
| ensamble_ema | jun16 | 6.500 | 0.502 | 0.554 | 0.474 |
| ensamble_ema | media cortes | 6.524 | 0.600 | 0.658 | 0.593 |
| ensamble_peso_mayjun | may16 | 5.950 | 0.628 | 0.626 | 0.634 |
| ensamble_peso_mayjun | jun01 | 7.412 | 0.615 | 0.817 | 0.668 |
| ensamble_peso_mayjun | jun16 | 6.374 | 0.514 | 0.565 | 0.489 |
| ensamble_peso_mayjun | media cortes | 6.579 | 0.586 | 0.669 | 0.597 |

El [CSV de resultados](results/tabla_resultados.csv) detalla todas las horas UTC, cada semilla y las métricas con y sin perturbación.

## Brecha respecto de Kaggle

El starter completo obtuvo **0.44217** de score local en las horas evaluables, una brecha local menos Kaggle de **+0.01435**.

## Estado


### Cobertura


## Reproducción

Los comandos se ejecutan en PowerShell desde la raíz del espacio de trabajo.

```powershell
$python = '.\Rubber-duck-debuggers-andes-downscaling\.venv\Scripts\python.exe'
& $python -B .\rdd-codex-cnn\estudio.py --experimento todos
& $python -B .\rdd-codex-cnn\estudio.py --experimento starter
& $python -B .\rdd-codex-cnn\estudio.py --experimento hora_onehot
& $python -B .\rdd-codex-cnn\estudio.py --experimento t6
& $python -B .\rdd-codex-cnn\estudio.py --experimento t12
& $python -B .\rdd-codex-cnn\estudio.py --experimento t24
& $python -B .\rdd-codex-cnn\estudio.py --experimento gfs_derivados
& $python -B .\rdd-codex-cnn\estudio.py --experimento perdida_rmse
& $python -B .\rdd-codex-cnn\estudio.py --experimento rh_recorte
& $python -B .\rdd-codex-cnn\estudio.py --experimento ema
& $python -B .\rdd-codex-cnn\estudio.py --experimento peso_mayjun
& $python -B .\rdd-codex-cnn\estudio.py --experimento lineal
& $python -B .\rdd-codex-cnn\estudio.py --experimento ensamble
& $python -B .\rdd-codex-cnn\estudio.py --experimento informe
```

Los checkpoints contienen tensores de pesos, coordenadas y estadísticas de normalización. Las predicciones guardadas incluyen sus índices, fechas UTC y los dos escenarios. Cada entrenamiento registra el tiempo y la pérdida de cada época.

## Recomendación

Sí se recomienda **ensamble_peso_mayjun** entre las variantes completas. Su ganancia media fue **+0.02668** en las horas evaluables. Bajo perturbación, su diferencia frente al starter fue **+0.01848**. La selección de variante se basa en estos cortes. El siguiente paso es verificarla en un periodo independiente.
