# Fase 02 — Arbitraje de hipótesis y plan aprobado

Fecha: 2026-12-08 · Insumos: `01_auditoria_forense.md`, `auditoria_numeros.json` y el registro de 67 experimentos de Wilson (`train/gpu_estudio/results/registro_experimentos.md`).
Compuerta medida (ver la alerta 0.1 de la Fase 01): **media 3 cortes > 0.50715 y jun16 > 0.49341**.
Hardware real: **RTX 3050 Laptop, 4 GB de VRAM** (Wilson entrenó en una RTX 4070 laptop: 2–3 min por U-Net).

## Respuestas a las preguntas obligatorias

### Q1. ¿La corrección termodinámica reduce el error base antes de la red? → **NO**
Medido en `train.npz`, horas 3h, con parámetros ajustados solo con datos anteriores a cada corte (RMSE en K y %):

| Variante | may16 | jun01 | jun16 |
|---|---:|---:|---:|
| T bilineal GFS | 3.572 | 3.580 | 3.665 |
| T − 6.5 K/km·Δz | 3.675 ❌ | 3.720 ❌ | 3.715 ❌ |
| T + a_h − Γ_h·Δz (Γ por hora, MCO pre-corte) | 2.917 | 2.932 | 3.008 |
| T MOS celda×hora | **1.265** | **1.265** | **1.296** |
| T MOS + Γ·Δz | 1.265 (idéntico) | 1.265 | 1.296 |
| RH bilineal | 15.406 | 17.372 | 15.072 |
| RH con q conservada + T_adiab | 17.946 ❌ | 20.371 ❌ | 17.077 ❌ |
| RH MOS celda×hora | **13.362** | **15.249** | **11.864** |
| RH q + MOS celda×hora | 13.650 ❌ | 16.065 ❌ | 11.956 ❌ |

- Con un Γ fijo el error sube. Con Γ ajustado por hora (≈ 3.0–3.7 K/km sobre el Δz proxy, ≈ 0 a las 00 UTC por el reinicio del WRF) baja frente al bilineal, pero queda muy lejos de un simple intercepto por celda×hora.
- **Matemáticamente, cualquier término `Γ·Δz` con Γ constante por celda y hora lo absorbe exactamente el intercepto por celda×hora** que ya tienen el ridge `f1_2_3_6` y la climatología y el residuo de la U-Net. Lo confirma la igualdad 1.265 = 1.265.
- Pasar RH a q **empeora** el resultado, incluso después de la corrección MOS.
- Además, según la Fase 01, el error de Wilson casi no depende de \|Δz\| (ρ = 0.16, frente a 0.69 en el GFS crudo).

### Q2. ¿La U-Net espaciotemporal 2D+T (24 h) aporta diversidad real? → **NO, y no cabe en el presupuesto**
- Coste: una U-Net 2D de Wilson tarda 2–3 min en una 4070. En una 3050 de 4 GB se estiman 5–8 min por semilla. Una versión 2D+T con ventana de 24 h multiplica la activación por ~8–24×, lo que exige recortar lote y ancho. **No cumple el límite de 4 min por semilla.**
- Evidencia: #8 (red de dos etapas con 12 h y pérdida RMSE) dio 0.434–0.440 frente a 0.471. Los experimentos #47 y #55–57 (más contexto temporal o GFS futuro en la entrada de la U-Net) empeoraron todos. Wilson lo llamó "3.er intento de entradas U-Net sin mejora".
- La diversidad frente a OrographicV2 no se puede medir: **V2 no tiene predicciones de validación**. El v1 tiene correlación de residuos 0.93–0.96 con Wilson y peso óptimo ≈ 0.

### Q3. ¿El modelo tabular no lineal por celda (MLP/LightGBM) supera al ridge `f1_2_3_6`? → **NO como GBDT; MODIFICAR**
- Evidencia: #17 (LightGBM sobre el residuo): 0.50178 → 0.47956. #63 (LightGBM por celda con GFS t−2…t+6): solo 0.4554 / 0.4501 / 0.4458, y peso ≈ 0 en la mezcla (−0.00016). `lightgbm` ni siquiera está instalado en `.venv`.
- Las "200 celdas críticas" de la Fase 01 no tienen un rasgo físico común (lift ≈ 1 en valles, laderas y alta montaña; solo la vertiente occidental llega a 1.45). Un modelo especializado en ellas no tiene una señal física clara que atacar.
- **Lo que sí sobrevive:** un modelo lineal por celda absorbe cualquier transformación lineal de sus entradas locales (Γ·Δz, U·∇z, etc.). **Solo un término no lineal o no local puede aportar información nueva al ridge.** Esto se puede probar en segundos con el mismo ridge, sin GBDT.

### Q4. ¿Qué pérdida optimiza mejor la métrica? → **Mantener la actual**
- La pérdida actual de la U-Net (`unet_residual.py:176-182`) es MSE sobre el objetivo normalizado por `anomaly_sd`, multiplicado por `sd/REF`. En unidades físicas equivale a `err²/(sd_k·REF_k)`, ya alineada con la métrica en escala.
- El gradiente exacto de la métrica pondera `1/(RMSE_k·REF_k)`, lo que subiría RH y T ~1.6× frente a U y V. **La pérdida RMSE exacta ya se probó (#13, variante `ures_rmse`) y empeoró.** El peso ×2 en horas 3h (#28) no cambió nada.
- La híbrida `0.7·Kaggle_3h + 0.3·Huber` cuesta reentrenar 12+5 semillas en una GPU 2–3× más lenta, sin evidencia a favor. **DESCARTAR.**

## Matriz de arbitraje técnico

| Hipótesis / cambio propuesto | Problema de Fase 01 que ataca | Tiempo estimado (GPU/CPU) | Riesgo de overfitting | Ganancia esperada | Veredicto |
|---|---|---:|---|---|---|
| 1. Preprocesamiento termodinámico (`q`, `T_adiab(hora)`) | Δz / sesgo por altura | CPU < 1 min (ya medido) | Bajo | **0** (el intercepto celda×hora lo absorbe; q empeora) | **DESCARTAR** |
| 2. Climatología con decaimiento exponencial (deriva invierno seco) | Sesgo de RH creciente | CPU < 1 min | **Alto** (signo inestable) | −0.003 a +0.006 según el corte; media ≈ 0 (#26 exp30 ya falló) | **DESCARTAR** |
| 3. `SpatioTemporalPhysUNet` (24 h + pérdida Kaggle 3h) | Picos de 21 UTC y 09–12 UTC | > 4 min por semilla en la 3050; ≫ presupuesto con semillas | Alto en jun16 | Negativa según #8, #47, #55–57 | **DESCARTAR** |
| 4. `CellPhysicsResidual` (MLP/GBDT no lineal + GFS futuro) | Viento (63 % del error), vertiente occidental | GBDT: no instalado y #63 falló | Alto (#17) | GBDT ≈ 0 | **MODIFICAR → 4′** |
| 4′. **Términos físicos no lineales o no locales dentro del ridge por celda** (ver abajo) | V/U a las 21 UTC, vertiente occidental, RH nocturna | CPU/GPU: segundos por corte (ridge) | Bajo-medio (λ fijo, sin tuning en jun16) | +0.001 a +0.003 sobre la mezcla (optimista) | **EJECUTAR (Fase 03, piloto ≤ 30 min)** |
| 5. Calibración posterior por hora UTC y altitud | Sesgo por hora y banda | CPU < 1 min (ya medido) | **Alto** | Realista: −0.045 a +0.006 (#21, #22 y #61 ya lo confirmaron) | **DESCARTAR** |

## Plan aprobado para la Fase 03 (único candidato)

**4′. Ridge `f1_2_3_6` + términos físicos que el modelo lineal por celda no puede construir por sí solo:**
1. Velocidad y no linealidades del viento GFS local: `|V|`, `U²`, `V²`, `U·V`.
2. Tendencia diurna: `T(t) − T(t−3)` y `T(t+3) − T(t)` (calentamiento o enfriamiento: viento de ladera de la tarde, inversión nocturna).
3. Forzante de brisa, no local: contraste de T del GFS entre los nodos costeros y los de la sierra, y su producto con la hora.
4. Humedad en q como **columna adicional** (no como sustituto). En la Q1 empeoró como sustituto; aquí solo se mide si el ridge le asigna peso.

**Protocolo (compuertas):**
- Paso A: solo el ridge en los 3 cortes, con λ = 0.05 fijo (el de Wilson) y sin ajustar nada en jun16. Pasa si mejora frente al ridge `f1_2_3_6` reproducido en **los 3 cortes, incluido jun16**. Ablación por grupo de features: descartar en < 10 min cada grupo que no mejore jun16.
- Paso B: mezclar con `final_r6d12` usando pesos por variable de **origen móvil** (jun01 ← may16, jun16 ← may16 + jun01). Pasa si la media sube de 0.50715 y jun16 sube de 0.49341.
- **Limitación:** las predicciones de los miembros individuales de Wilson (U-Nets, CNN, ridge) están solo en su laptop (`results/`, no versionado). Aquí solo existe la mezcla final, así que el ridge nuevo entra como un miembro adicional sobre la mezcla y no puede reemplazar al ridge original.

## Expectativa honesta
- El objetivo es **≥ 0.526 en Kaggle**. Hoy el público está en 0.51147 y la validación local en 0.50715 (Kaggle ≈ local + 0.004). Llegar exigiría **≈ +0.015 en validación local**.
- Los 67 experimentos previos muestran saturación: las mejoras recientes son de +0.0001 a +0.0013. Wilson estima el techo de un oráculo sin el error de escala ≥ 30 km en 0.58–0.59.
- **Con los candidatos disponibles, lo realista es +0.001 a +0.004. Ningún candidato de la matriz original sobrevive a la evidencia.** Si el paso A no mejora jun16, recomiendo no gastar más GPU en features y dedicar el tiempo restante a asegurar el envío (Fase 06) y la robustez frente al régimen seco del test (RH del GFS en el test: 70.2 %, fuera del rango de entrenamiento).
