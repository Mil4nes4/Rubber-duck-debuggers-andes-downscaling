# models/

Aquí van los **pesos de tu modelo final**: los mismos que generaron tu submission de Kaggle y que carga tu producto.

- Guarda solo los pesos, sin el estado del optimizador. Por ejemplo, en PyTorch: `torch.save(model.state_dict(), "models/modelo.pt")`.
- Si aun así pasan de **100 MB** (el límite de GitHub), súbelos a Google Drive o Hugging Face, con acceso para cualquiera con el link, y pon el link en el README principal y aquí.

Link a los pesos (solo si no están en esta carpeta): [pegar link]

## Estado actual

- `modelo_provisional.pt`: ensamble anterior (75 % CNN `peso_mayjun` + 25 % lineal). Lo usa la página mientras no exista el modelo final.
- `modelo_final.pt`: pendiente. Debe ser el mismo checkpoint de la submission final de Kaggle; cuando esté, la página lo usa en lugar del provisional.
