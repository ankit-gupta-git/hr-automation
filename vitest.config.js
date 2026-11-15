import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./vitest.setup.js"],
    include: ["__tests__/**/*.test.js"],
    exclude: ["__tests__/e2e/**", "node_modules/**"],
    coverage: {
      reporter: ["text", "json", "html"],
      exclude: ["node_modules/**", ".next/**", "__tests__/**"],
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./"),
    },
  },
});
