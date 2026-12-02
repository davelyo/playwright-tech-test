import type { Locator, Page } from "@playwright/test";

export class EmployeeListPage {
  readonly employeeId: Locator;
  readonly searchButton: Locator;
  readonly recordsFound: Locator;

  constructor(private readonly page: Page) {
    // Employee ID field has no placeholder or label, so locate it by its form group
    this.employeeId = page
      .locator(".oxd-input-group")
      .filter({ hasText: "Employee Id" })
      .getByRole("textbox");
    this.searchButton = page.getByRole("button", { name: "Search" });
    // "No Records Found" also appears in an info toast
    this.recordsFound = page
      .locator(".orangehrm-paper-container")
      .getByText(/Records? Found/);
  }

  async goto(): Promise<void> {
    // Wait for the page's own unfiltered list to load. Otherwise it can
    // arrive after a search and replace the filtered results.
    const initialList = this.page.waitForResponse((response) => {
      const url = new URL(response.url());
      return (
        url.pathname.endsWith("/api/v2/pim/employees") &&
        url.searchParams.get("model") === "detailed"
      );
    });
    await this.page.goto("pim/viewEmployeeList");
    await initialList;
  }

  async searchByEmployeeId(employeeId: string): Promise<void> {
    await this.employeeId.fill(employeeId);
    await this.searchButton.click();
  }

  rowFor(employeeId: string): Locator {
    return this.page.getByRole("row").filter({ hasText: employeeId });
  }
}
