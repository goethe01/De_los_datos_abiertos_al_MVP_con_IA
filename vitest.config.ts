import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
      // "server-only" impide importar en el navegador; en las pruebas lo reemplazamos por un módulo vacío
      "server-only": path.resolve(__dirname, "tests/vacio.ts"),
    },
  },
  test: { include: ["tests/**/*.test.ts"] },
});
