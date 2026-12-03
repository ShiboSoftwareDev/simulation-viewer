import { defineConfig } from "@playwright/test"

export default defineConfig({
  testDir: "playwright",
  fullyParallel: true,
  workers: process.env.CI ? 2 : 3,
  use: {
    baseURL: "http://127.0.0.1:5000",
    viewport: { width: 1280, height: 1000 },
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
      args: ["--no-sandbox"],
    },
  },
  webServer: {
    command: "bun start",
    url: "http://127.0.0.1:5000",
    reuseExistingServer: !process.env.CI,
  },
})
