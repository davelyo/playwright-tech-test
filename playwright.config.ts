import { defineConfig, devices } from "@playwright/test";

// OrangeHRM is a shared public demo and sometimes takes over 5s to respond
const UI_TIMEOUTS = {
  timeout: 60_000,
  expect: { timeout: 10_000 },
};

export default defineConfig({
  testDir: "./tests",
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 1 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ["list"],
    ["html", { open: "never" }],
    ...(process.env.CI ? [["github"] as const] : []),
  ],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },

  projects: [
    {
      name: "api",
      testDir: "./tests/api",
      use: {
        baseURL: "https://petstore.swagger.io/v2/",
      },
    },
    {
      name: "setup",
      testDir: "./tests/ui",
      testMatch: "**/*.setup.ts",
      ...UI_TIMEOUTS,
      use: {
        ...devices["Desktop Chrome"],
        baseURL: "https://opensource-demo.orangehrmlive.com/web/index.php/",
      },
    },
    {
      name: "ui",
      testDir: "./tests/ui",
      dependencies: ["setup"],
      ...UI_TIMEOUTS,
      use: {
        ...devices["Desktop Chrome"],
        baseURL: "https://opensource-demo.orangehrmlive.com/web/index.php/",
        storageState: "playwright/.auth/storageState.json",
      },
    },
  ],
});
