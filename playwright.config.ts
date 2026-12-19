import { defineConfig, devices } from "@playwright/test";

/** Runs against the production build: `npm run build`, then `npm run test:e2e`. */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: 4,
  timeout: 20_000,
  use: { baseURL: "http://localhost:3100", channel: "chrome" },
  projects: [
    { name: "computer", use: { ...devices["Desktop Chrome"], channel: "chrome" } },
    { name: "phone", use: { ...devices["Pixel 7"], channel: "chrome" } },
  ],
  webServer: { command: "npx next start -p 3100", url: "http://localhost:3100", reuseExistingServer: true },
});
