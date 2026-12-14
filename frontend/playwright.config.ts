import { defineConfig } from "@playwright/test";
export default defineConfig({
  webServer: process.env.TEST_BASE_URL
    ? undefined
    : {
        command: "cd .. && .venv/bin/python -m tests.browser_server",
        url: "http://127.0.0.1:8765/api/v1/health",
        timeout: 20000,
      },
  outputDir: "test-results",
});
