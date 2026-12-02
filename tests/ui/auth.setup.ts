import { test as setup, expect } from "@playwright/test";
import { config } from "../../src/config";
import { LoginPage } from "../../src/ui/pages/LoginPage";

const STORAGE_STATE = "playwright/.auth/storageState.json";

setup("auth setup", async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.goto();
  await loginPage.login(config.orangeHrm.username, config.orangeHrm.password);

  await expect(page).toHaveURL(/dashboard/);
  await page.context().storageState({ path: STORAGE_STATE });
});
