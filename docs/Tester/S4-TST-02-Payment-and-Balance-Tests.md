# S4-TST-02 — Payment and Balance Tests

**GitHub Issue:** [#138 — S4-TST-02 — Payment and balance tests](https://github.com/nikkobrycedua-maker/Hope-Inc.-/issues/138)  
**Project:** Hope Inc. ERP / Spotibai ERP  
**Sprint:** Sprint 4 (Week 8)  
**Role:** Tester  
**Branch:** `test/s4-tst-02`  
**Execution Status:** Not Run

---

## 1. Objective

This document defines test cases for Payment Management and Sales Balance functionality in the Hope Inc. ERP system.

The objective is to verify that:

- Authorized users can view payment records.
- Users with the correct permissions can add and edit payment records.
- Each payment has a valid receipt number, payment date, amount, and optional sales transaction reference.
- Duplicate receipt numbers are rejected.
- Invalid amounts and missing required fields are handled correctly.
- Payments are associated with the correct sales transactions.
- Multiple payments can be recorded against one transaction when supported.
- Payment totals are accurate.
- Outstanding balances are calculated correctly when the feature is implemented.
- Soft-deleted payments are excluded from active payment totals.
- Restored payments are included again in active totals.
- Unauthorized users cannot perform restricted payment operations.

All tests must be performed in the designated development or testing environment using synthetic data.

## 2. Scope

### 2.1 Payment Management

Testing covers:

- Viewing payment records.
- Adding a payment.
- Editing an existing payment.
- Receipt number validation.
- Payment date validation.
- Payment amount validation.
- Linking a payment to a sales transaction.
- Saving and reopening payment records.
- Searching payment records.
- Filtering payments by transaction.
- Soft-deleting a payment.
- Restoring a payment.
- Verifying payment permissions.

### 2.2 Payment and Balance

Testing covers:

- Calculating the total payments associated with a sales transaction.
- Handling multiple payments against one transaction.
- Handling transactions without payments.
- Handling partial payments.
- Handling fully paid transactions.
- Handling overpayments according to approved business rules.
- Excluding inactive payments from active totals.
- Recalculating totals after payment edits, deletion, and restoration.
- Verifying date-filtered payment reports.
- Verifying outstanding balance calculations if supported.

### 2.3 Out of Scope

- Actual bank transfers or payment gateway integration.
- Credit card processing.
- Refund processing unless explicitly included in approved requirements.
- Financial accounting and general ledger integration.
- Production payment creation or modification.
- Changes to application source code or database structure.
- Assuming an outstanding-balance screen or stored balance field exists without confirming the approved requirements and implementation.

## 3. Requirements and Implementation Reference

The repository contains payment-related functionality in the ERP dashboard and database schema.

### 3.1 Payment Data Model

The initial database schema defines the `payment` table with these fields:

| Field | Description |
|---|---|
| `orNo` | Receipt number and primary key |
| `payDate` | Payment date |
| `amount` | Payment amount |
| `transno` | Optional reference to a sales transaction |

The `transno` field references the sales table. This allows a payment to be associated with a sales transaction.

The initial schema defines `amount` as `DECIMAL(10,2)`.

### 3.2 Payment Form

The current dashboard payment form includes:

| Field | Current Form Behavior |
|---|---|
| Receipt No. | Required; maximum 8 characters |
| Payment Date | Required date input |
| Amount | Required numeric input; minimum 0; maximum 99,999,999.99; step 0.01 |
| Sales Transaction | Optional selection |

The application validates:

- Receipt number is present and no longer than 8 characters.
- Payment date is present.
- Amount is numeric and finite.
- Amount is not negative.
- Amount does not exceed 99,999,999.99.
- Amount has no more than two decimal places.
- A selected transaction exists.
- A new receipt number does not duplicate an existing receipt number, using a case-insensitive comparison.

The receipt number is read-only when editing an existing payment.

### 3.3 Payment Permissions

The inspected dashboard uses these permission checks:

| Operation | Permission |
|---|---|
| View payment records | `sales.view` |
| Add payment | `sales.add` |
| Edit payment | `sales.edit` |
| Delete payment | `sales.delete` |
| Restore payment | `sales.delete` |
| View Payment Report | `reports.payment` |

The payment data configuration uses `sales.view` as its view permission.

Test access using accounts with deliberately different permissions. Do not assume that hiding a button is sufficient protection; verify the underlying operation is denied as well.

### 3.4 Payment Report

The current Payment Report:

- Displays active payment records.
- Supports a From date filter.
- Supports a To date filter.
- Displays receipt number, payment date, sales transaction, and amount.
- Calculates the total of the filtered payment records.
- Sorts records by payment date and receipt number in descending order.

The report total is the sum of the matching active payment records. It is not automatically an outstanding-balance total.

### 3.5 Balance Calculation Rule

For testing purposes, the expected outstanding balance formula must be confirmed against the Student Guide and approved project decisions.

If the approved business rule defines a balance as the sales transaction total less its active payments, the calculation is:

`Outstanding Balance = Sales Transaction Total - Total Active Payments`

Where:

`Total Active Payments = Sum of active payments linked to the transaction`

Example:

| Description | Amount |
|---|---:|
| Sales Transaction Total | 1,000.00 |
| First Payment | 300.00 |
| Second Payment | 200.00 |
| Total Active Payments | 500.00 |
| Expected Outstanding Balance | 500.00 |

This formula is a proposed test oracle pending confirmation. It must not be treated as proof that the current dashboard implements an outstanding-balance feature.

If the approved rules define overpayment, deposits, credits, or other payment behavior differently, update the expected results before execution.

## 4. Known Implementation Gap

The inspected dashboard currently supports payment records and a Payment Report. It also calculates sales totals using sales details and effective product prices.

However, the inspected code does not establish a dedicated outstanding-balance field or a visible outstanding-balance calculation for each transaction.

The following distinction must be maintained:

1. **Payment total:** Sum of active payment records.
2. **Sales total:** Sum of applicable sales detail amounts.
3. **Outstanding balance:** Difference between the approved sales amount and the applicable payment total, if this feature is required and implemented.

The tester must:

- Verify payment totals using the existing Payment Management and Payment Report functions.
- Check the Student Guide and approved project decisions for the required balance behavior.
- Confirm whether balance should be displayed per transaction, in a report, or elsewhere.
- Record the missing balance behavior as a blocker or requirements gap if it is required but unavailable.
- Avoid marking balance tests as Passed when the feature cannot be exercised.

## 5. Test Environment and Preconditions

### 5.1 Environment

| Item | Requirement |
|---|---|
| Application | Hope Inc. ERP / Spotibai ERP |
| Environment | Designated development or test environment |
| Database | Isolated test database |
| Browser | Record browser and version |
| Operating System | Record OS |
| Application Build | Record tested commit or build |
| Test Account | Approved account with payment permissions |
| Test Data | Synthetic sales transactions and payment records |
| Evidence | Sanitized screenshots or logs |

### 5.2 Preconditions

Before executing the test cases:

1. Confirm that the application is available.
2. Confirm that the tester can sign in.
3. Prepare an authorized account with `sales.view`, `sales.add`, `sales.edit`, and `sales.delete` permissions as needed.
4. Prepare a separate account without payment-related permissions.
5. Prepare at least two synthetic sales transactions.
6. Prepare a transaction with no payment records.
7. Prepare a transaction with one payment record.
8. Prepare a transaction with multiple payment records.
9. Prepare synthetic receipt numbers that do not already exist.
10. Confirm the approved balance calculation rule.
11. Confirm whether the application currently displays outstanding balances.
12. Record the application build or commit.

Do not use real customer, employee, receipt, or payment information.

## 6. Sample Test Data

The following values are examples for an isolated test environment only.

### 6.1 Sales Transactions

| Transaction No. | Sales Total | Description |
|---|---:|---|
| QA-TR-001 | 1,000.00 | Transaction for partial-payment tests |
| QA-TR-002 | 500.00 | Transaction for full-payment tests |
| QA-TR-003 | 750.00 | Transaction without payments |
| QA-TR-004 | 200.00 | Transaction for overpayment-rule tests |

### 6.2 Payment Records

| Receipt No. | Payment Date | Amount | Transaction |
|---|---|---:|---|
| QAOR001 | 2026-12-10 | 300.00 | QA-TR-001 |
| QAOR002 | 2026-12-11 | 200.00 | QA-TR-001 |
| QAOR003 | 2026-12-12 | 500.00 | QA-TR-002 |
| QAOR004 | 2026-12-13 | 100.00 | QA-TR-004 |
| QAOR005 | 2026-12-14 | 150.00 | No linked transaction |

Expected sample calculations, if the approved rule uses sales total minus active payments:

| Transaction | Sales Total | Active Payments | Expected Balance |
|---|---:|---:|---:|
| QA-TR-001 | 1,000.00 | 500.00 | 500.00 |
| QA-TR-002 | 500.00 | 500.00 | 0.00 |
| QA-TR-003 | 750.00 | 0.00 | 750.00 |
| QA-TR-004 | 200.00 | 100.00 | 100.00 |

The unlinked payment QAOR005 must not be assigned to any transaction balance.

## 7. Payment Management Test Cases

All cases are initially marked **Not Run**. Record actual results only after execution.

| Test ID | Test Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| PAY-001 | Open Payment Management | 1. Sign in with an authorized account. 2. Open Sales. 3. Select Payments. | The Payment Management page loads successfully. | Not Recorded | Not Run |
| PAY-002 | View active payments | 1. Open Payments. 2. Review the active payment list. | Active payment records are displayed with the correct receipt number, date, amount, and transaction reference. | Not Recorded | Not Run |
| PAY-003 | Add a payment with valid data | 1. Select Add Payment. 2. Enter a unique receipt number. 3. Enter a valid date and amount. 4. Select an existing transaction. 5. Save. | The payment is saved and appears in the payment list with the correct values. | Not Recorded | Not Run |
| PAY-004 | Add a payment without a receipt number | 1. Open Add Payment. 2. Leave Receipt No. empty. 3. Complete the other required fields. 4. Submit. | The system rejects the submission and identifies the missing required value. | Not Recorded | Not Run |
| PAY-005 | Add a payment without a payment date | 1. Open Add Payment. 2. Enter a receipt number and amount. 3. Leave Payment Date empty. 4. Submit. | The system rejects the submission. | Not Recorded | Not Run |
| PAY-006 | Add a payment without an amount | 1. Open Add Payment. 2. Enter a receipt number and date. 3. Leave Amount empty. 4. Submit. | The system rejects the submission. | Not Recorded | Not Run |
| PAY-007 | Enter a receipt number longer than 8 characters | 1. Open Add Payment. 2. Enter more than 8 characters. 3. Submit. | The form prevents or rejects a receipt number longer than the allowed length. | Not Recorded | Not Run |
| PAY-008 | Enter a duplicate receipt number | 1. Create a payment with a receipt number. 2. Attempt to create another payment using the same number. | The system rejects the duplicate receipt number and does not create another record. | Not Recorded | Not Run |
| PAY-009 | Enter a duplicate receipt number with different letter case | 1. Create a payment using `QAOR001`. 2. Attempt another payment using `qaor001`. | The system treats the receipt number as a duplicate and rejects the second record. | Not Recorded | Not Run |
| PAY-010 | Enter a negative payment amount | 1. Open Add Payment. 2. Enter a negative amount. 3. Submit. | The system rejects the negative amount. | Not Recorded | Not Run |
| PAY-011 | Enter a zero payment amount | 1. Open Add Payment. 2. Enter 0.00. 3. Submit. | The system follows the approved zero-payment rule. If zero payments are not allowed, the record must be rejected. | Not Recorded | Not Run |
| PAY-012 | Enter an amount above the maximum | 1. Open Add Payment. 2. Enter an amount above 99,999,999.99. 3. Submit. | The system rejects the amount above the supported maximum. | Not Recorded | Not Run |
| PAY-013 | Enter an amount with more than two decimal places | 1. Open Add Payment. 2. Enter 10.123. 3. Submit. | The system rejects the amount because it exceeds the supported decimal precision. | Not Recorded | Not Run |
| PAY-014 | Enter an invalid amount format | 1. Open Add Payment. 2. Attempt to enter non-numeric or malformed input. 3. Submit. | The system rejects invalid amount input and does not save the record. | Not Recorded | Not Run |
| PAY-015 | Add a payment linked to an existing transaction | 1. Open Add Payment. 2. Select a valid sales transaction. 3. Save. 4. Reopen the record. | The payment references the selected transaction. | Not Recorded | Not Run |
| PAY-016 | Add a payment without linking a transaction | 1. Open Add Payment. 2. Leave the transaction selection blank. 3. Save valid payment data. | The system allows an unlinked payment if permitted by the approved requirements, and displays it without an incorrect transaction association. | Not Recorded | Not Run |
| PAY-017 | Select a nonexistent transaction | 1. Prepare an invalid transaction reference. 2. Attempt to save a payment linked to it. | The system rejects the invalid transaction reference. | Not Recorded | Not Run |
| PAY-018 | Edit an existing payment | 1. Open an active payment. 2. Change its date or amount. 3. Save. | The payment is updated and the new values are displayed. | Not Recorded | Not Run |
| PAY-019 | Verify receipt number is read-only during editing | 1. Open an existing payment for editing. 2. Attempt to change its receipt number. | The receipt number remains read-only and the original identifier is preserved. | Not Recorded | Not Run |
| PAY-020 | Edit a payment to use another valid transaction | 1. Open an existing payment. 2. Select another valid transaction. 3. Save. | The payment is associated with the newly selected transaction. Any affected balance follows the approved calculation. | Not Recorded | Not Run |
| PAY-021 | Search by receipt number | 1. Open Payments. 2. Search using an existing receipt number. | The matching payment is displayed. | Not Recorded | Not Run |
| PAY-022 | Search by transaction number | 1. Open Payments. 2. Search using a transaction number. | Payments associated with the matching transaction are displayed. | Not Recorded | Not Run |
| PAY-023 | Filter payments by transaction | 1. Open Payments from a selected sales transaction. 2. Review the payment list. | Only payments associated with the selected transaction are displayed. | Not Recorded | Not Run |
| PAY-024 | Clear transaction filter | 1. Apply a transaction filter. 2. Select the clear-filter action. | The payment list returns to the unfiltered view. | Not Recorded | Not Run |
| PAY-025 | Soft-delete an active payment | 1. Select an active payment. 2. Choose Delete. 3. Confirm the action. | The payment is marked inactive and is excluded from the active payment list. | Not Recorded | Not Run |
| PAY-026 | Cancel payment deletion | 1. Select an active payment. 2. Choose Delete. 3. Cancel the confirmation. | The payment remains active and unchanged. | Not Recorded | Not Run |
| PAY-027 | Restore a deleted payment | 1. Open the inactive payment list with an authorized account. 2. Select Restore. | The payment becomes active again. | Not Recorded | Not Run |
| PAY-028 | Verify payment persistence | 1. Add or edit a payment. 2. Refresh the page. 3. Reopen Payments. | The saved payment information remains accurate after refresh. | Not Recorded | Not Run |

## 8. Payment and Balance Test Cases

These cases check payment aggregation and balance behavior. Balance cases depend on the approved business rules and an available balance feature or calculation.

| Test ID | Test Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| BAL-001 | Transaction with no payments | 1. Open a transaction with no linked payments. 2. Inspect its payment summary or balance, if available. | Total payments are 0.00. If the approved formula applies, the outstanding balance equals the sales total. | Not Recorded | Not Run |
| BAL-002 | Transaction with one partial payment | 1. Open a transaction with one payment below its sales total. 2. Inspect the payment summary and balance. | The payment total equals the payment amount. If supported, the outstanding balance equals sales total minus payment total. | Not Recorded | Not Run |
| BAL-003 | Transaction with multiple partial payments | 1. Open a transaction with multiple active payments. 2. Inspect the payment summary and balance. | All active payments linked to the transaction are included exactly once. | Not Recorded | Not Run |
| BAL-004 | Fully paid transaction | 1. Prepare a transaction whose active payments equal its sales total. 2. Inspect its balance. | The payment total equals the sales total. If supported, the outstanding balance is 0.00. | Not Recorded | Not Run |
| BAL-005 | Transaction with an unpaid balance | 1. Prepare a transaction with payments below its sales total. 2. Inspect the displayed balance. | If balance functionality is approved and implemented, the remaining amount is calculated correctly. | Not Recorded | Not Run |
| BAL-006 | Transaction with payment equal to the sales total | 1. Prepare a transaction with a sales total of 500.00. 2. Record an active payment of 500.00. 3. Inspect the result. | The payment total is 500.00. If supported, the outstanding balance is 0.00. | Not Recorded | Not Run |
| BAL-007 | Transaction with an overpayment | 1. Prepare a transaction with a sales total of 200.00. 2. Record payments totaling more than 200.00. 3. Inspect the result. | The system follows the approved overpayment rule. It must not silently display an incorrect balance. | Not Recorded | Not Run |
| BAL-008 | Exclude an unlinked payment from a transaction balance | 1. Prepare a payment without a transaction reference. 2. Inspect a transaction's payment total or balance. | The unlinked payment is not included in any transaction's balance. | Not Recorded | Not Run |
| BAL-009 | Exclude a payment linked to another transaction | 1. Prepare two transactions. 2. Add a payment to only one transaction. 3. Inspect both payment totals. | The payment is included only in the transaction to which it is linked. | Not Recorded | Not Run |
| BAL-010 | Exclude a soft-deleted payment | 1. Prepare a transaction with multiple payments. 2. Soft-delete one payment. 3. Recheck the active payment total and balance. | The inactive payment is excluded from active totals and any approved balance calculation. | Not Recorded | Not Run |
| BAL-011 | Include a restored payment | 1. Soft-delete a payment. 2. Restore it. 3. Recheck the payment total and balance. | The restored payment is included in active totals again. | Not Recorded | Not Run |
| BAL-012 | Recalculate after payment amount edit | 1. Edit an active payment amount. 2. Save. 3. Recheck the transaction payment total and balance. | The latest saved payment amount is used exactly once. | Not Recorded | Not Run |
| BAL-013 | Recalculate after payment date edit | 1. Edit a payment date without changing its amount or transaction. 2. Save. 3. Recheck the transaction payment total. | The payment remains associated with the same transaction and is counted once. Date-based reports reflect the updated date. | Not Recorded | Not Run |
| BAL-014 | Recalculate after changing transaction association | 1. Edit a payment and change its linked transaction. 2. Save. 3. Inspect both affected transactions. | The payment is removed from the previous transaction's active payment total and included in the new transaction's total. | Not Recorded | Not Run |
| BAL-015 | Verify payment aggregation with decimal amounts | 1. Add payments with two decimal places. 2. Calculate their expected sum independently. 3. Compare the displayed total. | The total is accurate to two decimal places without unexpected rounding errors. | Not Recorded | Not Run |
| BAL-016 | Verify payment aggregation for multiple transactions | 1. Prepare multiple transactions with different payment records. 2. Inspect each transaction's payment total. | Payments are grouped by their correct transaction references. | Not Recorded | Not Run |
| BAL-017 | Verify payment total after page refresh | 1. Record multiple payments. 2. Refresh the application. 3. Recheck the payment summary. | The payment total remains consistent after refresh. | Not Recorded | Not Run |
| BAL-018 | Verify missing balance functionality | 1. Open the approved location for transaction balances. 2. Check whether an outstanding balance is displayed or calculated. | If the approved requirements require a balance but the feature is unavailable, record the case as Blocked and create a linked requirements or implementation issue. Do not mark it Passed. | Not Recorded | Not Run |

## 9. Payment Report Test Cases

| Test ID | Test Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| RPT-001 | Open Payment Report | 1. Sign in with an account having `reports.payment`. 2. Open Reports. 3. Select Payment Report. | The Payment Report loads successfully. | Not Recorded | Not Run |
| RPT-002 | View all active payments in the report | 1. Open Payment Report without date filters. 2. Review the records. | Active payment records are displayed. Inactive payments are excluded. | Not Recorded | Not Run |
| RPT-003 | Verify payment report total | 1. Prepare known active payments. 2. Open Payment Report. 3. Calculate the expected sum independently. | The report total equals the sum of the displayed active payment records. | Not Recorded | Not Run |
| RPT-004 | Apply From date filter | 1. Open Payment Report. 2. Enter a From date. 3. Review the result. | Only payments on or after the From date are displayed. | Not Recorded | Not Run |
| RPT-005 | Apply To date filter | 1. Open Payment Report. 2. Enter a To date. 3. Review the result. | Only payments on or before the To date are displayed. | Not Recorded | Not Run |
| RPT-006 | Apply both date filters | 1. Enter a From date and a To date. 2. Review the result. | Only payments within the selected date range, including the boundaries, are displayed. | Not Recorded | Not Run |
| RPT-007 | Verify empty date range | 1. Select a date range with no payments. 2. Review the report. | The report displays an appropriate empty state and a total of 0.00. | Not Recorded | Not Run |
| RPT-008 | Verify payment report ordering | 1. Prepare payments with different dates and receipt numbers. 2. Open the report. | Records are sorted by payment date and receipt number in descending order. | Not Recorded | Not Run |
| RPT-009 | Verify report after payment deletion | 1. Record a payment. 2. Soft-delete it. 3. Reopen or refresh the Payment Report. | The inactive payment is excluded from the report and its total. | Not Recorded | Not Run |
| RPT-010 | Verify report after payment restoration | 1. Restore a previously deleted payment. 2. Reopen or refresh the report. | The restored payment appears in the report and contributes to its total. | Not Recorded | Not Run |

## 10. Permission and Security Test Cases

| Test ID | Test Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| SEC-001 | View payments with `sales.view` | 1. Sign in with an active account having `sales.view`. 2. Open Payments. | The account can view payment records. | Not Recorded | Not Run |
| SEC-002 | Hide payment access without `sales.view` | 1. Sign in with an account lacking `sales.view`. 2. Attempt to open the Sales and Payments module. | The account cannot access payment records through the protected interface. | Not Recorded | Not Run |
| SEC-003 | Add payment without `sales.add` | 1. Sign in with an account lacking `sales.add`. 2. Attempt to add a payment. | The add operation is denied and no payment record is created. | Not Recorded | Not Run |
| SEC-004 | Edit payment without `sales.edit` | 1. Sign in with an account lacking `sales.edit`. 2. Attempt to edit a payment. | The edit operation is denied and the payment remains unchanged. | Not Recorded | Not Run |
| SEC-005 | Delete payment without `sales.delete` | 1. Sign in with an account lacking `sales.delete`. 2. Attempt to delete a payment. | The delete operation is denied and the payment remains active. | Not Recorded | Not Run |
| SEC-006 | Restore payment without `sales.delete` | 1. Sign in with an account lacking `sales.delete`. 2. Attempt to restore a deleted payment. | The restore operation is denied and the payment remains inactive. | Not Recorded | Not Run |
| SEC-007 | View Payment Report without `reports.payment` | 1. Sign in with an account lacking `reports.payment`. 2. Attempt to open Payment Report. | The report is unavailable to the account. | Not Recorded | Not Run |
| SEC-008 | Access protected payment data without authentication | 1. Sign out. 2. Attempt to access the protected payment page or data endpoint. | Unauthenticated access is denied. | Not Recorded | Not Run |

## 11. Test Execution Procedure

For each test case:

1. Read the test scenario and expected result.
2. Confirm that the required payment or report functionality is available.
3. Confirm the test account's permissions.
4. Prepare the required synthetic records.
5. Record the application build and environment.
6. Execute the test steps in order.
7. Observe the application response.
8. Compare the actual result with the expected result.
9. Capture sanitized evidence for failures.
10. Record the actual result and status.
11. Create a linked GitHub issue for confirmed defects.
12. Retest the affected scenario after a fix becomes available.

Do not mark a test as Passed unless it has actually been executed.

## 12. Test Result Recording

### 12.1 Status Definitions

| Status | Definition |
|---|---|
| Passed | The actual result matches the expected result. |
| Failed | The actual result does not match the expected result. |
| Blocked | Execution cannot proceed because a required feature, environment, account, or dependency is unavailable. |
| Not Run | The test has not been executed. |
| Not Applicable | The scenario is not supported by approved requirements. |

### 12.2 Execution Record Template

| Field | Details |
|---|---|
| Test Case ID | To be recorded |
| Test Scenario | To be recorded |
| Execution Date | To be recorded |
| Tester | To be recorded |
| Environment | To be recorded |
| Application Build | To be recorded |
| Test Account Role | To be recorded |
| Preconditions | To be recorded |
| Actual Result | To be recorded |
| Status | Not Run |
| Evidence | To be recorded |
| Remarks | To be recorded |

### 12.3 Payment Calculation Evidence

For a payment or balance failure, record:

- Sales transaction number.
- Sales transaction total.
- Receipt number.
- Payment date.
- Payment amount.
- Transaction reference associated with the payment.
- Whether the payment is active or inactive.
- Expected payment total.
- Actual payment total.
- Expected outstanding balance, if approved.
- Actual displayed balance, if available.
- Screenshot or sanitized application output.
- Application build or commit.
- Related test case ID.

Never include account credentials, access tokens, or real customer payment information.

## 13. Bug Reporting and Retesting

When a test fails:

1. Repeat the test when possible to confirm the issue.
2. Record the exact reproduction steps.
3. Record expected and actual results.
4. Identify the affected module.
5. Assign severity and priority using the team's approved process.
6. Capture sanitized evidence.
7. Create a GitHub issue.
8. Link the issue to the failed test case.
9. Notify the responsible developer.
10. Retest after a candidate fix is available.

### 13.1 Suggested Bug Report Format

**Title:** `[Payment / Balance] Short description of the defect`

**Module:** Payment Management or Payment Report

**Test Case ID:** Related test case

**Environment:** Test environment and application build

**Preconditions:** Required account, transaction, and payment records

**Steps to Reproduce:**
1. Open the relevant module.
2. Prepare the required sales transaction and payment records.
3. Perform the operation.
4. Inspect the payment total or balance.
5. Observe the result.

**Expected Result:** Describe the correct behavior.

**Actual Result:** Describe the observed behavior.

**Evidence:** Attach sanitized screenshots or logs.

**Severity:** Critical / High / Medium / Low

**Priority:** P1 / P2 / P3 / P4

**Related Issue:** GitHub issue reference

### 13.2 Fix Verification

After a fix is available:

- Repeat the original failed test.
- Use the same synthetic data where possible.
- Verify the expected result.
- Check related payment and balance scenarios.
- Confirm that no duplicate or unintended payment records were created.
- Capture new evidence.
- Record the retest result.
- Update the linked GitHub issue.

A defect must not be marked Fixed based only on a submitted pull request or code change.

## 14. Important Verification Rules

### 14.1 Payment Integrity

- Every receipt number must be unique.
- Receipt numbers must follow the maximum length supported by the form and database.
- Payment dates must be provided.
- Payment amounts must follow the supported numeric range and decimal precision.
- A linked transaction must exist.
- Unlinked payments must not be assigned to a transaction without an explicit business rule.
- Editing a payment must not create a duplicate receipt.
- Failed payment submissions must not create incomplete records.

### 14.2 Payment Aggregation

- Only active payments should contribute to active payment totals.
- A payment must be counted once.
- A payment must only contribute to its linked transaction.
- An unlinked payment must not affect a transaction's payment total.
- Editing a payment amount must update the applicable total.
- Changing a payment's transaction reference must update both affected totals.
- Soft-deleting a payment must remove it from active totals.
- Restoring a payment must include it in active totals again.

### 14.3 Balance Rules

Before marking balance tests complete, confirm:

- Whether outstanding balance is a required feature.
- Whether the balance is calculated dynamically or stored.
- Whether inactive payments are excluded.
- How overpayments are handled.
- Whether unlinked payments are excluded.
- Whether the sales total is based on historical prices.
- Whether changes to sales details or payments recalculate the balance.
- Where the balance must appear in the application.

Do not create an expected result that conflicts with the approved Student Guide or project decisions.

## 15. Known Implementation Considerations and Limitations

The inspected repository contains:

- A `payment` table with receipt number, payment date, amount, and optional sales transaction reference.
- Payment Management functions for adding, editing, soft-deleting, and restoring payment records.
- A Payment Report with date filters and a sum of active payment amounts.
- Permission checks for viewing, adding, editing, deleting, and viewing payment reports.
- Sales total calculations based on sales details and effective product prices.

The inspected dashboard does not establish a dedicated outstanding-balance display or calculation.

Therefore:

- Payment Management tests can be executed against the available payment interface.
- Payment Report tests can be executed against the existing report.
- Balance tests must be checked against the approved requirements.
- If balance is required but not implemented, record the test as Blocked and create or link a follow-up issue.
- Do not treat the Payment Report total as an outstanding balance.
- Do not claim that a payment gateway, refund workflow, or accounting integration exists unless separately confirmed.

## 16. Test Execution Summary

Complete this section after actual execution.

| Test Group | Total Planned | Passed | Failed | Blocked | Not Run | Not Applicable |
|---|---:|---:|---:|---:|---:|---:|
| Payment Management | 28 | 0 | 0 | 0 | 28 | 0 |
| Payment and Balance | 18 | 0 | 0 | 0 | 18 | 0 |
| Payment Report | 10 | 0 | 0 | 0 | 10 | 0 |
| Permission and Security | 8 | 0 | 0 | 0 | 8 | 0 |
| **Total** | **64** | **0** | **0** | **0** | **64** | **0** |

Update the summary only after execution. If balance functionality is unavailable, update the relevant test statuses to Blocked and record the reason.

### 16.1 Defect Summary

| Bug ID | Related Test Case | Module | Severity | Priority | Status |
|---|---|---|---|---|---|
| To be recorded | To be recorded | To be recorded | To be recorded | To be recorded | Not Recorded |

### 16.2 Evidence Summary

| Test Case ID | Evidence Type | Evidence Location | Remarks |
|---|---|---|---|
| To be recorded | Screenshot / Log / Other | To be recorded | To be recorded |

### 16.3 Blocker and Follow-up Summary

| Item | Description | Related Test Case | Follow-up Issue |
|---|---|---|---|
| Balance functionality | Confirm whether an outstanding-balance calculation is required and available. | BAL-001 to BAL-018 | To be recorded |

## 17. Acceptance Criteria

This task is ready for review when:

- Payment Management test cases are documented.
- Payment and balance scenarios are documented.
- Payment Report scenarios are documented.
- Permission and security cases are included.
- Preconditions and synthetic test data are defined.
- Payment validation rules are covered.
- Multiple-payment and payment aggregation scenarios are covered.
- Soft-delete and restore behavior are covered.
- Balance expectations are aligned with approved project requirements.
- Missing or unavailable balance functionality is documented accurately.
- Actual results and evidence are recorded after execution.
- Failed tests are linked to bug reports.
- Candidate fixes are retested when available.
- No unrelated files or secrets are included.
- Required review is approved and the PR link is recorded.

## 18. Conclusion

This document provides a structured testing plan for Payment Management, Payment Reports, and Sales Balance behavior in the Hope Inc. ERP system.

The test cases cover receipt number validation, payment dates, amount validation, transaction references, payment editing, payment deletion and restoration, payment aggregation, report filtering, and access permissions.

The main testing requirement is to ensure that payment records remain accurate and are associated with the correct sales transactions.

Outstanding-balance behavior must follow the approved business rules. Since the inspected dashboard does not establish a dedicated balance calculation, that feature must be confirmed before balance scenarios can be reported as passed.

All results must reflect actual execution. Any unsupported functionality, failed test, or missing prerequisite must be documented clearly before the task is submitted for approval.

**Final Execution Status:** Not Run  
**Tester:** To be recorded  
**Execution Date:** To be recorded  
**Pull Request:** To be recorded  
**Review Approval:** Pending

---

**End of Document**