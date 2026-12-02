import { test, expect } from "../../src/ui/fixtures";
import { newEmployee, uniqueEmployeeId } from "../../src/ui/employeeBuilder";

test.describe("PIM Employee List", () => {
  // Only the list is being tested, so the employee is created via the API.
  test("should find an employee in the list", async ({
    employeeApi,
    employeesToDelete,
    employeeListPage,
  }) => {
    const employee = newEmployee();
    const empNumber = await employeeApi.addEmployee(employee);
    employeesToDelete.push(empNumber);

    await employeeListPage.goto();
    await employeeListPage.searchByEmployeeId(employee.employeeId);

    await expect(employeeListPage.recordsFound).toHaveText("(1) Record Found");
    const row = employeeListPage.rowFor(employee.employeeId);
    await expect(row).toContainText(employee.firstName);
    await expect(row).toContainText(employee.lastName);
  });

  test(
    "should show no records for a non-existent employee",
    { tag: "@negative" },
    async ({ employeeListPage }) => {
      // A fresh unique id that doesn't exist
      await employeeListPage.goto();
      await employeeListPage.searchByEmployeeId(uniqueEmployeeId());

      await expect(employeeListPage.recordsFound).toHaveText(
        "No Records Found",
      );
    },
  );
});
