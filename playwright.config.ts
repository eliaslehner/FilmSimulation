import { defineConfig } from "@playwright/test"

const baseURL = "http://127.0.0.1:3187"

export default defineConfig({
  testDir: "./tests/e2e",
  forbidOnly: !!process.env.CI,
  reporter: "list",
  use: {
    baseURL,
    channel: process.env.PLAYWRIGHT_CHANNEL,
    trace: "retain-on-failure",
  },
  webServer: {
    command: "node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3187",
    url: baseURL,
    env: { NEXT_TELEMETRY_DISABLED: "1" },
  },
})
