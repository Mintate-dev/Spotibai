# S4-TST-05 — Full Regression Across All Modules

**GitHub Issue:** [#155 — S4-TST-05 — Full regression across all modules](https://github.com/nikkobrycedua-maker/Hope-Inc.-/issues/155)  
**Project:** Hope Inc. ERP / Spotibai ERP  
**Sprint:** Sprint 4 (Week 8)  
**Role:** Tester  
**Branch:** `test/s4-tst-05`  
**Test Type:** Full Application Regression  
**Execution Status:** Not Run

---

## 1. Objective

This document defines the full regression test plan for the Hope Inc. ERP system.

The objective is to verify that features developed in previous sprints and the latest Sprint 4 changes continue to work correctly together.

The regression testing will verify:

- Application availability and navigation.
- Authentication and account security.
- User Management and account approval.
- Role-based and per-module permissions.
- Customer management.
- Product management and price history.
- Soft deletion and restoration.
- Department and Job management.
- Employee management.
- Employee Job History and salary-related permissions.
- Sales transactions and price-as-of-date calculations.
- Payment Management.
- Reports and report permissions.
- Public Store product visibility and catalog behavior.
- Data integrity between related modules.
- Previously fixed defects and application stability.

The tests must be performed in the designated test environment using synthetic data. All results must be based on actual execution.

## 2. Regression Scope

### 2.1 Sprint 1 — Application, Authentication, and User Management

- Application startup and page loading.
- Login and logout.
- Registration and input validation.
- Email confirmation.
- Password reset and token validation.
- Protected page access.
- User Management.
- Applicant approval and disapproval.
- Blocking and unblocking accounts where supported.
- Super Admin account protection.
- Role and permission assignment.
- Frontend and backend authorization.

### 2.2 Sprint 2 — Customer, Product, and Record Lifecycle

- Customer list and details.
- Add, edit, search, and validation for customers.
- Product list and details.
- Add, edit, search, and validation for products.
- Product price updates.
- Price History.
- Historical price accuracy.
- Soft deletion and restoration.
- Deletion restrictions for records with active dependencies.
- Customer and Product permissions.

### 2.3 Sprint 3 — Human Resources

- Department management.
- Job management.
- Employee management.
- Employee input validation.
- Employee status and lifecycle.
- Employee search and filtering.
- Employee Job History.
- Effective date validation.
- Salary recording and history.
- HR and Job History permissions.
- Restricted employee and salary information.

### 2.4 Sprint 4 — Sales, Payments, Reports, and Store

- Sales transaction creation and viewing.
- Sales detail creation and validation.
- Product price as of the sales date.
- Payment creation, editing, and viewing.
- Payment transaction linking.
- Payment validation and deletion behavior.
- Report navigation and report calculations.
- Date range filters.
- Top N filters.
- Individual report permissions.
- Print and Save as PDF.
- Public Store product visibility.
- Product catalog consistency with ERP product information.

### 2.5 Cross-Module Regression

The following relationships must remain correct:

- Customers selected in Sales must reference valid customer records.
- Employees selected in Sales must reference valid employee records.
- Products selected in Sales Details must reference valid product records.
- Sales details must use the applicable product price for the transaction date.
- Payments must retain the correct transaction reference when linked.
- Reports must reflect the applicable active source records.
- Product visibility changes must be reflected in the public Store.
- User permission changes must affect the correct modules and actions.
- Deleted or restored records must not cause inconsistent reports or references.

## 3. Test Environment and Preconditions

### 3.1 Environment Requirements

| Item | Requirement |
|---|---|
| Application | Hope Inc. ERP / Spotibai ERP |
| Environment | Designated development or test environment |
| Database | Isolated Supabase test project |
| Browser | Record browser and version |
| Operating System | Record operating system |
| Application Build | Record tested commit or build |
| Authentication | Supabase Auth configured |
| Email | Test inbox for registration and password reset |
| Test Accounts | Super Admin, Admin, and restricted User |
| Test Data | Synthetic records for all modules |
| Evidence | Sanitized screenshots and test output |

### 3.2 Preconditions

Before testing:

1. Confirm that the application loads successfully.
2. Confirm that the frontend is connected to the intended Supabase test project.
3. Confirm that required database migrations have been applied.
4. Confirm that the test accounts can be used.
5. Verify each account's role, status, and permissions.
6. Prepare synthetic customer records.
7. Prepare synthetic product records and price history.
8. Prepare departments, jobs, and employees.
9. Prepare employee job-history records.
10. Prepare sales transactions and sales details.
11. Prepare payment records.
12. Prepare records for report filtering and calculations.
13. Prepare published and unpublished Store products.
14. Review previously reported bugs and available fixes.
15. Record the application build and environment details.

Do not use production accounts, real customer information, real employee salary data, actual payment receipts, or production transactions.

### 3.3 Test Accounts

| Account | Role / Status | Purpose |
|---|---|---|
| QA-SUPERADMIN | Active Super Admin | Verify administrative access and protected account rules |
| QA-ADMIN | Active Admin | Verify administrator permissions and restrictions |
| QA-USER | Active User | Verify standard user permissions |
| QA-RESTRICTED | Active User with limited rights | Verify denied module and function access |
| QA-PENDING | Pending User | Verify pending account restrictions |
| QA-DISAPPROVED | Disapproved User | Verify disapproved account restrictions |
| QA-BLOCKED | Blocked User | Verify blocked account restrictions |

Use unique test credentials and do not store passwords or authentication tokens in this document.

## 4. Test Data Preparation

Use synthetic data or equivalent records already available in the isolated test environment.

### 4.1 Customer Data

| Customer No. | Customer Name | Purpose |
|---|---|---|
| QA-C001 | QA Customer Alpha | Main sales customer |
| QA-C002 | QA Customer Beta | Search and report testing |
| QA-C003 | QA Customer Gamma | Date and ranking testing |

### 4.2 Product and Price Data

| Product Code | Description | Price | Purpose |
|---|---|---:|---|
| QA-P001 | QA Product Alpha | 100.00 | Sales and Store testing |
| QA-P002 | QA Product Beta | 50.00 | Product report testing |
| QA-P003 | QA Product Gamma | 25.00 | Price history testing |

Prepare at least one product with multiple effective prices:

| Product | Effective Date | Unit Price |
|---|---|---:|
| QA-P001 | 2026-12-01 | 90.00 |
| QA-P001 | 2026-12-05 | 100.00 |
| QA-P001 | 2026-12-15 | 120.00 |

The applicable price for a transaction date is the latest price-history entry whose effective date is not later than the transaction date.

### 4.3 Human Resources Data

| Record | Sample Value | Purpose |
|---|---|---|
| Department | QA-DEPT | Department testing |
| Job | QA-JOB | Job testing |
| Employee No. | 00991 | Employee testing |
| First Name | Alex | Synthetic employee |
| Last Name | Anderson | Synthetic employee |
| Gender | M | Valid employee value |
| Birth Date | 1995-04-15 | Date validation |
| Hire Date | 2026-01-05 | Employee record |
| Separation Date | Blank | Active employee |

Use the fields and codes supported by the actual test environment.

### 4.4 Sales and Payment Data

| Field | Sample Value |
|---|---|
| Transaction No. | QA00001 |
| Sales Date | 2026-12-10 |
| Customer | QA-C001 |
| Employee | 00991 |
| Product | QA-P001 |
| Quantity | 2 |
| Applicable Unit Price | 100.00 |
| Expected Line Total | 200.00 |
| Receipt No. | QAOR001 |
| Payment Date | 2026-12-10 |
| Payment Amount | 100.00 |

Expected calculation:

`2 × 100.00 = 200.00`

The sample payment is linked to QA00001. Do not assume the Payment Report total is an outstanding balance.

### 4.5 Report Data

Prepare multiple records with distinguishable:

- Customer sales totals.
- Product sales quantities and amounts.
- Sales dates.
- Payment dates.
- Employee statuses.
- Employee job-history entries.

Prepare records before, on, and after the selected report date boundaries.

### 4.6 Store Data

Prepare:

- At least one active published product.
- At least one active unpublished product.
- At least one product with unavailable or missing price information, if supported.
- At least one product whose visibility can be changed by an authorized user.

Do not assume that every ERP product is automatically published in the public Store.

## 5. Detailed Regression Test Cases

All test cases begin with the status **Not Run**. Record the actual result only after execution.

### 5.1 Application Smoke and Navigation

| Test ID | Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| REG-001 | Open application homepage | 1. Open the application URL. 2. Wait for the page to load. | Homepage loads without a critical error. | Not Recorded | Not Run |
| REG-002 | Open Login page | 1. Navigate to Login. | Login page and required controls are displayed. | Not Recorded | Not Run |
| REG-003 | Load dashboard | 1. Sign in using an approved test account. 2. Open Dashboard. | Dashboard loads and displays the authorized user's content. | Not Recorded | Not Run |
| REG-004 | Navigate between modules | 1. Open each authorized module. 2. Return to Dashboard. | Pages load without unexpected navigation errors. | Not Recorded | Not Run |
| REG-005 | Refresh an active module | 1. Open an authorized module. 2. Refresh the browser. | The application remains stable and restores the authorized page or dashboard appropriately. | Not Recorded | Not Run |
| REG-006 | Handle unavailable backend | 1. Use an approved isolated test setup where the backend is unavailable. 2. Open the application. | A clear error state is displayed instead of a broken or misleading success state. | Not Recorded | Not Run |
| REG-007 | Check browser console for critical errors | 1. Open Developer Tools. 2. Navigate through core modules. 3. Review Console. | No unexpected critical JavaScript errors occur during normal navigation. | Not Recorded | Not Run |
| REG-008 | Verify dashboard after logout | 1. Sign out. 2. Attempt to revisit the dashboard URL. | Protected dashboard content is not accessible without authentication. | Not Recorded | Not Run |

### 5.2 Authentication and Account Management

| Test ID | Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| AUTH-001 | Register a valid account | 1. Open Register. 2. Enter valid synthetic details. 3. Submit. | Registration succeeds and follows the email-confirmation workflow. | Not Recorded | Not Run |
| AUTH-002 | Register using duplicate email | 1. Use an existing test email. 2. Submit registration. | Duplicate registration is rejected. | Not Recorded | Not Run |
| AUTH-003 | Register with missing required fields | 1. Leave a required field empty. 2. Submit. | Validation prevents incomplete registration. | Not Recorded | Not Run |
| AUTH-004 | Register with invalid email | 1. Enter an invalid email format. 2. Submit. | Invalid email is rejected. | Not Recorded | Not Run |
| AUTH-005 | Register with weak password | 1. Enter a password that does not meet the rules. 2. Submit. | Password validation prevents registration. | Not Recorded | Not Run |
| AUTH-006 | Register with mismatched passwords | 1. Enter different password and confirmation values. 2. Submit. | Registration is rejected with a mismatch message. | Not Recorded | Not Run |
| AUTH-007 | Confirm registration email | 1. Open the test inbox. 2. Open the confirmation link. | Email confirmation succeeds and returns to the application. | Not Recorded | Not Run |
| AUTH-008 | Verify pending applicant status | 1. Inspect the new account through User Management. | The applicant is Pending before administrator approval. | Not Recorded | Not Run |
| AUTH-009 | Login using valid approved credentials | 1. Enter valid credentials for an active account. 2. Submit. | User is authenticated and the dashboard opens. | Not Recorded | Not Run |
| AUTH-010 | Login using incorrect password | 1. Enter a valid email and incorrect password. 2. Submit. | Authentication is rejected. | Not Recorded | Not Run |
| AUTH-011 | Login using pending account | 1. Attempt login with a confirmed but pending account. | Protected ERP access is denied. | Not Recorded | Not Run |
| AUTH-012 | Login using disapproved account | 1. Attempt login with a disapproved account. | Protected ERP access is denied. | Not Recorded | Not Run |
| AUTH-013 | Login using blocked account | 1. Attempt login with a blocked account. | Protected ERP access is denied. | Not Recorded | Not Run |
| AUTH-014 | Logout | 1. Sign in. 2. Select Sign Out. | Session is terminated and the user returns to the authentication page. | Not Recorded | Not Run |
| AUTH-015 | Verify password reset | 1. Request password reset using a test account. 2. Open the reset link. 3. Set a valid new password. | Password reset completes according to the configured authentication workflow. | Not Recorded | Not Run |
| AUTH-016 | Use expired or invalid reset token | 1. Use an expired or invalid reset link in an isolated test account. | The reset request is rejected safely. | Not Recorded | Not Run |

### 5.3 User Management and Roles

| Test ID | Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| USR-001 | Open User Management | 1. Sign in as an authorized administrator. 2. Open User Management. | User Management loads and displays eligible records. | Not Recorded | Not Run |
| USR-002 | View user details | 1. Select a test user. 2. Review the displayed profile. | User information matches the stored profile. | Not Recorded | Not Run |
| USR-003 | Edit user information | 1. Open an eligible user. 2. Change an editable field. 3. Save. | The updated information is saved correctly. | Not Recorded | Not Run |
| USR-004 | Approve pending applicant | 1. Select a pending test applicant. 2. Approve the account. | Account status changes to Active. | Not Recorded | Not Run |
| USR-005 | Disapprove pending applicant | 1. Select a separate pending applicant. 2. Disapprove the account. | Account status changes to Disapproved. | Not Recorded | Not Run |
| USR-006 | Attempt to approve non-pending account | 1. Select an already active or disapproved account. 2. Attempt review. | The invalid status transition is rejected. | Not Recorded | Not Run |
| USR-007 | Assign permitted role | 1. Select an eligible user. 2. Assign an approved role. 3. Save. | Role assignment is saved and displayed correctly. | Not Recorded | Not Run |
| USR-008 | Assign module permissions | 1. Open the rights editor. 2. Select approved module permissions. 3. Save. | Selected permissions are saved and persist after reopening. | Not Recorded | Not Run |
| USR-009 | Block eligible user | 1. Select a test user. 2. Apply the supported block action. | The account is blocked according to the approved workflow. | Not Recorded | Not Run |
| USR-010 | Unblock eligible user | 1. Select a blocked test user. 2. Apply the supported unblock action. | The account is restored according to the approved workflow. | Not Recorded | Not Run |
| USR-011 | Admin attempts to modify Super Admin | 1. Sign in as Admin. 2. Attempt to view or modify a Super Admin account. | Protected Super Admin information and actions remain restricted. | Not Recorded | Not Run |
| USR-012 | Attempt to remove last Super Admin | 1. Use an approved isolated setup. 2. Attempt to demote or remove the last Super Admin. | The operation is rejected and at least one Super Admin remains. | Not Recorded | Not Run |
| USR-013 | Ordinary user attempts approval | 1. Sign in as User. 2. Attempt applicant approval. | The operation is denied. | Not Recorded | Not Run |
| USR-014 | Ordinary user attempts rights assignment | 1. Sign in as User. 2. Attempt to change another user's permissions. | The operation is denied. | Not Recorded | Not Run |

### 5.4 Role-Based and Function Permissions

| Test ID | Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| PERM-001 | Verify Super Admin access | 1. Sign in as Super Admin. 2. Open authorized administrative modules. | Super Admin access follows the approved system rules. | Not Recorded | Not Run |
| PERM-002 | Verify Admin access | 1. Sign in as Admin. 2. Open permitted modules. | Admin can access authorized modules but remains restricted from protected Super Admin operations. | Not Recorded | Not Run |
| PERM-003 | Verify User access | 1. Sign in as User. 2. Open assigned modules. | User can access only assigned modules and actions. | Not Recorded | Not Run |
| PERM-004 | Hide unauthorized navigation | 1. Sign in as a restricted user. 2. Review navigation. | Modules without required access are not presented as available. | Not Recorded | Not Run |
| PERM-005 | Hide unauthorized action buttons | 1. Open a module with view-only permission. 2. Review Add, Edit, and Delete controls. | Restricted actions are hidden or disabled. | Not Recorded | Not Run |
| PERM-006 | Attempt direct URL access | 1. Copy a restricted page URL. 2. Open it using a restricted account. | Restricted content is not exposed. | Not Recorded | Not Run |
| PERM-007 | Attempt unauthorized backend operation | 1. Use an approved test request to invoke a restricted operation. | Backend authorization rejects the request. | Not Recorded | Not Run |
| PERM-008 | Remove a module view permission | 1. Remove a module's view permission. 2. Refresh the user session. | Access to the module and dependent actions is denied. | Not Recorded | Not Run |
| PERM-009 | Verify function permission dependency | 1. Attempt to retain a function permission without its required module view permission. | The permission dependency is enforced. | Not Recorded | Not Run |
| PERM-010 | Verify permission update after refresh | 1. Change a test user's rights. 2. Sign out and sign in again. | The user's effective access reflects the saved permission set. | Not Recorded | Not Run |

### 5.5 Customer Module

| Test ID | Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| CUS-001 | Open Customer module | 1. Sign in with customer view permission. 2. Open Customers. | Customer list loads successfully. | Not Recorded | Not Run |
| CUS-002 | View customer details | 1. Select an existing synthetic customer. | Customer information is displayed correctly. | Not Recorded | Not Run |
| CUS-003 | Add valid customer | 1. Select Add Customer. 2. Enter valid synthetic details. 3. Save. | Customer is saved and appears in the list. | Not Recorded | Not Run |
| CUS-004 | Submit missing required fields | 1. Open Add Customer. 2. Leave required fields blank. 3. Save. | Validation prevents an incomplete record. | Not Recorded | Not Run |
| CUS-005 | Enter invalid customer values | 1. Enter invalid or unsupported field values. 2. Save. | Invalid values are rejected according to the implemented rules. | Not Recorded | Not Run |
| CUS-006 | Handle duplicate customer data | 1. Submit a duplicate customer identifier or other unique value. | Duplicate handling follows the implemented validation rules. | Not Recorded | Not Run |
| CUS-007 | Edit customer information | 1. Select a customer. 2. Change an editable field. 3. Save. | Updated information is displayed correctly. | Not Recorded | Not Run |
| CUS-008 | Search existing customer | 1. Search using an existing customer number or name. | The matching customer is displayed. | Not Recorded | Not Run |
| CUS-009 | Search nonexistent customer | 1. Search using a value that does not exist. | An appropriate empty state is displayed. | Not Recorded | Not Run |
| CUS-010 | Delete eligible customer | 1. Select an eligible test customer. 2. Delete using the supported workflow. | The record follows the approved soft-delete behavior. | Not Recorded | Not Run |
| CUS-011 | Delete customer with active dependencies | 1. Select a customer referenced by active sales. 2. Attempt deletion. | Deletion is blocked when required by the dependency rules. | Not Recorded | Not Run |
| CUS-012 | Deny unauthorized customer action | 1. Sign in without the relevant customer function permission. 2. Attempt the action. | The unauthorized operation is unavailable or rejected. | Not Recorded | Not Run |

### 5.6 Product and Price History

| Test ID | Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| PRD-001 | Open Product module | 1. Sign in with product view permission. 2. Open Products. | Product list loads successfully. | Not Recorded | Not Run |
| PRD-002 | View product details | 1. Select an existing product. | Product details match the saved record. | Not Recorded | Not Run |
| PRD-003 | Add valid product | 1. Select Add Product. 2. Enter valid synthetic product data. 3. Save. | Product is saved and displayed. | Not Recorded | Not Run |
| PRD-004 | Submit missing required fields | 1. Leave required product fields empty. 2. Save. | Validation prevents an incomplete product. | Not Recorded | Not Run |
| PRD-005 | Enter invalid product values | 1. Enter invalid field values. 2. Save. | Invalid values are rejected according to the implemented rules. | Not Recorded | Not Run |
| PRD-006 | Handle duplicate product code | 1. Attempt to create a product using an existing product code. | Duplicate product creation is rejected. | Not Recorded | Not Run |
| PRD-007 | Edit product information | 1. Open an existing product. 2. Change an editable field. 3. Save. | Product information is updated correctly. | Not Recorded | Not Run |
| PRD-008 | Search product | 1. Search using an existing product code or description. | Matching product is displayed. | Not Recorded | Not Run |
| PRD-009 | Update product price | 1. Open price management. 2. Enter a valid price and effective date. 3. Save. | New price is recorded according to the price-history workflow. | Not Recorded | Not Run |
| PRD-010 | View price history | 1. Open a product's Price History. | Available historical price entries are displayed. | Not Recorded | Not Run |
| PRD-011 | Verify multiple price changes | 1. Prepare multiple effective price records. 2. Review history. | Historical entries remain accurate and correctly ordered. | Not Recorded | Not Run |
| PRD-012 | Verify price effective date | 1. Review a price entry. 2. Compare its date and amount with the saved test data. | Effective date and unit price match the saved values. | Not Recorded | Not Run |
| PRD-013 | Reject invalid price | 1. Attempt to save a negative or invalid price. | Invalid price is rejected according to the database and application rules. | Not Recorded | Not Run |
| PRD-014 | Soft-delete and restore product | 1. Delete an eligible test product. 2. Restore it using the supported workflow. | Product becomes inactive and can be restored without losing its original information. | Not Recorded | Not Run |
| PRD-015 | Deny unauthorized product changes | 1. Sign in without the relevant product or price permission. 2. Attempt an edit or price update. | The operation is denied. | Not Recorded | Not Run |

### 5.7 Soft Delete and Restore

| Test ID | Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| DEL-001 | Delete eligible record | 1. Select a supported record without blocking dependencies. 2. Delete it. | Record is marked deleted and removed from the normal active list. | Not Recorded | Not Run |
| DEL-002 | Verify deleted record persistence | 1. Inspect the record through an approved test method. | Record is retained with its deletion marker rather than permanently removed. | Not Recorded | Not Run |
| DEL-003 | Verify deleted record exclusion | 1. Refresh the normal module list. | Deleted record is excluded from the active listing. | Not Recorded | Not Run |
| DEL-004 | Block deletion with active child records | 1. Select a parent record with active dependent records. 2. Attempt deletion. | The system blocks deletion according to the dependency rules. | Not Recorded | Not Run |
| DEL-005 | Restore deleted record | 1. Select an eligible deleted record. 2. Restore it. | Record returns to the appropriate active listing. | Not Recorded | Not Run |
| DEL-006 | Verify restored data | 1. Open the restored record. | Original field values remain intact. | Not Recorded | Not Run |
| DEL-007 | Attempt repeated deletion | 1. Attempt to delete an already deleted record. | Operation is handled safely without inconsistent state. | Not Recorded | Not Run |
| DEL-008 | Attempt repeated restoration | 1. Attempt to restore an already active record. | Operation is handled safely without creating duplicates. | Not Recorded | Not Run |
| DEL-009 | Deny unauthorized deletion | 1. Sign in without delete permission. 2. Attempt deletion. | Operation is rejected. | Not Recorded | Not Run |
| DEL-010 | Deny unauthorized restoration | 1. Sign in without restore permission. 2. Attempt restoration. | Operation is rejected. | Not Recorded | Not Run |

### 5.8 Department and Job Management

| Test ID | Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| HR-DEP-001 | Open Department module | 1. Navigate to Human Resources. 2. Open Departments. | Department module loads successfully. | Not Recorded | Not Run |
| HR-DEP-002 | Add valid department | 1. Add a department using valid synthetic details. 2. Save. | Department is saved and displayed. | Not Recorded | Not Run |
| HR-DEP-003 | Validate department fields | 1. Submit missing or invalid required department fields. | Validation prevents invalid data. | Not Recorded | Not Run |
| HR-DEP-004 | Edit department | 1. Select an existing department. 2. Edit supported fields. 3. Save. | Changes are saved correctly. | Not Recorded | Not Run |
| HR-DEP-005 | Search department | 1. Search using an existing department code or name. | Matching department is displayed. | Not Recorded | Not Run |
| HR-JOB-001 | Open Job module | 1. Open Jobs. | Job module loads successfully. | Not Recorded | Not Run |
| HR-JOB-002 | Add valid job | 1. Add a job using valid synthetic details. 2. Save. | Job is saved and displayed. | Not Recorded | Not Run |
| HR-JOB-003 | Validate job fields | 1. Submit missing or invalid required fields. | Validation prevents invalid data. | Not Recorded | Not Run |
| HR-JOB-004 | Edit job | 1. Select an existing job. 2. Edit supported fields. 3. Save. | Changes are saved correctly. | Not Recorded | Not Run |
| HR-JOB-005 | Search job | 1. Search using an existing job code or title. | Matching job is displayed. | Not Recorded | Not Run |
| HR-JOB-006 | Verify department and job relationship | 1. Assign or review a supported department/job relationship. | The relationship is saved and displayed correctly where the application supports it. | Not Recorded | Not Run |
| HR-JOB-007 | Deny unauthorized department or job changes | 1. Sign in without the required HR function permission. 2. Attempt an add or edit. | The operation is unavailable or rejected. | Not Recorded | Not Run |

### 5.9 Employee Management and Job History

| Test ID | Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| EMP-001 | Open Employee module | 1. Open Human Resources. 2. Select Employees. | Employee list loads successfully. | Not Recorded | Not Run |
| EMP-002 | View employee details | 1. Select a synthetic employee. | Employee information matches the saved record. | Not Recorded | Not Run |
| EMP-003 | Add valid employee | 1. Select Add Employee. 2. Enter valid synthetic details. 3. Save. | Employee is saved and displayed. | Not Recorded | Not Run |
| EMP-004 | Validate required employee fields | 1. Leave required fields empty. 2. Save. | Validation prevents incomplete employee creation. | Not Recorded | Not Run |
| EMP-005 | Validate employee number | 1. Enter a duplicate or overlength employee number. 2. Submit. | Invalid or duplicate employee number is rejected. | Not Recorded | Not Run |
| EMP-006 | Validate employee gender | 1. Attempt to submit an unsupported gender value using an approved test method. | Invalid value is rejected. | Not Recorded | Not Run |
| EMP-007 | Validate employee dates | 1. Enter invalid birth, hire, or separation dates. 2. Submit. | Invalid dates are rejected according to the implemented rules. | Not Recorded | Not Run |
| EMP-008 | Edit employee | 1. Select an existing employee. 2. Edit an allowed field. 3. Save. | Updated employee information is displayed. | Not Recorded | Not Run |
| EMP-009 | Search employee | 1. Search by employee number or name. | Matching employee records are displayed. | Not Recorded | Not Run |
| EMP-010 | Filter employee status | 1. Use the available employee status filters. | Employee records are grouped or filtered correctly. | Not Recorded | Not Run |
| EMP-011 | Soft-delete employee | 1. Select an eligible employee. 2. Apply the supported delete action. | Employee follows the approved soft-delete workflow. | Not Recorded | Not Run |
| EMP-012 | Restore employee | 1. Restore an eligible deleted employee. | Employee becomes available in the appropriate active view. | Not Recorded | Not Run |
| EMP-013 | View employee job history | 1. Open an employee. 2. Select Job History. | Job history displays for the correct employee. | Not Recorded | Not Run |
| EMP-014 | Add job history record | 1. Open Job History. 2. Enter valid supported job details and effective date. 3. Save. | History record is saved and associated with the selected employee. | Not Recorded | Not Run |
| EMP-015 | Validate effective date | 1. Submit an invalid or missing effective date. | The system rejects invalid dates or applies the approved required-field rule. | Not Recorded | Not Run |
| EMP-016 | Verify salary history | 1. Use an authorized HR account. 2. Review salary values in job history. | Salary values are accurate and displayed only to authorized users according to approved requirements. | Not Recorded | Not Run |
| EMP-017 | Reject negative salary | 1. Attempt to save a negative salary. | Invalid salary is rejected. | Not Recorded | Not Run |
| EMP-018 | Verify job history permission | 1. Sign in without `hr.jhView`. 2. Attempt to open job history. | Job history access is denied. | Not Recorded | Not Run |
| EMP-019 | Verify job history add permission | 1. Sign in without `hr.jhAdd`. 2. Attempt to add a history record. | Add action is unavailable or rejected. | Not Recorded | Not Run |
| EMP-020 | Verify job history edit and delete permissions | 1. Sign in without the corresponding function permissions. 2. Attempt the restricted actions. | Unauthorized changes are rejected. | Not Recorded | Not Run |

### 5.10 Sales Transactions and Price-as-of-Date

| Test ID | Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| SAL-001 | Open Sales module | 1. Sign in with sales view permission. 2. Open Sales. | Sales module loads successfully. | Not Recorded | Not Run |
| SAL-002 | View existing transaction | 1. Select an existing synthetic transaction. | Transaction number, date, customer, and employee are displayed correctly. | Not Recorded | Not Run |
| SAL-003 | Create valid transaction | 1. Select Add Sale. 2. Enter a unique transaction number, date, customer, and employee. 3. Save. | Sales transaction is saved successfully. | Not Recorded | Not Run |
| SAL-004 | Validate required transaction fields | 1. Leave a required field empty. 2. Save. | Validation prevents incomplete transaction creation. | Not Recorded | Not Run |
| SAL-005 | Reject duplicate transaction number | 1. Submit an existing transaction number. | Duplicate transaction is rejected. | Not Recorded | Not Run |
| SAL-006 | Verify customer reference | 1. Create or open a transaction. 2. Review its customer. | The correct customer record is associated. | Not Recorded | Not Run |
| SAL-007 | Verify employee reference | 1. Create or open a transaction. 2. Review its employee. | The correct employee record is associated. | Not Recorded | Not Run |
| SAL-008 | Add valid sales detail | 1. Open transaction details. 2. Add a valid product and quantity. 3. Save. | Sales detail is saved under the correct transaction. | Not Recorded | Not Run |
| SAL-009 | Reject invalid quantity | 1. Attempt to submit a zero or invalid quantity. | Invalid quantity is rejected according to the approved rule. | Not Recorded | Not Run |
| SAL-010 | Verify transaction detail references | 1. Open a saved line item. | Correct transaction and product references are displayed. | Not Recorded | Not Run |
| SAL-011 | Verify price before effective date change | 1. Select a transaction date before a later price update. 2. Review the applicable price. | The latest price effective on or before the transaction date is used. | Not Recorded | Not Run |
| SAL-012 | Verify price on exact effective date | 1. Select a transaction date equal to a price effective date. | The price effective on that date is used. | Not Recorded | Not Run |
| SAL-013 | Exclude future-dated price | 1. Select a transaction date before a future price entry. | Future-dated price is not used. | Not Recorded | Not Run |
| SAL-014 | Verify multiple historical prices | 1. Prepare multiple price history entries. 2. Create or inspect transactions on different dates. | Each transaction uses the latest applicable historical price. | Not Recorded | Not Run |
| SAL-015 | Verify sales total | 1. Calculate expected line amounts. 2. Compare with the displayed transaction total. | Displayed total matches the supported calculation. | Not Recorded | Not Run |
| SAL-016 | Verify no applicable price | 1. Select a product/date combination with no applicable price entry, if supported. | The system handles the missing price safely and does not silently use a future price. | Not Recorded | Not Run |
| SAL-017 | Deny sales creation without permission | 1. Sign in without `sales.add`. 2. Attempt to create a transaction. | Creation is unavailable or rejected. | Not Recorded | Not Run |
| SAL-018 | Deny sales detail creation without permission | 1. Sign in without `sales.detailAdd`. 2. Attempt to add a line item. | The operation is unavailable or rejected. | Not Recorded | Not Run |

### 5.11 Payment Management

| Test ID | Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| PAY-001 | Open Payment Management | 1. Open Sales. 2. Select Payments. | Payment Management loads successfully. | Not Recorded | Not Run |
| PAY-002 | View existing payment | 1. Select a synthetic payment. | Receipt number, date, amount, and transaction reference are displayed correctly. | Not Recorded | Not Run |
| PAY-003 | Add valid linked payment | 1. Add a payment with a unique receipt number. 2. Enter date and amount. 3. Select an existing transaction. 4. Save. | Payment is saved and linked to the selected transaction. | Not Recorded | Not Run |
| PAY-004 | Validate required payment fields | 1. Leave a required payment field empty. 2. Save. | Validation prevents an incomplete payment. | Not Recorded | Not Run |
| PAY-005 | Reject duplicate receipt number | 1. Attempt to reuse an existing receipt number, including a case variation. | Duplicate receipt number is rejected. | Not Recorded | Not Run |
| PAY-006 | Reject negative payment | 1. Enter a negative amount. 2. Submit. | Negative payment is rejected. | Not Recorded | Not Run |
| PAY-007 | Reject invalid decimal precision | 1. Enter an amount with more than two decimal places. 2. Submit. | Unsupported decimal precision is rejected. | Not Recorded | Not Run |
| PAY-008 | Reject amount above supported maximum | 1. Enter an amount above the configured maximum. 2. Submit. | Amount is rejected. | Not Recorded | Not Run |
| PAY-009 | Link payment to valid transaction | 1. Select an existing transaction. 2. Save the payment. 3. Reopen it. | Correct transaction reference is retained. | Not Recorded | Not Run |
| PAY-010 | Reject invalid transaction reference | 1. Submit a nonexistent transaction reference using an approved test method. | Invalid reference is rejected. | Not Recorded | Not Run |
| PAY-011 | Save payment without transaction link | 1. Leave transaction selection blank. 2. Enter other valid fields. 3. Save. | Optional-link behavior follows the approved requirements and no incorrect association is created. | Not Recorded | Not Run |
| PAY-012 | Edit payment | 1. Open an editable payment. 2. Change a supported field. 3. Save. | Updated values are saved correctly. | Not Recorded | Not Run |
| PAY-013 | Verify receipt number during edit | 1. Open an existing payment for editing. 2. Attempt to change its receipt number. | Receipt number remains read-only where implemented. | Not Recorded | Not Run |
| PAY-014 | Soft-delete payment | 1. Select an active payment. 2. Delete using the supported workflow. | Payment becomes inactive and is excluded from active payment results. | Not Recorded | Not Run |
| PAY-015 | Restore payment | 1. Restore an eligible deleted payment, if supported. | Payment returns to the appropriate active state without duplication. | Not Recorded | Not Run |
| PAY-016 | Deny unauthorized payment operation | 1. Sign in without the required permission. 2. Attempt to add or edit a payment. | Restricted operation is unavailable or rejected. | Not Recorded | Not Run |

### 5.12 Reports

The current dashboard implementation defines eight report entries. This regression plan covers all eight:

1. Top Customers
2. Product Master List
3. Top Products
4. Active Employees
5. All Employees
6. Employee Job History
7. Top Sales
8. Payment Report

The issue's acceptance scope should be checked against the Student Guide and approved project decisions if the intended report count differs.

| Test ID | Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| RPT-001 | Open Reports module | 1. Sign in with `reports.view`. 2. Open Reports. | Reports module loads successfully. | Not Recorded | Not Run |
| RPT-002 | Verify report navigation | 1. Review available report tabs. 2. Open each authorized report. | Available reports display the correct content. | Not Recorded | Not Run |
| RPT-003 | Verify Top Customers | 1. Open Top Customers. 2. Compare customer totals with prepared sales data. | Customer ranking and totals match qualifying sales data. | Not Recorded | Not Run |
| RPT-004 | Verify Product Master List | 1. Open Product Master List. 2. Compare product details and current prices. | Active product information is displayed correctly. | Not Recorded | Not Run |
| RPT-005 | Verify Top Products | 1. Open Top Products. 2. Compare product quantities and sales amounts. | Product ranking and totals match qualifying sales details. | Not Recorded | Not Run |
| RPT-006 | Verify Active Employees | 1. Open Active Employees. 2. Compare with active employee records. | Active employee records are displayed correctly. | Not Recorded | Not Run |
| RPT-007 | Verify All Employees | 1. Open All Employees. 2. Compare with the complete employee dataset. | Active and separated employee records are included according to report rules. | Not Recorded | Not Run |
| RPT-008 | Verify Employee Job History | 1. Select an employee. 2. Open Employee Job History. | The selected employee's job history is displayed correctly. | Not Recorded | Not Run |
| RPT-009 | Verify Top Sales | 1. Open Top Sales. 2. Compare transaction totals with sales data. | Sales ranking and totals match qualifying transactions. | Not Recorded | Not Run |
| RPT-010 | Verify Payment Report | 1. Open Payment Report. 2. Compare payment rows and totals with active payment data. | Payment records and totals match the selected report filters. | Not Recorded | Not Run |
| RPT-011 | Apply From date filter | 1. Open a report with date filtering. 2. Enter a From date. | Records before the From date are excluded. | Not Recorded | Not Run |
| RPT-012 | Apply To date filter | 1. Enter a To date. | Records after the To date are excluded. | Not Recorded | Not Run |
| RPT-013 | Apply inclusive date range | 1. Enter both date boundaries. 2. Review records on the boundary dates. | Records on both selected boundary dates are included. | Not Recorded | Not Run |
| RPT-014 | Apply Top N filter | 1. Open a Top N report. 2. Set Top N to 2. | No more than two qualifying ranked records are displayed. | Not Recorded | Not Run |
| RPT-015 | Verify Top N default | 1. Open a Top N report without changing its input. | Default value and result limit follow the implemented behavior. | Not Recorded | Not Run |
| RPT-016 | Test invalid Top N values | 1. Enter zero, negative, decimal, or above-maximum values where the input permits. | Invalid values are handled safely; unexpected results are recorded. | Not Recorded | Not Run |
| RPT-017 | Verify empty report result | 1. Apply a filter with no matching records. | An appropriate empty state is displayed. | Not Recorded | Not Run |
| RPT-018 | Verify report permissions | 1. Sign in without an individual report permission. 2. Attempt to open that report. | The report is unavailable or access is denied. | Not Recorded | Not Run |
| RPT-019 | Verify source permission dependency | 1. Keep report permission but remove a required source-module view permission. 2. Open the report. | Report access is denied when required source permissions are missing. | Not Recorded | Not Run |
| RPT-020 | Verify Print | 1. Open an authorized report. 2. Select Print. | Browser print preview opens with the displayed report. | Not Recorded | Not Run |
| RPT-021 | Verify Save as PDF | 1. Open an authorized report. 2. Select Save as PDF. 3. Save and open the PDF. | PDF contains the expected report content and readable formatting. | Not Recorded | Not Run |
| RPT-022 | Verify report after source record update | 1. Update a synthetic source record. 2. Reopen the affected report. | Report reflects the updated data according to its calculation rules. | Not Recorded | Not Run |
| RPT-023 | Verify report after soft deletion | 1. Soft-delete an eligible source record. 2. Reopen the relevant report. | Inactive records are excluded where the report uses active records. | Not Recorded | Not Run |

**Date filter note:** The current dashboard provides date-range controls for Top Customers, Top Products, Top Sales, and Payment Report. Do not fail reports that do not implement date filters unless the approved requirements explicitly require them.

**Top N note:** The current dashboard displays a Top N input with a declared range of 1–100 and a default of 10 for the ranking reports. Test the actual behavior, including boundary values.

### 5.13 Public Store

| Test ID | Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| STORE-001 | Open public Store | 1. Open the Store URL without an ERP login. | Public Store loads without requiring an ERP user session, if public access is intended. | Not Recorded | Not Run |
| STORE-002 | Display published products | 1. Open the Store. 2. Review the catalog. | Eligible published products are displayed. | Not Recorded | Not Run |
| STORE-003 | Hide unpublished product | 1. Prepare an active but unpublished product. 2. Open the Store. | Unpublished product is not displayed publicly. | Not Recorded | Not Run |
| STORE-004 | Verify product description | 1. Open a published product. 2. Compare its displayed information with the ERP record. | Public product information matches the supported catalog fields. | Not Recorded | Not Run |
| STORE-005 | Verify displayed price | 1. Open a published product with an applicable price. | Displayed price follows the Store's latest effective ERP price rule. | Not Recorded | Not Run |
| STORE-006 | Verify product visibility update | 1. Change a product's Store visibility through the authorized ERP workflow. 2. Refresh the Store. | Public visibility reflects the saved setting. | Not Recorded | Not Run |
| STORE-007 | Verify unavailable price handling | 1. Prepare a product without an applicable price. 2. Open the Store. | The Store handles unavailable pricing clearly and does not display a misleading price. | Not Recorded | Not Run |
| STORE-008 | Verify deleted product visibility | 1. Soft-delete a published product. 2. Refresh the Store. | Deleted or unavailable product is not presented as an available public catalog item. | Not Recorded | Not Run |
| STORE-009 | Verify Store after product edit | 1. Edit a published product's supported public details. 2. Refresh the Store. | Updated details appear according to the Store's data refresh behavior. | Not Recorded | Not Run |
| STORE-010 | Verify unauthorized visibility change | 1. Sign in without the required product edit permission. 2. Attempt to change Store visibility. | The operation is unavailable or rejected. | Not Recorded | Not Run |

### 5.14 Cross-Module Data Integrity

| Test ID | Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| INT-001 | Customer reference in Sales | 1. Create a sale using QA-C001. 2. Reopen the transaction. | The transaction references the correct customer. | Not Recorded | Not Run |
| INT-002 | Employee reference in Sales | 1. Create a sale using employee 00991. 2. Reopen the transaction. | The transaction references the correct employee. | Not Recorded | Not Run |
| INT-003 | Product reference in Sales Detail | 1. Add QA-P001 to a transaction. 2. Reopen its details. | The correct product is associated with the line item. | Not Recorded | Not Run |
| INT-004 | Price History and Sales consistency | 1. Prepare historical prices. 2. Review sales on different dates. | Each transaction uses the applicable historical price. | Not Recorded | Not Run |
| INT-005 | Sales and Top Sales consistency | 1. Create a valid sales transaction. 2. Open Top Sales. | Report reflects the transaction using the report's defined calculation. | Not Recorded | Not Run |
| INT-006 | Sales and Top Customers consistency | 1. Create a sale for QA-C001. 2. Open Top Customers. | Customer totals reflect qualifying sales for QA-C001. | Not Recorded | Not Run |
| INT-007 | Sales Details and Top Products consistency | 1. Add QA-P001 to a sale. 2. Open Top Products. | Product totals reflect qualifying sales details. | Not Recorded | Not Run |
| INT-008 | Payment and transaction reference consistency | 1. Link QAOR001 to QA00001. 2. Reopen Payment Management. | Payment remains linked to QA00001. | Not Recorded | Not Run |
| INT-009 | Payment and Payment Report consistency | 1. Create an active payment. 2. Open Payment Report. | The report includes the payment when it matches the selected filters. | Not Recorded | Not Run |
| INT-010 | Deleted payment and report consistency | 1. Soft-delete a payment. 2. Open Payment Report. | Inactive payment is excluded where the report uses active payments. | Not Recorded | Not Run |
| INT-011 | Product visibility and Store consistency | 1. Change Store visibility in ERP. 2. Refresh public Store. | Public catalog reflects the saved visibility setting. | Not Recorded | Not Run |
| INT-012 | Permission update and module access | 1. Change a user's permissions. 2. Reauthenticate. 3. Open affected modules. | Effective access matches the newly saved rights. | Not Recorded | Not Run |
| INT-013 | Refresh persistence | 1. Create or update a test record. 2. Refresh the browser. 3. Reopen the record. | Saved data remains consistent after refresh. | Not Recorded | Not Run |
| INT-014 | Related record deletion protection | 1. Attempt to delete a parent record referenced by active dependent data. | The operation follows the approved dependency restrictions and does not corrupt related records. | Not Recorded | Not Run |

### 5.15 Previously Fixed Defects and Stability

| Test ID | Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| BUG-001 | Recheck previously fixed authentication defects | 1. Review linked authentication bug issues. 2. Repeat their reproduction steps. | Previously fixed authentication defects do not reappear. | Not Recorded | Not Run |
| BUG-002 | Recheck previously fixed User Management defects | 1. Review linked User Management bug issues. 2. Repeat affected scenarios. | Previously fixed User Management defects remain resolved. | Not Recorded | Not Run |
| BUG-003 | Recheck permission defects | 1. Review permission-related bug issues. 2. Repeat affected access scenarios. | Previously fixed permission defects remain resolved. | Not Recorded | Not Run |
| BUG-004 | Recheck Customer defects | 1. Review linked Customer issues. 2. Repeat affected operations. | Previously fixed Customer defects do not reappear. | Not Recorded | Not Run |
| BUG-005 | Recheck Product and Price History defects | 1. Review linked Product issues. 2. Repeat price and product scenarios. | Previously fixed Product defects do not reappear. | Not Recorded | Not Run |
| BUG-006 | Recheck HR defects | 1. Review Department, Job, Employee, and Job History issues. 2. Repeat affected scenarios. | Previously fixed HR defects remain resolved. | Not Recorded | Not Run |
| BUG-007 | Recheck Sales defects | 1. Review linked Sales issues. 2. Repeat affected scenarios. | Previously fixed Sales defects do not reappear. | Not Recorded | Not Run |
| BUG-008 | Recheck Payment defects | 1. Review linked Payment issues. 2. Repeat affected scenarios. | Previously fixed Payment defects do not reappear. | Not Recorded | Not Run |
| BUG-009 | Recheck Report defects | 1. Review linked Report issues. 2. Repeat affected report scenarios. | Previously fixed Report defects remain resolved. | Not Recorded | Not Run |
| BUG-010 | Recheck Store defects | 1. Review linked Store issues. 2. Repeat affected catalog scenarios. | Previously fixed Store defects do not reappear. | Not Recorded | Not Run |
| BUG-011 | Verify application stability after regression | 1. Navigate through all authorized modules. 2. Review application behavior. | No unexpected critical errors or data corruption occurs. | Not Recorded | Not Run |

## 6. Test Execution Order

Execute the regression test in the following order to reduce dependency and setup issues.

### Phase 1 — Environment and Smoke Testing

1. Confirm the deployed build and test database.
2. Open the application homepage.
3. Open the Login page.
4. Sign in with an approved account.
5. Open the dashboard.
6. Navigate between available modules.
7. Check application errors.
8. Record environment details.

### Phase 2 — Authentication and User Management

1. Test registration using a new synthetic account.
2. Confirm the email address.
3. Verify the applicant's Pending status.
4. Approve the applicant using an authorized administrator.
5. Assign the required permissions.
6. Sign in using the approved account.
7. Test restricted, blocked, and disapproved accounts.
8. Verify logout and protected page behavior.

### Phase 3 — Customer and Product Modules

1. View customer records.
2. Add and edit synthetic customers.
3. Search for existing and nonexistent customers.
4. View product records.
5. Add and edit synthetic products.
6. Update product prices.
7. Review Price History.
8. Verify soft deletion and restoration.
9. Test customer and product permissions.

### Phase 4 — Human Resources

1. Open Departments.
2. Add and edit a department.
3. Open Jobs.
4. Add and edit a job.
5. Open Employees.
6. Add and edit a synthetic employee.
7. Verify employee search and status behavior.
8. Open Employee Job History.
9. Verify effective dates and salary values.
10. Test HR and Job History permissions.

### Phase 5 — Sales and Payments

1. Prepare valid customer, employee, product, and price records.
2. Create a sales transaction.
3. Add sales details.
4. Verify price-as-of-date behavior.
5. Verify sales totals.
6. Create a linked payment.
7. Verify payment information and persistence.
8. Test invalid payment values and restricted actions.

### Phase 6 — Reports and Public Store

1. Open each available report.
2. Verify report data and calculations.
3. Test applicable date range filters.
4. Test Top N inputs.
5. Test individual report permissions.
6. Verify Print and Save as PDF.
7. Open the public Store.
8. Verify published and unpublished products.
9. Verify public product details and prices.
10. Verify Store visibility changes after ERP updates.

### Phase 7 — Cross-Module and Defect Retesting

1. Verify customer, employee, and product references.
2. Compare Sales records with report results.
3. Compare Payment records with Payment Report.
4. Verify deleted records are handled correctly.
5. Repeat previously fixed defect scenarios.
6. Record failures and blockers.
7. Retest fixes when available.
8. Complete the regression summary.

## 7. Evidence Requirements

Capture sanitized evidence for important checkpoints and all failures.

| Evidence ID | Required Evidence |
|---|---|
| EVD-001 | Application homepage and Login page |
| EVD-002 | Dashboard after successful login |
| EVD-003 | Registration and email confirmation |
| EVD-004 | Pending applicant profile |
| EVD-005 | Approved applicant status |
| EVD-006 | Assigned permissions |
| EVD-007 | Restricted account or permission result |
| EVD-008 | Customer list and saved customer |
| EVD-009 | Product list and saved product |
| EVD-010 | Product Price History |
| EVD-011 | Soft-delete and restore result |
| EVD-012 | Department and Job records |
| EVD-013 | Employee record |
| EVD-014 | Employee Job History |
| EVD-015 | Sales transaction |
| EVD-016 | Sales detail and applicable price |
| EVD-017 | Payment record |
| EVD-018 | Report results |
| EVD-019 | Report print preview |
| EVD-020 | Saved PDF output |
| EVD-021 | Public Store catalog |
| EVD-022 | Published and unpublished product comparison |
| EVD-023 | Cross-module data verification |
| EVD-024 | Reproduced defect and retest evidence |

Do not include:

- Passwords.
- Authentication or reset tokens.
- Service-role keys.
- API secrets.
- Real customer information.
- Real employee personal or salary information.
- Production payment records.

## 8. Test Result Recording

### 8.1 Status Definitions

| Status | Meaning |
|---|---|
| Passed | Actual behavior matches the expected result. |
| Failed | Actual behavior differs from the expected result. |
| Blocked | Execution cannot continue because of an environment, dependency, permission, or setup issue. |
| Not Run | Test has not been executed. |
| Not Applicable | Scenario is not supported or is outside the approved requirements. |

### 8.2 Execution Record Template

| Field | Value |
|---|---|
| Test Case ID | To be recorded |
| Module | To be recorded |
| Scenario | To be recorded |
| Execution Date | To be recorded |
| Tester | To be recorded |
| Environment | To be recorded |
| Application Build | To be recorded |
| Test Account | Synthetic account identifier |
| Preconditions | To be recorded |
| Steps Performed | To be recorded |
| Expected Result | From the test case |
| Actual Result | To be recorded |
| Status | Not Run |
| Evidence | To be recorded |
| Remarks | To be recorded |

### 8.3 Regression Execution Summary

Complete the counts after execution.

| Test Group | Planned | Passed | Failed | Blocked | Not Run | N/A |
|---|---:|---:|---:|---:|---:|---:|
| Application Smoke and Navigation | 8 | 0 | 0 | 0 | 8 | 0 |
| Authentication and Account Management | 16 | 0 | 0 | 0 | 16 | 0 |
| User Management and Roles | 14 | 0 | 0 | 0 | 14 | 0 |
| Permissions | 10 | 0 | 0 | 0 | 10 | 0 |
| Customer Module | 12 | 0 | 0 | 0 | 12 | 0 |
| Product and Price History | 15 | 0 | 0 | 0 | 15 | 0 |
| Soft Delete and Restore | 10 | 0 | 0 | 0 | 10 | 0 |
| Department and Job | 7 | 0 | 0 | 0 | 7 | 0 |
| Employee and Job History | 20 | 0 | 0 | 0 | 20 | 0 |
| Sales and Price-as-of-Date | 18 | 0 | 0 | 0 | 18 | 0 |
| Payment Management | 16 | 0 | 0 | 0 | 16 | 0 |
| Reports | 23 | 0 | 0 | 0 | 23 | 0 |
| Public Store | 10 | 0 | 0 | 0 | 10 | 0 |
| Cross-Module Data Integrity | 14 | 0 | 0 | 0 | 14 | 0 |
| Previously Fixed Defects and Stability | 11 | 0 | 0 | 0 | 11 | 0 |
| **Total** | **194** | **0** | **0** | **0** | **194** | **0** |

The total represents planned test cases. It does not represent completed execution.

## 9. Defect Reporting and Fix Verification

For every failed test, create a linked GitHub issue when the defect is confirmed.

### 9.1 Bug Report Template

**Title:** `[Regression] Short description of the issue`

**Affected Module:** Name of module

**Test Case ID:** Related regression test case

**Environment:** Test environment and application build

**Test Account:** Synthetic account identifier

**Preconditions:** Required records and permissions

**Steps to Reproduce:**
1. Sign in using the designated test account.
2. Open the affected module.
3. Perform the relevant action.
4. Observe the result.

**Expected Result:** Describe the approved expected behavior.

**Actual Result:** Describe the observed behavior.

**Evidence:** Attach sanitized screenshots or test output.

**Severity:** Critical / High / Medium / Low

**Priority:** P1 / P2 / P3 / P4

**Related Issue:** GitHub issue reference, if available

### 9.2 Retest Procedure

After a fix is available:

1. Review the fix and its related issue.
2. Deploy or use the approved build containing the fix.
3. Repeat the original failed test case.
4. Confirm that the original defect is resolved.
5. Execute related tests that may be affected.
6. Verify that no new regression was introduced.
7. Capture new evidence.
8. Record the retest result.
9. Update the linked bug issue.
10. Update this regression document.

A pull request or code change alone is not proof that a defect has been fixed.

## 10. Known Implementation and Scope Considerations

The following items must be considered when evaluating actual results.

| Area | Implementation Consideration | Testing Guidance |
|---|---|---|
| Registration | Registration creates a User profile with Pending status and empty permissions. | Test email confirmation separately from administrator approval. |
| Applicant approval | The applicant-review workflow supports approval and disapproval of eligible pending User accounts. | Do not expect an already active account to be reviewed as pending. |
| Permissions | Function permissions depend on required module view permissions for ordinary accounts. | Verify both frontend visibility and backend enforcement. |
| Customer and Product | These modules have dedicated view and function permissions. | Test each action with appropriate rights. |
| Soft deletion | The application uses inactive/deleted record behavior for supported records. | Verify active lists, dependency restrictions, and restoration. |
| HR | Employee and Job History permissions are separate. | Verify `hr.view` and individual `hr.jh*` permissions. |
| Salary visibility | The inspected permission definitions do not establish a separate salary-only permission. | Do not assume a separate salary permission exists without approved confirmation. |
| Sales | Sales details are separate from the main transaction. | Verify transaction and line-item references independently. |
| Price History | Prices are selected using effective dates. | Confirm the latest price on or before the transaction date is used. |
| Payments | Payment records can optionally reference sales transactions. | Verify linked and unlinked payment behavior separately. |
| Payment Report | The report sums matching active payments. | Do not treat the payment sum as an outstanding balance. |
| Reports | The inspected dashboard defines eight report entries. | Confirm the intended report count against approved project requirements. |
| Report filters | Date range filters exist only for selected reports. | Test only the filters supported by the report or explicitly required. |
| Public Store | Product visibility is controlled separately from ordinary ERP product records. | Verify published and unpublished catalog behavior. |

### 10.1 Requirements and Student Guide Verification

Before final approval:

1. Compare each module's tested behavior with the current approved Student Guide.
2. Confirm that any changed requirements have corresponding approved project decisions.
3. Confirm report count and report calculations.
4. Confirm any unclear employee, salary, or payment business rules.
5. Confirm the expected Store publication and price behavior.
6. Record unresolved differences as blockers or follow-up issues.

Do not treat an undocumented assumption as an approved expected result. If the Student Guide and current implementation disagree, record the discrepancy and request clarification.

## 11. Blockers and Follow-up Issues

Record issues that prevent complete regression execution.

| ID | Description | Affected Module | Impact | Follow-up Issue | Status |
|---|---|---|---|---|---|
| BLK-001 | Test environment unavailable | All | Regression cannot start | To be recorded | Not Recorded |
| BLK-002 | Required migrations missing | Authentication / Permissions | Access checks may be invalid | To be recorded | Not Recorded |
| BLK-003 | Test account or permission setup unavailable | User Management / Permissions | Restricted scenarios cannot be tested | To be recorded | Not Recorded |
| BLK-004 | Missing synthetic source records | Affected module | Data-dependent tests cannot run | To be recorded | Not Recorded |
| BLK-005 | Unconfirmed requirement or implementation discrepancy | Affected module | Expected result needs clarification | To be recorded | Not Recorded |

Remove or update these sample blocker rows after actual review. Do not report a sample blocker as an actual finding unless it occurs.

## 12. Acceptance Criteria

This task is ready for review when:

- The full regression scope covers all relevant modules from Sprints 1–4.
- Application smoke tests are documented and executed.
- Authentication and account-management workflows are tested.
- Super Admin, Admin, and User restrictions are verified.
- Customer and Product operations are tested.
- Price History and historical price calculations are checked.
- Soft deletion and restoration are tested where supported.
- Department, Job, Employee, and Job History operations are tested.
- Sales transaction and sales detail workflows are tested.
- Payment Management is tested.
- All implemented reports are checked.
- Public Store visibility and catalog behavior are checked.
- Cross-module data consistency is verified.
- Previously fixed defects are retested where references are available.
- Actual results and evidence are recorded.
- Failed tests have linked defect reports where applicable.
- Fixes are retested and documented.
- Blockers and follow-up items are identified.
- The test results are reviewed against the Student Guide and approved project decisions.
- No unrelated files or secrets are included in the pull request.
- Required review is approved and the PR link is recorded.

## 13. Final Test Summary

Complete this section after actual execution.

| Metric | Result |
|---|---|
| Total Planned Test Cases | 194 |
| Passed | Pending Execution |
| Failed | Pending Execution |
| Blocked | Pending Execution |
| Not Run | 194 |
| Not Applicable | Pending Review |
| Defects Identified | Pending Execution |
| Defects Retested | Pending Execution |
| Remaining Blockers | Pending Execution |

### 13.1 Module Readiness

| Module | Result | Remarks |
|---|---|---|
| Application and Navigation | Not Run | |
| Authentication | Not Run | |
| User Management | Not Run | |
| Permissions | Not Run | |
| Customers | Not Run | |
| Products and Price History | Not Run | |
| Soft Delete and Restore | Not Run | |
| Departments and Jobs | Not Run | |
| Employees and Job History | Not Run | |
| Sales | Not Run | |
| Payments | Not Run | |
| Reports | Not Run | |
| Public Store | Not Run | |
| Cross-Module Integrity | Not Run | |
| Bug Fix Verification | Not Run | |

### 13.2 Overall Regression Result

**Overall Status:** Not Run

**Execution Date:** To be recorded  
**Tester:** To be recorded  
**Environment:** To be recorded  
**Application Build:** To be recorded  
**Evidence Location:** To be recorded  
**Defect Issues:** To be recorded  
**Follow-up Issues:** To be recorded

## 14. Conclusion

This document provides the full regression test plan for the Hope Inc. ERP system across Sprints 1–4.

It covers the main application modules, authentication and permissions, customer and product management, HR, sales, payments, reports, and the public Store.

The goal is to confirm that previously implemented functionality remains reliable after the latest development changes and that related modules continue to exchange and display data correctly.

The final regression result must be based on actual execution, verified evidence, and approved project requirements. Unexecuted tests must remain Not Run, and any unresolved failures or blockers must be documented.

**Final Execution Status:** Not Run  
**Tester:** To be recorded  
**Execution Date:** To be recorded  
**Pull Request:** To be recorded  
**Review Approval:** Pending

---

**End of Document**