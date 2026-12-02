# Playwright Technical Test

[![Playwright Tests](https://github.com/davelyo/playwright-tech-test/actions/workflows/tests.yml/badge.svg)](https://github.com/davelyo/playwright-tech-test/actions/workflows/tests.yml)

API and UI test automation with Playwright and TypeScript, against two public demo systems:

- **API:** `GET /pet/{petId}` on [Swagger Petstore](https://petstore.swagger.io/)
- **UI:** login, Add Employee and Employee List on the [OrangeHRM demo](https://opensource-demo.orangehrmlive.com/)

The approach and rationale for the scenarios, the issues found and the additional scenarios I'd automate next are in the **[Test Design Explanation](docs/TEST_DESIGN.md)**.

## Tech stack

<table>
    <tr>
        <td><strong>Language and runtime</strong></td>
        <td>TypeScript 6 on Node.js 26</td>
    </tr>
    <tr>
        <td><strong>Test runner</strong></td>
        <td>Playwright Test 1.65, for both the API and UI tests, driving Chromium</td>
    </tr>
    <tr>
        <td><strong>Quality gates</strong></td>
        <td><code>tsc</code>, ESLint with Playwright rules, Prettier</td>
    </tr>
    <tr>
        <td><strong>CI</strong></td>
        <td>GitHub Actions</td>
    </tr>
    <tr>
        <td><strong>Configuration</strong></td>
        <td><code>playwright.config.ts</code></td>
    </tr>
</table>

## Running the tests

### Requirements

> [!NOTE]
> Both systems under test are public demos, so the tests need internet access. No environment variables or accounts are needed: the OrangeHRM login (`Admin` / `admin123`) is shown on the demo's own login page.

- Node.js 26 (the version is in `.nvmrc`)

### Setup

From the repository root, run:

```bash
nvm use
npm ci
npx playwright install chromium
```

### Commands

| Command                 | What it does                              |
| ----------------------- | ----------------------------------------- |
| `npm test`              | Run all tests                             |
| `npm run test:api`      | Run the API tests only                    |
| `npm run test:ui`       | Run the UI tests only                     |
| `npm run test:smoke`    | Run the smoke tests: one API, one UI      |
| `npm run test:negative` | Run the negative tests only               |
| `npm run report`        | Open the HTML report from the last run    |
| `npm run typecheck`     | Check types                               |
| `npm run lint`          | Lint, including Playwright-specific rules |
| `npm run format:check`  | Check formatting                          |

### Additional commands

```bash
npx playwright test --headed            # run tests with a visible browser
npx playwright test --repeat-each=10    # check stability and spot flaky tests
```

When a test fails, its trace, screenshot and video are kept in `test-results/` and linked from the HTML report.

### Running against another environment

The tests target the public demos by default. To point the same tests at another environment, set any of these variables:

| Variable             | Default                                                    |
| -------------------- | ---------------------------------------------------------- |
| `PETSTORE_BASE_URL`  | `https://petstore.swagger.io/v2/`                          |
| `ORANGEHRM_BASE_URL` | `https://opensource-demo.orangehrmlive.com/web/index.php/` |
| `ORANGEHRM_USERNAME` | `Admin`                                                    |
| `ORANGEHRM_PASSWORD` | `admin123`                                                 |

Base URLs must end with `/`. The defaults are in [src/config.ts](src/config.ts).

## Project structure

```text
playwright-tech-test/
├── .github/workflows/tests.yml     GitHub Actions workflow
├── docs/TEST_DESIGN.md             Test Design Explanation
├── src/
│   ├── config.ts                   Base URLs and login, from environment variables
│   ├── api/                        Petstore API
│   │   ├── petApi.ts               Client: one method per endpoint, returns the raw response
│   │   ├── petBuilder.ts           Test data: newPet(), uniquePetId()
│   │   ├── fixtures.ts             Creates a pet before each test and deletes it after
│   │   └── types.ts                Pet and error response types
│   └── ui/                         OrangeHRM
│       ├── pages/                  Page objects: own every locator and action, never assert
│       │   ├── LoginPage.ts
│       │   ├── AddEmployeePage.ts
│       │   └── EmployeeListPage.ts
│       ├── api/employeeApi.ts      OrangeHRM API client, for set-up and clean-up only
│       ├── employeeBuilder.ts      Test data: newEmployee(), uniqueEmployeeId()
│       ├── fixtures.ts             Page objects, and deletes created employees after each test
│       └── types.ts
├── tests/
│   ├── api/pet.spec.ts             API tests
│   └── ui/                         UI tests
│       ├── auth.setup.ts           Logs in once and saves the session
│       ├── login.spec.ts           Starts logged out
│       ├── dashboard.spec.ts
│       ├── employee.spec.ts
│       └── employeeList.spec.ts
├── eslint.config.mjs               Lint rules
├── playwright.config.ts            Projects: api, setup, ui
└── tsconfig.json
```

## Scenarios

| Area          | Scenario                                                                                       | Type                    | Tags                        |
| ------------- | ---------------------------------------------------------------------------------------------- | ----------------------- | --------------------------- |
| API           | [Returns a pet that exists](tests/api/pet.spec.ts#L8-L16)                                      | Positive                | `@smoke`                    |
| API           | [Returns 404 for an id that doesn't exist](tests/api/pet.spec.ts#L18-L27)                      | Negative                | `@negative`                 |
| API           | [Returns 404 after the pet is deleted](tests/api/pet.spec.ts#L29-L39)                          | Negative                | `@negative`                 |
| API           | [Rejects a non-numeric id with 400](tests/api/pet.spec.ts#L41-L56)                             | Negative (known defect) | `@negative` `@known-defect` |
| UI: Login     | [Requires username and password](tests/ui/login.spec.ts#L16-L25)                               | Negative                | `@negative`                 |
| UI: Login     | [Shows an error for invalid credentials](tests/ui/login.spec.ts#L27-L36)                       | Negative                | `@negative`                 |
| UI: Dashboard | [Shows the dashboard after login](tests/ui/dashboard.spec.ts#L3-L8)                            | Smoke                   | `@smoke`                    |
| UI: PIM       | [Adds a new employee and finds them in the list](tests/ui/employee.spec.ts#L5-L38)             | Positive (E2E)          | `@e2e`                      |
| UI: PIM       | [Finds an employee in the list, created through the API](tests/ui/employeeList.spec.ts#L6-L22) | Positive                |                             |
| UI: PIM       | [Shows no records for an employee that doesn't exist](tests/ui/employeeList.spec.ts#L24-L36)   | Negative                | `@negative`                 |

Tags let you run a subset across both projects, for example `npx playwright test --grep @e2e`.

> [!NOTE]
> **The known defect is expected to fail.** The Swagger spec says an invalid id returns 400, but Petstore returns 404. The test asserts the spec and is marked `test.fail`, so the report shows it as an expected failure. The defect is tracked in the suite: once Petstore is fixed, the test passes unexpectedly and the run fails, prompting removal of the `test.fail` annotation.

## Continuous integration

[.github/workflows/tests.yml](.github/workflows/tests.yml) runs on every push, on pull requests to `main`, nightly, and on demand from the Actions tab, where you can choose a tag to run a subset. Each run does a typecheck, lint and format check, then runs the tests in Chromium, on one worker with one retry. The HTML report, with traces for any failures, is uploaded as the `playwright-report` artifact.
