# Test Design Explanation

This document outlines how I chose and built the tests, the issues I found, and what I'd automate next. For setup and running the tests, see the [README](../README.md).

## Approach

As the first step for the technical test, I explored both systems by hand (the browser's developer tools) and with Postman, to see how they really behave rather than solely relying on the documentation. This showed me where the risks were (see [Issues found](#issues-found)), and several findings became tests.

I used the [MoJ Technical Guidance](https://technical-guidance.service.justice.gov.uk/) as a reference throughout, and link to the relevant page where a decision follows it.

The brief asks for one API test and one UI test. I implemented a small set around each one, so that each has its positive and negative paths:

- **API:** one endpoint, `GET /pet/{petId}`, with three negative tests
- **UI:** one journey, adding an employee and finding them in the Employee List, plus login (authentication) and list checks around it

## Scenarios and rationale

### API: `GET /pet/{petId}`

**Why this endpoint:** most clients of the API depend on reading a pet, and the endpoint has a clear contract in the Swagger spec: 200 for a pet, 404 when it is not found, and 400 for an invalid id. This gives meaningful negative tests. The tests also need real data, so each one creates a pet first and deletes it afterwards.

| Test                                     | Type     | Risk it covers                                                                |
| ---------------------------------------- | -------- | ----------------------------------------------------------------------------- |
| Returns a pet that exists                | Positive | The API returns exactly what was saved                                        |
| Returns 404 for an id that doesn't exist | Negative | A missing pet returns a clear 404, not a server error or empty result         |
| Returns 404 after the pet is deleted     | Negative | Deleting a pet removes it, which the tests' own clean-up relies on            |
| Rejects a non-numeric id with 400        | Negative | Invalid input is rejected. **Known defect:** Petstore returns 404 (see below) |

### UI: Add an employee, and login

**Why this journey:** adding an employee is a core HR task, it has real page interactions (a form, navigation, search and a results table), and its result can be checked in a second place (the Employee List). Login is tested first because everything else depends on it.

| Test                                                   | Type           | Risk it covers                                                 |
| ------------------------------------------------------ | -------------- | -------------------------------------------------------------- |
| Requires username and password                         | Negative       | An incomplete form cannot be submitted                         |
| Shows an error for invalid credentials                 | Negative       | A wrong password is refused with a clear message               |
| Shows the dashboard after login                        | Smoke          | The application is available and the saved session works       |
| Adds a new employee and finds them in the list         | Positive (E2E) | The full journey works, from saving to finding the employee    |
| Finds an employee in the list, created through the API | Positive       | The search works on its own                                    |
| Shows no records for an employee that doesn't exist    | Negative       | A search with no match says so, rather than showing wrong data |

The [Front End Engineering Standards](https://technical-guidance.service.justice.gov.uk/documentation/standards/justice-digital-front-end-engineering-standards.html#write-functional-tests) ask for functional tests that follow user journeys and cover more than the happy path. Six of the 11 tests are negative.

### The known defect

The non-numeric id test asserts what the spec says (400), and is marked `test.fail` with an annotation describing the defect. The run stays green, and the test report shows it as an expected failure. Once Petstore is fixed, the test passes unexpectedly and the run fails, prompting removal of the annotation.

This agrees with the [Development Principles](https://technical-guidance.service.justice.gov.uk/documentation/principles/development-principles.html#code-should-be-correct-clear-concise-in-that-order) that every fix should come with a test to prevent regressions, and here the test is in place before the fix arrives.

## Testing at the right layer

The brief asks for API and UI tests, and both systems are public demos I do not own, so these are the two layers available. Within them, I test each behaviour at the lowest layer that can prove it. UI tests are slower and less reliable, so I keep them for what only a browser can show.

**In this project:**

- **Test data is set up and cleaned up through the API, even in UI tests.** Doing this through the UI would be slower and could fail for reasons unrelated to the test.
- **The list test creates its employee through the API.** Locally it took about **4 s**, against **10 s** for the full journey through the form.
- **One end-to-end (E2E) journey still runs through the UI**, because only that proves what is saved in the form is what appears in the list.
- **Login rules belong at a lower layer.** Two UI checks cover the screen. Combinations of invalid usernames and passwords belong in API or unit tests.

## Development decisions

#### Fixtures own set-up and clean-up

The `pet` fixture creates a pet before each test and deletes it afterwards. The employee fixture deletes any employee a test created. Clean-up runs even when a test fails, and checks its response, so a failed clean-up is reported rather than leaving data behind.

#### Unique test data

`newPet()` and `newEmployee()` build valid data with unique ids, and take overrides for any values a test cares about. Unique ids let tests run in parallel on the shared demos without clashing.

#### Page objects that never assert

Page objects hold the locators and actions. Tests hold all the assertions, so each test reads as what it checks. The API clients return the raw response, so tests can check the status as well as the body.

#### Locators that are meaningful to users

Elements are located by role, placeholder or visible text, the way a user finds them. OrangeHRM has no test ids, so the Employee Id field is located by its form group. A comment explains why, in line with the [Development Principles](https://technical-guidance.service.justice.gov.uk/documentation/principles/development-principles.html#other-developers-are-users-too-treat-them-with-respect) that comments explain why rather than how.

#### Longer timeouts for OrangeHRM

The public demo is sometimes slow. In a stability check (`--repeat-each=10`), 11 of 101 runs failed, all on OrangeHRM responses slower than Playwright's 5 s default. After raising the UI assertion timeout to 10 s, all 101 passed. The test timeout is 60 s, because the E2E journey took 31.6 s in CI, over the 30 s default. Petstore keeps Playwright's defaults.

#### Configuration over hard-coded values

Base URLs and timeouts are set once in `playwright.config.ts`, as the [engineering standards](https://technical-guidance.service.justice.gov.uk/documentation/standards/justice-digital-software-engineering-standards.html#general) ask.

#### Quality gate in CI

On every push, GitHub Actions runs a typecheck, lint and format check, then the tests. The [engineering standards](https://technical-guidance.service.justice.gov.uk/documentation/standards/justice-digital-software-engineering-standards.html#deployment-amp-ci-cd) ask for automated tests on every commit and name ESLint as the linter. Commit messages in this project follow the same standard `type(scope): description` format.

### Left out on purpose

- **A BDD layer such as Gherkin.** The [Front End Engineering Standards](https://technical-guidance.service.justice.gov.uk/documentation/standards/justice-digital-front-end-engineering-standards.html#write-functional-tests) note that BDD only pays off when someone outside the development team, ideally the product manager, writes and owns the scenarios. I assumed there is no such audience here.
- **Load testing.** It should not be performed against public demos.

## Issues found

### In the systems under test

1. **Petstore returns 404 instead of 400 for a non-numeric id**, and exposes an internal Java exception in the message. This is covered by the known-defect test.
1. **Petstore allows any pet to be deleted** without the `api_key` header.
1. **Petstore does not validate input.** A pet with no name, or with a status outside the allowed values, is accepted, and a field of the wrong type returns a 500 error.
1. **OrangeHRM returns 422 instead of 404 for a deleted employee.**
1. **OrangeHRM has testability and accessibility gaps.** It has no test ids, and its labels are not linked to their inputs.

### While building the tests

These are not defects in the systems under test. I include them to show how the project developed, and the decision behind each fix.

1. **Two tests were given the same Employee Id** when running in parallel. **Fixed by:** always entering a unique Id.
1. **A clean-up step failed silently.** A trailing `/` in the URL returned 404, which clean-up accepted, so employees were left on the demo. **Fixed by:** correcting the URL, and requiring a successful response.
1. **"No Records Found" appeared twice on the page**, so the locator matched two elements. **Fixed by:** scoping it to the results area.
1. **Three assertions were missing `await`**, so a test could continue before the check finished. Lint found all three on its first run. **Fixed by:** adding await, with lint now in CI to catch it.

## Additional scenarios

In priority order, based on the impact on users if it fails, how likely it is to fail, and whether a cheaper, lower-layer test could catch it.

**Petstore API**

1. Create, read, update and delete (CRUD) one pet, checking each step
1. Responses match the Swagger spec
1. Deleting without credentials is refused
1. Required fields and data types are validated (400, not 200 or 500)
1. Invalid ids do not expose internal errors

**OrangeHRM**

Tags show the best layer to test at, main layer first: `API` for rules and variations, `UI` for a journey or a screen check.

1. A non-admin user cannot open Admin pages or call Admin APIs `API` `UI`
1. Logged-out users are redirected to login, and logging out ends the session `API` `UI`
1. Add Employee rejects missing fields and a duplicate Employee Id `API` `UI`
1. An employee requests leave and a manager approves it `UI`
1. Deleting an employee through the UI, including the confirmation dialog `UI`

**Non-functional**

1. **Accessibility:** an automated scan of the main pages against WCAG 2.2 AA, with a tool such as Pa11y, plus keyboard-only and screen-reader testing, as the [Frontend Development Principles](https://technical-guidance.service.justice.gov.uk/documentation/principles/frontend-development-principles.html#make-your-service-accessible) recommend.
1. **Security:** authorisation checks at the API, and script entered into form fields is displayed as plain text.
1. **Browser and device coverage:** a small smoke set on Firefox, WebKit and a mobile viewport, enabled through configuration.
1. **Performance:** response-time limits for key API calls, and load testing against a dedicated test environment.
