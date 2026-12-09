# S1-TST-06 — Bug Reports and Fix Verification

**GitHub issue:** [#55 — S1-TST-06](https://github.com/nikkobrycedua-maker/Hope-Inc.-/issues/55)  
**Project:** Hope, Inc. ERP  
**Status:** QA process documented; no application fix confirmed in this run

## 1. Purpose and Scope

This document defines how to report a reproducible defect, retest it after a
fix, and run related regression checks. A fix is verified only when the
original issue can be retested in a safe environment and the expected behavior
is observed after the fix.

The scope follows the [Hope Inc. ERP Student Guide](../../Experimental/Hope%20ERP/Hope_Inc_ERP_Student_Guide.pdf),
the current implementation, and earlier test tasks:

- Authentication, account approval, roles, and permissions.
- Dashboard and navigation.
- Customers; products and price history; HR; sales and sales details; payments;
  and reports.
- User Management and activity/audit records.
- The public product catalog and product visibility.

Test reports and implementation coverage do not establish that every feature
or permission has been tested. Testing must use an isolated test environment
and synthetic data; do not make test changes in production.

## 2. Bug Report Format

Create one GitHub issue per independently reproducible defect. Include enough
detail for another tester to reproduce it without exposing account identifiers,
credentials, access tokens, API keys, or production data.

```text
Bug ID / linked GitHub issue:
Bug title:
Module or feature:
Environment: application version/commit, browser and OS, test backend only
Test account requirements: role and account state; no email or password
Preconditions:
Steps to reproduce:
  1.
  2.
Expected result:
Actual result:
Severity: [assess impact; use the team's agreed scale]
Priority: [assess urgency; use the team's agreed scale]
Evidence: [redacted screenshot, browser output, or reproducible test]
Status: [current issue workflow / verification status below]
Assigned role or owner:
```

Attach screenshots or logs only after checking that they contain no personal
data, credentials, tokens, or production information. Record the test
environment and relevant build/commit so the original report and retest can be
compared.

## 3. Bug Verification Test Cases

### Verification procedure

1. **Reproduce:** Follow the linked report's exact preconditions and steps on
   the reported build in the designated test environment. Record the observed
   result; do not infer reproduction from a screenshot alone.
2. **Verify the fix:** Identify the candidate fix build/commit. Repeat the
   original steps with equivalent synthetic test data and confirm the expected
   behavior. If the defect still occurs, mark **Failed Retest**.
3. **Run regression checks:** Run the tests for the affected feature and
   closely related behavior (for example, login validation and dashboard
   access; or product save, Store visibility, and authorization).
4. **Record evidence:** Add command output, test-case IDs, build/commit, and
   sanitized evidence to the issue. Never include secrets.
5. **Update the issue:** Record the retest status, remaining limitations, and
   owner/role. Do not close an issue solely because a code change exists.

### Verification status definitions

- **Fixed** — the original defect was reproduced before the change, the retest
  now meets the expected result, and relevant regressions pass.
- **Failed Retest** — the original defect still occurs or the fix introduces a
  failure.
- **Not Reproducible** — the documented defect could not be reproduced under
  the recorded conditions; this is not the same as a verified fix.
- **Blocked** — a prerequisite such as the isolated environment, test data, or
  required account is unavailable.
- **Not Run** — the verification was not attempted.

### Bug-specific verification cases

No confirmed application defect or candidate fix was available for this run.
Use these cases when a defect issue is assigned; fill in the linked issue's
actual module, test data, expected behavior, and reproduction steps first.

#### BV-01 — Reproduce the reported defect

- **Test steps:** Confirm the issue's environment and preconditions; follow
  its steps exactly; record the actual result and sanitized evidence.
- **Expected result:** The reported failure is observable and matches the
  issue description, or the issue is marked Not Reproducible with conditions
  and attempts recorded.
- **Actual result:** No application defect issue was available to reproduce.
- **Status:** **Not Run**
- **Evidence / remarks:** No defect-specific account or test data was supplied.

#### BV-02 — Retest a candidate fix

- **Test steps:** Deploy/use the candidate fix in the isolated test
  environment; repeat BV-01 with equivalent synthetic data; compare actual
  behavior with the issue's expected result.
- **Expected result:** The original failure no longer occurs and the intended
  behavior is observed; relevant regression checks pass.
- **Actual result:** No candidate application fix was identified.
- **Status:** **Not Run**
- **Evidence / remarks:** No linked defect or fix commit was found in the
  available test documentation.

### Regression checks executed

These are baseline checks, not verification of a particular fix.

| Test case | Test steps | Expected result | Actual result | Status | Evidence |
|---|---|---|---|---|---|
| SMK-01 — Sign-in page | Open the sign-in route and inspect the heading, fields, and submit control. | The page and sign-in controls are visible. | All expected controls were visible. | **Passed** | `npm run test:smoke` |
| SMK-02 — Missing credentials | Submit the sign-in form with both fields empty. | Field-level errors identify both required values; no sign-in occurs. | Both errors appeared and the user remained on sign-in. | **Passed** | `npm run test:smoke` |
| SMK-03 — Malformed email | Submit a malformed email without valid credentials. | Browser validation rejects the email and keeps the user on sign-in. | The email error appeared and the user remained on sign-in. | **Passed** | `npm run test:smoke` |
| SMK-06 — Protected dashboard route | Open the dashboard directly in a fresh unauthenticated browser context. | Redirect to sign-in; protected dashboard content is unavailable. | Redirected to sign-in, displayed the prompt, and showed no dashboard content. | **Passed** | `npm run test:smoke` |
| Product-save regression suite | Run the focused product-save tests for authorization, visibility, updates, and audit stamps. | The defined authorization, visibility, update, and audit-stamp assertions pass. | 13 tests passed; 0 failed. | **Passed** | `node --test tests/product-save.test.js` |
| SMK-04 — Invalid Auth password | Submit a distinct incorrect password to the isolated test Auth service. | Auth rejects the credentials and does not open the dashboard. | Not executed; required isolated project/account variables were unavailable. | **Not Run** | Auth-dependent smoke test skipped. |
| SMK-05 — Valid account and dashboard | Sign in with an approved test account and inspect the dashboard for critical errors and key sections. | Redirect to the dashboard; Quick Actions, Recent Activity, and System Overview render without critical errors. | Not executed; no verified test project or approved test account was available. | **Not Run** | Authenticated smoke test skipped. |

The [automated smoke report](./S1-TST-05-Automated-Smoke-Test.md) records
selectors, setup requirements, and the full local smoke-test results.

## 4. Fix Verification Results

No concrete application bug issue or candidate application fix was confirmed
in the repository test reports or issue search:

- The existing S1-TST-01 through S1-TST-04 documents in this checkout contain
  task instructions, not completed defect reports or retest evidence.
- The S1-TST-05 report records four local smoke checks passing and two
  authentication checks Not Run. Its initial URL assertion mismatch was
  corrected in the test after confirming that the app removes the `result`
  query parameter after displaying it; it was not an application defect.
- The GitHub `label:bug` search returned no issues. Search results included
  QA task issues [#55](https://github.com/nikkobrycedua-maker/Hope-Inc.-/issues/55)
  and [#89](https://github.com/nikkobrycedua-maker/Hope-Inc.-/issues/89), not
  confirmed application bug reports.

Accordingly, **no defect is marked Fixed, Failed Retest, or Not Reproducible**.
The regression checks above passed, but they do not prove that an application
fix was delivered.

## 5. Testing Summary

**Execution date:** 2026-12-10

- **Verified fixes:** None; no linked application defect/fix was available.
- **Regression baseline:** Smoke checks passed (4 passed, 2 skipped); focused
  product-save tests passed (13/13); `npm run build` passed.
- **Unresolved defects:** None confirmed from the inspected reports. This does
  not establish that the application is defect-free.
- **Blockers:** A verified isolated Supabase test project and approved active
  test account are needed to run the invalid-password and authenticated
  dashboard checks. The configured local Supabase values were not used because
  they were not identified as a test environment.
- **Follow-up:** Link future defect reports to a concrete issue, capture a
  reproducible baseline, identify the fix build, and rerun the original and
  related regression cases before marking a fix verified.