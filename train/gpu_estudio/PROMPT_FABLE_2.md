Actúa como investigador senior de ML para downscaling meteorológico y competidor de Kaggle. Continúa el trabajo de `PROMPT_FABLE.md` (léelo primero: problema, protocolo de validación y reglas siguen vigentes). Objetivo: el mayor score **medido**; la meta del usuario es **0,525 en Kaggle**. No inventes ni estimes resultados, y no uses fugas ni datos externos. Si la meta no es alcanzable, dilo con números y entrega el mejor CSV medido.

## 1. Estado al 2026-12-08

- Envío `final_r6d12`: validación local 0,50715 (cortes 0,5213 / 0,5068 / 0,4934) y **Kaggle público 0,51147**. Kaggle da +0,004 sobre la validación local. Otros equipos están en ~0,53.
- La meta exige +0,0135 en Kaggle. Todo lo medido hoy suma +0,0005.
- Cierre de Kaggle: 2026-12-08 23:59. El usuario sube los CSV a mano; los envíos por día son limitados.
- Rama local `modelo/wilson-fable`. Sin commit ni push hasta que el usuario lo autorice.

## 2. Medido hoy (registro #68–#75)

| Idea | Resultado | Decisión |
|---|---|---|
| Secuencia diaria `useq_e45_d3` (`unet_secuencia.py`): día completo, pesos compartidos entre horas, conv. temporal, +3 h de GFS | sola 0,4758 en abr30 (3 semillas); en mezcla 0,50715 → 0,50766, 3/3 cortes | se queda |
| Secuencia sin contexto, 60 épocas, lote de 2 días, +6 h, −3/+3 h | 0,4610–0,4660 con una semilla | no |
| Pseudo-etiquetas (`pseudo_etiquetas.py`): alumno con train + predicción del maestro | una semilla 0,4744 → 0,4854, pero peso 0 en la mezcla | no: copia al maestro |
| Oráculo: quitar el sesgo medio diario por celda | ~0,58 | ahí está el error restante |
| Predecir ese sesgo diario con agregados GFS de 1–15 días | R² fuera de muestra ≤ 0,09 | no predecible: límite de información |

Conclusión: con 4 variables GFS de superficie en 17×13, el error restante es el «tipo de día» del WRF y no se deduce del GFS. Las ganancias posibles son de variedad de miembros y ajuste fino, del orden de milésimas.

## 3. Qué hacer ahora, en orden (un proceso GPU a la vez)

1. Medir `useq_e45_d3` con 5 semillas en la mezcla (`ajustar_final.py --solo_pesos ... useq_e45_d3=0,37,73,11,23`).
2. Leer `results/busqueda_hp_useq_e45_d3.csv` (12 pruebas, 2 semillas, tramo interno). Solo si una prueba supera a la base por más de 0,003: confirmarla con la semilla 73 y, si se mantiene, entrenarla en los 3 cortes y medirla en la mezcla.
3. Si queda tiempo: una variante de secuencia distinta (por ejemplo `kt=5`) como miembro adicional, medida en la mezcla.
4. **A más tardar a las 18:00**, generar el CSV de la mejor mezcla medida:
   - con un script nuevo que importe `ajustar_final` y luego `unet_secuencia`, y haga `ajustar_final.v2.fit = unet_secuencia.fit_any`;
   - verificar con `python ../../tools/verificar_submission.py <csv>`;
   - dar al usuario la ruta completa para que lo suba.
5. Anotar cada experimento en `results/registro_experimentos.md` y cerrar con un informe: mejor score medido, qué funcionó, qué no y cuánto falta para 0,525.

## 4. No repetir

Todo lo de la sección 4 de `PROMPT_FABLE.md`, más: pseudo-etiquetas de una pasada, secuencia sin contexto posterior, secuencia con más épocas o lotes mayores, y rasgos GFS de varios días para corregir el sesgo diario.
