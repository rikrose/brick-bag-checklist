import { fileURLToPath } from "node:url";

import { defineConfig, lazyPlugins } from "vite-plus";
import { playwright } from "vite-plus/test/browser-playwright";

import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { varlockCloudflareVitePlugin } from "@varlock/cloudflare-integration";

import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const storybookDir = fileURLToPath(new URL("./.storybook", import.meta.url));

const config = defineConfig({
  fmt: {
    ignorePatterns: [
      "**/*.css",
      "**/*.gen.ts",
      "env.d.ts",
      "**/*.test.ts",
      "src/components/ui/*.tsx",
    ],
  },
  lint: {
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    options: { typeAware: true, typeCheck: true },
  },
  resolve: { tsconfigPaths: true },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "jsdom",
          include: ["src/**/*.test.{ts,tsx}"],
          setupFiles: ["./src/test/setup.ts"],
        },
      },
      {
        // Every story renders in real Chromium: interaction (play) checks, accessibility checks
        // and a screenshot compared with its baseline (see .storybook/vitest.setup.ts).
        extends: "./.storybook/vite.config.ts",
        plugins: [storybookTest({ configDir: storybookDir })],
        test: {
          name: "storybook",
          // The browser test server listens on loopback only, so it may write screenshot baselines.
          api: { host: "127.0.0.1", allowWrite: true },
          setupFiles: ["./.storybook/vitest.setup.ts"],
          browser: {
            enabled: true,
            headless: true,
            // Stories run in an iframe sized by their viewport; the window must not clip it.
            provider: playwright({ contextOptions: { viewport: { width: 1280, height: 2100 } } }),
            instances: [{ browser: "chromium" }],
            expect: {
              toMatchScreenshot: {
                // Allows a few anti-aliasing pixels; real changes differ by far more.
                comparatorName: "pixelmatch",
                comparatorOptions: { allowedMismatchedPixels: 15 },
              },
            },
          },
        },
      },
    ],
  },
  plugins: lazyPlugins(() => [
    // Loads .env.schema / .env with varlock and runs the SSR environment in the Cloudflare Workers
    // runtime (wraps @cloudflare/vite-plugin; config in wrangler.jsonc). Tests run in Node/jsdom
    // and Chromium instead, so they skip it.
    ...(process.env.VITEST
      ? []
      : [varlockCloudflareVitePlugin({ viteEnvironment: { name: "ssr" } })]),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
  ]),
});

export default config;
