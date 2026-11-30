import type { Locator, Page } from "@playwright/test";
import type { Employee } from "../employeeBuilder";
import type { CreateEmployeeResponse } from "../types";

export class AddEmployeePage {
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly employeeId: Locator;
  readonly saveButton: Locator;

  constructor(private readonly page: Page) {
    this.firstName = page.getByPlaceholder("First Name");
    this.lastName = page.getByPlaceholder("Last Name");
    // Employee ID field has no placeholder or label, so locate it by its form group
    this.employeeId = page
      .locator(".oxd-input-group")
      .filter({ hasText: "Employee Id" })
      .getByRole("textbox");
    this.saveButton = page.getByRole("button", { name: "Save" });
  }

  async goto(): Promise<void> {
    await this.page.goto("pim/addEmployee");
  }

  // Returns the new employee's number, read from the POST response,
  // so the test can clean up even if a later step fails
  async addEmployee(employee: Employee): Promise<number> {
    await this.firstName.fill(employee.firstName);
    await this.lastName.fill(employee.lastName);
    await this.employeeId.fill(employee.employeeId);

    const createResponse = this.page.waitForResponse(
      (response) =>
        response.url().endsWith("api/v2/pim/employees") &&
        response.request().method() === "POST",
    );
    await this.saveButton.click();

    const response = await createResponse;
    const { data } = (await response.json()) as CreateEmployeeResponse;
    return data.empNumber;
  }
}
