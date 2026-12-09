# S3-TST-04 — Salary Visibility and HR Per-Right Permission Tests

## 1. Objective

Verify that salary information and Human Resources (HR) features are accessible only to accounts with the required permissions.

Testing must confirm that:

- Salary information is visible only to authorized accounts.
- HR module access follows the `hr.view` permission.
- Job history access follows the `hr.jhView` permission.
- Adding, editing, and deleting job history records follow their individual permission rights.
- Frontend menus and buttons match the permissions assigned to each account.
- Backend authorization and Supabase Row Level Security (RLS) prevent unauthorized access.
- Users cannot bypass restrictions by directly accessing pages or sending backend requests.

## 2. Scope

The tests cover:

- Salary information displayed in employee job history.
- Superadmin, Admin, and User account behavior.
- Active and inactive account statuses.
- HR module visibility and access.
- Job history viewing permissions.
- Job history add, edit, and delete permissions.
- Salary visibility when job history access is denied.
- Frontend menu and button restrictions.
- Direct URL and backend access attempts.
- Supabase RLS enforcement.
- Permission changes and their effect on existing sessions.

### Important permission notes

The currently inspected project permission definitions include:

| Permission | Purpose |
|---|---|
| `hr.view` | Access to the main HR module and employee-related HR data |
| `hr.jhView` | View employee job history |
| `hr.jhAdd` | Add job history records |
| `hr.jhEdit` | Edit job history records |
| `hr.jhDelete` | Delete job history records |

The current permission definitions do not contain a separate `salary.view` permission.

Salary is stored as part of the `jobhistory` record. The database uses `hr.jhView` to control job history selection. Therefore, these tests must verify whether salary visibility follows the approved job history permission rules.

Do not invent a separate salary permission or assume that Admin automatically has every HR permission. Follow the approved project decisions and record unclear requirements as blockers.

## 3. Preconditions

1. The Hope Inc. ERP application is available in the designated test environment.
2. The tester has reviewed the Hope Inc. ERP Student Guide.
3. Approved project requirements and permission decisions have been reviewed.
4. Registered and approved test accounts are available.
5. Test accounts have the required roles and permission combinations.
6. At least one employee with existing job history is available.
7. The employee's job history contains safe sample salary information.
8. The tester can access the HR module and relevant job history features when authorized.
9. Backend testing can be performed using the approved test environment and authenticated test accounts.
10. No real confidential employee salary information or production credentials are used.

## 4. Test Accounts and Sample Data

Use designated test accounts. Do not include passwords, access tokens, or other secrets in this document.

| Account | Role | Account Status | Permission Setup |
|---|---|---|---|
| TEST-SUPERADMIN | Superadmin | Active | Superadmin permissions |
| TEST-ADMIN-ALL | Admin | Active | HR and job history permissions enabled |
| TEST-ADMIN-LIMITED | Admin | Active | HR access enabled, job history access disabled |
| TEST-USER-ALL | User | Active | HR and job history permissions enabled |
| TEST-USER-LIMITED | User | Active | HR access enabled, job history access disabled |
| TEST-USER-NO-HR | User | Active | HR access disabled |
| TEST-USER-PENDING | User | Pending | No active access |
| TEST-USER-BLOCKED | User | Blocked | No active access |

Adjust the accounts to match the available approved test accounts. If an account or permission combination is unavailable, mark the affected test as Blocked instead of assuming the result.

### Sample employee data

| Field | Sample Value |
|---|---|
| Employee Number | EMP-TEST-001 |
| First Name | Test |
| Last Name | Employee |
| Job Code | PR1 |
| Effective Date | 2026-12-01 |
| Department Code | IT |
| Salary | 25,000.00 |

Use only safe test records. Do not use real employee salary information.

## 5. Permission Matrix

The following matrix describes the expected behavior to verify against the approved project decisions and actual implementation.

| Feature / Permission | Superadmin | Admin | User |
|---|---|---|---|
| Access HR module | Allowed when active | Requires `hr.view` | Requires `hr.view` |
| View job history | Allowed when active | Requires `hr.jhView` | Requires `hr.jhView` |
| View salary in job history | Allowed when active | Requires `hr.jhView` | Requires `hr.jhView` |
| Add job history | Allowed when active | Requires `hr.jhAdd` | Requires `hr.jhAdd` |
| Edit job history | Allowed when active | Requires `hr.jhEdit` | Requires `hr.jhEdit` |
| Delete job history | Allowed when active | Requires `hr.jhDelete` | Requires `hr.jhDelete` |
| Access with pending status | Denied | Denied | Denied |
| Access with blocked status | Denied | Denied | Denied |

**Note:** The matrix reflects the inspected permission implementation. Confirm it against the Student Guide and approved project decisions before treating it as the final business policy.

## 6. Test Cases

### A. HR Module Access

| Test ID | Scenario | Preconditions | Test Steps | Expected Result |
|---|---|---|---|---|
| SVHR-001 | Superadmin accesses HR module | Active Superadmin account | Sign in and open the HR module. | HR module is accessible. |
| SVHR-002 | Admin with HR permission accesses module | Active Admin with `hr.view` | Sign in and open the HR module. | HR module is accessible. |
| SVHR-003 | User with HR permission accesses module | Active User with `hr.view` | Sign in and open the HR module. | HR module is accessible according to assigned permissions. |
| SVHR-004 | Admin without HR permission accesses module | Active Admin without `hr.view` | Sign in and attempt to open the HR module. | HR module access is denied. |
| SVHR-005 | User without HR permission accesses module | Active User without `hr.view` | Sign in and attempt to open the HR module. | HR module access is denied. |
| SVHR-006 | Pending account accesses HR module | Pending User account | Sign in or attempt to access the HR module. | The inactive account cannot access protected HR information. |
| SVHR-007 | Blocked account accesses HR module | Blocked User account | Attempt to access the HR module. | Access is denied. |

### B. Salary and Job History Visibility

| Test ID | Scenario | Preconditions | Test Steps | Expected Result |
|---|---|---|---|---|
| SVHR-008 | Superadmin views salary information | Active Superadmin and employee with job history | Open the employee's job history. | Salary information is visible. |
| SVHR-009 | Admin with job history permission views salary | Active Admin with `hr.view` and `hr.jhView` | Open an employee's job history. | Salary information is visible. |
| SVHR-010 | User with job history permission views salary | Active User with `hr.view` and `hr.jhView` | Open an employee's job history. | Salary information is visible according to the approved permission rules. |
| SVHR-011 | Admin without job history permission views salary | Active Admin with `hr.view` but without `hr.jhView` | Open the HR module and attempt to view employee job history. | Job history and its salary information are not accessible. |
| SVHR-012 | User without job history permission views salary | Active User with `hr.view` but without `hr.jhView` | Open the HR module and attempt to view employee job history. | Job history and its salary information are not accessible. |
| SVHR-013 | User without HR permission views salary | Active User without `hr.view` | Attempt to access employee and job history information. | HR information is not accessible. |
| SVHR-014 | Salary visibility after page refresh | Account with job history access | Open job history, refresh the page, and review the salary information again. | Visibility remains consistent with the account's permissions. |
| SVHR-015 | Salary visibility after navigating between pages | Account without job history access | Attempt to open job history through available navigation and return to HR. | Salary information remains inaccessible. |
| SVHR-016 | Salary value is displayed accurately | Authorized account and known sample salary | Open the sample employee's job history and compare the displayed value with the saved test record. | The salary value matches the stored test value and is displayed in the expected format. |

### C. Individual Job History Permissions

| Test ID | Scenario | Preconditions | Test Steps | Expected Result |
|---|---|---|---|---|
| SVHR-017 | Add job history with permission | Active account with `hr.jhAdd` and required view access | Open job history, enter valid test data, and save. | The new job history record is saved. |
| SVHR-018 | Add job history without permission | Active account without `hr.jhAdd` | Attempt to add a job history record. | The add action is unavailable or rejected by the server. |
| SVHR-019 | Edit job history with permission | Active account with `hr.jhEdit` | Open an existing test record, modify a supported field, and save. | The record is updated successfully. |
| SVHR-020 | Edit job history without permission | Active account without `hr.jhEdit` | Attempt to edit an existing record. | The edit action is unavailable or rejected by the server. |
| SVHR-021 | Delete job history with permission | Active account with `hr.jhDelete` | Delete a designated test record using the supported application action. | The record is deleted or soft-deleted according to the application behavior. |
| SVHR-022 | Delete job history without permission | Active account without `hr.jhDelete` | Attempt to delete a designated test record. | The delete action is unavailable or rejected by the server. |
| SVHR-023 | Add permission without view permission | Active account with `hr.jhAdd` but without required view access | Attempt to open or add job history. | The server applies the approved permission rules; no unauthorized job history access is granted. |
| SVHR-024 | Edit permission without view permission | Active account with `hr.jhEdit` but without required view access | Attempt to edit job history. | The server denies the action when the required view permission is missing. |
| SVHR-025 | Delete permission without view permission | Active account with `hr.jhDelete` but without required view access | Attempt to delete job history. | The server denies the action when the required view permission is missing. |

### D. Frontend Menus and Buttons

| Test ID | Scenario | Preconditions | Test Steps | Expected Result |
|---|---|---|---|---|
| SVHR-026 | HR navigation visibility | Account without `hr.view` | Sign in and inspect the dashboard navigation. | HR navigation is hidden or unavailable according to the approved UI behavior. |
| SVHR-027 | Job history button visibility | Account without `hr.jhView` | Open the employee list using an account with HR access. | The job history button is hidden or unavailable. |
| SVHR-028 | Add button visibility | Account without `hr.jhAdd` | Open job history. | The add action is not available. |
| SVHR-029 | Edit button visibility | Account without `hr.jhEdit` | Open an existing job history record. | The edit action is not available. |
| SVHR-030 | Delete button visibility | Account without `hr.jhDelete` | Open an existing job history record. | The delete action is not available. |
| SVHR-031 | Permission changes update the interface | Test account whose permissions can be safely changed | Change a test account's permissions through the approved process, then refresh or sign in again. | The interface reflects the updated permissions. |

### E. Direct URL and Backend Authorization

| Test ID | Scenario | Preconditions | Test Steps | Expected Result |
|---|---|---|---|---|
| SVHR-032 | Direct HR page access without permission | Active account without `hr.view` | Enter the HR page URL directly in the browser. | Access is denied or the user is redirected to an authorized page. |
| SVHR-033 | Direct job history access without permission | Active account without `hr.jhView` | Attempt to open job history using a direct page URL or supported navigation route. | Job history information is not exposed. |
| SVHR-034 | Direct database read without job history permission | Authenticated account without `hr.jhView` | Use the approved test method to request `jobhistory` records through Supabase. | RLS denies access or returns no protected records. |
| SVHR-035 | Direct database insert without add permission | Authenticated account without `hr.jhAdd` | Attempt a controlled insert using the approved test environment. | The insert is rejected by the database authorization rules. |
| SVHR-036 | Direct database update without edit permission | Authenticated account without `hr.jhEdit` | Attempt a controlled update to a designated test record. | The update is rejected. |
| SVHR-037 | Direct database delete without delete permission | Authenticated account without `hr.jhDelete` | Attempt a controlled delete or soft-delete operation on a designated test record. | The operation is rejected. |
| SVHR-038 | Backend request with missing authentication | No authenticated session | Attempt to access protected job history data. | The request is denied. |
| SVHR-039 | Backend request after account is blocked | Account initially active, then changed to blocked | Block the account and attempt another protected request. | Protected access is denied. |
| SVHR-040 | Frontend restriction cannot be bypassed | Account without the required job history permission | Hide or bypass the UI controls and attempt the corresponding backend request. | The backend independently rejects the unauthorized request. |

### F. Permission and Data Consistency

| Test ID | Scenario | Preconditions | Test Steps | Expected Result |
|---|---|---|---|---|
| SVHR-041 | Admin and User permission differences | Active Admin and User accounts with different permission sets | Compare their HR and job history access. | Each account follows its assigned permissions; the Admin role does not automatically grant every HR right. |
| SVHR-042 | Superadmin permission behavior | Active Superadmin account | Attempt permitted HR and job history operations. | Superadmin access follows the active-account superadmin rules. |
| SVHR-043 | Missing permission flags | Active Admin or User with an empty or missing HR permission value | Attempt to access job history. | Missing permission values are treated as not granted. |
| SVHR-044 | Disabled permission flag | Active Admin or User with `hr.jhView` set to false | Attempt to access job history. | Access is denied. |
| SVHR-045 | HR view permission removed | Account initially allowed to view HR data | Remove `hr.view`, refresh or start a new session, and attempt access again. | HR access is denied according to the updated account permissions. |
| SVHR-046 | Job history view permission removed | Account initially allowed to view job history | Remove `hr.jhView`, refresh or start a new session, and attempt access again. | Job history and salary information are no longer accessible. |
| SVHR-047 | Salary information remains protected in related views | Account without job history access | Check other available HR pages, summaries, and related employee views for salary values. | Salary information is not exposed through an alternate page or response that bypasses the approved rules. |
| SVHR-048 | Unrelated HR functions remain available | Account with `hr.view` but limited job history rights | Open permitted employee, department, or job pages. | Allowed HR features remain usable without granting unauthorized job history access. |

## 7. Test Execution Record

Record the actual result after executing each test. All tests begin as `Not Run`.

| Test ID | Actual Result / Evidence | Status | Tester / Date |
|---|---|---|---|
| SVHR-001 | | Not Run | |
| SVHR-002 | | Not Run | |
| SVHR-003 | | Not Run | |
| SVHR-004 | | Not Run | |
| SVHR-005 | | Not Run | |
| SVHR-006 | | Not Run | |
| SVHR-007 | | Not Run | |
| SVHR-008 | | Not Run | |
| SVHR-009 | | Not Run | |
| SVHR-010 | | Not Run | |
| SVHR-011 | | Not Run | |
| SVHR-012 | | Not Run | |
| SVHR-013 | | Not Run | |
| SVHR-014 | | Not Run | |
| SVHR-015 | | Not Run | |
| SVHR-016 | | Not Run | |
| SVHR-017 | | Not Run | |
| SVHR-018 | | Not Run | |
| SVHR-019 | | Not Run | |
| SVHR-020 | | Not Run | |
| SVHR-021 | | Not Run | |
| SVHR-022 | | Not Run | |
| SVHR-023 | | Not Run | |
| SVHR-024 | | Not Run | |
| SVHR-025 | | Not Run | |
| SVHR-026 | | Not Run | |
| SVHR-027 | | Not Run | |
| SVHR-028 | | Not Run | |
| SVHR-029 | | Not Run | |
| SVHR-030 | | Not Run | |
| SVHR-031 | | Not Run | |
| SVHR-032 | | Not Run | |
| SVHR-033 | | Not Run | |
| SVHR-034 | | Not Run | |
| SVHR-035 | | Not Run | |
| SVHR-036 | | Not Run | |
| SVHR-037 | | Not Run | |
| SVHR-038 | | Not Run | |
| SVHR-039 | | Not Run | |
| SVHR-040 | | Not Run | |
| SVHR-041 | | Not Run | |
| SVHR-042 | | Not Run | |
| SVHR-043 | | Not Run | |
| SVHR-044 | | Not Run | |
| SVHR-045 | | Not Run | |
| SVHR-046 | | Not Run | |
| SVHR-047 | | Not Run | |
| SVHR-048 | | Not Run | |

### Status Definitions

- **Passed:** The actual result matches the expected result.
- **Failed:** The actual result does not match the expected result.
- **Blocked:** Testing cannot proceed because of an environment, access, dependency, or unclear requirement.
- **Not Run:** The test has not been executed.
- **Not Applicable:** The scenario does not apply under the approved requirements. Include a reason.

## 8. Bug Reporting and Fix Verification

For every failed test:

1. Record the affected test case ID.
2. Identify the account role and permission setup used.
3. Provide the steps needed to reproduce the issue.
4. Record the expected and actual results.
5. Attach screenshots or other relevant evidence.
6. Record whether the issue affects frontend visibility, backend authorization, RLS, or more than one layer.
7. Create a linked GitHub bug issue.
8. Retest the affected scenario after the fix.
9. Run related regression tests to ensure the fix does not affect other permissions.
10. Update the execution record with the retest result.

Never include passwords, access tokens, service-role keys, or private employee information in bug reports or screenshots.

## 9. Evidence Requirements

Attach evidence when a test fails or when a result needs verification.

Useful evidence includes:

- Screenshot of the HR navigation menu for each tested role.
- Screenshot showing job history access for an authorized account.
- Screenshot showing restricted access for an unauthorized account.
- Screenshot of salary visibility using an authorized test account.
- Screenshot showing that salary information is not exposed to an unauthorized account.
- Backend or Supabase response showing an authorization failure.
- RLS test results from the designated test environment.
- Relevant browser console or network evidence, with sensitive values removed.
- Linked bug issue and retest evidence.

Evidence must use designated test accounts and safe sample data.

## 10. Test Execution Summary

Complete this section after testing.

| Metric | Result |
|---|---|
| Total Test Cases | 48 |
| Passed | 0 |
| Failed | 0 |
| Blocked | 0 |
| Not Run | 48 |
| Not Applicable | 0 |
| Bugs Created | 0 |
| Fixes Retested | 0 |

Update the values based on actual execution. Do not report unexecuted tests as passed.

### Defects Found

| Bug Issue | Related Test ID | Description | Status |
|---|---|---|---|
| None recorded | | | |

### Blockers and Clarifications

Record any unclear or missing approved requirements here.

Important clarification to confirm:

- The current permission definitions use `hr.jhView` to control access to job history records, including their salary field.
- No separate salary-only visibility permission is defined in the inspected permission allowlist.
- If the approved Student Guide or project decisions require salary visibility to be restricted independently from job history access, record this as a blocker and request clarification rather than inventing a permission.

### Recommendations

- Ensure that salary information is protected by backend authorization and not only hidden in the frontend.
- Verify that job history read access is consistently enforced through Supabase RLS.
- Verify that add, edit, and delete operations require their respective permissions.
- Ensure that inactive accounts cannot access protected HR data.
- Keep the permission matrix consistent with the approved Student Guide and project decisions.
- Retest affected permission combinations after every authorization-related fix.

## 11. Completion Notes

- **Issue:** #116 — S3-TST-04 Salary visibility and HR per-right permission tests
- **Pull Request:** To be added after PR creation.
- **Test Environment:** To be recorded.
- **Test Execution Date:** To be recorded.
- **Tester:** To be recorded.
- **Test Evidence:** To be linked.
- **Bug Issues:** To be linked.
- **Blockers / Follow-up Issues:** To be recorded.

## 12. Final Checklist

- [ ] Reviewed the Student Guide and approved permission decisions.
- [ ] Reviewed the actual HR permission definitions.
- [ ] Prepared designated test accounts.
- [ ] Prepared safe employee and salary test data.
- [ ] Completed the permission matrix.
- [ ] Executed applicable test cases.
- [ ] Recorded actual results and evidence.
- [ ] Created bug issues for failed tests.
- [ ] Retested fixes where available.
- [ ] Updated the test execution summary.
- [ ] Confirmed that no secrets or unrelated files are included.
- [ ] Submitted the pull request for review.
- [ ] Recorded the approved PR link and final test results.