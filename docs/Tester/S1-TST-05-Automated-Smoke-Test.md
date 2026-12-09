# S1-TST-05 — Automated Smoke Test: Login and Main Page

**GitHub issue:** #52  
**Project:** Hope, Inc. ERP  
**Execution status:** Partial — local browser checks executed; authenticated checks not run

## Test Objective and Scope

Verify that the sign-in page loads, its required fields validate input, the
protected dashboard rejects an unauthenticated visitor, and an approved test
account can sign in to a usable dashboard without critical browser errors.

The automated suite uses Playwright and the application's real routes and
selectors. It does not create, edit, or delete business records.

## Project Inspection

- The [Student Guide](../../Experimental/Hope%20ERP/Hope_Inc_ERP_Student_Guide.pdf)
  describes the public landing page, registration, login, and role-based
  dashboards. It says new accounts begin as Users and distinguishes
  authentication from authorization.
- The current sign-in page is `frontend/Login/Login.html`. It validates email
  format and empty credentials in the browser, then calls Supabase Auth for
  valid-form submissions. Successful sign-in navigates to
  `../Dashboard/Dashboard.html`.
- Dashboard initialization checks the Supabase session, verifies the Auth
  user and active profile, and redirects missing or inactive sessions to the
  sign-in page. Its main view contains the dashboard heading, Quick Actions,
  Recent Activity, and System Overview.
- The auth/profile migration defaults new profiles to `user` and `pending`;
  an approved smoke account therefore must already be active. This follows the
  role decision recorded in `.github/copilot-instructions.md`.
- The existing `tests/product-save.test.js` uses Node's built-in test runner.
  No browser-testing framework or smoke-test script was configured. The
  existing S1-TST-01 through S1-TST-04 files in this checkout contain task
  instructions, not prior test execution results.
- Playwright Test was chosen as the smallest suitable addition because the
  acceptance checks require a real browser to exercise navigation, form
  validation, redirects, and rendered dashboard elements.

## Test Environment and Prerequisites

### Executed local environment

- Windows, Node.js 24.15.0, npm 11.12.1.
- Vite development server at `http://127.0.0.1:4179`.
- Playwright Test 1.65.2 with Chromium.
- With no explicitly verified smoke-test environment, the test runner
  overrides Vite's Supabase settings with a non-routable placeholder endpoint.
  It does not read or use `.env.local` for smoke authentication.
- Screenshots, video, and traces are disabled so test artifacts cannot capture
  account details.

### Requirements for authenticated cases

Provide a **dedicated, isolated test Supabase project** and a registered,
email-confirmed, active/approved test account. Do not use a production
project, real user account, or production data. Set these environment
variables only after verifying the project is isolated:

```powershell
$env:SMOKE_TEST_ENVIRONMENT = 'test'
$env:SMOKE_TEST_CONFIRMATION = 'I_VERIFIED_THIS_IS_AN_ISOLATED_TEST_PROJECT'
$env:SMOKE_TEST_SUPABASE_URL = 'https://<isolated-test-project>.supabase.co'
$env:SMOKE_TEST_SUPABASE_PUBLISHABLE_KEY = '<test-project-publishable-key>'
$env:SMOKE_TEST_EMAIL = '<approved-test-account-email>'
$env:SMOKE_TEST_PASSWORD = '<approved-test-account-password>'
$env:SMOKE_TEST_INVALID_PASSWORD = '<distinct-invalid-test-password>'
```

The project URL and publishable key are supplied to the local Vite process
through environment variables. The runner requires the explicit test
confirmation and account variables before enabling any authenticated
Supabase checks. Values are not printed by the test suite.

## Automated Test Cases and Results

| ID | Test and expected result | Actual result | Status |
|---|---|---|---|
| SMK-01 | Sign-in route loads with the sign-in heading, email and password fields, and submit button. | Page and expected controls were visible. | **Passed** |
| SMK-02 | Submitting empty fields identifies both missing email and password without authenticating. | Both field-level validation messages appeared; URL remained on sign-in. | **Passed** |
| SMK-03 | A malformed email is rejected before an authentication request. | Email validation appeared; URL remained on sign-in. | **Passed** |
| SMK-04 | A distinct incorrect password is rejected by the isolated test Auth service, without redirecting to the dashboard. | Not executed; isolated test project/account variables and invalid-password value were unavailable. | **Not Run** |
| SMK-05 | An approved test account signs in, reaches the dashboard, and sees its main sections without critical browser errors. | Not executed; no designated test account or verified isolated test project was available. | **Not Run** |
| SMK-06 | Opening the dashboard directly without a session redirects to sign-in; protected dashboard content is not shown. | Redirected to sign-in, displayed the sign-in prompt, and did not expose dashboard content. | **Passed** |

### Test commands

```powershell
npm install
npx playwright install chromium
npm run test:smoke
```

Run the existing focused regression test and build with:

```powershell
node --test tests/product-save.test.js
npm run build
```

## Execution Summary

Executed on 2026-12-10 against the local Vite app using Playwright/Chromium:

- Smoke tests: **4 passed, 2 skipped, 0 failed**.
- Existing product-save regression tests: **13 passed, 0 failed**.
- Production build: **passed**.
- Authenticated sign-in, backend rejection of an incorrect password, and the
  authenticated dashboard's runtime health remain **Not Run**.
- No screenshots or traces were collected. The Playwright terminal output is
  the available evidence for the executed checks.

The first local run exposed an assertion mismatch: the app intentionally
removes the `result` query parameter after displaying the sign-in prompt. The
test was updated to check the cleaned URL and visible prompt; the final run
passed. This was a test expectation correction, not an application defect.

## Defects, Blockers, and Recommendations

- **Blocker:** No designated isolated Supabase test project or approved active
  test-account credentials were available. The current `.env.local` settings
  were deliberately not used because they were not identified as a test
  environment.
- No defect was observed in the four locally executable checks.
- Provide approved test-only environment variables and rerun SMK-04 and
  SMK-05 before claiming the end-to-end authentication and dashboard smoke
  test is complete.
- Keep any future CI credentials in the CI secret store and point them only
  at a dedicated test project.
