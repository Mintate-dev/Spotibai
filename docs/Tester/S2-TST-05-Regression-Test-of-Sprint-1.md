
# S2-TST-05 — Regression Test of Sprint 1

## 1. Document Information

| Field | Details |
|---|---|
| Project | Hope Inc. ERP |
| Sprint | Sprint 2 (Week 4) |
| Task ID | S2-TST-05 |
| Task Title | Regression Test of Sprint 1 |
| Role | Tester |
| Issue | #86 |
| Test Type | Regression Testing |
| Test Status | Not Run |

## 2. Testing Objectives

The objective of this regression test is to verify that the main features completed during Sprint 1 continue to work correctly after the changes and improvements introduced in Sprint 2.

Testing will focus on identifying unexpected issues, broken functionality, permission problems, and errors that may have been introduced by recent updates.

The regression test will verify that:

- Existing authentication functions continue to work.
- User management operations remain functional.
- Role-based permissions are properly enforced.
- Restricted pages and actions remain protected.
- Existing application workflows are not negatively affected by new changes.
- Previously reported bugs remain fixed after updates.

## 3. Testing Scope

The following Sprint 1 features are included in the regression testing.

### 3.1 Authentication

- User registration.
- User login and logout.
- Required-field and input validation.
- Password setup and reset.
- Expired password-reset token handling.
- Reused password-reset token handling.
- Session termination after logout.

### 3.2 User Management

- Adding new users.
- Editing user information.
- Blocking and unblocking users.
- Approving user accounts.
- Assigning Admin roles.
- Protecting Superadmin accounts from unauthorized Admin access.
- Preventing removal or demotion of the last Superadmin.

### 3.3 Role-Based Permissions

- Superadmin permissions.
- Admin permissions.
- User permissions.
- Navigation menu visibility.
- Restricted button and action visibility.
- Direct page access restrictions.
- Backend authorization.
- Unauthorized operation handling.

### 3.4 Application Smoke Testing

- Application startup.
- Login page accessibility.
- Dashboard loading.
- Navigation between available modules.
- Basic page loading and application responsiveness.
- Detection of unexpected errors.

### 3.5 Bug Fix Verification

- Rechecking previously reported defects.
- Verifying that implemented fixes remain effective.
- Checking whether recent changes introduced new defects.
- Recording issues that require additional fixes.

## 4. Test Environment and Preconditions

Before executing the regression tests, verify the following:

- The latest approved application build is available.
- The designated testing environment is accessible.
- Required database services are available.
- Test accounts are registered and approved.
- Test accounts have known roles and permissions.
- Required sample records are available.
- Previous bug reports and their fixes are available for reference.
- The application is running without critical startup errors.

### Test Environment Details

| Item | Details |
|---|---|
| Application | Hope Inc. ERP |
| Environment | Designated Test Environment |
| Browser | To be recorded |
| Application Build | To be recorded |
| Database | Project-configured database |
| Test Accounts | Approved test accounts |
| Execution Date | To be recorded |
| Tester | To be recorded |

## 5. Test Data Preparation

Prepare the following test data before execution:

| Test Data | Purpose |
|---|---|
| Superadmin account | Verify unrestricted administrative permissions |
| Admin account | Verify Admin access and restrictions |
| Regular User account | Verify standard user permissions |
| Valid test credentials | Verify authentication |
| Invalid credentials | Verify login validation |
| Sample user records | Verify user management operations |
| Sample reset token | Verify password reset behavior |
| Expired reset token | Verify expired token rejection |
| Previously used reset token | Verify token reuse prevention |

Use only designated test accounts and safe sample data. Do not use real user credentials or expose passwords and authentication tokens.

## 6. Detailed Regression Test Cases

All test cases must be executed against the designated testing environment.

### 6.1 Application Smoke Tests

| Test ID | Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| REG-001 | Open the application | Application loads without critical errors | Not Recorded | Not Run |
| REG-002 | Open the login page | Login page displays correctly | Not Recorded | Not Run |
| REG-003 | Log in using an approved account | User is authenticated successfully | Not Recorded | Not Run |
| REG-004 | Open the dashboard | Dashboard loads correctly | Not Recorded | Not Run |
| REG-005 | Navigate between accessible modules | Pages load without unexpected errors | Not Recorded | Not Run |

### 6.2 Authentication Regression Tests

| Test ID | Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| REG-006 | Register a valid test account | Account registration follows the approved workflow | Not Recorded | Not Run |
| REG-007 | Register using an existing email | Duplicate registration is rejected | Not Recorded | Not Run |
| REG-008 | Submit registration with missing required fields | Validation prevents incomplete submission | Not Recorded | Not Run |
| REG-009 | Log in using valid credentials | User is authenticated successfully | Not Recorded | Not Run |
| REG-010 | Log in using an incorrect password | Authentication is rejected | Not Recorded | Not Run |
| REG-011 | Log in using an unregistered email | Authentication is rejected | Not Recorded | Not Run |
| REG-012 | Log out from an authenticated account | User session is terminated | Not Recorded | Not Run |
| REG-013 | Access a protected page after logout | Unauthenticated access is rejected | Not Recorded | Not Run |
| REG-014 | Reset a password using a valid token | Password is updated successfully | Not Recorded | Not Run |
| REG-015 | Reset a password using an expired token | Expired token is rejected | Not Recorded | Not Run |
| REG-016 | Reuse an already-consumed reset token | Token reuse is rejected | Not Recorded | Not Run |
| REG-017 | Log in using the newly updated password | Authentication succeeds with the new password | Not Recorded | Not Run |

### 6.3 User Management Regression Tests

| Test ID | Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| REG-018 | Add a new test user | User is created according to the approved workflow | Not Recorded | Not Run |
| REG-019 | Edit an existing test user's information | Changes are saved correctly | Not Recorded | Not Run |
| REG-020 | Block a test user | User account is blocked according to system rules | Not Recorded | Not Run |
| REG-021 | Unblock a test user | User account is restored according to system rules | Not Recorded | Not Run |
| REG-022 | Approve a pending user account | Account approval follows the approved workflow | Not Recorded | Not Run |
| REG-023 | Assign the Admin role to an eligible user | Role assignment is saved correctly | Not Recorded | Not Run |
| REG-024 | Attempt to view Superadmin accounts as Admin | Superadmin accounts remain hidden or inaccessible | Not Recorded | Not Run |
| REG-025 | Attempt to edit a Superadmin account as Admin | Unauthorized modification is rejected | Not Recorded | Not Run |
| REG-026 | Attempt to remove or demote the last Superadmin | Operation is rejected | Not Recorded | Not Run |

### 6.4 Permission Regression Tests

| Test ID | Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| REG-027 | Access an authorized module as Superadmin | Access is granted according to assigned rights | Not Recorded | Not Run |
| REG-028 | Access an authorized module as Admin | Access is granted according to assigned rights | Not Recorded | Not Run |
| REG-029 | Access an authorized module as User | Access is granted according to assigned rights | Not Recorded | Not Run |
| REG-030 | Open a restricted page without permission | Access is denied | Not Recorded | Not Run |
| REG-031 | Attempt to use a restricted action button | Unauthorized action is unavailable or rejected | Not Recorded | Not Run |
| REG-032 | Access a restricted page through a direct URL | Unauthorized access is rejected | Not Recorded | Not Run |
| REG-033 | Submit a restricted backend request | Server rejects the unauthorized operation | Not Recorded | Not Run |
| REG-034 | Change permissions and repeat an affected action | Access reflects the updated permissions | Not Recorded | Not Run |

### 6.5 Bug Fix and Stability Regression Tests

| Test ID | Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| REG-035 | Recheck previously fixed authentication defects | Previous defects do not reappear | Not Recorded | Not Run |
| REG-036 | Recheck previously fixed user management defects | Previous defects do not reappear | Not Recorded | Not Run |
| REG-037 | Recheck previously fixed permission defects | Previous defects do not reappear | Not Recorded | Not Run |
| REG-038 | Repeat affected workflows after recent updates | Existing functionality remains stable | Not Recorded | Not Run |
| REG-039 | Review application errors during testing | No unexpected critical errors occur | Not Recorded | Not Run |

## 7. Test Execution Procedure

Execute the regression tests in the following order:

1. Confirm that the latest approved build is deployed.
2. Verify that the testing environment and database are accessible.
3. Prepare the required approved test accounts.
4. Execute application smoke tests.
5. Execute authentication regression tests.
6. Execute user management regression tests.
7. Execute role-based permission regression tests.
8. Recheck previously reported bugs and implemented fixes.
9. Record the actual result of each test case.
10. Capture screenshots or other evidence for failed tests.
11. Create linked bug issues for newly discovered defects.
12. Retest affected functionality after fixes are deployed.
13. Prepare the final regression testing summary.

## 8. Test Result Recording

Every executed test case must contain:

- **Actual Result:** The observed behavior during execution.
- **Status:** Passed, Failed, Blocked, or Not Run.
- **Evidence:** Screenshot, test output, or other supporting proof.
- **Remarks:** Additional observations or relevant details.

A test case must only be marked Passed when the observed result matches its expected result.

Unexecuted test cases must remain marked as Not Run.

## 9. Defect and Bug Reporting

When a regression test fails, create a bug report containing:

- Bug title and description.
- Related regression test case ID.
- Affected module or feature.
- Preconditions.
- Steps to reproduce.
- Expected result.
- Actual result.
- Severity and priority.
- Screenshot or other supporting evidence.
- Related GitHub issue, if available.

After a fix is implemented:

1. Reproduce the original issue when possible.
2. Verify the corrected functionality.
3. Repeat the affected regression test.
4. Check related functionality for side effects.
5. Record the retest result.
6. Update the linked bug report.

## 10. Acceptance Criteria

The regression testing deliverable will be considered complete when:

- All relevant Sprint 1 modules are covered by documented regression test cases.
- Authentication functionality is included in the regression scope.
- User management functionality is included in the regression scope.
- Superadmin, Admin, and User permissions are covered.
- Smoke testing and bug fix verification are documented.
- Each test case contains steps and expected results.
- Actual results and evidence are recorded for executed tests.
- Failed tests have corresponding defect reports where applicable.
- Retest results are documented after fixes.
- No test results are fabricated or reported as completed without execution.
- The Markdown deliverable is committed and submitted for review through a pull request.

## 11. Test Execution Summary

Complete this section after actual test execution.

| Metric | Result |
|---|---|
| Total Test Cases | 39 |
| Passed | Pending Execution |
| Failed | Pending Execution |
| Blocked | Pending Execution |
| Not Run | 39 |
| Defects Identified | Pending Execution |
| Defects Retested | Pending Execution |

### Overall Test Result

**Status:** Not Run

The final regression testing result will be updated after all applicable test cases have been executed and reviewed.

## 12. Blockers and Recommendations

Record any issues that prevent testing or require additional attention.

| Item | Description | Status |
|---|---|---|
| Testing Environment | Confirm availability of the designated environment | Pending |
| Test Accounts | Confirm approved accounts and assigned permissions | Pending |
| Previous Defects | Obtain references to previously reported bugs | Pending |
| Regression Execution | Execute all applicable regression test cases | Pending |

### Recommendations

- Run regression tests after significant application changes.
- Maintain separate test accounts for each role.
- Verify authorization at both frontend and backend levels.
- Keep test data separate from production data.
- Retest previously fixed defects before approving releases.
- Attach evidence to failed test cases.
- Update this document when additional regression scenarios are identified.

## 13. Completion Notes

- **Related Issue:** [#86 — S2-TST-05](https://github.com/nikkobrycedua-maker/Hope-Inc.-/issues/86)
- **Pull Request:** To be added after submission.
- **Test Evidence:** To be added after execution.
- **Blockers / Follow-up Issues:** To be updated after testing.

## 14. Conclusion

This document provides an organized regression testing plan for verifying the Sprint 1 functionality of the Hope Inc. ERP system during Sprint 2.

It covers application stability, authentication, user management, role-based permissions, and previously fixed defects.

The purpose is to ensure that new development changes do not negatively affect existing features and that the application continues to follow the approved project requirements and access rules.

The final testing status will be based on actual execution results and supporting evidence.
