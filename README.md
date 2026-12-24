# FakeStore REST API — Playwright + TypeScript Automation Framework

[![API Tests](https://github.com/Madhan369/fakestore-api-playwright-ts/actions/workflows/api-tests.yml/badge.svg)](https://github.com/Madhan369/fakestore-api-playwright-ts/actions/workflows/api-tests.yml)
[![Live Allure Report](https://img.shields.io/badge/Allure_Report-Live-brightgreen)](https://madhan369.github.io/fakestore-api-playwright-ts/)
![Playwright](https://img.shields.io/github/package-json/dependency-version/Madhan369/fakestore-api-playwright-ts/dev/@playwright/test?logo=playwright&label=Playwright)
![TypeScript](https://img.shields.io/github/package-json/dependency-version/Madhan369/fakestore-api-playwright-ts/dev/typescript?logo=typescript&logoColor=white&label=TypeScript)
![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A522.18-339933?logo=nodedotjs&logoColor=white)
[![ESLint](https://img.shields.io/badge/lint-ESLint-4B32C3?logo=eslint&logoColor=white)](eslint.config.mjs)
[![code style: prettier](https://img.shields.io/badge/code_style-prettier-ff69b4?logo=prettier&logoColor=white)](https://prettier.io)

## Project Overview

A clean, modular, strictly typed REST API test automation framework built with **Playwright** and **TypeScript** for the [FakeStore REST API](https://fakestoreapi.com).

Key highlights:

- **59 automated API tests** covering Authentication, Products, Users, Carts, Draft-07 JSON Schema validation, End-to-End CRUD workflows, Negative & Edge cases, and Response Headers / SLA checks.
- **Zero duplicate setup** via custom Playwright fixtures (`apiFixtures.ts`) providing cached test data, `.env`-driven login credentials, per-test response timing, and automatic redacted request/response evidence attachments.
- **Strict contract validation** using **AJV + `ajv-formats`** with cached compiled validators and Draft-07 schemas.
- **Multi-format reporting & traceability** with Playwright HTML Report, List/Dot/GitHub reporters, **Allure Report** (`epic`, `feature`, `story`, `severity`, and Excel test-case ID links), trend history on GitHub Pages, and `retain-on-failure` traces.
- **CI-ready** with a GitHub Actions workflow, least-privilege permissions, artifact uploads, and strict TypeScript type-checking (`tsc --noEmit`).
- **QA documentation** included in [FakeStore_API_Test_Cases.xlsx](FakeStore_API_Test_Cases.xlsx) (`Test Scenarios` summary sheet + 59 detailed test cases).

---

## Technology Stack

| Layer              | Tool / Library                                                               |
| ------------------ | ---------------------------------------------------------------------------- |
| Test Runner        | `@playwright/test` (`^1.66.1`)                                               |
| Language           | TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`, `^6.0.3`)      |
| Runtime            | Node.js `22.18+` (Java `17+` for Allure HTML generation)                     |
| Schema Validation  | `ajv` (`^8.20.0`) + `ajv-formats` (`^3.0.1`)                                 |
| Reporting          | Playwright HTML, List/Dot/GitHub, `allure-playwright` + `allure-commandline` |
| CI/CD              | GitHub Actions                                                               |
| Test Documentation | Excel (`FakeStore_API_Test_Cases.xlsx`)                                      |

---

## Framework Architecture

```mermaid
flowchart TD
    CI["GitHub Actions / Local CLI"] --> PW["playwright.config.ts (api project)"]
    PW --> Specs["tests/api/*.spec.ts"]
    Specs --> Fixtures["fixtures/apiFixtures.ts<br/>(testData, loginPayload, evidence & timing)"]
    Fixtures --> Env["utils/env.ts + .env"]
    Fixtures --> Reader["utils/dataReader.ts (JSON cache)"]
    Reader --> Data["testdata/apiTestData.json"]
    Specs --> Routes["api/endpoints/routes.ts<br/>(Routes + buildRoute)"]
    Specs --> Assertions["utils/assertions.ts<br/>(schema, sort, headers & SLA)"]
    Specs --> Http["utils/http.ts<br/>(extractErrorMessage)"]
    Assertions --> Validator["utils/schemaValidator.ts<br/>(AJV + ajv-formats)"]
    Validator --> Schemas["api/schemas/*_api_schema.json"]
    Specs --> API["FakeStore REST API<br/>https://fakestoreapi.com"]
    Fixtures --> Reports["Playwright HTML Report /<br/>Allure Report / Traces"]
```

---

## Project Folder Structure

```text
fakestore-api-playwright-ts/
├── .github/
│   ├── dependabot.yml                # Weekly dependency updates (npm & GitHub Actions)
│   └── workflows/
│       └── api-tests.yml             # GitHub Actions CI workflow
├── api/
│   ├── endpoints/
│   │   └── routes.ts                 # Centralized Routes constants + buildRoute() helper
│   ├── schemas/
│   │   ├── index.ts                  # Centralized Schemas path constants
│   │   ├── product_api_schema.json   # Draft-07 schema for Product responses
│   │   ├── user_api_schema.json      # Draft-07 schema for User responses
│   │   └── cart_api_schema.json      # Draft-07 schema for Cart responses
│   └── types.ts                      # Shared TypeScript interfaces
├── docs/
│   └── screenshots/                  # Report screenshots used in this README
├── fixtures/
│   └── apiFixtures.ts                # Custom fixtures: testData, loginPayload, timing & evidence
├── scripts/
│   └── writeAllureMeta.mjs           # Writes Allure environment, categories & executor metadata
├── testdata/
│   └── apiTestData.json              # Deterministic CRUD & negative test data
├── tests/
│   └── api/
│       ├── auth.spec.ts              # Authentication API tests
│       ├── products.spec.ts          # Products API tests
│       ├── users.spec.ts             # Users API tests
│       ├── carts.spec.ts             # Carts API tests
│       ├── schemas.spec.ts           # Single & collection JSON schema validation
│       ├── workflows.spec.ts         # Sequential Create → Update → Delete workflows
│       ├── negative.spec.ts          # Negative & edge-case tests
│       └── headers-sla.spec.ts       # Content-Type header & SLA timing tests
├── utils/
│   ├── allure.ts                     # Allure metadata & Excel test-case ID helper
│   ├── assertions.ts                 # Reusable schema, sort, and SLA assertions
│   ├── config.ts                     # Validated, read-only test config & on-demand credentials
│   ├── dataReader.ts                 # Cached JSON file reader (DataProvider)
│   ├── env.ts                        # .env loader (process.env takes precedence)
│   ├── http.ts                       # Error response message extractor
│   └── schemaValidator.ts            # AJV + ajv-formats Draft-07 validator
├── .env.example                      # Safe environment variable template
├── .gitignore
├── .prettierignore
├── .prettierrc                       # Prettier formatting rules
├── eslint.config.mjs                 # ESLint + typescript-eslint + Playwright rules
├── FakeStore_API_Test_Cases.xlsx     # Test Scenarios & 59 detailed test cases
├── package.json
├── playwright.config.ts              # API-only Playwright configuration
└── tsconfig.json                     # Strict TypeScript configuration
```

---

## Framework Setup Instructions

### Prerequisites

- **Node.js** `22.18+`
- **npm** `10+`
- **Java JRE/JDK** `17+` _(required only to generate/open Allure HTML reports locally)_
- **Git**

---

## Installation Instructions

```bash
# 1. Clone the repository
git clone https://github.com/Madhan369/fakestore-api-playwright-ts.git
cd fakestore-api-playwright-ts

# 2. Install dependencies
npm ci
```

> No Playwright browser binaries are required because this suite runs API tests via `APIRequestContext`.

---

## Environment Configuration

1. Copy the template file:

   ```bash
   cp .env.example .env
   ```

2. Fill in the values in `.env` (real `process.env` variables set on the CLI or in CI always take precedence over `.env`):

| Variable          | Description                                                    | Example                    |
| ----------------- | -------------------------------------------------------------- | -------------------------- |
| `API_BASE_URL`    | Base URL for FakeStore API                                     | `https://fakestoreapi.com` |
| `API_USERNAME`    | Valid login username                                           | `your_username`            |
| `API_PASSWORD`    | Valid login password                                           | `your_password`            |
| `USER_ID`         | Existing user ID for read/update/delete tests                  | `1`                        |
| `PRODUCT_ID`      | Existing product ID for read/update/delete tests               | `1`                        |
| `CART_ID`         | Existing cart ID for read/update/delete tests                  | `1`                        |
| `LIMIT`           | Limit parameter for list endpoints                             | `3`                        |
| `START_DATE`      | Start date for cart range filtering (`YYYY-MM-DD`)             | `2019-12-10`               |
| `END_DATE`        | End date for cart range filtering (`YYYY-MM-DD`)               | `2020-10-10`               |
| `API_SLA_MS`      | Max allowed response time in milliseconds                      | `3000`                     |
| `ATTACH_EVIDENCE` | Request/response attachment mode (`all` \| `failed` \| `none`) | `all`                      |

### GitHub Secrets (CI)

The login tests need `API_USERNAME` and `API_PASSWORD`. All other variables are already set in the workflow file.

Add both secrets in **two places** under **Settings → Secrets and variables**:

| Secret store   | Path                                          | Used by                                  |
| -------------- | --------------------------------------------- | ---------------------------------------- |
| **Actions**    | Settings → Secrets and variables → Actions    | Pushes, manual runs, and scheduled runs  |
| **Dependabot** | Settings → Secrets and variables → Dependabot | CI on pull requests opened by Dependabot |

> **Why both?** GitHub does not pass Actions secrets to workflows triggered by Dependabot. Without the Dependabot copies, the 2 login tests fail on every Dependabot pull request with `Missing required environment variable: API_USERNAME`, and the other 57 tests still pass.

---

## Test Execution Commands

| Command                   | Description                                      |
| ------------------------- | ------------------------------------------------ |
| `npm test`                | Run all tests                                    |
| `npm run test:api`        | Run the `api` project (all 59 tests)             |
| `npm run test:sanity`     | Run `@sanity` tests (8 tests)                    |
| `npm run test:regression` | Run `@regression` tests (48 tests)               |
| `npm run test:e2e`        | Run `@end-to-end` workflow tests (3 tests)       |
| `npm run typecheck`       | Run strict TypeScript check (`tsc --noEmit`)     |
| `npm run lint`            | Run ESLint across the project                    |
| `npm run lint:fix`        | Run ESLint with auto-fix                         |
| `npm run format`          | Format project files with Prettier               |
| `npm run format:check`    | Check formatting without modifying files         |
| `npm run test:report`     | Open the Playwright HTML report                  |
| `npm run allure:clean`    | Delete `allure-results/` and `allure-report/`    |
| `npm run allure:generate` | Generate `allure-report/` from `allure-results/` |
| `npm run allure:open`     | Open the generated Allure HTML report            |
| `npm run allure:serve`    | Build and open a live Allure report              |

---

## API Test Coverage Details

Full test case documentation is available in [FakeStore_API_Test_Cases.xlsx](FakeStore_API_Test_Cases.xlsx).

| Scenario ID | Module                                        | Spec File                       | Tags                     | Count  |
| ----------- | --------------------------------------------- | ------------------------------- | ------------------------ | :----: |
| `TS_001`    | Authentication API                            | `tests/api/auth.spec.ts`        | `@sanity`, `@regression` |   2    |
| `TS_002`    | Products API                                  | `tests/api/products.spec.ts`    | `@sanity`, `@regression` |   10   |
| `TS_003`    | Users API                                     | `tests/api/users.spec.ts`       | `@sanity`, `@regression` |   8    |
| `TS_004`    | Carts API                                     | `tests/api/carts.spec.ts`       | `@sanity`, `@regression` |   10   |
| `TS_005`    | JSON Schema Validation (single + collections) | `tests/api/schemas.spec.ts`     | `@regression`            |   6    |
| `TS_006`    | End-to-End CRUD Workflows                     | `tests/api/workflows.spec.ts`   | `@end-to-end`            |   3    |
| `TS_007`    | Negative & Edge-Case API                      | `tests/api/negative.spec.ts`    | `@regression`            |   12   |
| `TS_008`    | Response Headers & SLA                        | `tests/api/headers-sla.spec.ts` | `@regression`            |   8    |
| **Total**   |                                               | **8 spec files**                |                          | **59** |

---

## Sample Test Reports

Every test run automatically produces rich debugging evidence:

- **Playwright HTML Report** (`npm run test:report`) — Pass/fail summary, step timings, and attached JSON evidence.
- **Allure Report** (`npm run allure:serve`) — Suites, Behaviors, timelines, graphs, retries, **Environment**, **Categories**, **Executors** metadata (`scripts/writeAllureMeta.mjs`), and formatted request/response JSON attachments.
- **API Request & Response Evidence** — Automatically captured by `fixtures/apiFixtures.ts` with:
  - Structured `{ request: { method, url, data }, response: { status, durationMs, headers, body } }` JSON.
  - Sensitive fields (`username`, `password`, `token`, `authorization`, `api_key`, `secret`) automatically redacted as `***REDACTED***`.
  - Only key response headers are kept (allowlist: `content-type`, `content-length`, `date`, `cache-control`, `etag`, `location`, `x-request-id`).
  - Controlled via `ATTACH_EVIDENCE=all|failed|none` (defaults to `all` locally and in CI).
- **Playwright Traces** (`trace: 'retain-on-failure'`) — Saved under `test-results/` and uploaded as a GitHub Actions artifact on failure. Open locally with:
  ```bash
  npx playwright show-trace test-results/<folder>/trace.zip
  ```

---

## Screenshots of Test Execution

### Playwright HTML Report (59 Passed)

![Playwright HTML Report](docs/screenshots/playwright-report.png)

### Allure Report Overview (100% Pass Rate)

![Allure Report Overview](docs/screenshots/allure-overview.png)

### Allure Suites Breakdown

![Allure Suites Breakdown](docs/screenshots/allure-suites.png)

### API Request & Response Evidence (Redacted)

![API Request and Response Evidence](docs/screenshots/api-evidence.png)
