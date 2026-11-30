export type Employee = {
  firstName: string;
  lastName: string;
  employeeId: string; // max 10 characters
};

export function uniqueEmployeeId(): string {
  return Math.floor(Math.random() * 1_000_000_000).toString();
}

export function newEmployee(overrides?: Partial<Employee>): Employee {
  return {
    firstName: `QA-${Date.now()}`,
    lastName: "Test",
    employeeId: uniqueEmployeeId(),
    ...overrides,
  };
}
