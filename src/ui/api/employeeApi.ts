import type { APIRequestContext, APIResponse } from "@playwright/test";
import type { Employee } from "../employeeBuilder";
import type { CreateEmployeeResponse } from "../types";

// Thin client for OrangeHRM API, used for set-up and clean-up.
// Built on page.request, so it uses browser context cookies.
export class EmployeeApi {
  constructor(private readonly request: APIRequestContext) {}

  async addEmployee(employee: Employee): Promise<number> {
    const response = await this.request.post("api/v2/pim/employees", {
      data: employee,
    });
    if (!response.ok()) {
      throw new Error(
        `Failed to create employee: ${response.status()} ${await response.text()}`,
      );
    }
    const { data } = (await response.json()) as CreateEmployeeResponse;
    return data.empNumber;
  }

  deleteEmployees(ids: number[]): Promise<APIResponse> {
    return this.request.delete("api/v2/pim/employees", {
      data: { ids },
    });
  }
}
