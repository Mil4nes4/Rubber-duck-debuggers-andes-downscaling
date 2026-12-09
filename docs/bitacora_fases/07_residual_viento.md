# Experimento: corrector residual no lineal de T, U y V (régimen seco y brisa)

Fecha: 2026-12-08 · Script: `tools/residual_viento.py` · Métrica oficial (horas 3h).

## Montaje
- **Base:** `(1−w)·wilson_swap + w·V2` (3 semillas fuera de muestra). `w` por variable se ajusta solo en los cortes de entrenamiento.
- **Corrector:** MLP en PyTorch (2×128, dropout 0.3, AdamW con weight decay 1e-2, 6 épocas, 3 semillas promediadas). Predice `(Y − base)/REF` para T, U y V. Se entrena con todas las horas de los cortes de entrenamiento. `scikit-learn` no está instalado en `.venv`, así que no se probó HistGB ni ExtraTrees.
- **Features (33 sin estáticas, 47 con ellas):**
  - predicción base y desacuerdo `wilson_swap − V2`;
  - GFS local en t, y U y V en t−3, t+3 y t+6;
  - aceleración `U(t+3)−U(t)` y `V(t+3)−V(t)`, y tendencias de T;
  - vorticidad y divergencia del GFS;
  - régimen del día UTC: RH media del dominio, amplitud térmica del dominio y amplitud térmica de la celda;
  - contraste de T entre costa y sierra;
  - `sin/cos(hora)` y sus productos con la amplitud y el contraste;
  - solo en la variante "con estáticas": DEM, ∂z/∂x, ∂z/∂y, TPI, fila y columna, y sus productos con la amplitud y el contraste.
- **Protocolo:** jun16 se entrena con may16 + jun01 (estricto, solo pasado). may16 y jun01 se evalúan en LOCO.

## Resultados (Δ frente a la base de cada corte: may16 / jun01 / jun16)

| Variante | Corrección T, U y V con α = 0.5 | con α = 1 | Solo T con α = 0.5 | Solo T con α = 1 |
|---|---|---|---|---|
| Con estáticas | −0.00133 / −0.00455 / −0.00098 | −0.0067 / −0.0145 / −0.0089 | +0.00018 / −0.00004 / +0.00122 | −0.0014 / −0.0015 / +0.0003 |
| Sin estáticas | −0.00115 / −0.00384 / −0.00072 | −0.0065 / −0.0127 / −0.0076 | **+0.00004 / +0.00032 / +0.00109 (media +0.00048)** | −0.0018 / −0.0009 / −0.0000 |

Base: 0.52448 / 0.50784 / 0.49720.

RMSE de V en jun16: 1.470 → 1.483 con α = 0.5 y → 1.516–1.519 con α = 1. U y V empeoran en **todos** los cortes y variantes.

## Veredicto
- **Viento (U y V): DESCARTAR.** El corrector empeora U y V en los 3 cortes, con cualquier α y con o sin estáticas. Aprende patrones de residuo propios de los cortes de entrenamiento que no se repiten, igual que el stacking #17 de Wilson. Encaja con la Fase 01: el error de viento depende del tiempo meteorológico a escala menor que la del GFS, y el sesgo por celda×hora no se transfiere de un corte a otro.
- **Solo T, sin estáticas, α = 0.5: marginal y frágil.** Da +0.00048 de media (3/3 cortes, sobre todo jun16), pero α = 0.5 se eligió después de ver los resultados y con α = 1 pierde en los 3 cortes. **No se adopta**: la ganancia está al nivel del ruido y depende del grado de encogimiento.
- No se generó ningún CSV.
