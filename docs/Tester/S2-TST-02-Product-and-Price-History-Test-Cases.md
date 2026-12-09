# S2-TST-02 — Product and Price History Test Cases

## 1. Objective

This document defines test cases for the Product Module and Price History of the Hope Inc. ERP system. The goal is to verify that product information is stored, displayed, and updated correctly, and that changes in product prices are properly recorded.

## 2. Scope of Testing

Testing covers the following areas:

- **View Products** – Check whether product records and details are displayed correctly.
- **Add Product** – Verify that a new product can be created using valid information.
- **Edit Product** – Verify that existing product information can be updated.
- **Search Products** – Check whether products can be found using available search fields.
- **Product Validation** – Check required fields, invalid values, and duplicate product information.
- **Price Updates** – Verify that product prices can be changed by authorized users.
- **Price History** – Check whether previous and updated prices are recorded correctly.
- **Price History Accuracy** – Verify that historical records show the correct product, price, date, and other available details.
- **Access Control** – Check that only authorized users can manage products and update prices.

## 3. Test Environment and Preconditions

- Use the designated development or testing environment.
- Use sample product information and test prices only.
- Ensure the tester has an account with the required permissions.
- Confirm that the Product Module is accessible.
- Prepare existing product records for editing and price updates.
- Do not use production data or real business information.

## 4. Sample Test Cases

| Test ID | Test Scenario | Expected Result |
|---|---|---|
| PRD-001 | Open the Product Module | The product page loads and displays available products. |
| PRD-002 | Add a product with valid information | The product is saved and appears in the product list. |
| PRD-003 | Submit a product form with required fields empty | The system displays validation messages and prevents invalid submission. |
| PRD-004 | Enter invalid product information | The system rejects invalid values according to its validation rules. |
| PRD-005 | Add a product with duplicate identifying information | The system handles duplicates according to the project's rules. |
| PRD-006 | Edit an existing product | Updated product information is saved and displayed correctly. |
| PRD-007 | Search for an existing product | The correct product appears in the results. |
| PRD-008 | Update a product's price | The new price is saved and displayed correctly. |
| PRD-009 | View the product's price history | Available historical price records are displayed. |
| PRD-010 | Compare the old and new prices | The recorded previous and updated prices match the changes made. |
| PRD-011 | Update a product price more than once | Each supported price change is recorded as a separate history entry. |
| PRD-012 | Check price history details | The displayed dates, prices, and product references are accurate. |
| PRD-013 | Attempt to update a price using an unauthorized account | The system denies the action or hides the restricted control. |
| PRD-014 | Open price history for a product without recorded changes | The system displays an appropriate empty state or initial price information. |

## 5. Price History Verification

Price history should be checked to ensure that:

- The correct product is associated with each record.
- The previous and updated prices are accurate, where both are recorded.
- Price changes appear in the correct order.
- The date or timestamp reflects the actual recorded change.
- Historical entries remain available after later price updates.
- Unauthorized users cannot modify historical records.

Only verify fields and behavior that are implemented in the current system.

## 6. Test Result Recording

For every executed test case, record:

- **Actual Result:** What happened during execution.
- **Status:** Passed, Failed, Blocked, or Not Run.
- **Evidence:** Screenshot or other supporting proof for failures.
- **Remarks:** Any issue or observation.

Do not mark a test as Passed unless it has actually been executed and verified.

## 7. Bug Reporting and Retesting

For any failed test, document:

- Bug title and description
- Related test case ID
- Steps to reproduce
- Expected result
- Actual result
- Severity and priority
- Supporting evidence
- Related GitHub issue, if created

After a fix is available, repeat the affected test case and record the retest result.

## 8. Testing Summary

Complete this section after testing:

- Total test cases:
- Passed:
- Failed:
- Blocked:
- Not Run:
- Identified bugs:
- Verified fixes:
- Remaining issues:

## 9. Conclusion

The Product Module and Price History should be considered ready for approval only after the relevant product operations, price updates, historical records, and access restrictions have been tested. Any failed or blocked cases should be documented and addressed.

**Note:** These are proposed test scenarios based on common ERP behavior. Features not available in the current implementation should be marked Not Applicable. Actual test results must reflect tests that were genuinely executed.