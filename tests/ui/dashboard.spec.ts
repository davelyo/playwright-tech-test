import { test, expect } from "@playwright/test";

test("should display the dashboard", async ({ page }) => {
  await page.goto("dashboard/index");

  await expect(page).toHaveURL(/dashboard/);
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
});
