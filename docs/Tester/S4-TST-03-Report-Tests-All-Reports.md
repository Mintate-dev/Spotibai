# S4-TST-03 — Report Tests: All Reports

**GitHub Issue:** [#144 — S4-TST-03 — Report tests: all seven reports (date range, Top N, per-report rights, Print / Save as PDF)](https://github.com/nikkobrycedua-maker/Hope-Inc.-/issues/144)  
**Project:** Hope Inc. ERP / Spotibai ERP  
**Sprint:** Sprint 4 (Week 8)  
**Role:** Tester  
**Branch:** `test/s4-tst-03`  
**Execution Status:** Not Run

---

## 1. Objective

This document defines test cases for the reporting module of the Hope Inc. ERP system.

The objective is to verify that:

- Each report displays the correct information.
- Report results follow the selected date range when date filtering is supported.
- Top N reports display the correct number of ranked results.
- Each report is visible only to users with the required report permission and source-module access.
- Users cannot bypass report permissions by navigating directly to a report.
- Print actions open the browser print interface.
- Save as PDF guides the user to the browser's PDF destination.
- Printed and exported reports contain the expected report data.
- Empty reports and invalid filter values are handled appropriately.
- Report results remain accurate when underlying records are edited, deleted, or restored.

All test cases must be executed in the designated test environment using synthetic data.

## 2. Scope

### 2.1 Reports

The repository currently defines these report tabs:

1. Top Customers
2. Product Master List
3. Top Products
4. Active Employees
5. All Employees
6. Employee Job History
7. Top Sales
8. Payment Report

**Report count clarification:** The issue title refers to seven reports, but the inspected `frontend/Dashboard/Dashboard.html` defines eight report entries. This test plan covers all eight currently implemented reports. The project owner or responsible role should confirm whether Payment Report is included in this task's intended report count.

### 2.2 Report Features

Testing covers:

- Report navigation and display.
- Report-specific data and calculations.
- Date range filtering where supported.
- Top N selection where supported.
- Employee selection in Employee Job History.
- Individual report permissions.
- Required source-module permissions.
- Reports module access.
- Print action.
- Save as PDF action.
- Browser print preview.
- PDF output and content.
- Empty report states.
- Data consistency after record changes.

### 2.3 Out of Scope

- Changing report formulas or application source code.
- Adding reports not defined in the approved requirements.
- Modifying user permissions outside an approved test setup.
- Publishing reports containing real customer or employee data.
- External PDF-generation services not used by the application.
- Financial accounting or business intelligence integrations.

## 3. Implementation Reference and Report Inventory

The following details are based on the inspected dashboard implementation.

### 3.1 Report Inventory

| Report | Individual Permission | Source Permissions | Date Range | Top N | Additional Filter |
|---|---|---|---|---|---|
| Top Customers | `reports.topCustomers` | `customers.view`, `sales.view`, `sales.detailView`, `products.view` | Yes | No | All active customers, ranked by sales |
| Product Master List | `reports.productMaster` | `products.view` | No | No | None |
| Top Products | `reports.topProducts` | `products.view`, `sales.view`, `sales.detailView` | Yes | Yes | None |
| Active Employees | `reports.activeEmployees` | `hr.view` | No | No | Active employees only |
| All Employees | `reports.allEmployees` | `hr.view` | No | No | Includes separated employees |
| Employee Job History | `reports.empJobHistory` | `hr.view`, `hr.jhView` | No | No | Employee selection |
| Top Sales | `reports.topSales` | `sales.view`, `sales.detailView`, `customers.view`, `products.view`, `hr.view` | Yes | Yes | None |
| Payment Report | `reports.payment` | `sales.view` | Yes | No | None |

### 3.2 Date Range Behavior

The current dashboard provides From and To date inputs for:

- Top Customers
- Top Products
- Top Sales
- Payment Report

The date filters use inclusive comparisons:

- From date: records on or after the selected date.
- To date: records on or before the selected date.

The Product Master List, Active Employees, All Employees, and Employee Job History reports do not currently use the shared date-range filter.

Do not mark date filtering as failed for a report that does not have this feature unless the Student Guide or approved project decisions require it.

### 3.3 Top N Behavior

The dashboard provides a Top N input for:

- Top Products
- Top Sales

The visible input specifies:

- Minimum: 1
- Maximum: 100
- Default: 10

The displayed results are sorted by their report ranking value and limited to the selected number.

The current input handler uses integer parsing and falls back to 10 when the parsed value is falsy. It does not visibly clamp all values to the declared minimum and maximum in the inspected handler. Therefore, values such as 0, negative numbers, and numbers above 100 must be tested and any unexpected behavior recorded.

### 3.4 Print and Save as PDF

The dashboard provides two report actions:

- **Print:** Calls the browser's `window.print()`.
- **Save as PDF:** Displays instructions to choose Save as PDF or Microsoft Print to PDF in the browser print dialog, then opens the print interface.

The application relies on the browser's print functionality. It does not directly create and download a PDF file through a separate PDF-generation library in the inspected implementation.

The tester must verify the actual browser print preview and saved PDF output. A successful click alone is not sufficient evidence that the report printed or exported correctly.

### 3.5 Permission Behavior

The dashboard defines individual permissions for each report. It also checks the source-module permissions required by the selected report.

A report is available only when:

1. The account has the individual report permission.
2. The account has all required source-module read permissions.
3. The account can access the Reports module.

The `reports.view` permission is used for module-level Reports access.

The permission migration inspected in the repository includes the report permission keys, including `reports.payment`, through the payment-report permission migration.

## 4. Test Environment and Preconditions

### 4.1 Environment

| Item | Requirement |
|---|---|
| Application | Hope Inc. ERP / Spotibai ERP |
| Environment | Designated development or test environment |
| Database | Isolated test database |
| Browser | Record browser and version |
| Operating System | Record OS |
| Application Build | Record tested commit or build |
| Test Account | Approved account with report permissions |
| Test Data | Synthetic customers, products, sales, employees, job history, and payments |
| PDF Destination | Browser-supported Save as PDF destination |
| Evidence | Sanitized screenshots, print previews, or test PDFs |

### 4.2 Preconditions

Before testing:

1. Confirm the application is available.
2. Confirm that the tester can sign in.
3. Prepare an account with access to the Reports module.
4. Prepare accounts with individual report permissions for permission testing.
5. Prepare accounts without report permissions.
6. Prepare accounts with report permissions but missing source-module permissions.
7. Prepare synthetic customer records.
8. Prepare synthetic product records with price history.
9. Prepare synthetic sales transactions with details.
10. Prepare active and separated employee records.
11. Prepare employee job-history records.
12. Prepare active and inactive payment records.
13. Prepare records with dates before, on, and after the intended filter boundaries.
14. Confirm the browser supports printing and Save as PDF.
15. Record the application build and test environment.

Do not use real employee salaries, customer information, payment receipts, or credentials as test data.

## 5. Sample Test Data

The following records are illustrative. Use equivalent synthetic records in the isolated test database.

### 5.1 Customer Records

| Customer No. | Customer Name | Test Purpose |
|---|---|---|
| QA-C001 | QA Customer Alpha | Higher sales total |
| QA-C002 | QA Customer Beta | Middle sales total |
| QA-C003 | QA Customer Gamma | Lower sales total |

### 5.2 Product Records

| Product Code | Description | Current Price | Test Purpose |
|---|---|---:|---|
| QA-P001 | QA Product Alpha | 100.00 | Higher sales amount |
| QA-P002 | QA Product Beta | 50.00 | Middle sales amount |
| QA-P003 | QA Product Gamma | 25.00 | Lower sales amount |

### 5.3 Sales Records

| Transaction No. | Sales Date | Customer | Employee | Test Purpose |
|---|---|---|---|---|
| QA-TR001 | 2026-12-01 | QA-C001 | QA-E001 | Before date range |
| QA-TR002 | 2026-12-05 | QA-C001 | QA-E001 | Start boundary |
| QA-TR003 | 2026-12-08 | QA-C002 | QA-E002 | Within range |
| QA-TR004 | 2026-12-10 | QA-C003 | QA-E002 | End boundary |
| QA-TR005 | 2026-12-12 | QA-C003 | QA-E001 | After date range |

Prepare sales details so that customers, products, and transactions have distinguishable totals. Independently calculate the expected amounts before execution.

### 5.4 Employee Records

| Employee No. | Status | Test Purpose |
|---|---|---|
| QA-E001 | Active; no separation date | Active Employees report |
| QA-E002 | Active; no separation date | Active Employees report |
| QA-E003 | Separated; separation date present | All Employees report |
| QA-E004 | Active; no job history | Empty job-history result |

### 5.5 Payment Records

| Receipt No. | Payment Date | Amount | Transaction |
|---|---|---:|---|
| QAOR001 | 2026-12-05 | 100.00 | QA-TR002 |
| QAOR002 | 2026-12-08 | 150.00 | QA-TR003 |
| QAOR003 | 2026-12-10 | 200.00 | QA-TR004 |
| QAOR004 | 2026-12-12 | 50.00 | QA-TR005 |

Use separate inactive payment records to verify that deleted records are excluded where applicable.

### 5.6 Date Range

Use the following test interval:

- From: `2026-12-05`
- To: `2026-12-10`

Expected included dates:

- `2026-12-05`
- `2026-12-08`
- `2026-12-10`

Expected excluded dates:

- `2026-12-01`
- `2026-12-12`

The expected report values must be calculated from the exact prepared data and the report's documented business rules.

## 6. General Report Navigation Test Cases

| Test ID | Test Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| REP-001 | Open Reports module | 1. Sign in with an authorized account. 2. Open Reports. | The Reports module loads without an application error. | Not Recorded | Not Run |
| REP-002 | Display available report tabs | 1. Open Reports with all required report permissions. 2. Review the report tabs. | All reports permitted for the account are displayed. The current implementation contains eight report entries; confirm the intended seven-versus-eight scope. | Not Recorded | Not Run |
| REP-003 | Switch between report tabs | 1. Open Reports. 2. Select each available report tab. | The selected report content is displayed and the active tab is indicated correctly. | Not Recorded | Not Run |
| REP-004 | Preserve report selection after rerender | 1. Select a report. 2. Change one of its supported filters. | The selected report remains active after the report rerenders. | Not Recorded | Not Run |
| REP-005 | Handle report with no data | 1. Select a report with no matching records. | The report displays an appropriate empty state rather than an application error. | Not Recorded | Not Run |
| REP-006 | Handle missing report permission | 1. Sign in with an account lacking the selected report permission. 2. Open Reports. | The restricted report is not available. | Not Recorded | Not Run |
| REP-007 | Handle missing source-module permission | 1. Grant an individual report permission. 2. Remove one required source-module permission. 3. Open Reports. | The report is not displayed when a required source permission is missing. | Not Recorded | Not Run |
| REP-008 | Handle account with no available reports | 1. Sign in with Reports module access but no individual report permissions. 2. Open Reports. | The system displays an appropriate message indicating that no reports are assigned. | Not Recorded | Not Run |

## 7. Individual Report Test Cases

### 7.1 Top Customers

**Expected report behavior:** Displays every active customer, including customers with no qualifying sales, ranked from highest to lowest sales amount within the selected date range.

| Test ID | Test Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| CUS-001 | Display all customers | 1. Open Top Customers. 2. Review the report rows. | Every active customer is displayed with rank, customer number, name, and total sales, including customers with zero sales. | Not Recorded | Not Run |
| CUS-002 | Verify customer sales totals | 1. Prepare sales details for multiple customers. 2. Calculate each customer's expected total. 3. Compare with the report. | Each customer total matches the independently calculated sales amount. | Not Recorded | Not Run |
| CUS-003 | Verify customer ranking | 1. Prepare customers with different sales totals. 2. Open Top Customers. | Customers are ranked in descending order of sales amount. | Not Recorded | Not Run |
| CUS-004 | Apply From date | 1. Set From to 2026-12-05. 2. Review the report. | Sales before the From date are excluded. | Not Recorded | Not Run |
| CUS-005 | Apply To date | 1. Set To to 2026-12-10. 2. Review the report. | Sales after the To date are excluded. | Not Recorded | Not Run |
| CUS-006 | Apply both date boundaries | 1. Set From to 2026-12-05. 2. Set To to 2026-12-10. | Only sales within the inclusive date range contribute to customer totals. | Not Recorded | Not Run |
| CUS-007 | Include more than ten customers | 1. Prepare at least 11 active customers. 2. Open Top Customers. | All active customers are displayed; the list is not limited to ten rows. | Not Recorded | Not Run |
| CUS-008 | Include customers without sales | 1. Prepare an active customer with no qualifying sales. 2. Open the report. | The customer appears below customers with sales with a total of $0.00. | Not Recorded | Not Run |
| CUS-009 | Verify no sales in selected period | 1. Select a date range with no qualifying sales. | All active customers remain listed with $0.00 sales. An empty state appears only when there are no active customers. | Not Recorded | Not Run |
| CUS-010 | Exclude inactive sales and details | 1. Prepare inactive sales or deleted sales details. 2. Open the report. | Inactive sales and deleted sales details do not contribute to customer totals. | Not Recorded | Not Run |

### 7.2 Product Master List

**Expected report behavior:** Displays active products with their current price.

| Test ID | Test Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| PRD-001 | Display Product Master List | 1. Open Product Master List. | Active products are displayed. | Not Recorded | Not Run |
| PRD-002 | Verify product information | 1. Compare displayed product codes, descriptions, and units with prepared records. | Product details match the stored active product records. | Not Recorded | Not Run |
| PRD-003 | Verify current price | 1. Prepare a product with multiple price-history entries. 2. Open Product Master List. | The displayed price matches the latest applicable price. | Not Recorded | Not Run |
| PRD-004 | Exclude deleted products | 1. Soft-delete a test product. 2. Refresh Product Master List. | The deleted product is not displayed. | Not Recorded | Not Run |
| PRD-005 | Handle no active products | 1. Use a test dataset with no active products. 2. Open Product Master List. | An appropriate empty state is displayed. | Not Recorded | Not Run |
| PRD-006 | Verify report after price update | 1. Add or update a product price through the approved workflow. 2. Reopen Product Master List. | The report displays the latest applicable product price. | Not Recorded | Not Run |
| PRD-007 | Verify report action availability | 1. Open Product Master List. 2. Inspect report actions. | Print and Save as PDF actions are available. | Not Recorded | Not Run |

### 7.3 Top Products

**Expected report behavior:** Ranks products by sales amount within the selected date range and displays quantity sold and sales amount.

| Test ID | Test Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| TOP-001 | Display Top Products | 1. Open Top Products. | Products with qualifying sales are displayed. | Not Recorded | Not Run |
| TOP-002 | Verify product sales amount | 1. Prepare product sales details. 2. Calculate the expected sales amount using the applicable sales-date price. 3. Compare the report. | Each product's sales amount matches the expected calculation. | Not Recorded | Not Run |
| TOP-003 | Verify quantity sold | 1. Prepare multiple sales details for a product. 2. Compare the report quantity. | The displayed quantity equals the sum of qualifying quantities. | Not Recorded | Not Run |
| TOP-004 | Verify product ranking | 1. Prepare products with different sales amounts. 2. Open the report. | Products are sorted in descending order by sales amount. | Not Recorded | Not Run |
| TOP-005 | Apply From date | 1. Set From to 2026-12-05. | Sales before the selected From date are excluded. | Not Recorded | Not Run |
| TOP-006 | Apply To date | 1. Set To to 2026-12-10. | Sales after the selected To date are excluded. | Not Recorded | Not Run |
| TOP-007 | Apply both date boundaries | 1. Set From to 2026-12-05. 2. Set To to 2026-12-10. | Only qualifying sales within the inclusive date range contribute to product totals. | Not Recorded | Not Run |
| TOP-008 | Apply Top N value | 1. Set Top N to 2. | No more than two ranked products are displayed. | Not Recorded | Not Run |
| TOP-009 | Verify price as of sales date | 1. Prepare a product with a price change between two sales dates. 2. Compare the report amount against each sale's applicable price. | Sales amounts use the price applicable on the respective sales date. | Not Recorded | Not Run |
| TOP-010 | Exclude inactive sales details | 1. Prepare a deleted sales detail. 2. Reopen Top Products. | Deleted sales details do not contribute to quantity or sales amount. | Not Recorded | Not Run |
| TOP-011 | Handle no qualifying sales | 1. Select a date range with no qualifying sales. | The report displays an appropriate empty state. | Not Recorded | Not Run |

### 7.4 Active Employees

**Expected report behavior:** Displays employees who are not deleted and have no separation date.

| Test ID | Test Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| EMP-001 | Display Active Employees | 1. Open Active Employees. | Active employee records are displayed. | Not Recorded | Not Run |
| EMP-002 | Verify employee information | 1. Compare employee number, name, gender, birth date, and hire date with prepared records. | Displayed information matches the employee records. | Not Recorded | Not Run |
| EMP-003 | Exclude separated employees | 1. Prepare an employee with a separation date. 2. Open Active Employees. | The separated employee is not displayed. | Not Recorded | Not Run |
| EMP-004 | Exclude deleted employees | 1. Soft-delete an employee. 2. Reopen the report. | The deleted employee is not displayed. | Not Recorded | Not Run |
| EMP-005 | Verify employee without separation date | 1. Prepare an active employee with no separation date. 2. Open the report. | The employee appears in the report. | Not Recorded | Not Run |
| EMP-006 | Handle no active employees | 1. Use a test dataset without active employees. 2. Open the report. | The report displays an appropriate empty state. | Not Recorded | Not Run |
| EMP-007 | Verify report action availability | 1. Open Active Employees. 2. Inspect report actions. | Print and Save as PDF actions are available. | Not Recorded | Not Run |

### 7.5 All Employees

**Expected report behavior:** Displays all non-deleted employee records, including separated employees, with their status.

| Test ID | Test Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| ALL-001 | Display All Employees | 1. Open All Employees. | All non-deleted employee records are displayed. | Not Recorded | Not Run |
| ALL-002 | Include active employees | 1. Prepare active employee records. 2. Open the report. | Active employees appear with the Active status. | Not Recorded | Not Run |
| ALL-003 | Include separated employees | 1. Prepare an employee with a separation date. 2. Open the report. | The separated employee appears with the separation date and Separated status. | Not Recorded | Not Run |
| ALL-004 | Verify employee details | 1. Compare employee number, name, gender, birth date, hire date, and separation date with prepared data. | All displayed fields match the source records. | Not Recorded | Not Run |
| ALL-005 | Exclude deleted employees | 1. Soft-delete an employee. 2. Reopen the report. | Deleted employees are excluded. | Not Recorded | Not Run |
| ALL-006 | Handle no employees | 1. Use a test dataset without non-deleted employees. 2. Open the report. | An appropriate empty state is displayed. | Not Recorded | Not Run |
| ALL-007 | Verify report action availability | 1. Open All Employees. 2. Inspect report actions. | Print and Save as PDF actions are available. | Not Recorded | Not Run |

### 7.6 Employee Job History

**Expected report behavior:** Allows selection of an employee and displays that employee's active job-history records in descending effective-date order.

| Test ID | Test Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| JH-001 | Open Employee Job History | 1. Open Employee Job History. | The employee selector is displayed. | Not Recorded | Not Run |
| JH-002 | Verify initial state | 1. Open the report without selecting an employee. | The report prompts the user to select an employee. | Not Recorded | Not Run |
| JH-003 | Select employee with job history | 1. Select an employee with multiple job-history records. | The employee's job-history records are displayed. | Not Recorded | Not Run |
| JH-004 | Verify employee-specific records | 1. Select an employee. 2. Compare displayed records with that employee's job history. | Only records belonging to the selected employee are displayed. | Not Recorded | Not Run |
| JH-005 | Verify effective-date ordering | 1. Prepare multiple job-history records with different effective dates. 2. Select the employee. | Records are sorted by effective date in descending order. | Not Recorded | Not Run |
| JH-006 | Verify job and department descriptions | 1. Select an employee with known job and department references. | Job and department codes and descriptions match their source records. | Not Recorded | Not Run |
| JH-007 | Verify salary display permission | 1. Sign in with an account having the required report and job-history read permissions. 2. Open the report. | Salary values are displayed only according to approved salary visibility rules and permissions. | Not Recorded | Not Run |
| JH-008 | Select employee without job history | 1. Select an employee without job-history records. | The report displays an appropriate no-job-history message. | Not Recorded | Not Run |
| JH-009 | Exclude deleted job-history records | 1. Soft-delete a job-history record. 2. Reopen the selected employee's report. | Deleted job-history records are excluded. | Not Recorded | Not Run |
| JH-010 | Change selected employee | 1. Select one employee. 2. Select a different employee. | The report updates to show only the newly selected employee's job history. | Not Recorded | Not Run |
| JH-011 | Verify report action availability | 1. Select an employee. 2. Inspect report actions. | Print and Save as PDF actions are available. | Not Recorded | Not Run |

### 7.7 Top Sales

**Expected report behavior:** Ranks active sales transactions by calculated sales amount within the selected date range and limits results according to Top N.

| Test ID | Test Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| SAL-001 | Display Top Sales | 1. Open Top Sales. | Qualifying active sales transactions are displayed. | Not Recorded | Not Run |
| SAL-002 | Verify transaction total | 1. Prepare a transaction with multiple sales details. 2. Calculate its expected total using the applicable product prices. 3. Compare the report. | The transaction total matches the expected calculation. | Not Recorded | Not Run |
| SAL-003 | Verify customer and employee information | 1. Prepare transactions with known customer and employee references. 2. Open the report. | Customer and employee names match the referenced records. | Not Recorded | Not Run |
| SAL-004 | Verify sales ranking | 1. Prepare transactions with different totals. 2. Open the report. | Transactions are sorted by total sales amount in descending order. | Not Recorded | Not Run |
| SAL-005 | Apply From date | 1. Set From to 2026-12-05. | Transactions before the selected date are excluded. | Not Recorded | Not Run |
| SAL-006 | Apply To date | 1. Set To to 2026-12-10. | Transactions after the selected date are excluded. | Not Recorded | Not Run |
| SAL-007 | Apply both date boundaries | 1. Set From to 2026-12-05. 2. Set To to 2026-12-10. | Only transactions within the inclusive date range are displayed. | Not Recorded | Not Run |
| SAL-008 | Apply Top N value | 1. Set Top N to 2. | No more than two ranked sales transactions are displayed. | Not Recorded | Not Run |
| SAL-009 | Verify default Top N | 1. Open Top Sales without changing the Top N value. | The default value is 10 and no more than 10 transactions are displayed. | Not Recorded | Not Run |
| SAL-010 | Exclude deleted sales transactions | 1. Soft-delete a sales transaction. 2. Reopen Top Sales. | The deleted transaction is excluded. | Not Recorded | Not Run |
| SAL-011 | Exclude deleted sales details | 1. Prepare a transaction containing a deleted sales detail. 2. Reopen Top Sales. | Deleted details do not contribute to the transaction total. | Not Recorded | Not Run |
| SAL-012 | Handle no sales in date range | 1. Select a date range with no qualifying transactions. | The report displays an appropriate empty state. | Not Recorded | Not Run |
| SAL-013 | Verify price as of sales date | 1. Prepare a product with multiple historical prices. 2. Prepare transactions on different effective dates. | Each transaction uses the applicable price for its sales date. | Not Recorded | Not Run |

### 7.8 Payment Report

**Expected report behavior:** Displays active payments within the selected date range, including receipt number, payment date, transaction reference, and amount. The report also displays the count and total amount of matching payments.

| Test ID | Test Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| PAY-001 | Display Payment Report | 1. Open Payment Report. | Active payment records are displayed. | Not Recorded | Not Run |
| PAY-002 | Verify payment fields | 1. Compare receipt number, payment date, transaction reference, and amount with prepared records. | Displayed values match the payment records. | Not Recorded | Not Run |
| PAY-003 | Verify payment count | 1. Prepare a known number of active payments. 2. Open the report. | The displayed payment count matches the number of matching active records. | Not Recorded | Not Run |
| PAY-004 | Verify payment total | 1. Calculate the sum of matching active payment amounts. 2. Compare with the report total. | The displayed total equals the sum of matching active payments. | Not Recorded | Not Run |
| PAY-005 | Apply From date | 1. Set From to 2026-12-05. | Payments before the selected date are excluded. | Not Recorded | Not Run |
| PAY-006 | Apply To date | 1. Set To to 2026-12-10. | Payments after the selected date are excluded. | Not Recorded | Not Run |
| PAY-007 | Apply both date boundaries | 1. Set From to 2026-12-05. 2. Set To to 2026-12-10. | Payments on the boundary dates and between them are included. | Not Recorded | Not Run |
| PAY-008 | Exclude inactive payments | 1. Soft-delete a payment. 2. Reopen the report. | The inactive payment is excluded from the rows, count, and total. | Not Recorded | Not Run |
| PAY-009 | Verify payment ordering | 1. Prepare payments with different dates and receipt numbers. 2. Open the report. | Payments are ordered by payment date and receipt number in descending order. | Not Recorded | Not Run |
| PAY-010 | Handle empty payment date range | 1. Select a date range with no matching payments. | The report displays the empty state, zero matching payments, and a total of 0.00. | Not Recorded | Not Run |

## 8. Date Range and Top N Boundary Test Cases

These cases apply to reports that expose the relevant controls.

| Test ID | Test Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| FLT-001 | Include From boundary | 1. Set From to a date with a known record. 2. Inspect the report. | A record on the From date is included. | Not Recorded | Not Run |
| FLT-002 | Include To boundary | 1. Set To to a date with a known record. 2. Inspect the report. | A record on the To date is included. | Not Recorded | Not Run |
| FLT-003 | Exclude records before range | 1. Set a From date. 2. Prepare or identify a record before it. | The earlier record is excluded. | Not Recorded | Not Run |
| FLT-004 | Exclude records after range | 1. Set a To date. 2. Prepare or identify a record after it. | The later record is excluded. | Not Recorded | Not Run |
| FLT-005 | Use From date only | 1. Enter only a From date. | Records on or after the From date are included. | Not Recorded | Not Run |
| FLT-006 | Use To date only | 1. Enter only a To date. | Records on or before the To date are included. | Not Recorded | Not Run |
| FLT-007 | Clear both date filters | 1. Apply a date range. 2. Clear both date fields. | The report returns to its unfiltered date range. | Not Recorded | Not Run |
| FLT-008 | From date later than To date | 1. Enter a From date later than the To date. | The application handles the invalid range clearly and does not silently present misleading results. | Not Recorded | Not Run |
| FLT-009 | Top N minimum | 1. Set Top N to 1. | Only the highest-ranked qualifying record is displayed. | Not Recorded | Not Run |
| FLT-010 | Top N maximum | 1. Set Top N to 100. | No more than 100 ranked records are displayed. | Not Recorded | Not Run |
| FLT-011 | Top N zero | 1. Enter 0. | The application enforces the minimum or clearly handles the invalid value without displaying misleading results. | Not Recorded | Not Run |
| FLT-012 | Top N negative number | 1. Attempt to enter a negative number. | The application prevents or rejects an invalid negative value. | Not Recorded | Not Run |
| FLT-013 | Top N above maximum | 1. Enter a number greater than 100. | The application enforces the maximum or clearly rejects the value. | Not Recorded | Not Run |
| FLT-014 | Top N decimal value | 1. Attempt to enter a decimal value. | The application uses a valid integer value or rejects the invalid input. | Not Recorded | Not Run |
| FLT-015 | Top N non-numeric value | 1. Attempt to enter non-numeric input. | The input does not cause an application error or misleading result. | Not Recorded | Not Run |
| FLT-016 | Top N greater than available records | 1. Prepare fewer records than the selected Top N. 2. Set Top N to 10. | All available qualifying records are displayed without empty or duplicate ranking rows. | Not Recorded | Not Run |

## 9. Per-Report Permission Test Cases

### 9.1 Report Permission Matrix

| Report | Individual Permission | Required Source Permissions |
|---|---|---|
| Top Customers | `reports.topCustomers` | `customers.view`, `sales.view`, `sales.detailView`, `products.view` |
| Product Master List | `reports.productMaster` | `products.view` |
| Top Products | `reports.topProducts` | `products.view`, `sales.view`, `sales.detailView` |
| Active Employees | `reports.activeEmployees` | `hr.view` |
| All Employees | `reports.allEmployees` | `hr.view` |
| Employee Job History | `reports.empJobHistory` | `hr.view`, `hr.jhView` |
| Top Sales | `reports.topSales` | `sales.view`, `sales.detailView`, `customers.view`, `products.view`, `hr.view` |
| Payment Report | `reports.payment` | `sales.view` |

### 9.2 Permission Scenarios

| Test ID | Test Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| PER-001 | Access Reports module with `reports.view` | 1. Sign in with an active account having `reports.view`. 2. Open Reports. | Reports module access is available, subject to individual report permissions. | Not Recorded | Not Run |
| PER-002 | Access Reports without `reports.view` | 1. Sign in with an account lacking `reports.view`. 2. Attempt to open Reports. | Reports module access is denied. | Not Recorded | Not Run |
| PER-003 | Grant Top Customers only | 1. Grant `reports.topCustomers` and all its source permissions. 2. Open Reports. | Top Customers is available. Reports without their individual permissions remain unavailable. | Not Recorded | Not Run |
| PER-004 | Deny Top Customers without its individual permission | 1. Remove `reports.topCustomers`. 2. Keep the required source permissions. 3. Open Reports. | Top Customers is unavailable. | Not Recorded | Not Run |
| PER-005 | Deny Top Customers without customer access | 1. Grant its individual report permission. 2. Remove `customers.view`. 3. Open Reports. | Top Customers is unavailable because a required source permission is missing. | Not Recorded | Not Run |
| PER-006 | Deny Top Customers without sales access | 1. Grant its individual report permission. 2. Remove `sales.view`. 3. Open Reports. | Top Customers is unavailable. | Not Recorded | Not Run |
| PER-007 | Deny Top Customers without sales-detail access | 1. Grant its individual report permission. 2. Remove `sales.detailView`. 3. Open Reports. | Top Customers is unavailable. | Not Recorded | Not Run |
| PER-008 | Deny Top Customers without product access | 1. Grant its individual report permission. 2. Remove `products.view`. 3. Open Reports. | Top Customers is unavailable. | Not Recorded | Not Run |
| PER-009 | Grant Product Master List only | 1. Grant `reports.productMaster` and `products.view`. 2. Open Reports. | Product Master List is available. | Not Recorded | Not Run |
| PER-010 | Deny Product Master List without `products.view` | 1. Grant its report permission. 2. Remove `products.view`. 3. Open Reports. | Product Master List is unavailable. | Not Recorded | Not Run |
| PER-011 | Deny Product Master List without its report permission | 1. Keep `products.view`. 2. Remove `reports.productMaster`. 3. Open Reports. | Product Master List is unavailable. | Not Recorded | Not Run |
| PER-012 | Grant Top Products with all source permissions | 1. Grant `reports.topProducts`, `products.view`, `sales.view`, and `sales.detailView`. 2. Open Reports. | Top Products is available. | Not Recorded | Not Run |
| PER-013 | Deny Top Products without `sales.detailView` | 1. Grant the report permission and other source permissions. 2. Remove `sales.detailView`. | Top Products is unavailable. | Not Recorded | Not Run |
| PER-014 | Deny Top Products without its report permission | 1. Keep all source permissions. 2. Remove `reports.topProducts`. | Top Products is unavailable. | Not Recorded | Not Run |
| PER-015 | Grant Active Employees | 1. Grant `reports.activeEmployees` and `hr.view`. 2. Open Reports. | Active Employees is available. | Not Recorded | Not Run |
| PER-016 | Deny Active Employees without `hr.view` | 1. Grant the individual report permission. 2. Remove `hr.view`. | Active Employees is unavailable. | Not Recorded | Not Run |
| PER-017 | Deny Active Employees without its report permission | 1. Keep `hr.view`. 2. Remove `reports.activeEmployees`. | Active Employees is unavailable. | Not Recorded | Not Run |
| PER-018 | Grant All Employees | 1. Grant `reports.allEmployees` and `hr.view`. 2. Open Reports. | All Employees is available. | Not Recorded | Not Run |
| PER-019 | Deny All Employees without `hr.view` | 1. Grant the individual report permission. 2. Remove `hr.view`. | All Employees is unavailable. | Not Recorded | Not Run |
| PER-020 | Deny All Employees without its report permission | 1. Keep `hr.view`. 2. Remove `reports.allEmployees`. | All Employees is unavailable. | Not Recorded | Not Run |
| PER-021 | Grant Employee Job History | 1. Grant `reports.empJobHistory`, `hr.view`, and `hr.jhView`. 2. Open Reports. | Employee Job History is available. | Not Recorded | Not Run |
| PER-022 | Deny Employee Job History without `hr.jhView` | 1. Grant its report permission and `hr.view`. 2. Remove `hr.jhView`. | Employee Job History is unavailable. | Not Recorded | Not Run |
| PER-023 | Deny Employee Job History without `hr.view` | 1. Grant its report permission and `hr.jhView`. 2. Remove `hr.view`. | Employee Job History is unavailable. | Not Recorded | Not Run |
| PER-024 | Deny Employee Job History without its report permission | 1. Keep both source permissions. 2. Remove `reports.empJobHistory`. | Employee Job History is unavailable. | Not Recorded | Not Run |
| PER-025 | Grant Top Sales with all source permissions | 1. Grant `reports.topSales` and all five source permissions. 2. Open Reports. | Top Sales is available. | Not Recorded | Not Run |
| PER-026 | Deny Top Sales without `sales.view` | 1. Grant its report permission and other source permissions. 2. Remove `sales.view`. | Top Sales is unavailable. | Not Recorded | Not Run |
| PER-027 | Deny Top Sales without `sales.detailView` | 1. Grant its report permission and other source permissions. 2. Remove `sales.detailView`. | Top Sales is unavailable. | Not Recorded | Not Run |
| PER-028 | Deny Top Sales without `customers.view` | 1. Grant its report permission and other source permissions. 2. Remove `customers.view`. | Top Sales is unavailable. | Not Recorded | Not Run |
| PER-029 | Deny Top Sales without `products.view` | 1. Grant its report permission and other source permissions. 2. Remove `products.view`. | Top Sales is unavailable. | Not Recorded | Not Run |
| PER-030 | Deny Top Sales without `hr.view` | 1. Grant its report permission and other source permissions. 2. Remove `hr.view`. | Top Sales is unavailable. | Not Recorded | Not Run |
| PER-031 | Deny Top Sales without its report permission | 1. Keep all source permissions. 2. Remove `reports.topSales`. | Top Sales is unavailable. | Not Recorded | Not Run |
| PER-032 | Grant Payment Report | 1. Grant `reports.payment` and `sales.view`. 2. Open Reports. | Payment Report is available. | Not Recorded | Not Run |
| PER-033 | Deny Payment Report without `sales.view` | 1. Grant `reports.payment`. 2. Remove `sales.view`. | Payment Report is unavailable. | Not Recorded | Not Run |
| PER-034 | Deny Payment Report without its report permission | 1. Keep `sales.view`. 2. Remove `reports.payment`. | Payment Report is unavailable. | Not Recorded | Not Run |
| PER-035 | Verify individual permission isolation | 1. Grant only one report permission and its source permissions. 2. Open Reports. 3. Review all tabs. | Only the report permitted by the assigned rights is available. | Not Recorded | Not Run |
| PER-036 | Verify permission removal after access | 1. Open a report with permission. 2. Have an administrator remove the report permission. 3. Refresh or navigate again. | The report is no longer available after permission changes are applied. | Not Recorded | Not Run |

### 9.3 Permission Security Notes

- Hiding a report tab is not sufficient proof of access control.
- Verify that direct navigation or attempts to invoke protected data operations do not expose unauthorized data.
- Use separate accounts with known permissions.
- Record the account's role and permission set without recording credentials.
- Verify that inactive or blocked accounts cannot access protected reports.
- Confirm that sensitive report fields, particularly employee job-history salary information, follow the approved visibility rules.
- If the UI checks permissions but the underlying data access does not enforce the required restriction, record a security defect.

## 10. Print and Save as PDF Test Cases

Run these tests for every report that exposes the report actions.

The current dashboard includes Print and Save as PDF actions in all eight report renderers.

### 10.1 Print Test Cases

| Test ID | Test Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| PRT-001 | Print Top Customers | 1. Open Top Customers. 2. Apply a known filter. 3. Click Print. | Browser print preview opens and contains the expected Top Customers report. | Not Recorded | Not Run |
| PRT-002 | Print Product Master List | 1. Open Product Master List. 2. Click Print. | Browser print preview contains the Product Master List. | Not Recorded | Not Run |
| PRT-003 | Print Top Products | 1. Open Top Products. 2. Apply a known filter. 3. Click Print. | Browser print preview contains the filtered Top Products report. | Not Recorded | Not Run |
| PRT-004 | Print Active Employees | 1. Open Active Employees. 2. Click Print. | Browser print preview contains the Active Employees report. | Not Recorded | Not Run |
| PRT-005 | Print All Employees | 1. Open All Employees. 2. Click Print. | Browser print preview contains active and separated employees according to the report rules. | Not Recorded | Not Run |
| PRT-006 | Print Employee Job History | 1. Open Employee Job History. 2. Select an employee. 3. Click Print. | Browser print preview contains the selected employee's job-history report. | Not Recorded | Not Run |
| PRT-007 | Print Top Sales | 1. Open Top Sales. 2. Apply a date range and Top N. 3. Click Print. | Browser print preview contains the filtered Top Sales report. | Not Recorded | Not Run |
| PRT-008 | Print Payment Report | 1. Open Payment Report. 2. Apply a date range. 3. Click Print. | Browser print preview contains the filtered Payment Report and correct total. | Not Recorded | Not Run |
| PRT-009 | Verify report data in print preview | 1. Open a report with known values. 2. Click Print. 3. Compare preview rows with the screen. | The print preview contains the correct report data. | Not Recorded | Not Run |
| PRT-010 | Verify print preview after filter change | 1. Apply a filter. 2. Click Print. | The print preview reflects the currently selected filter values and results. | Not Recorded | Not Run |
| PRT-011 | Cancel print dialog | 1. Click Print. 2. Cancel or close the browser print dialog. | The user returns to the report without losing the current report state. | Not Recorded | Not Run |
| PRT-012 | Print empty report | 1. Open a report with no matching data. 2. Click Print. | The preview handles the empty report without an application error. | Not Recorded | Not Run |
| PRT-013 | Print a long report | 1. Prepare enough rows to span multiple pages. 2. Click Print. | Report content is readable and does not omit rows unexpectedly across pages. | Not Recorded | Not Run |
| PRT-014 | Print report with wide columns | 1. Open a report with long text or multiple columns. 2. Click Print. | Columns remain readable and are not unintentionally clipped. | Not Recorded | Not Run |

### 10.2 Save as PDF Test Cases

| Test ID | Test Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| PDF-001 | Save Top Customers as PDF | 1. Open Top Customers. 2. Click Save as PDF. 3. Select Save as PDF in the browser destination. 4. Save the file. | A PDF is saved and contains the expected report. | Not Recorded | Not Run |
| PDF-002 | Save Product Master List as PDF | 1. Open Product Master List. 2. Click Save as PDF. 3. Save the PDF. | The PDF contains the Product Master List. | Not Recorded | Not Run |
| PDF-003 | Save Top Products as PDF | 1. Open Top Products. 2. Apply filters. 3. Save as PDF. | The PDF contains the filtered Top Products report. | Not Recorded | Not Run |
| PDF-004 | Save Active Employees as PDF | 1. Open Active Employees. 2. Save as PDF. | The PDF contains the Active Employees report. | Not Recorded | Not Run |
| PDF-005 | Save All Employees as PDF | 1. Open All Employees. 2. Save as PDF. | The PDF contains the All Employees report. | Not Recorded | Not Run |
| PDF-006 | Save Employee Job History as PDF | 1. Select an employee. 2. Save the report as PDF. | The PDF contains the selected employee's job-history data. | Not Recorded | Not Run |
| PDF-007 | Save Top Sales as PDF | 1. Apply a date range and Top N. 2. Save as PDF. | The PDF contains the filtered Top Sales results. | Not Recorded | Not Run |
| PDF-008 | Save Payment Report as PDF | 1. Apply a date range. 2. Save as PDF. | The PDF contains the filtered payment records and total. | Not Recorded | Not Run |
| PDF-009 | Verify PDF content | 1. Open a saved PDF. 2. Compare its report title, rows, and totals with the application. | The PDF content matches the report displayed at export time. | Not Recorded | Not Run |
| PDF-010 | Verify PDF pagination | 1. Save a report containing multiple pages. 2. Open the PDF. | All expected pages and rows are present and readable. | Not Recorded | Not Run |
| PDF-011 | Verify PDF file opens | 1. Save a report as PDF. 2. Open the saved file using a PDF viewer. | The file opens successfully without corruption. | Not Recorded | Not Run |
| PDF-012 | Cancel PDF save | 1. Click Save as PDF. 2. Cancel the print dialog. | No unintended file is saved and the user returns to the report. | Not Recorded | Not Run |
| PDF-013 | Verify PDF after changing filters | 1. Apply a different date range or Top N. 2. Save the report again. | The newly saved PDF reflects the latest selected filters, not stale report results. | Not Recorded | Not Run |
| PDF-014 | Verify PDF with empty results | 1. Open a report with no matching data. 2. Save as PDF. | The PDF contains the report's appropriate empty state. | Not Recorded | Not Run |

## 11. Cross-Report Data Consistency Test Cases

| Test ID | Test Scenario | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| CON-001 | Compare Top Customers with sales data | 1. Prepare known customer sales. 2. Calculate totals independently. 3. Compare with Top Customers. | Customer totals agree with the underlying qualifying sales details. | Not Recorded | Not Run |
| CON-002 | Compare Top Products with sales details | 1. Prepare known product quantities and sales amounts. 2. Compare with Top Products. | Product quantities and amounts match the qualifying sales details. | Not Recorded | Not Run |
| CON-003 | Compare Top Sales with transaction details | 1. Prepare known sales transactions. 2. Calculate each transaction total. 3. Compare with Top Sales. | Transaction totals match the applicable sales-detail calculations. | Not Recorded | Not Run |
| CON-004 | Compare Payment Report with active payments | 1. Prepare active and deleted payments. 2. Calculate the active payment count and sum. 3. Compare with Payment Report. | The report includes active payments only and displays the correct count and total. | Not Recorded | Not Run |
| CON-005 | Verify report after data edit | 1. Edit a test record through the approved workflow. 2. Reopen its related report. | The report reflects the updated source data according to its calculation rules. | Not Recorded | Not Run |
| CON-006 | Verify report after soft deletion | 1. Soft-delete a source record. 2. Reopen the affected report. | Deleted records are excluded where the report is designed to show active records only. | Not Recorded | Not Run |
| CON-007 | Verify report after restoration | 1. Restore a previously deleted source record. 2. Reopen the affected report. | The restored record appears again where it meets the report's inclusion rules. | Not Recorded | Not Run |
| CON-008 | Verify consistent date filtering | 1. Prepare records on, before, and after the same date boundaries. 2. Compare date-filtered reports. | Each report applies its documented date filter to the correct source date field. | Not Recorded | Not Run |

## 12. Execution Procedure

For each test case:

1. Read the scenario and expected result.
2. Confirm the report and required controls are available.
3. Confirm the test account's role and permissions.
4. Prepare the required synthetic records.
5. Independently calculate expected totals and rankings where applicable.
6. Record the application build and environment.
7. Execute the test steps in order.
8. Compare the actual result with the expected result.
9. Capture sanitized evidence for failures.
10. Record actual result and status.
11. Create a linked GitHub issue for confirmed defects.
12. Retest the affected scenario after a fix is available.

For print and PDF tests:

1. Record the browser and version.
2. Open the target report.
3. Apply the intended filters.
4. Open the print preview.
5. Verify the report title, rows, totals, and pagination.
6. Cancel or save the output as appropriate.
7. Open any saved PDF.
8. Compare the PDF content with the report shown in the application.
9. Store sanitized evidence in the approved location.

## 13. Result Recording

### 13.1 Status Definitions

| Status | Definition |
|---|---|
| Passed | Actual behavior matches the expected result. |
| Failed | Actual behavior does not match the expected result. |
| Blocked | Execution cannot proceed because a feature, permission, environment, or dependency is unavailable. |
| Not Run | The test has not been executed. |
| Not Applicable | The scenario is not required by approved project requirements. |

### 13.2 Execution Record Template

| Field | Details |
|---|---|
| Test Case ID | To be recorded |
| Report | To be recorded |
| Scenario | To be recorded |
| Execution Date | To be recorded |
| Tester | To be recorded |
| Environment | To be recorded |
| Browser and Version | To be recorded |
| Application Build | To be recorded |
| Test Account Role | To be recorded |
| Preconditions | To be recorded |
| Actual Result | To be recorded |
| Status | Not Run |
| Evidence | To be recorded |
| Remarks | To be recorded |

### 13.3 Print/PDF Evidence Template

| Field | Details |
|---|---|
| Test Case ID | To be recorded |
| Report Name | To be recorded |
| Selected Filters | To be recorded |
| Browser and Version | To be recorded |
| Print Destination | Printer / Save as PDF |
| Preview Opened | Yes / No |
| PDF Saved | Yes / No / Not Applicable |
| PDF Opened Successfully | Yes / No / Not Applicable |
| Content Matches Screen | Yes / No |
| Evidence Location | To be recorded |
| Result | Not Run |

## 14. Bug Reporting and Retesting

When a test fails:

1. Repeat the test when possible.
2. Record the exact report and filter values.
3. Record expected and actual results.
4. Identify the affected report and module.
5. Assign severity and priority using the team's approved process.
6. Capture sanitized screenshots or PDF evidence.
7. Create a GitHub issue.
8. Link the defect to the failed test case.
9. Notify the responsible developer.
10. Retest after a fix is available.

### 14.1 Suggested Bug Report Format

**Title:** `[Reports] Short description of the defect`

**Module:** Reports

**Report Name:** Top Customers / Product Master List / Top Products / Active Employees / All Employees / Employee Job History / Top Sales / Payment Report

**Test Case ID:** Related test case

**Environment:** Test environment and application build

**Browser:** Browser and version

**Account Permissions:** Relevant report and source-module permissions

**Preconditions:** Required synthetic records and permission setup

**Steps to Reproduce:**
1. Sign in using the test account.
2. Open Reports.
3. Select the affected report.
4. Apply the relevant filters or permissions.
5. Perform the action.
6. Observe the result.

**Expected Result:** Describe the correct report, permission, print, or PDF behavior.

**Actual Result:** Describe the observed behavior.

**Evidence:** Attach sanitized screenshots, print preview, or PDF evidence.

**Severity:** Critical / High / Medium / Low

**Priority:** P1 / P2 / P3 / P4

**Related Test Case:** Test case ID

**Related Issue:** GitHub issue reference

### 14.2 Fix Verification

After a fix is available:

- Repeat the failed test.
- Use the same synthetic data and permission setup when possible.
- Verify the original expected result.
- Execute relevant neighboring report tests.
- Verify print and PDF output if affected.
- Capture new evidence.
- Record the retest result.
- Update the linked GitHub issue.

Do not mark a defect as fixed based only on a code change or pull request submission.

## 15. Known Implementation Considerations and Follow-up Items

The inspected dashboard establishes these implementation details:

1. Eight report entries are defined, although the issue title refers to seven.
2. Date range controls are provided for Top Customers, Top Products, Top Sales, and Payment Report.
3. Top N controls are provided for Top Products and Top Sales. Top Customers includes all active customers.
4. Product Master List displays active products and current prices.
5. Active Employees excludes employees with a separation date.
6. All Employees includes separated employees but excludes deleted records.
7. Employee Job History requires employee selection and sorts records by effective date in descending order.
8. Payment Report displays active payments and calculates a payment count and total.
9. Each report has an individual permission and source-module permission requirements.
10. Print and Save as PDF use the browser's print dialog.

### 15.1 Follow-up Clarifications

| Item | Clarification Required | Impact |
|---|---|---|
| Report count | Confirm whether Payment Report is the eighth report included in this task or whether the approved scope is seven reports. | Final scope and acceptance criteria |
| Date filters | Confirm whether date filters are required only on the four reports currently supporting them or on additional reports. | Report filter coverage |
| Top N | Confirm whether Top N must be strictly limited to 1–100 and how invalid values should be handled. | Boundary test expected results |
| Print layout | Confirm approved print layout requirements, including page size, orientation, and whether report controls should be hidden. | Print acceptance |
| PDF behavior | Confirm that browser-based Save as PDF is the accepted export method. | PDF acceptance |
| Employee salary | Confirm the approved visibility rules for salary values in Employee Job History reports. | Sensitive data access |

Do not invent approved requirements where clarification is needed. Record a blocker or follow-up issue when a required behavior cannot be verified.

## 16. Test Execution Summary

Complete this section after actual execution.

| Test Group | Total Planned | Passed | Failed | Blocked | Not Run | Not Applicable |
|---|---:|---:|---:|---:|---:|---:|
| General Report Navigation | 8 | 0 | 0 | 0 | 8 | 0 |
| Top Customers | 10 | 0 | 0 | 0 | 10 | 0 |
| Product Master List | 7 | 0 | 0 | 0 | 7 | 0 |
| Top Products | 11 | 0 | 0 | 0 | 11 | 0 |
| Active Employees | 7 | 0 | 0 | 0 | 7 | 0 |
| All Employees | 7 | 0 | 0 | 0 | 7 | 0 |
| Employee Job History | 11 | 0 | 0 | 0 | 11 | 0 |
| Top Sales | 13 | 0 | 0 | 0 | 13 | 0 |
| Payment Report | 10 | 0 | 0 | 0 | 10 | 0 |
| Date Range and Top N | 16 | 0 | 0 | 0 | 16 | 0 |
| Per-Report Permissions | 36 | 0 | 0 | 0 | 36 | 0 |
| Print | 14 | 0 | 0 | 0 | 14 | 0 |
| Save as PDF | 14 | 0 | 0 | 0 | 14 | 0 |
| Cross-Report Consistency | 8 | 0 | 0 | 0 | 8 | 0 |
| **Total** | **172** | **0** | **0** | **0** | **172** | **0** |

Update the summary only after executing the test cases. If a report is confirmed outside the approved scope, mark its cases Not Applicable with the reason and update the final totals.

### 16.1 Defect Summary

| Bug ID | Related Test Case | Report | Severity | Priority | Status |
|---|---|---|---|---|---|
| To be recorded | To be recorded | To be recorded | To be recorded | To be recorded | Not Recorded |

### 16.2 Evidence Summary

| Test Case ID | Evidence Type | Evidence Location | Remarks |
|---|---|---|---|
| To be recorded | Screenshot / Print Preview / PDF / Log | To be recorded | To be recorded |

### 16.3 Blocker and Follow-up Summary

| Item | Description | Related Test Cases | Follow-up Issue |
|---|---|---|---|
| Report count | Confirm whether the intended scope is seven or eight reports. | REP-002 and report-specific cases | To be recorded |
| Date filters | Confirm approved date filtering requirements for reports without date controls. | FLT-001 to FLT-008 | To be recorded |
| Top N validation | Confirm expected behavior for values outside 1–100. | FLT-009 to FLT-016 | To be recorded |
| Print/PDF layout | Confirm approved output layout and browser-based PDF workflow. | PRT-001 to PRT-014; PDF-001 to PDF-014 | To be recorded |

## 17. Acceptance Criteria

This task is ready for review when:

- The approved report scope is confirmed.
- All applicable reports have test cases.
- Report content and calculations are covered.
- Supported date range filters are tested.
- Top N behavior and boundary values are tested.
- Individual report permissions are tested.
- Required source-module permissions are tested.
- Reports module access is tested.
- Print actions are tested for all applicable reports.
- Save as PDF actions are tested for all applicable reports.
- Saved PDFs are opened and their content is verified.
- Empty report states are covered.
- Cross-report data consistency is checked.
- Actual results and evidence are recorded.
- Failed tests are linked to bug reports.
- Fixes are retested when available.
- No unrelated files or secrets are included.
- Required review is approved and the PR link is recorded.

## 18. Conclusion

This document provides a structured test plan for the Hope Inc. ERP reporting module.

It covers report data, sales calculations, date filtering, Top N ranking, employee reports, payment reporting, individual report permissions, source-module access, printing, and Save as PDF behavior.

The inspected dashboard contains eight report entries, while the GitHub issue title refers to seven. All eight implemented reports are included here pending confirmation of the intended scope.

All test results must reflect actual execution. Any missing functionality, permission issue, incorrect report value, print-layout defect, or PDF export problem must be documented and linked to the relevant GitHub issue.

**Final Execution Status:** Not Run  
**Tester:** To be recorded  
**Execution Date:** To be recorded  
**Pull Request:** To be recorded  
**Review Approval:** Pending

---

**End of Document**