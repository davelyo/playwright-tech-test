import { test, expect } from "../../src/ui/fixtures";
import { newEmployee } from "../../src/ui/employeeBuilder";

test.describe("PIM Add Employee", () => {
  test("should add a new employee", async ({
    page,
    addEmployeePage,
    employeesToDelete,
  }) => {
    const employee = newEmployee();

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
});
