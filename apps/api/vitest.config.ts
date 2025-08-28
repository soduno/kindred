import swc from "unplugin-swc";
import { defineConfig } from "vitest/config";

// SWC so Nest's decorator metadata is emitted under Vitest (esbuild doesn't).
export default defineConfig({
  plugins: [swc.vite({ module: { type: "es6" } })],
  test: {
    globalSetup: ["./test/support/global-setup.ts"],
    setupFiles: ["./test/support/load-env.ts"],
    testTimeout: 15_000,
    hookTimeout: 30_000,
    fileParallelism: false,
  },
});
