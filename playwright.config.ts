import { defineConfig } from "@playwright/test";

const port = 3100;

export default defineConfig({
  testDir: "tests/browser",
  outputDir: "test-results",
  // GitHub draws the 3D without a graphics card, so each tap there takes about two seconds.
  timeout: 300_000,
  forbidOnly: !!process.env.CI,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${port}`,
    // The Chrome already on the machine, so there is nothing extra to download.
    channel: "chrome",
    viewport: { width: 390, height: 844 },
    // A step that cannot find its button fails here, not at the end of the whole test.
    actionTimeout: 20_000,
    hasTouch: true,
    isMobile: true,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    // Draws 3D in software where there is no graphics card.
    launchOptions: { args: ["--enable-unsafe-swiftshader"] },
  },
  webServer: {
    command: `npm run build && npx next start -p ${port}`,
    url: `http://localhost:${port}/play`,
    timeout: 180_000,
  },
});
