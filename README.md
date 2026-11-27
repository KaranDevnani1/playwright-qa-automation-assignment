# Playwright Automation Assignment

## Overview

This project contains UI and API automation tests built using **Playwright and TypeScript**. It covers the SauceDemo application and the Restful Booker API, along with debugging unreliable tests and documenting exploratory testing findings.

## Tech Stack

- Playwright
- TypeScript
- Node.js
- Page Object Model (POM)
- Playwright API Testing
- GitHub Actions

## Project Structure

```text
ScriptAssist/
├── src/
│   ├── api/
│   │   └── BookingClient.ts
│   ├── fixtures/
│   │   ├── api-fixtures.ts
│   │   └── ui-fixtures.ts
│   ├── pages/
│   │   ├── CartPage.ts
│   │   ├── CheckoutPage.ts
│   │   ├── InventoryPage.ts
│   │   └── LoginPage.ts
│   └── utils/
│       └── test-data.ts
├── tests/
│   ├── api/
│   ├── auth/
│   ├── legacy/
│   └── ui/
├── bug-reports/
│   └── evidence/
├── .github/
│   └── workflows/
│       └── playwright.yml
├── .env.example
├── .gitignore
├── playwright.config.ts
├── package.json
└── README.md
```

## 1. UI Automation

Application: [SauceDemo](https://www.saucedemo.com)

The UI tests cover:

- Login scenarios for different user accounts.
- Product sorting and verification of the actual order.
- Adding and removing products from the cart.
- Cart contents and item count.
- Checkout flow and order total.
- Checkout form validations.
- Cart persistence after page reload.

The framework uses Page Object Model, reusable fixtures, stable locators, and Playwright assertions. Authentication state is saved and reused where appropriate.

**Reported test result:** 18 tests passed.

## 2. API Automation

API: [Restful Booker](https://restful-booker.herokuapp.com)

The API tests cover:

- API health check.
- Valid and invalid authentication.
- Creating and retrieving bookings.
- Updating bookings using PUT and PATCH.
- Deleting bookings and verifying deletion.
- Invalid IDs, payloads, and unauthenticated requests.

Reusable API helpers handle booking operations and cleanup of test data.

Some unexpected responses were observed during negative testing, including HTTP 500 for an invalid payload and HTTP 405 for updating a non-existent booking ID. These were recorded as observations rather than assumed to be defects.

**Reported test result:** 14 tests passed.

## 3. Debugging Unreliable Tests

The legacy tests were reviewed and updated to address:

- Missing `await` statements and fixed waits.
- Shared mutable variables between tests.
- Weak assertions that could pass without verifying the expected behaviour.
- Sorting tests that checked only the number of prices instead of their order.

The updated tests use awaited actions, web-first assertions, independent test data, and actual value comparisons.

**Repeatability check:**

```bash
npx playwright test tests/legacy --repeat-each=10 --workers=4
```

**Reported result:** 40 passed (1.4m).

Two practices used to prevent similar issues:

1. Await actions and use web-first assertions instead of fixed waits.
2. Keep tests independent and avoid shared mutable state.

## 4. Exploratory Testing

Exploratory testing was performed using `problem_user` and `performance_glitch_user`, with additional testing using `standard_user`.

The following issues were reproduced and documented:

| ID | Issue | Severity |
|---|---|---|
| BUG-001 | Incorrect product images displayed on the inventory page | Medium |
| BUG-002 | Last Name field overwrites the First Name field | High |
| BUG-003 | Checkout can be completed with an empty cart | High |

Supporting video, PDF, and screenshot evidence is included in the bug reports evidence folder where available.

## Running the Tests

Install dependencies:

```bash
npm ci
```

Install Playwright browsers:

```bash
npx playwright install
```

Create your local environment file (Windows PowerShell):

```powershell
Copy-Item .env.example .env
```

Run all tests:

```bash
npx playwright test
```

Run UI tests:

```bash
npx playwright test --project=chromium
```

Run API tests:

```bash
npx playwright test --project=api
```

Run legacy tests:

```bash
npx playwright test tests/legacy
```

View the HTML report:

```bash
npx playwright show-report
```

## CI/CD

GitHub Actions runs the Playwright test suite on pushes and pull requests to the configured branches. The HTML report is uploaded as a workflow artifact.

## AI Assistance

AI tools were used occasionally for guidance, debugging, and improving test implementation. The code was reviewed and tested during development.