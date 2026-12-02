import { test, expect } from "../../src/ui/fixtures";
import { newEmployee } from "../../src/ui/employeeBuilder";

test.describe("PIM Add Employee", () => {
  test(
    "should add a new employee and find it in the list",
    { tag: "@e2e" },
    async ({ page, addEmployeePage, employeeListPage, employeesToDelete }) => {
      const employee = newEmployee();

      await test.step("add a new employee", async () => {
        await addEmployeePage.goto();
        const empNumber = await addEmployeePage.addEmployee(employee);
        employeesToDelete.push(empNumber);

        await expect(page).toHaveURL(
          new RegExp(`pim/viewPersonalDetails/empNumber/${empNumber}`),
        );
        await expect(
          page.getByRole("heading", {
            name: `${employee.firstName} ${employee.lastName}`,
          }),
        ).toBeVisible();
      });

      await test.step("find the new employee in the list", async () => {
        await employeeListPage.goto();
        await employeeListPage.searchByEmployeeId(employee.employeeId);

        await expect(employeeListPage.recordsFound).toHaveText(
          "(1) Record Found",
        );
        const row = employeeListPage.rowFor(employee.employeeId);
        await expect(row).toContainText(employee.firstName);
        await expect(row).toContainText(employee.lastName);
      });
    },
  );
});
