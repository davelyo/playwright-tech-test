import { test as setup, expect } from "@playwright/test";
import { LoginPage } from "../../src/ui/pages/LoginPage";

// Public credentials shown on the OrangeHRM demo's own login page
const USERNAME = "Admin";
const PASSWORD = "admin123";
const STORAGE_STATE = "playwright/.auth/storageState.json";

setup("auth setup", async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.goto();
  await loginPage.login(USERNAME, PASSWORD);

  await expect(page).toHaveURL(/dashboard/);
  await page.context().storageState({ path: STORAGE_STATE });
});
