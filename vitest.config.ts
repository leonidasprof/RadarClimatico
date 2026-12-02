// Configuração isolada do Vitest: não usa o vite.config.ts do Lovable (TanStack Start/Nitro),
// apenas o alias "@" para src/.
import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: { include: ["src/**/*.test.ts"], environment: "node" },
});
