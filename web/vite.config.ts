import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// base relativa: la misma compilación sirve en GitHub Pages (/<repo>/), en FastAPI (/pagina/)
// y en local. La navegación usa el hash (#chacra), así que no hace falta reescribir rutas.
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: { target: "es2022", sourcemap: true, chunkSizeWarningLimit: 900 },
  test: { environment: "node", include: ["src/**/*.test.ts"] },
});
