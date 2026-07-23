import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["../../tests/integration/**/*.test.ts", "src/**/*.test.ts"],
    fileParallelism: false,
    testTimeout: 30000,
  },
});
