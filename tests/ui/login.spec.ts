import { test, expect } from "@playwright/test";
import { config } from "../../src/config";
import { LoginPage } from "../../src/ui/pages/LoginPage";

// Start logged out to test the authentication flow
test.use({ storageState: { cookies: [], origins: [] } });

test.describe("Login Page", () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test(
    "should require username and password",
    { tag: "@negative" },
    async ({ page }) => {
      await loginPage.login("", "");

      await expect(loginPage.requiredMessages).toHaveCount(2);
      await expect(page).toHaveURL(/auth\/login/);
    },
  );

  test(
    "should display error alert for invalid credentials",
    { tag: "@negative" },
    async ({ page }) => {
      await loginPage.login(config.orangeHrm.username, "invalidPassword");

      await expect(loginPage.errorAlert).toHaveText("Invalid credentials");
      await expect(page).toHaveURL(/auth\/login/);
    },
  );
});
