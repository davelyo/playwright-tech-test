import { test as base, expect } from "@playwright/test";
import { AddEmployeePage } from "./pages/AddEmployeePage";
import { EmployeeListPage } from "./pages/EmployeeListPage";
import { EmployeeApi } from "./api/employeeApi";

type Fixtures = {
  addEmployeePage: AddEmployeePage;
  employeeListPage: EmployeeListPage;
  employeeApi: EmployeeApi;
  employeesToDelete: number[];
};

export const test = base.extend<Fixtures>({
  addEmployeePage: async ({ page }, use) => {
    await use(new AddEmployeePage(page));
  },

  employeeListPage: async ({ page }, use) => {
    await use(new EmployeeListPage(page));
  },

  employeeApi: async ({ page }, use) => {
    await use(new EmployeeApi(page.request));
  },

  employeesToDelete: async ({ employeeApi }, use) => {
    const ids: number[] = [];
    await use(ids);

    if (ids.length > 0) {
      const response = await employeeApi.deleteEmployees(ids);
      await expect(
        response,
        `Tear-down: DELETE employee ${ids.join(", ")}`,
      ).toBeOK();
    }
  },
});

export { expect };
