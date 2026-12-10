# S4-TST-04 — End-to-End Workflow Test

**GitHub Issue:** [#150 — S4-TST-04 — End-to-end test: register, approve, assign rights, login, sell, pay, run reports](https://github.com/nikkobrycedua-maker/Hope-Inc.-/issues/150)  
**Project:** Hope Inc. ERP / Spotibai ERP  
**Sprint:** Sprint 4 (Week 8)  
**Role:** Tester  
**Branch:** `test/s4-tst-04`  
**Execution Status:** Not Run

---

## 1. Objective

This document defines an end-to-end test plan for the Hope Inc. ERP system.

The objective is to verify that a newly registered user can complete the full business workflow after the required account and permission checks:

1. Register a new account.
2. Confirm the registered email address.
3. Wait for administrator approval.
4. Have an administrator approve the applicant.
5. Have an administrator assign the required permissions.
6. Sign in using the approved account.
7. Access the authorized modules.
8. Create or use the required customer, product, price, and employee records.
9. Create a sales transaction.
10. Add sales line items.
11. Record a payment against the transaction.
12. Run the available reports.
13. Verify that the sales and payment information appears correctly in the reports.

The test also verifies that unapproved, disapproved, blocked, and unauthorized accounts cannot perform restricted actions.

All tests must be executed in a designated test environment using synthetic data.

## 2. Scope

### 2.1 Included Workflow

| Stage | Description |
|---|---|
| Registration | Create a new user account with valid registration details. |
| Email Confirmation | Confirm the registered email through the Supabase Auth confirmation email. |
| Account Approval | Review and approve the pending applicant through User Management. |
| Rights Assignment | Assign the minimum permissions needed for the sales, payment, and reporting workflow. |
| Login | Sign in with the approved account. |
| Module Access | Verify access to Customers, Products, Sales, Payments, and Reports as authorized. |
| Sales Creation | Create a sales transaction with a customer and employee. |
| Sales Details | Add product line items and verify the sales total. |
| Payment | Record a payment linked to the sales transaction. |
| Reporting | Run applicable reports and verify the saved transaction and payment data. |

### 2.2 Included Negative and Security Scenarios

- Registration with invalid or missing information.
- Duplicate registration email.
- Password that does not meet the registration requirements.
- Login before email confirmation.
- Login while account status is pending.
- Login after disapproval or blocking.
- Unauthorized approval attempts.
- Unauthorized permission changes.
- Missing module permissions.
- Missing sales and sales-detail permissions.
- Missing report permissions.
- Attempts to access restricted records or actions.
- Logout and session termination.

### 2.3 Out of Scope

- Changing application source code.
- Testing production user accounts.
- Using actual customer or employee information.
- Sending real payments or connecting to external payment processors.
- Testing unrelated modules not required for the end-to-end workflow.
- Modifying database records manually to make a test pass, except for approved test-data preparation.
- Treating a successful UI action as proof of database persistence without checking the saved data.

## 3. Implementation Reference

The following behavior was identified from the inspected repository source.

### 3.1 Registration

The registration page is located at:

`frontend/Login/Login.html`

The registration flow uses Supabase Auth `signUp()`.

The registration form collects:

- First name
- Last name
- Email address
- Password
- Confirm password

The frontend password checks require:

- At least 8 characters.
- At least one uppercase and one lowercase letter.
- At least one number or supported symbol.
- Matching password and confirmation fields.

After successful registration, if Supabase does not return an active session, the page instructs the applicant to check their email and confirm the address before signing in.

The authentication profile migration creates a corresponding profile with:

- Role: `user`
- Account status: `pending`
- Default empty permissions

The profile trigger creates this record when a new Auth user is registered.

### 3.2 Email Confirmation

The registration confirmation email redirects to the Login page with a confirmation callback.

The application checks the callback session and displays a confirmation result.

The tester must distinguish email confirmation from administrator approval. Confirming an email does not automatically approve the applicant's ERP account.

### 3.3 Administrator Approval

The administrator reviews pending applicants through User Management.

The inspected implementation calls:

`review_applicant(target_user_id, new_status)`

The database function permits active administrators to review pending User accounts and supports:

- `active` — approve the applicant.
- `disapproved` — disapprove the applicant.

Only pending User accounts may be reviewed through this function. An administrator cannot review their own account.

### 3.4 Rights Assignment

The administrator can open the rights editor for an eligible account and assign module and function permissions.

The rights editor saves the permission set through the account-management workflow.

The database permission checks require the account to be active. For non-Super Admin accounts, a function permission also requires its corresponding module view permission.

For example:

- `sales.add` requires `sales.view`.
- `sales.detailAdd` requires `sales.detailView`.
- `reports.topSales` requires `reports.view`.

### 3.5 Sales

The sales form requires:

- Transaction number, up to 8 characters.
- Sales date.
- Customer.
- Employee.

The transaction number must be unique, with case-insensitive duplicate checking.

Sales details are added separately to the transaction.

Each sales detail requires:

- An existing sales transaction.
- A product.
- A quantity of at least 1.

The sales detail display calculates the line amount using the applicable product price as of the sales date.

### 3.6 Payments

The Payment Management form requires:

- Receipt number, up to 8 characters.
- Payment date.
- Amount.

The sales transaction reference is optional in the inspected form.

The application validates that the amount is finite, nonnegative, within the supported maximum, and has no more than two decimal places.

A linked transaction must exist. Receipt numbers are checked for duplicates without regard to letter case.

### 3.7 Reports

The dashboard currently defines these reports:

1. Top Customers
2. Product Master List
3. Top Products
4. Active Employees
5. All Employees
6. Employee Job History
7. Top Sales
8. Payment Report

The end-to-end scenario primarily verifies:

- Top Sales
- Top Customers
- Top Products
- Payment Report

Other reports are included as supporting checks where their required source data and permissions are available.

The dashboard currently provides date range filters for Top Customers, Top Products, Top Sales, and Payment Report.

### 3.8 Important Permission Consideration

The inspected authentication migration defines the report permission keys for most reports. The later payment-report permission migration adds `reports.payment`.

Use the deployed database migration state when preparing the test environment. If the payment-report permission is not recognized by the deployed environment, record a setup or migration blocker rather than silently changing the permission data.

## 4. Test Environment and Preconditions

### 4.1 Environment Requirements

| Item | Requirement |
|---|---|
| Application | Hope Inc. ERP / Spotibai ERP |
| Environment | Designated development or test environment |
| Database | Isolated Supabase test project |
| Browser | Record browser and version |
| Operating System | Record OS |
| Application Build | Record tested commit or build |
| Email | Test inbox that can receive confirmation emails |
| Administrator Account | Approved active administrator or Super Admin |
| Applicant Account | New synthetic registration account |
| Test Data | Synthetic customer, product, price, employee, sales, and payment records |
| Evidence | Sanitized screenshots and report evidence |

### 4.2 Required Accounts

Prepare the following accounts:

| Account | Purpose | Required Status |
|---|---|---|
| QA Administrator | Approve applicant and assign permissions | Active |
| QA Applicant | Register and complete the business workflow | Initially Pending |
| QA Restricted User | Test denied access | Active with limited or no relevant permissions |

Use unique test email addresses in the isolated test environment. Do not use real user passwords or personal email credentials.

### 4.3 Required Existing Business Data

Before creating a sale, prepare or verify:

- At least one active customer.
- At least one active product.
- At least one applicable product price effective on the test sales date.
- At least one active employee.
- At least one valid product quantity for the sales detail.

The applicant must have the relevant read permissions to select these records.

### 4.4 Test Account Preparation

1. Confirm that the administrator can sign in.
2. Confirm that User Management is available to the administrator.
3. Confirm that the administrator can see pending applicants.
4. Confirm that the test inbox is accessible.
5. Confirm that the test environment points to the intended Supabase project.
6. Confirm that the necessary migrations are applied.
7. Record the test environment and application build.
8. Prepare a restricted user for negative permission tests.

Do not copy production credentials, real personal information, access tokens, or service-role keys into this document or its evidence.

## 5. Test Data

All records below are synthetic examples for an isolated test environment.

### 5.1 Applicant Account

| Field | Example |
|---|---|
| First Name | QA |
| Last Name | Applicant |
| Email | qa.applicant@example.test |
| Password | Use a unique synthetic password meeting the registration rules |
| Initial Role | User |
| Initial Status | Pending |
| Initial Permissions | Empty |

Replace the example email with a valid address accepted by the designated test environment. Do not store the actual password in test evidence.

### 5.2 Business Records

| Record Type | Test Value | Purpose |
|---|---|---|
| Customer | QA-C001 | Customer for the end-to-end sale |
| Product | QA-P001 | Product for the sales detail |
| Employee | QA-E001 | Employee assigned to the transaction |
| Transaction No. | QA00001 | Unique sales transaction |
| Receipt No. | QAOR001 | Unique payment receipt |
| Sales Date | 2026-12-10 | Test transaction date |
| Payment Date | 2026-12-10 | Test payment date |
| Quantity | 2 | Sales detail quantity |
| Unit Price | 100.00 | Applicable price as of sales date |
| Line Total | 200.00 | Expected sales detail amount |
| Payment Amount | 100.00 | Partial payment |

Expected calculation:

`Quantity × Applicable Unit Price = Line Total`

`2 × 100.00 = 200.00`

The example payment is a partial payment of 100.00 against the 200.00 sales transaction.

This task verifies the payment record and payment report. It does not assume that an outstanding-balance calculation exists unless confirmed by the approved requirements and implemented application behavior.

### 5.3 Required Applicant Permissions

For the primary workflow, assign only the permissions required for the tested actions.

| Permission | Purpose |
|---|---|
| `customers.view` | Select and view the customer |
| `products.view` | Select and view the product |
| `sales.view` | Access Sales and Payments |
| `sales.add` | Create a sales transaction and add a payment |
| `sales.detailView` | Open sales line items |
| `sales.detailAdd` | Add a sales line item |
| `hr.view` | Select and view the employee |
| `reports.view` | Open Reports |
| `reports.topCustomers` | Open Top Customers |
| `reports.topProducts` | Open Top Products |
| `reports.topSales` | Open Top Sales |
| `reports.payment` | Open Payment Report |

Assign other permissions only when required by the approved test scenario.

The applicant does not need administrative account-management rights to complete the primary sales and payment workflow.

## 6. End-to-End Test Cases

All test cases are initially marked **Not Run**. Record actual results only after execution.

### 6.1 Registration

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| E2E-REG-001 | Open registration page | Login page is available. | 1. Open the Login page. 2. Select Register. | Registration form is displayed. | Not Recorded | Not Run |
| E2E-REG-002 | Register with valid details | Test inbox is accessible. | 1. Enter first name and last name. 2. Enter a valid unique email. 3. Enter a password meeting all requirements. 4. Confirm the password. 5. Submit. | Account creation succeeds and the page instructs the applicant to confirm the email if no session is returned. | Not Recorded | Not Run |
| E2E-REG-003 | Verify default pending profile | Registration succeeds. | 1. Inspect the applicant in User Management using the administrator account. | A profile exists with User role, Pending status, and no assigned permissions. | Not Recorded | Not Run |
| E2E-REG-004 | Register with missing first name | Registration page is open. | 1. Leave First Name empty. 2. Complete other fields. 3. Submit. | Registration is rejected with a first-name validation message. | Not Recorded | Not Run |
| E2E-REG-005 | Register with missing last name | Registration page is open. | 1. Leave Last Name empty. 2. Complete other fields. 3. Submit. | Registration is rejected with a last-name validation message. | Not Recorded | Not Run |
| E2E-REG-006 | Register with invalid email | Registration page is open. | 1. Enter an invalid email format. 2. Complete the other fields. 3. Submit. | Registration is rejected and an email validation message is displayed. | Not Recorded | Not Run |
| E2E-REG-007 | Register with existing email | An account already exists for the test email. | 1. Attempt to register with the same email. 2. Submit. | The duplicate account is not created. An appropriate authentication error is displayed. | Not Recorded | Not Run |
| E2E-REG-008 | Register with weak password | Registration page is open. | 1. Enter a password shorter than 8 characters or missing a required character type. 2. Submit. | Registration is rejected and the password requirements are identified. | Not Recorded | Not Run |
| E2E-REG-009 | Register with mismatched confirmation | Registration page is open. | 1. Enter a valid password. 2. Enter a different confirmation password. 3. Submit. | Registration is rejected with a password mismatch message. | Not Recorded | Not Run |
| E2E-REG-010 | Verify applicant cannot use unconfirmed account | New registration has been submitted but email confirmation has not been completed. | 1. Attempt to sign in using the applicant credentials. | The account cannot complete the normal sign-in flow until the email confirmation requirement is satisfied. | Not Recorded | Not Run |

### 6.2 Email Confirmation and Approval

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| E2E-APR-001 | Receive confirmation email | Registration was successful. | 1. Open the test inbox. 2. Locate the confirmation email. | The confirmation email is received for the registered address. | Not Recorded | Not Run |
| E2E-APR-002 | Confirm email address | Confirmation email is available. | 1. Open the confirmation link. 2. Allow the browser to return to the application. | The confirmation callback succeeds and the page indicates that the email is confirmed. | Not Recorded | Not Run |
| E2E-APR-003 | Verify email confirmation does not approve ERP account | Email has been confirmed. | 1. Inspect the applicant profile using the administrator account. | The applicant remains Pending until an administrator approves the account. | Not Recorded | Not Run |
| E2E-APR-004 | Display pending applicant | Administrator is signed in. Applicant profile is Pending. | 1. Open User Management. 2. Locate the applicant in the pending-applicant area. | The applicant is displayed with the correct identity and Pending status. | Not Recorded | Not Run |
| E2E-APR-005 | Approve pending applicant | Applicant is Pending. Administrator has authority to review applicants. | 1. Select Approve for the applicant. 2. Confirm the action if prompted. | Applicant status changes to Active. | Not Recorded | Not Run |
| E2E-APR-006 | Verify approved account status | Approval was successful. | 1. Refresh User Management. 2. Locate the applicant. | The applicant is displayed as Active and is no longer pending. | Not Recorded | Not Run |
| E2E-APR-007 | Disapprove a separate pending applicant | A separate synthetic applicant is Pending. | 1. Select Disapprove. 2. Confirm the action. | The applicant status changes to Disapproved. | Not Recorded | Not Run |
| E2E-APR-008 | Prevent non-administrator approval | Sign in as an ordinary User account. A separate applicant is Pending. | 1. Attempt to open or invoke the applicant approval operation. | The action is denied. The applicant's status remains Pending. | Not Recorded | Not Run |
| E2E-APR-009 | Prevent self-approval | Use an account that is the target of its own approval request in an isolated test setup. | 1. Attempt to approve the same account. | The database approval function rejects the self-review attempt. | Not Recorded | Not Run |
| E2E-APR-010 | Prevent reviewing a non-pending applicant | Applicant is already Active or Disapproved. | 1. Attempt to review the applicant again. | The review operation rejects the request because the account is not Pending. | Not Recorded | Not Run |

### 6.3 Rights Assignment

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| E2E-RGT-001 | Open applicant rights editor | Applicant is Active. Administrator is signed in. | 1. Open User Management. 2. Select the applicant. 3. Open Assign Rights. | The rights editor displays the applicant's permission groups. | Not Recorded | Not Run |
| E2E-RGT-002 | Assign minimum sales permissions | Applicant is Active. | 1. Enable `customers.view`. 2. Enable `products.view`. 3. Enable `hr.view`. 4. Enable `sales.view` and `sales.add`. 5. Enable `sales.detailView` and `sales.detailAdd`. 6. Save the rights. | The selected permissions are saved successfully. | Not Recorded | Not Run |
| E2E-RGT-003 | Assign report permissions | Applicant is Active and sales permissions are assigned. | 1. Enable `reports.view`. 2. Enable `reports.topCustomers`, `reports.topProducts`, and `reports.topSales`. 3. Enable `reports.payment`. 4. Save. | The selected report permissions are saved, provided the deployed environment recognizes all permission keys. | Not Recorded | Not Run |
| E2E-RGT-004 | Verify saved permissions | Rights were saved. | 1. Close the rights editor. 2. Reopen it. 3. Review the selected permissions. | All assigned permissions remain enabled. | Not Recorded | Not Run |
| E2E-RGT-005 | Verify view permission dependency | Rights editor is open. | 1. Disable `sales.view`. 2. Review the sales permissions. | Sales function permissions are disabled or cleared because the module view permission is required. | Not Recorded | Not Run |
| E2E-RGT-006 | Save incomplete permissions | Applicant is Active. | 1. Assign `sales.add` without `sales.view` using an approved test method. 2. Attempt to save or execute the permission. | The permission dependency is enforced. The user cannot perform the action without the required module view permission. | Not Recorded | Not Run |
| E2E-RGT-007 | Verify ordinary user cannot assign rights | Sign in as the approved applicant. | 1. Attempt to open User Management. 2. Attempt to assign permissions to another account. | User Management and rights assignment are unavailable to the ordinary user. | Not Recorded | Not Run |
| E2E-RGT-008 | Verify permissions are not automatically elevated | Applicant has only the minimum assigned permissions. | 1. Review the applicant's profile and rights. 2. Open modules not included in the assigned rights. | The applicant receives no additional permissions beyond those assigned and allowed by the role. | Not Recorded | Not Run |

### 6.4 Login and Module Access

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| E2E-AUTH-001 | Login with approved account | Applicant is Active and email is confirmed. | 1. Open Login. 2. Enter the applicant email and password. 3. Submit. | Authentication succeeds and the dashboard opens. | Not Recorded | Not Run |
| E2E-AUTH-002 | Login with incorrect password | Applicant is Active. | 1. Enter the correct email. 2. Enter an incorrect password. 3. Submit. | Login is rejected and no authenticated dashboard session is created. | Not Recorded | Not Run |
| E2E-AUTH-003 | Login with pending account | Use a separate confirmed but Pending applicant. | 1. Attempt to sign in. | The pending account cannot access the protected ERP workflow. | Not Recorded | Not Run |
| E2E-AUTH-004 | Login with disapproved account | Use a Disapproved account. | 1. Attempt to sign in. | Access is denied. | Not Recorded | Not Run |
| E2E-AUTH-005 | Login with blocked account | Use a Blocked account. | 1. Attempt to sign in. | Access is denied. | Not Recorded | Not Run |
| E2E-AUTH-006 | Verify authorized module access | Applicant is Active with the assigned permissions. | 1. Open Customers. 2. Open Products. 3. Open Sales. 4. Open Reports. | Authorized modules are accessible. | Not Recorded | Not Run |
| E2E-AUTH-007 | Verify unauthorized module access | Applicant does not have an unrelated module permission. | 1. Attempt to open the restricted module. | The module is unavailable and protected data is not exposed. | Not Recorded | Not Run |
| E2E-AUTH-008 | Logout from approved account | Applicant is signed in. | 1. Open the profile menu. 2. Select Sign Out. | The session is terminated and the user returns to the authentication page. | Not Recorded | Not Run |
| E2E-AUTH-009 | Verify protected page after logout | Applicant has logged out. | 1. Attempt to revisit the dashboard URL. 2. Refresh the page if necessary. | The protected dashboard cannot be accessed without a valid authenticated session. | Not Recorded | Not Run |

### 6.5 Sales Preparation and Creation

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| E2E-SAL-001 | Verify customer is available | Applicant has `customers.view`. Customer QA-C001 exists and is active. | 1. Open Customers. 2. Locate QA-C001. | The test customer is visible and its details are correct. | Not Recorded | Not Run |
| E2E-SAL-002 | Verify product is available | Applicant has `products.view`. Product QA-P001 exists and is active. | 1. Open Products. 2. Locate QA-P001. | The test product is visible and its applicable price information is available. | Not Recorded | Not Run |
| E2E-SAL-003 | Verify employee is available | Applicant has `hr.view`. Employee QA-E001 exists and is active. | 1. Open the Sales form. 2. Review the employee selector. | QA-E001 is available for selection. | Not Recorded | Not Run |
| E2E-SAL-004 | Create valid sales transaction | Applicant has `sales.view` and `sales.add`. Required customer and employee exist. | 1. Open Sales. 2. Select Add Sale. 3. Enter QA00001. 4. Enter the sales date. 5. Select QA-C001. 6. Select QA-E001. 7. Save. | The transaction is saved and appears in the active sales list. | Not Recorded | Not Run |
| E2E-SAL-005 | Verify saved transaction details | Transaction QA00001 was created. | 1. Refresh Sales. 2. Locate QA00001. 3. Review its customer, employee, and date. | All transaction fields match the entered values. | Not Recorded | Not Run |
| E2E-SAL-006 | Reject duplicate transaction number | QA00001 already exists. | 1. Attempt to create another transaction using QA00001. 2. Submit. | The duplicate transaction is rejected and the original record remains unchanged. | Not Recorded | Not Run |
| E2E-SAL-007 | Reject missing transaction fields | Sales form is open. | 1. Leave one required field empty. 2. Submit. | The transaction is not saved and the required-field validation is displayed. | Not Recorded | Not Run |
| E2E-SAL-008 | Open transaction line items | QA00001 exists. Applicant has `sales.detailView`. | 1. Open QA00001's sales details. | The line-item view opens for the selected transaction. | Not Recorded | Not Run |
| E2E-SAL-009 | Add valid sales detail | QA00001 exists. QA-P001 has an applicable price. Applicant has `sales.detailAdd`. | 1. Open QA00001 details. 2. Select Add Line. 3. Select QA-P001. 4. Enter quantity 2. 5. Save. | The line item is saved under QA00001. | Not Recorded | Not Run |
| E2E-SAL-010 | Verify applicable price as of sales date | Sales detail exists. Product has an applicable price history record. | 1. Open the transaction details. 2. Review unit price and line total. | The unit price is taken from the applicable product price as of the sales date. | Not Recorded | Not Run |
| E2E-SAL-011 | Verify line total | QA-P001 price is 100.00 and quantity is 2. | 1. Open the transaction details. 2. Review the line total. | The line total is 200.00. | Not Recorded | Not Run |
| E2E-SAL-012 | Reject invalid quantity | Sales detail form is open. | 1. Enter zero or a negative quantity using an approved test method. 2. Submit. | The line item is rejected because quantity must be at least 1. | Not Recorded | Not Run |
| E2E-SAL-013 | Verify sales total | QA00001 has the test line item. | 1. Review the sales details total. 2. Compare against the independently calculated amount. | The total matches the sum of active line items. | Not Recorded | Not Run |
| E2E-SAL-014 | Deny sales creation without permission | Use an account without `sales.add`. | 1. Open Sales if view access is available. 2. Attempt to add a transaction. | The Add Sale action is unavailable or the protected operation is rejected. | Not Recorded | Not Run |
| E2E-SAL-015 | Deny line-item creation without permission | Use an account with `sales.detailView` but without `sales.detailAdd`. | 1. Open a sales transaction. 2. Attempt to add a line item. | The Add Line action is unavailable or the protected operation is rejected. | Not Recorded | Not Run |

### 6.6 Payment Creation

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| E2E-PAY-001 | Open Payment Management | Applicant has `sales.view`. | 1. Open Sales. 2. Select Payments. | Payment Management opens successfully. | Not Recorded | Not Run |
| E2E-PAY-002 | Create valid linked payment | QA00001 exists. Applicant has `sales.add`. | 1. Select Add Payment. 2. Enter receipt number QAOR001. 3. Enter payment date. 4. Enter 100.00. 5. Select QA00001. 6. Save. | The payment is saved and linked to QA00001. | Not Recorded | Not Run |
| E2E-PAY-003 | Verify saved payment fields | QAOR001 was created. | 1. Refresh Payment Management. 2. Locate QAOR001. | Receipt number, payment date, amount, and transaction reference match the entered values. | Not Recorded | Not Run |
| E2E-PAY-004 | Verify payment amount precision | Payment form is open. | 1. Attempt to enter an amount with more than two decimal places. 2. Submit. | Invalid decimal precision is rejected. | Not Recorded | Not Run |
| E2E-PAY-005 | Reject negative payment | Payment form is open. | 1. Enter a negative amount. 2. Submit. | The payment is rejected. | Not Recorded | Not Run |
| E2E-PAY-006 | Reject duplicate receipt number | QAOR001 already exists. | 1. Attempt to create another payment with QAOR001 or a case variation. 2. Submit. | The duplicate receipt number is rejected. | Not Recorded | Not Run |
| E2E-PAY-007 | Reject invalid transaction reference | Payment form is open. | 1. Attempt to submit a transaction reference that does not exist using an approved test method. | The payment is rejected and the transaction reference is not saved. | Not Recorded | Not Run |
| E2E-PAY-008 | Verify payment without transaction reference | Payment form is open. | 1. Enter a unique receipt number, date, and valid amount. 2. Leave the transaction selection blank. 3. Save. | The application follows its supported optional-transaction behavior. The payment is not incorrectly assigned to QA00001. | Not Recorded | Not Run |
| E2E-PAY-009 | Deny payment creation without permission | Use an account without `sales.add`. | 1. Open Payments with permitted view access if available. 2. Attempt to add a payment. | The payment creation action is unavailable or rejected. | Not Recorded | Not Run |
| E2E-PAY-010 | Verify payment persistence after refresh | QAOR001 was saved. | 1. Refresh the dashboard. 2. Reopen Payment Management. | QAOR001 remains saved with the correct values. | Not Recorded | Not Run |

### 6.7 Reports and End-to-End Data Verification

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| E2E-RPT-001 | Open Reports module | Applicant has `reports.view`. | 1. Open Reports. | Reports module loads successfully. | Not Recorded | Not Run |
| E2E-RPT-002 | Run Top Sales | Applicant has `reports.topSales` and all required source permissions. QA00001 exists. | 1. Open Top Sales. 2. Select a date range containing the sales date. | QA00001 appears in the report with the expected transaction total. | Not Recorded | Not Run |
| E2E-RPT-003 | Verify Top Sales amount | QA00001 has active sales details. | 1. Open Top Sales. 2. Compare its displayed total with the line-item calculation. | The report amount matches the independently calculated sales total. | Not Recorded | Not Run |
| E2E-RPT-004 | Run Top Customers | Applicant has `reports.topCustomers` and required source permissions. | 1. Open Top Customers. 2. Select a date range containing the transaction date. | QA-C001 appears with the expected qualifying sales total. | Not Recorded | Not Run |
| E2E-RPT-005 | Run Top Products | Applicant has `reports.topProducts` and required source permissions. | 1. Open Top Products. 2. Select a date range containing the transaction date. | QA-P001 appears with the expected quantity and sales amount. | Not Recorded | Not Run |
| E2E-RPT-006 | Run Payment Report | Applicant has `reports.payment` and `sales.view`. | 1. Open Payment Report. 2. Select a date range containing the payment date. | QAOR001 appears with the correct date, transaction reference, and amount. | Not Recorded | Not Run |
| E2E-RPT-007 | Verify payment count and total | QAOR001 is active and within the selected date range. | 1. Open Payment Report. 2. Review the payment count and total. | The report count includes QAOR001 and the total includes 100.00. Other matching active payments are included according to the filter. | Not Recorded | Not Run |
| E2E-RPT-008 | Verify date range excludes unrelated records | Test data includes sales and payments outside the selected date range. | 1. Apply the test date range. 2. Review Top Sales and Payment Report. | Records outside the selected date range are excluded. | Not Recorded | Not Run |
| E2E-RPT-009 | Deny Top Sales without report permission | Applicant lacks `reports.topSales`. | 1. Open Reports. 2. Attempt to access Top Sales. | Top Sales is unavailable and protected data is not exposed. | Not Recorded | Not Run |
| E2E-RPT-010 | Deny Payment Report without report permission | Applicant lacks `reports.payment`. | 1. Open Reports. 2. Attempt to access Payment Report. | Payment Report is unavailable and protected data is not exposed. | Not Recorded | Not Run |
| E2E-RPT-011 | Verify report after page refresh | Sales and payment records are saved. | 1. Refresh the dashboard. 2. Reopen the relevant reports. | The reports still display the saved sales and payment data. | Not Recorded | Not Run |
| E2E-RPT-012 | Verify report print action | An authorized report is open. | 1. Click Print. | The browser print preview opens and contains the displayed report. | Not Recorded | Not Run |
| E2E-RPT-013 | Verify report Save as PDF | An authorized report is open. | 1. Click Save as PDF. 2. Select the browser's PDF destination. 3. Save and open the PDF. | The saved PDF opens and contains the expected report data. | Not Recorded | Not Run |

## 7. Primary End-to-End Execution Sequence

The following sequence is the main acceptance path. Execute these steps in order using the same applicant account.

### Phase A — Register

1. Open the application's Login page.
2. Select Register.
3. Enter the synthetic applicant's first name and last name.
4. Enter a unique test email address.
5. Enter a password that meets the application's password rules.
6. Confirm the password.
7. Submit the registration form.
8. Verify that the application displays the email-confirmation instruction.
9. Verify that the applicant profile is created with Pending status and no permissions.

**Expected checkpoint:** The applicant exists but cannot access the protected ERP workflow before the required confirmation and approval steps.

### Phase B — Confirm Email

1. Open the test inbox.
2. Locate the confirmation email.
3. Open the confirmation link.
4. Allow the browser to return to the application.
5. Verify the confirmation success message.
6. Verify the applicant is still Pending.

**Expected checkpoint:** Email confirmation succeeds but does not automatically activate the ERP profile.

### Phase C — Approve Applicant

1. Sign in with the approved QA Administrator account.
2. Open User Management.
3. Locate the new applicant.
4. Verify the email and Pending status.
5. Select Approve.
6. Refresh the applicant list.
7. Verify the applicant status is Active.

**Expected checkpoint:** The applicant is Active and eligible to receive the required permissions.

### Phase D — Assign Rights

1. Open the applicant's rights editor.
2. Assign the required customer, product, HR, sales, sales-detail, and reporting permissions.
3. Ensure module view permissions are enabled before function permissions.
4. Save the rights.
5. Close and reopen the rights editor.
6. Verify that the saved permissions remain selected.
7. Confirm that no unrelated administrative permissions were assigned.

**Expected checkpoint:** The applicant has the minimum approved rights needed to complete the sales, payment, and reporting workflow.

### Phase E — Login

1. Sign out from the administrator account.
2. Open the Login page.
3. Enter the applicant's confirmed email address.
4. Enter the applicant's password.
5. Submit the login form.
6. Verify that the dashboard opens.
7. Verify that the authorized modules are available.
8. Verify that unauthorized modules remain unavailable.

**Expected checkpoint:** The approved applicant can sign in and access only the modules allowed by the assigned permissions.

### Phase F — Create Sale

1. Confirm that QA-C001 exists and is active.
2. Confirm that QA-P001 exists and has an applicable price.
3. Confirm that QA-E001 exists and is active.
4. Open Sales.
5. Select Add Sale.
6. Enter transaction number QA00001.
7. Enter the test sales date.
8. Select QA-C001.
9. Select QA-E001.
10. Save the transaction.
11. Open the transaction's line items.
12. Select Add Line.
13. Select QA-P001.
14. Enter quantity 2.
15. Save the line item.
16. Verify that the applicable unit price is 100.00.
17. Verify that the line total is 200.00.

**Expected checkpoint:** QA00001 is saved with one active line item and an expected total of 200.00.

### Phase G — Record Payment

1. Open Payment Management.
2. Select Add Payment.
3. Enter receipt number QAOR001.
4. Enter the payment date.
5. Enter payment amount 100.00.
6. Select QA00001 as the linked sales transaction.
7. Save the payment.
8. Refresh Payment Management.
9. Verify QAOR001 remains saved.
10. Verify its amount and transaction reference.

**Expected checkpoint:** QAOR001 is saved as an active payment linked to QA00001 for 100.00.

### Phase H — Run Reports

1. Open Reports.
2. Open Top Sales.
3. Select a date range containing the sales date.
4. Verify QA00001 appears with the expected total of 200.00.
5. Open Top Customers.
6. Verify QA-C001 appears with the expected sales amount.
7. Open Top Products.
8. Verify QA-P001 appears with quantity 2 and sales amount 200.00.
9. Open Payment Report.
10. Select a date range containing the payment date.
11. Verify QAOR001 appears with amount 100.00.
12. Verify the payment count and total include the test payment.
13. Test Print on an authorized report.
14. Test Save as PDF and inspect the saved output.

**Expected checkpoint:** The sales transaction and payment are reflected correctly in the applicable reports.

## 8. Permission and Account Security Matrix

| Account State / Permission | Expected Access |
|---|---|
| Pending applicant | Cannot access the protected ERP workflow. |
| Disapproved applicant | Cannot access the protected ERP workflow. |
| Blocked applicant | Cannot access the protected ERP workflow. |
| Active user with no module permissions | Cannot access restricted business modules. |
| Active user with `sales.view` only | Can view authorized sales information but cannot create sales. |
| Active user with `sales.add` and `sales.view` | Can create sales transactions. |
| Active user with `sales.detailView` only | Can view line items but cannot add them. |
| Active user with `sales.detailAdd` and `sales.detailView` | Can add sales line items. |
| Active user with `reports.view` only | Can access Reports module, but individual report permissions still determine report availability. |
| Active user with `reports.topSales` and required source permissions | Can access Top Sales. |
| Active user with `reports.payment` and `sales.view` | Can access Payment Report when the permission is recognized by the deployed database. |
| Active administrator | Can review eligible pending User accounts and manage eligible user accounts. |
| Ordinary User | Cannot approve applicants or assign rights to other users. |

## 9. Expected End-to-End Data Results

For the primary test scenario:

| Data Item | Expected Value |
|---|---:|
| Transaction No. | QA00001 |
| Customer | QA-C001 |
| Employee | QA-E001 |
| Product | QA-P001 |
| Quantity | 2 |
| Applicable Unit Price | 100.00 |
| Sales Line Total | 200.00 |
| Receipt No. | QAOR001 |
| Payment Amount | 100.00 |
| Payment Transaction Reference | QA00001 |

### 9.1 Cross-Module Verification

| Source | Destination | Expected Result |
|---|---|---|
| Registered applicant | User Management | Applicant profile exists with correct email and Pending status before approval. |
| Email confirmation | Applicant profile | Email is confirmed, but account remains Pending until approval. |
| Administrator approval | Applicant profile | Account status becomes Active. |
| Rights assignment | Applicant profile | Assigned permissions are saved and persist after reopening. |
| Sales form | Sales list | QA00001 is saved with the correct customer, employee, and date. |
| Sales detail form | Sales detail list | QA-P001 is saved with quantity 2. |
| Product price history | Sales detail total | Applicable unit price is 100.00 and line total is 200.00. |
| Payment form | Payment list | QAOR001 is saved for 100.00 and linked to QA00001. |
| Sales records | Top Sales | QA00001 appears with a total of 200.00. |
| Sales records | Top Customers | QA-C001 includes the qualifying sales amount. |
| Sales details | Top Products | QA-P001 includes quantity 2 and sales amount 200.00. |
| Payment records | Payment Report | QAOR001 appears with the correct payment date and amount. |

Do not infer that the report's payment total is an outstanding balance. The Payment Report total is the sum of matching active payments.

## 10. Execution Procedure

For every test case:

1. Confirm the required test account and account status.
2. Confirm the assigned permissions.
3. Confirm the required synthetic data exists.
4. Follow the steps in the listed order.
5. Compare the actual result with the expected result.
6. Record the execution date and tested application build.
7. Capture sanitized evidence for failures.
8. Record the actual result and status.
9. Create a linked GitHub issue for confirmed defects.
10. Retest the affected test cases after a fix is available.

For the primary end-to-end scenario, do not skip a stage without recording the reason. If registration, confirmation, approval, or rights assignment fails, record the workflow as Blocked and do not report downstream steps as Passed.

## 11. Evidence Requirements

Capture evidence for these checkpoints:

| Evidence ID | Required Evidence |
|---|---|
| EVD-001 | Registration success or confirmation instruction |
| EVD-002 | Applicant profile showing Pending status |
| EVD-003 | Email confirmation success |
| EVD-004 | Applicant approval result |
| EVD-005 | Applicant status showing Active |
| EVD-006 | Rights editor with assigned permissions |
| EVD-007 | Rights retained after reopening |
| EVD-008 | Successful applicant login |
| EVD-009 | Authorized and restricted module visibility |
| EVD-010 | Saved sales transaction QA00001 |
| EVD-011 | Saved sales detail QA-P001 with quantity 2 |
| EVD-012 | Verified unit price and line total |
| EVD-013 | Saved payment QAOR001 |
| EVD-014 | Top Sales result |
| EVD-015 | Top Customers result |
| EVD-016 | Top Products result |
| EVD-017 | Payment Report result |
| EVD-018 | Print preview |
| EVD-019 | Saved PDF opened successfully |

Evidence must not contain:

- Actual passwords.
- Access tokens.
- Confirmation tokens.
- Service-role keys.
- Real customer or employee personal information.
- Unnecessary personal information from the test inbox.

## 12. Result Recording

### 12.1 Status Definitions

| Status | Definition |
|---|---|
| Passed | Actual behavior matches the expected result. |
| Failed | Actual behavior does not match the expected result. |
| Blocked | The test cannot proceed because of an environment, account, permission, dependency, or setup issue. |
| Not Run | The test has not been executed. |
| Not Applicable | The scenario is outside the approved test scope. |

### 12.2 Execution Record Template

| Field | Details |
|---|---|
| Test Case ID | To be recorded |
| Test Scenario | To be recorded |
| Execution Date | To be recorded |
| Tester | To be recorded |
| Environment | To be recorded |
| Application Build | To be recorded |
| Test Account | Synthetic account identifier |
| Account Status | To be recorded |
| Assigned Permissions | To be recorded |
| Actual Result | To be recorded |
| Status | Not Run |
| Evidence | To be recorded |
| Remarks | To be recorded |

### 12.3 End-to-End Run Summary

| Workflow Stage | Status | Evidence | Remarks |
|---|---|---|---|
| Registration | Not Run | To be recorded | |
| Email Confirmation | Not Run | To be recorded | |
| Administrator Approval | Not Run | To be recorded | |
| Rights Assignment | Not Run | To be recorded | |
| Login | Not Run | To be recorded | |
| Sales Creation | Not Run | To be recorded | |
| Sales Detail Creation | Not Run | To be recorded | |
| Payment Creation | Not Run | To be recorded | |
| Top Sales Verification | Not Run | To be recorded | |
| Top Customers Verification | Not Run | To be recorded | |
| Top Products Verification | Not Run | To be recorded | |
| Payment Report Verification | Not Run | To be recorded | |
| Print / Save as PDF | Not Run | To be recorded | |

## 13. Bug Reporting and Retesting

When a test fails:

1. Repeat the failed scenario when possible.
2. Record the affected workflow stage.
3. Record the account status and relevant permissions.
4. Record the expected and actual results.
5. Capture sanitized evidence.
6. Create a GitHub issue with a clear title.
7. Link the failed test case and relevant evidence.
8. Notify the responsible developer.
9. Retest after a fix is available.
10. Update the execution summary.

### 13.1 Bug Report Template

**Title:** `[E2E] Short description of the workflow failure`

**Module:** Authentication / User Management / Sales / Payments / Reports

**Test Case ID:** Related test case

**Environment:** Test environment and application build

**Test Account:** Synthetic account identifier

**Account Status:** Pending / Active / Disapproved / Blocked

**Relevant Permissions:** List the relevant permission keys

**Preconditions:** Required records and account setup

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

**Related Test Case:** Test case ID

**Related Issue:** GitHub issue reference

### 13.2 Fix Verification

After a fix:

- Repeat the failed test.
- Reuse the same synthetic data when possible.
- Verify the original failure is resolved.
- Test related account and permission scenarios.
- Repeat the downstream workflow if the fix affects an earlier stage.
- Capture new evidence.
- Record the retest result.
- Update the linked GitHub issue.

A fix must not be marked verified based only on a code change or pull request submission.

## 14. Known Implementation Considerations and Follow-up Items

The inspected source identifies the following considerations:

| Item | Implementation Observation | Testing Impact |
|---|---|---|
| Registration profile | A new Auth user receives a profile with User role, Pending status, and empty permissions. | Verify the initial profile before approval. |
| Email confirmation | Registration uses a confirmation email when no session is returned. | Email confirmation must be tested separately from approval. |
| Applicant approval | `review_applicant` permits active administrators to approve or disapprove pending User accounts. | Test role restrictions and invalid status transitions. |
| Rights assignment | The rights editor saves permissions through the profile-management workflow. | Verify saved rights after reopening and after a fresh login. |
| Permission dependencies | Function permissions require the corresponding module view permission for non-Super Admin users. | Verify view/function permission combinations. |
| Sales creation | Sales requires transaction number, date, customer, and employee. | Prepare source records before creating a sale. |
| Sales details | Line items are separate from the main transaction and use the applicable price as of the sales date. | Verify quantity, unit price, and total separately. |
| Payment creation | Payment can optionally reference an existing sales transaction. | Verify that the test payment is linked to the intended transaction. |
| Payment permission | The database permission migration adds `reports.payment`. | Confirm the deployed migration state before testing Payment Report access. |
| Payment total | Payment Report sums matching active payments. | Do not treat that sum as an outstanding balance. |

### 14.1 Follow-up Items

1. Confirm that the test environment has the latest authentication, applicant-review, and payment-report permission migrations.
2. Confirm that the designated test inbox can receive confirmation messages.
3. Confirm the approved administrator account and its role.
4. Confirm the expected permission set for the end-to-end applicant.
5. Confirm the expected business rules for any outstanding-balance feature separately from payment reporting.
6. Confirm the final report scope against the approved Student Guide and project decisions.

If a requirement cannot be confirmed, record it as a blocker or follow-up issue rather than inventing an expected result.

## 15. Test Execution Summary

Complete this section after actual execution.

| Test Group | Total Planned | Passed | Failed | Blocked | Not Run | Not Applicable |
|---|---:|---:|---:|---:|---:|---:|
| Registration | 10 | 0 | 0 | 0 | 10 | 0 |
| Email Confirmation and Approval | 10 | 0 | 0 | 0 | 10 | 0 |
| Rights Assignment | 8 | 0 | 0 | 0 | 8 | 0 |
| Login and Module Access | 9 | 0 | 0 | 0 | 9 | 0 |
| Sales Preparation and Creation | 15 | 0 | 0 | 0 | 15 | 0 |
| Payment Creation | 10 | 0 | 0 | 0 | 10 | 0 |
| Reports and Data Verification | 13 | 0 | 0 | 0 | 13 | 0 |
| **Total** | **75** | **0** | **0** | **0** | **75** | **0** |

Update the summary only after executing the test cases. Do not mark unexecuted tests as Passed.

### 15.1 Defect Summary

| Bug ID | Related Test Case | Module | Severity | Priority | Status |
|---|---|---|---|---|---|
| To be recorded | To be recorded | To be recorded | To be recorded | To be recorded | Not Recorded |

### 15.2 Blocker Summary

| Blocker ID | Description | Affected Stage | Follow-up Issue |
|---|---|---|---|
| To be recorded | To be recorded | To be recorded | To be recorded |

### 15.3 Final End-to-End Result

| Field | Result |
|---|---|
| Registration Completed | Not Run |
| Email Confirmed | Not Run |
| Applicant Approved | Not Run |
| Rights Assigned | Not Run |
| Applicant Login Successful | Not Run |
| Sales Transaction Saved | Not Run |
| Sales Detail Saved | Not Run |
| Payment Saved | Not Run |
| Reports Verified | Not Run |
| Overall Workflow | Not Run |
| Tester | To be recorded |
| Execution Date | To be recorded |
| Application Build | To be recorded |
| Evidence Location | To be recorded |

## 16. Acceptance Criteria

This task is ready for review when:

- The registration flow is tested with a new synthetic account.
- The applicant profile is verified as Pending before approval.
- Email confirmation is completed and recorded.
- Email confirmation is distinguished from administrator approval.
- An authorized administrator successfully approves the applicant.
- Unauthorized users cannot approve applicants.
- The required permissions are assigned and saved.
- Permissions remain correct after reopening the rights editor.
- The approved applicant can sign in.
- Pending, disapproved, and blocked accounts cannot access protected ERP functionality.
- The applicant can access only authorized modules and actions.
- A valid sales transaction is created.
- A sales detail is saved with the correct product, quantity, and applicable price.
- A valid payment is saved and linked to the correct transaction.
- Top Sales, Top Customers, Top Products, and Payment Report display the expected test data.
- Report totals and payment totals are independently verified.
- Print and Save as PDF are tested for the applicable reports.
- Actual results and evidence are recorded.
- Failed tests are linked to bug reports and retested when fixes are available.
- No unrelated files or secrets are included.
- Required review is approved and the PR link is recorded.

## 17. Conclusion

This document provides an end-to-end test plan for the Hope Inc. ERP account-to-report workflow.

It verifies the complete process of registering a user, confirming the email, obtaining administrator approval, receiving the required permissions, signing in, creating a sales transaction, adding a sales detail, recording a payment, and verifying the results in the reports.

The primary workflow must be completed in sequence using synthetic test data. Every result must reflect actual execution, and any failure or environment blocker must be documented.

**Final Execution Status:** Not Run  
**Tester:** To be recorded  
**Execution Date:** To be recorded  
**Pull Request:** To be recorded  
**Review Approval:** Pending

---

**End of Document**