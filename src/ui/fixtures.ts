import { test as base, expect } from "@playwright/test";
import { AddEmployeePage } from "./pages/AddEmployeePage";
import { EmployeeListPage } from "./pages/EmployeeListPage";

type Fixtures = {
  addEmployeePage: AddEmployeePage;
  employeeListPage: EmployeeListPage;
  employeesToDelete: number[];
};

export const test = base.extend<Fixtures>({
  addEmployeePage: async ({ page }, use) => {
    await use(new AddEmployeePage(page));
  },

  employeeListPage: async ({ page }, use) => {
    await use(new EmployeeListPage(page));
  },

  employeesToDelete: async ({ page }, use) => {
    const ids: number[] = [];
    await use(ids);

    if (ids.length > 0) {
      const response = await page.request.delete("api/v2/pim/employees", {
        data: { ids },
      });
      expect(response, `Tear-down: DELETE employee ${ids.join(", ")}`).toBeOK();
    }
  },
});

export { expect };
