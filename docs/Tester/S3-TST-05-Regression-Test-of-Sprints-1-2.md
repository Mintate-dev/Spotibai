# S3-TST-05 — Regression Test of Sprints 1–2

**GitHub Issue:** [#122 — S3-TST-05 — Regression test of Sprints 1-2](https://github.com/nikkobrycedua-maker/Hope-Inc.-/issues/122)  
**Project:** Hope Inc. ERP  
**Sprint:** Sprint 3 (Week 6)  
**Role:** Tester  
**Test Type:** Regression Testing  
**Branch:** `test/s3-tst-05`  
**Execution Status:** Not Run

---

## 1. Document Information

| Field | Details |
|---|---|
| Project Name | Hope Inc. ERP |
| Task ID | S3-TST-05 |
| Task Title | Regression Test of Sprints 1–2 |
| GitHub Issue | #122 |
| Sprint | Sprint 3 |
| Assigned Role | Tester |
| Test Environment | Designated Test Environment |
| Application Build | To be recorded |
| Browser and Version | To be recorded |
| Execution Date | To be recorded |
| Tester | To be recorded |
| Overall Status | Not Run |

## 2. Testing Objectives

The objective of this regression test is to verify that the functionality completed during Sprints 1 and 2 continues to work correctly after subsequent application changes.

The testing will identify possible regressions involving authentication, user management, role-based permissions, dashboard navigation, customer management, product management, price history, and soft-delete and restore operations.

The regression test aims to confirm that:

- Previously implemented features remain functional.
- Existing authentication workflows continue to operate correctly.
- User management operations preserve their expected behavior.
- Superadmin, Admin, and User restrictions remain enforced.
- Customer and Product modules continue to support their intended operations.
- Product price history remains accurate after updates.
- Soft-deleted records can be handled according to the approved rules.
- Unauthorized users cannot bypass restrictions through direct requests.
- Existing data remains consistent after creating, editing, deleting, and restoring records.
- Previously fixed defects do not reappear.

## 3. Testing Scope

### 3.1 Sprint 1 — Authentication

Regression coverage includes:

- User registration.
- Registration validation.
- Duplicate email handling.
- Login using valid and invalid credentials.
- Logout and session termination.
- Password setup and password reset.
- Expired password-reset token handling.
- Reused password-reset token handling.
- Protected page access after logout.

### 3.2 Sprint 1 — User Management

Regression coverage includes:

- Adding new users.
- Editing user information.
- Blocking and unblocking users.
- Approving pending accounts.
- Assigning Admin roles.
- Preventing Admin users from viewing or editing Superadmin accounts.
- Preventing removal or demotion of the last Superadmin.

### 3.3 Sprint 1 — Role-Based Permissions

Regression coverage includes:

- Superadmin, Admin, and User access.
- Navigation menu visibility.
- Restricted button visibility.
- Page access restrictions.
- Direct URL access restrictions.
- Backend authorization.
- Unauthorized operation handling.
- Permission changes and their effects.

### 3.4 Sprint 1 — Application Smoke Testing

Regression coverage includes:

- Application availability.
- Login page loading.
- Dashboard loading.
- Navigation between accessible modules.
- Basic page responsiveness.
- Unexpected application errors.

### 3.5 Sprint 2 — Customer Module

Regression coverage includes:

- Viewing customer records.
- Adding customers.
- Editing customer information.
- Searching for customers.
- Required-field validation.
- Duplicate information handling.
- Customer status or deletion behavior where supported.
- Customer permission enforcement.

### 3.6 Sprint 2 — Product and Price History

Regression coverage includes:

- Viewing products.
- Adding products.
- Editing product information.
- Searching for products.
- Product input validation.
- Updating product prices.
- Viewing price history.
- Verifying historical price accuracy.
- Product and price-related permission enforcement.

### 3.7 Sprint 2 — Soft Delete and Restore

Regression coverage includes:

- Soft-deleting supported records.
- Confirming deleted records are excluded from normal active listings.
- Preserving deleted records and their information.
- Preventing deletion when active dependent records block the operation.
- Restoring eligible deleted records.
- Preventing unauthorized delete and restore operations.

### 3.8 Sprint 2 — Customer and Product Permissions

Regression coverage includes:

- Customer view, add, edit, and delete rights.
- Product view, add, edit, and delete rights.
- Price update permissions.
- Price history access where permission-controlled.
- Menu and button restrictions.
- Direct URL and backend authorization.
- Data integrity after rejected requests.

### 3.9 Out of Scope

The following Sprint 3 features are not included in this regression task:

- Department and Job module test cases.
- Employee management test cases.
- Employee job history test cases.
- Salary visibility and HR per-right permission tests.

These features belong to their respective Sprint 3 testing tasks and should not be counted as Sprint 1–2 regression coverage.

## 4. Test Environment and Preconditions

Before executing the test cases, verify the following:

1. The latest approved application build is available.
2. The designated test environment is accessible.
3. The application can connect to the correct test database.
4. Required database services are running.
5. Registered and approved test accounts are available.
6. Superadmin, Admin, and User accounts are available.
7. Required permission combinations can be tested.
8. Sample customer and product records are available.
9. Products with existing price history are available.
10. Records eligible for deletion and restoration are prepared.
11. Previous bug reports and available fixes have been reviewed.
12. No production records or real customer information will be modified.

### 4.1 Test Environment Details

| Item | Details |
|---|---|
| Application | Hope Inc. ERP |
| Environment | Designated Test Environment |
| Application Build / Commit | To be recorded |
| Browser | To be recorded |
| Operating System | To be recorded |
| Database | Designated Test Database |
| Test Accounts | Approved Test Accounts |
| Execution Date | To be recorded |
| Tester | To be recorded |

### 4.2 Test Account Preparation

Use designated test accounts with known roles, account statuses, and permission assignments.

| Account ID | Role | Account Status | Purpose |
|---|---|---|---|
| TEST-SUPERADMIN | Superadmin | Active | Verify Superadmin access |
| TEST-ADMIN | Admin | Active | Verify Admin restrictions and access |
| TEST-USER | User | Active | Verify standard User access |
| TEST-USER-PENDING | User | Pending | Verify pending account restrictions |
| TEST-USER-BLOCKED | User | Blocked | Verify blocked account restrictions |
| TEST-CUSTOMER-VIEW | User/Admin | Active | Verify customer view permission |
| TEST-CUSTOMER-LIMITED | User/Admin | Active | Verify restricted customer actions |
| TEST-PRODUCT-VIEW | User/Admin | Active | Verify product view permission |
| TEST-PRODUCT-LIMITED | User/Admin | Active | Verify restricted product actions |

Adjust the accounts according to the actual available permission configuration. If an account or permission combination is unavailable, mark the affected test as Blocked.

Do not record actual email addresses, passwords, access tokens, or other sensitive credentials in this document.

### 4.3 Sample Test Data

Use synthetic information and records created specifically for testing.

| Test Data | Sample Value | Purpose |
|---|---|---|
| Customer Name | Regression Customer A | Customer creation and editing |
| Second Customer | Regression Customer B | Search and duplicate checks |
| Product Name | Regression Product A | Product creation and editing |
| Product Code | REG-PRD-001 | Product identification |
| Initial Product Price | 100.00 | Price history baseline |
| Updated Product Price | 150.00 | Price update verification |
| Second Updated Price | 175.00 | Multiple price history entries |
| Test Email | regression.test@example.com | Registration and duplicate checks |
| Sample Reset Token | Approved test token | Password reset testing |

Replace sample values when they conflict with existing records or actual validation rules.

## 5. Detailed Regression Test Cases

All tests must be executed in the designated testing environment. Record the actual result and evidence after each execution.

### 5.1 Application Smoke Tests

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| REG-001 | Open the application | Test environment is available | 1. Open the application URL. 2. Wait for the page to load. 3. Inspect the browser console for critical errors. | The application loads successfully without critical startup errors. | Not Recorded | Not Run |
| REG-002 | Open the login page | Application is available | 1. Navigate to the login page. 2. Inspect the heading and login controls. | The login page displays the expected fields and controls. | Not Recorded | Not Run |
| REG-003 | Log in using an approved account | Active approved test account is available | 1. Enter valid test credentials. 2. Submit the login form. | The account is authenticated successfully. | Not Recorded | Not Run |
| REG-004 | Open the dashboard | User is authenticated | 1. Complete login. 2. Wait for the dashboard to load. 3. Inspect its main sections. | The dashboard loads and displays the available content according to the account's permissions. | Not Recorded | Not Run |
| REG-005 | Navigate between accessible modules | User has access to multiple modules | 1. Open the dashboard. 2. Navigate through accessible modules. 3. Return to the dashboard. | Accessible pages load without unexpected errors or broken navigation. | Not Recorded | Not Run |

### 5.2 Authentication Regression Tests

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| REG-006 | Register a valid test account | Registration is available | 1. Open registration. 2. Enter valid synthetic account information. 3. Submit the form. | Registration follows the approved account creation workflow. | Not Recorded | Not Run |
| REG-007 | Register using an existing email | An account already uses the test email | 1. Open registration. 2. Enter the existing email. 3. Submit the form. | Duplicate registration is rejected or handled according to the application's rules. | Not Recorded | Not Run |
| REG-008 | Register with missing required fields | Registration page is available | 1. Open registration. 2. Leave required fields empty. 3. Submit the form. | Validation prevents incomplete registration. | Not Recorded | Not Run |
| REG-009 | Log in using valid credentials | Active approved test account exists | 1. Open login. 2. Enter valid credentials. 3. Submit the form. | Authentication succeeds and the user is redirected to the appropriate page. | Not Recorded | Not Run |
| REG-010 | Log in using an incorrect password | Active test account exists | 1. Open login. 2. Enter the test email and an incorrect password. 3. Submit the form. | Authentication is rejected and protected content remains inaccessible. | Not Recorded | Not Run |
| REG-011 | Log in using an unregistered email | No account uses the test email | 1. Open login. 2. Enter an unregistered email and a test password. 3. Submit the form. | Authentication is rejected without opening the dashboard. | Not Recorded | Not Run |
| REG-012 | Log out from an authenticated account | User is logged in | 1. Open the account menu. 2. Select Logout. 3. Observe the resulting page. | The user is logged out and redirected to the appropriate public or login page. | Not Recorded | Not Run |
| REG-013 | Access a protected page after logout | User has logged out | 1. Enter the dashboard URL directly. 2. Attempt to access protected content. | The application rejects unauthenticated access and redirects to login. | Not Recorded | Not Run |
| REG-014 | Reset a password using a valid token | Approved test reset token is available | 1. Open the reset link. 2. Enter a valid new password. 3. Submit the form. | The password is updated successfully according to the reset workflow. | Not Recorded | Not Run |
| REG-015 | Reset a password using an expired token | An expired test token is available | 1. Open the reset link containing the expired token. 2. Attempt to submit a new password. | The expired token is rejected and the password is not changed. | Not Recorded | Not Run |
| REG-016 | Reuse an already-consumed reset token | A test token has already been used | 1. Open the previously used reset link again. 2. Attempt another password reset. | The consumed token is rejected and cannot be reused. | Not Recorded | Not Run |
| REG-017 | Log in using the newly updated password | Password reset was successful | 1. Open login. 2. Enter the updated password. 3. Submit the form. | Login succeeds using the new password. | Not Recorded | Not Run |

### 5.3 User Management Regression Tests

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| REG-018 | Add a new test user | Authorized account has user-add permission | 1. Open User Management. 2. Select Add User. 3. Enter valid synthetic information. 4. Save. | The user is created according to the approved workflow. | Not Recorded | Not Run |
| REG-019 | Edit an existing test user | Authorized account has user-edit permission | 1. Select an existing test user. 2. Open Edit. 3. Change an allowed field. 4. Save. | The updated user information is saved and displayed correctly. | Not Recorded | Not Run |
| REG-020 | Block a test user | Authorized account has the required permission | 1. Open User Management. 2. Select an eligible test user. 3. Block the account. | The account is blocked according to the approved account rules. | Not Recorded | Not Run |
| REG-021 | Unblock a test user | A test account is blocked | 1. Open User Management. 2. Select the blocked test account. 3. Unblock it. | The account is restored according to the approved workflow. | Not Recorded | Not Run |
| REG-022 | Approve a pending user | A pending test account exists | 1. Open User Management. 2. Select the pending account. 3. Approve it. | The account status changes according to the approval workflow. | Not Recorded | Not Run |
| REG-023 | Assign Admin role to an eligible user | Authorized account can assign roles | 1. Select an eligible test user. 2. Assign the Admin role. 3. Save. 4. Review the resulting role. | The role assignment is saved and reflected correctly. | Not Recorded | Not Run |
| REG-024 | Attempt to view Superadmin accounts as Admin | Admin test account is available | 1. Log in as Admin. 2. Open User Management. 3. Search for a Superadmin account. | Admin cannot view or access protected Superadmin account information. | Not Recorded | Not Run |
| REG-025 | Attempt to edit a Superadmin account as Admin | Admin test account is available | 1. Log in as Admin. 2. Attempt to open or edit a Superadmin account. | Unauthorized editing is unavailable or rejected by the server. | Not Recorded | Not Run |
| REG-026 | Attempt to remove or demote the last Superadmin | Isolated test environment has a controlled last-Superadmin scenario | 1. Log in using an authorized test account. 2. Attempt to remove or demote the last Superadmin. | The operation is rejected and at least one Superadmin remains. | Not Recorded | Not Run |

### 5.4 Role-Based Permission Regression Tests

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| REG-027 | Access an authorized module as Superadmin | Active Superadmin account exists | 1. Log in as Superadmin. 2. Open a module covered by the approved permissions. | Access follows the approved Superadmin permissions. | Not Recorded | Not Run |
| REG-028 | Access an authorized module as Admin | Active Admin account has the required permission | 1. Log in as Admin. 2. Open an authorized module. | Access is granted according to assigned rights. | Not Recorded | Not Run |
| REG-029 | Access an authorized module as User | Active User account has the required permission | 1. Log in as User. 2. Open an authorized module. | Access is granted only when the required permission exists. | Not Recorded | Not Run |
| REG-030 | Open a restricted page without permission | Account lacks the required permission | 1. Log in using the restricted account. 2. Attempt to open the restricted module. | Access is denied and protected information is not exposed. | Not Recorded | Not Run |
| REG-031 | Attempt to use a restricted action button | Account lacks the action permission | 1. Open the relevant module. 2. Inspect available action buttons. 3. Attempt the restricted operation if possible. | Restricted actions are hidden, disabled, or rejected according to the application design and server rules. | Not Recorded | Not Run |
| REG-032 | Access a restricted page through a direct URL | Account lacks the page permission | 1. Log in using the restricted account. 2. Enter the protected page URL directly. | The application rejects unauthorized access. | Not Recorded | Not Run |
| REG-033 | Submit a restricted backend request | Account lacks the required backend permission | 1. Use an approved test method to submit the restricted request. 2. Inspect the response. 3. Verify the affected record. | The server rejects the request and no unauthorized data modification occurs. | Not Recorded | Not Run |
| REG-034 | Change permissions and repeat an affected action | Authorized account can modify test permissions | 1. Record the initial permission. 2. Change the test account's permission. 3. Repeat the affected operation. | Access reflects the updated permission according to the application's session and authorization rules. | Not Recorded | Not Run |

### 5.5 Customer Module Regression Tests

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| REG-035 | Open the Customer Module | Account has customer-view permission | 1. Log in. 2. Open Customers. 3. Review the customer list. | Customer records load and display correctly. | Not Recorded | Not Run |
| REG-036 | Add a customer with valid information | Account has customer-add permission | 1. Open Customers. 2. Select Add Customer. 3. Enter valid synthetic information. 4. Save. | The customer is saved and appears in the customer list. | Not Recorded | Not Run |
| REG-037 | Submit a customer form with missing required fields | Customer form is available | 1. Open Add Customer. 2. Leave required fields empty. 3. Submit. | Validation prevents an incomplete customer record from being saved. | Not Recorded | Not Run |
| REG-038 | Edit an existing customer | Account has customer-edit permission | 1. Select a test customer. 2. Open Edit. 3. Change an allowed field. 4. Save. | The updated customer information is displayed correctly. | Not Recorded | Not Run |
| REG-039 | Search for an existing customer | Customer record exists | 1. Open Customers. 2. Search using an available customer identifier or name. | The correct customer record appears in the results. | Not Recorded | Not Run |
| REG-040 | Search for a nonexistent customer | Customer module is available | 1. Enter a value that does not match a customer. 2. Submit the search. | An appropriate empty-result state is displayed without an application error. | Not Recorded | Not Run |
| REG-041 | Attempt a customer action without permission | Account lacks the required customer action permission | 1. Log in as the restricted account. 2. Attempt the restricted customer operation. 3. Check the record afterward. | The operation is rejected and customer information remains unchanged. | Not Recorded | Not Run |

### 5.6 Product and Price History Regression Tests

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| REG-042 | Open the Product Module | Account has product-view permission | 1. Log in. 2. Open Products. 3. Review the product list. | Product records load and display correctly. | Not Recorded | Not Run |
| REG-043 | Add a product with valid information | Account has product-add permission | 1. Open Products. 2. Select Add Product. 3. Enter valid synthetic information. 4. Save. | The product is saved and appears in the product list. | Not Recorded | Not Run |
| REG-044 | Submit a product form with missing required fields | Product form is available | 1. Open Add Product. 2. Leave required fields empty. 3. Submit. | Validation prevents incomplete product information from being saved. | Not Recorded | Not Run |
| REG-045 | Edit an existing product | Account has product-edit permission | 1. Select a test product. 2. Open Edit. 3. Change an allowed field. 4. Save. | The updated product information is saved and displayed correctly. | Not Recorded | Not Run |
| REG-046 | Search for an existing product | Product record exists | 1. Open Products. 2. Search using an available product identifier or name. | The correct product appears in the results. | Not Recorded | Not Run |
| REG-047 | Update a product price | Account has the required price-update permission | 1. Open an eligible test product. 2. Update its price. 3. Save the change. | The new price is saved and displayed correctly. | Not Recorded | Not Run |
| REG-048 | View product price history | Product has existing price history and account has required access | 1. Open the product. 2. Open Price History. 3. Review the available entries. | Available historical price records are displayed correctly. | Not Recorded | Not Run |
| REG-049 | Verify multiple product price changes | Test product has multiple price changes | 1. Review the product's price history. 2. Compare the recorded prices and dates with the prepared changes. | Historical entries accurately reflect the recorded price changes and their order. | Not Recorded | Not Run |
| REG-050 | Attempt a price update without permission | Account lacks the required price-update permission | 1. Log in using the restricted account. 2. Attempt a price update. 3. Review the product afterward. | The update is rejected and the product price remains unchanged. | Not Recorded | Not Run |

### 5.7 Soft Delete and Restore Regression Tests

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| REG-051 | Soft-delete an eligible test record | Account has the required delete permission | 1. Select an eligible test record. 2. Choose Delete. 3. Confirm the operation. | The record is marked as deleted and removed from the normal active listing. | Not Recorded | Not Run |
| REG-052 | Verify a deleted record is retained | A test record has been soft-deleted | 1. Inspect the record using an approved test method. 2. Check its deletion status. | The record is retained with the appropriate deletion marker or status. | Not Recorded | Not Run |
| REG-053 | Attempt to delete a parent with active dependent records | Parent record has active child records | 1. Select the parent record. 2. Attempt deletion. 3. Review the parent and child records. | The system blocks deletion when active dependent records violate the approved rules. | Not Recorded | Not Run |
| REG-054 | Restore an eligible deleted record | A deleted test record exists and account has restore permission | 1. Open the supported restore interface. 2. Select the deleted record. 3. Restore it. | The record becomes active and appears in the appropriate listing. | Not Recorded | Not Run |
| REG-055 | Verify restored record information | A test record has been restored | 1. Open the restored record. 2. Compare its information with the original test data. | The original record information remains intact after restoration. | Not Recorded | Not Run |
| REG-056 | Attempt deletion or restoration without permission | Account lacks the required delete or restore permission | 1. Log in using the restricted account. 2. Attempt the restricted operation. 3. Inspect the affected record. | The operation is denied and the record remains unchanged. | Not Recorded | Not Run |

### 5.8 Customer and Product Permission Regression Tests

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| REG-057 | View customers with the required permission | Account has customer-view permission | 1. Log in. 2. Open Customers. | Customer information is accessible. | Not Recorded | Not Run |
| REG-058 | View customers without the required permission | Account lacks customer-view permission | 1. Log in. 2. Attempt to open Customers. | Customer information is inaccessible. | Not Recorded | Not Run |
| REG-059 | Add or edit a customer without permission | Account lacks the required customer action permission | 1. Attempt the restricted operation through the interface or approved request. 2. Inspect the record. | The server rejects the operation and the customer record remains unchanged. | Not Recorded | Not Run |
| REG-060 | View products without the required permission | Account lacks product-view permission | 1. Log in. 2. Attempt to open Products. | Product information is inaccessible. | Not Recorded | Not Run |
| REG-061 | Add or edit a product without permission | Account lacks the required product action permission | 1. Attempt the restricted operation. 2. Inspect the product afterward. | The server rejects the operation and the product remains unchanged. | Not Recorded | Not Run |
| REG-062 | Attempt a restricted price-history operation | Account lacks the applicable permission | 1. Open the product module. 2. Attempt to access or modify restricted price information. | The application follows the approved permission rules and rejects unauthorized operations. | Not Recorded | Not Run |
| REG-063 | Verify customer and product restrictions through direct requests | Account lacks the required permissions | 1. Submit an approved direct request for a restricted operation. 2. Review the response. 3. Check the affected record. | Backend authorization prevents bypassing frontend restrictions and no unauthorized data changes occur. | Not Recorded | Not Run |

### 5.9 Bug Fix and Application Stability Regression Tests

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| REG-064 | Recheck previously fixed authentication defects | Linked authentication bug reports and fixes are available | 1. Review the original bug report. 2. Repeat its reproduction steps. 3. Record the result. | Previously fixed authentication defects do not reappear. | Not Recorded | Not Run |
| REG-065 | Recheck previously fixed User Management defects | Linked User Management bug reports and fixes are available | 1. Review the original bug report. 2. Repeat the affected workflow. 3. Record the result. | Previously fixed User Management defects do not reappear. | Not Recorded | Not Run |
| REG-066 | Recheck previously fixed permission defects | Linked permission bug reports and fixes are available | 1. Review the original bug report. 2. Repeat the restricted action. 3. Verify frontend and backend behavior. | Previously fixed permission defects do not reappear. | Not Recorded | Not Run |
| REG-067 | Recheck previously fixed Customer and Product defects | Relevant bug reports and fixes are available | 1. Review the original issue. 2. Repeat the affected Customer or Product workflow. 3. Record the result. | Previously fixed Customer and Product defects do not reappear. | Not Recorded | Not Run |
| REG-068 | Recheck previously fixed soft-delete or restore defects | Relevant bug reports and fixes are available | 1. Review the original issue. 2. Repeat the affected deletion or restoration workflow. 3. Verify record consistency. | Previously fixed deletion and restoration defects do not reappear. | Not Recorded | Not Run |
| REG-069 | Review application errors during regression execution | Application is running in the test environment | 1. Execute the applicable regression workflows. 2. Review browser console and application logs. | No unexpected critical errors occur during the tested workflows. | Not Recorded | Not Run |
| REG-070 | Verify data consistency after regression operations | Test records are available | 1. Perform authorized test operations. 2. Refresh the application. 3. Review the affected records. | Saved changes remain consistent and rejected operations do not modify data. | Not Recorded | Not Run |

## 6. Test Execution Procedure

Execute the regression tests in the following order:

1. Confirm the latest approved application build and test environment.
2. Record the application build or commit, browser, and operating system.
3. Prepare approved test accounts and synthetic records.
4. Verify application availability and basic navigation.
5. Execute authentication regression tests.
6. Execute User Management regression tests.
7. Execute role-based permission tests.
8. Execute Customer Module regression tests.
9. Execute Product and Price History regression tests.
10. Execute soft-delete and restore regression tests.
11. Execute Customer and Product permission tests.
12. Review available bug reports and repeat the affected workflows.
13. Record actual results for every executed test case.
14. Capture sanitized evidence for failed tests.
15. Create linked bug issues for newly discovered defects.
16. Retest available fixes and execute related regression checks.
17. Complete the test execution summary.
18. Submit the document for the required review.

### 6.1 Test Status Definitions

| Status | Description |
|---|---|
| Passed | The actual result matches the expected result. |
| Failed | The actual result does not match the expected result. |
| Blocked | Testing cannot continue because a required environment, account, permission, or dependency is unavailable. |
| Not Run | The test has not been executed. |
| Not Applicable | The feature is confirmed to be outside the supported implementation or approved scope. |

Do not use Passed when a test has only been reviewed or planned. A test must be executed before it can be marked Passed.

## 7. Evidence and Defect Reporting

### 7.1 Evidence Requirements

For every failed test, collect appropriate evidence such as:

- Screenshot of the observed behavior.
- Relevant browser console output.
- Sanitized application or server log.
- Test case ID.
- Application build or commit.
- Browser and operating system.
- Test account role and relevant permission configuration.
- Steps used to reproduce the failure.

Evidence must not contain:

- Passwords.
- Access tokens or reset tokens.
- Service-role keys or API secrets.
- Real customer information.
- Production employee or business information.
- Other sensitive account details.

### 7.2 Bug Report Template

Use the following format when creating a linked GitHub bug issue:

```text
Bug ID / GitHub Issue:
Bug Title:
Affected Module:
Related Regression Test ID:
Environment:
Application Build / Commit:
Browser and OS:
Test Account Role:
Relevant Permissions:

Preconditions:
1.
2.

Steps to Reproduce:
1.
2.
3.

Expected Result:

Actual Result:

Severity:
Priority:

Evidence:
Related Test Case:
Assigned Owner:
Current Status:
```

### 7.3 Retesting Procedure

When a fix becomes available:

1. Identify the linked bug issue and candidate fix commit.
2. Confirm the fix is available in the designated test environment.
3. Repeat the original failed test case using equivalent synthetic data.
4. Compare the new actual result with the expected result.
5. Execute related regression tests to identify side effects.
6. Record the retest result and evidence.
7. Update the linked bug issue with the verification result.

A fix must not be marked verified solely because a code change or pull request exists.

## 8. Test Execution Record

Complete the following table during actual execution.

| Test Case ID | Actual Result | Status | Evidence / Remarks |
|---|---|---|---|
| REG-001 to REG-005 | Not Recorded | Not Run | — |
| REG-006 to REG-017 | Not Recorded | Not Run | — |
| REG-018 to REG-026 | Not Recorded | Not Run | — |
| REG-027 to REG-034 | Not Recorded | Not Run | — |
| REG-035 to REG-041 | Not Recorded | Not Run | — |
| REG-042 to REG-050 | Not Recorded | Not Run | — |
| REG-051 to REG-056 | Not Recorded | Not Run | — |
| REG-057 to REG-063 | Not Recorded | Not Run | — |
| REG-064 to REG-070 | Not Recorded | Not Run | — |

Update individual test case results in Section 5 as execution progresses. The grouped rows above are only a summary reference.

## 9. Acceptance Criteria

The regression task may be submitted for approval when:

- All applicable Sprint 1 and Sprint 2 regression test cases have been reviewed.
- Required test accounts and synthetic data are prepared.
- Test execution results are accurately recorded.
- Passed and failed cases are supported by actual observations.
- Blocked and Not Applicable cases include explanations.
- Failed cases have reproducible steps and appropriate evidence.
- Newly identified defects have linked GitHub issues.
- Available fixes have been retested.
- Related workflows have been checked for regressions.
- No unrelated files or sensitive information are included.
- The required review is approved.
- The pull request link and final test evidence are recorded.

A blocked test must not be counted as passed. Any unresolved blocker should be reported before final approval.

## 10. Test Execution Summary

Complete this section after the regression tests have been executed.

| Metric | Result |
|---|---|
| Total Planned Test Cases | 70 |
| Passed | To be updated |
| Failed | To be updated |
| Blocked | To be updated |
| Not Run | To be updated |
| Not Applicable | To be updated |
| Linked Bug Reports | To be updated |
| Fixes Retested | To be updated |
| Remaining Defects | To be updated |

### 10.1 Regression Results by Feature

| Feature / Module | Test Case Range | Result |
|---|---|---|
| Application Smoke Tests | REG-001 to REG-005 | Not Run |
| Authentication | REG-006 to REG-017 | Not Run |
| User Management | REG-018 to REG-026 | Not Run |
| Role-Based Permissions | REG-027 to REG-034 | Not Run |
| Customer Module | REG-035 to REG-041 | Not Run |
| Product and Price History | REG-042 to REG-050 | Not Run |
| Soft Delete and Restore | REG-051 to REG-056 | Not Run |
| Customer and Product Permissions | REG-057 to REG-063 | Not Run |
| Bug Fix and Stability Checks | REG-064 to REG-070 | Not Run |

## 11. Blockers and Recommendations

Record any issue that prevents the regression tests from being completed.

| Blocker ID | Description | Impacted Test Cases | Required Action | Status |
|---|---|---|---|---|
| BLK-001 | Designated test environment is unavailable | Applicable test cases | Restore or provide the approved test environment. | To be updated |
| BLK-002 | Required test account or permission combination is unavailable | Authentication and permission tests | Prepare approved test accounts with the required roles and rights. | To be updated |
| BLK-003 | Required sample records are unavailable | Customer, Product, Price History, and deletion tests | Prepare safe synthetic test records. | To be updated |
| BLK-004 | Previous bug report or candidate fix is unavailable | REG-064 to REG-068 | Identify the related issue and fix commit before verification. | To be updated |

Recommendations:

- Maintain a dedicated test environment separate from production.
- Keep test accounts and permission assignments documented.
- Use synthetic data for all regression operations.
- Re-run affected test cases whenever related application changes are introduced.
- Keep regression evidence and linked bug reports updated.
- Review failed and blocked cases before approving the pull request.

## 12. Conclusion

This document provides regression coverage for the major features delivered during Sprints 1 and 2 of the Hope Inc. ERP project.

The tests focus on ensuring that authentication, User Management, role-based permissions, dashboard navigation, customer operations, product operations, price history, soft deletion, restoration, and related authorization controls continue to work after subsequent changes.

The final regression result must be based on actual test execution. Features that fail, remain blocked, or cannot be verified must be documented with the appropriate evidence and follow-up actions.

**Final Test Status:** Not Run  
**Tester:** To be recorded  
**Execution Date:** To be recorded  
**Pull Request:** To be recorded  
**Review Approval:** Pending

---

**End of Document**