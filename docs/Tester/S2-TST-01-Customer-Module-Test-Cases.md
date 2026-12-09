# S2-TST-01 — Customer Module Test Cases

## 1. Objective

The purpose of this document is to define test cases for the Customer Module of the Hope Inc. ERP system. Testing will check whether customer information can be properly created, viewed, updated, searched, and managed.

The tests will also check input validation, required fields, duplicate records, and access restrictions where applicable.

## 2. Scope of Testing

The following areas should be covered:

- **View Customers** – Verify that customer records are displayed correctly.
- **Add Customer** – Verify that users can register a new customer with valid information.
- **Edit Customer** – Verify that existing customer details can be updated.
- **Search Customers** – Verify that users can find customers using available search fields.
- **Input Validation** – Check required fields, invalid formats, empty inputs, and duplicate information.
- **Customer Status** – Verify active or inactive status management if the feature is available.
- **Delete Customer** – Verify the system's delete or archive behavior, including restrictions when customer records are connected to transactions.
- **Access Control** – Verify that only authorized roles can perform customer management actions.

## 3. Test Environment and Preconditions

- Use the designated development or testing environment.
- Use test customer information only.
- Ensure the tester has an account with the required permissions.
- Confirm that the Customer Module is accessible.
- Prepare sample customer records for creating, editing, and searching.
- Do not use real customer information or production data.

## 4. Sample Test Cases

| Test ID | Test Scenario | Expected Result |
|---|---|---|
| CUS-001 | Open the Customer Module | Customer page loads and displays available records. |
| CUS-002 | Add a customer with valid information | Customer is saved and appears in the customer list. |
| CUS-003 | Submit the form with required fields empty | System displays validation messages and prevents invalid submission. |
| CUS-004 | Enter invalid customer information | System rejects invalid values and explains the validation error. |
| CUS-005 | Add a customer using existing unique information | System handles duplicate information according to the project's validation rules. |
| CUS-006 | Edit an existing customer's details | Updated information is saved and displayed correctly. |
| CUS-007 | Search for an existing customer | The correct customer record appears in the results. |
| CUS-008 | Search using a nonexistent customer | System displays an appropriate empty-result message. |
| CUS-009 | View a customer's details | The selected customer's information is displayed correctly. |
| CUS-010 | Change customer status, if supported | Customer status is updated correctly. |
| CUS-011 | Delete or archive a customer, if supported | System follows the expected deletion or archiving rules. |
| CUS-012 | Access customer actions using an unauthorized account | Restricted actions are unavailable or denied by the system. |

## 5. Test Result Recording

Each test case should record the following:

- **Actual Result:** What happened during the test.
- **Status:** Passed, Failed, Blocked, or Not Run.
- **Evidence:** Screenshot or other proof when necessary.
- **Remarks:** Any issue, observation, or explanation.

Do not mark a test as Passed unless it has actually been executed and the expected result has been confirmed.

## 6. Bug Reporting and Retesting

If a test fails, document the issue with:

- Bug title and description
- Related test case ID
- Steps to reproduce
- Expected result
- Actual result
- Severity and priority
- Screenshot or other supporting evidence
- Related GitHub issue, if created

After a fix is provided, repeat the failed test case and record the new result.

## 7. Testing Summary

This section should be completed after testing.

- Total test cases:
- Passed:
- Failed:
- Blocked:
- Not Run:
- Identified bugs:
- Verified fixes:
- Remaining issues:

## 8. Conclusion

The Customer Module should be considered ready for approval only after the relevant customer operations, validation rules, and access restrictions have been tested. Any failed or blocked test cases should be documented and addressed before final acceptance.

**Note:** Test results must reflect actual execution. Features that are not present in the current implementation should be marked Not Applicable rather than treated as confirmed functionality.