import { resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { defineConfig } from "@playwright/test"
import config from "./playwright.config"

export default defineConfig({
  ...config,
  webServer: undefined,
  use: {
    ...config.use,
    baseURL: pathToFileURL(resolve("out/FilmSimulation.html")).href,
    offline: true,
  },
})
