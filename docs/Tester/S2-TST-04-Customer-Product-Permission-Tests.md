# S2-TST-04 — Customer and Product Per-Right Permission Tests

## 1. Objective

This document defines test cases for verifying individual permissions in the Customer and Product modules of the Hope Inc. ERP system.

The purpose is to ensure that users can only perform actions allowed by their assigned permissions, including adding, editing, deleting records, and managing product prices.

## 2. Scope of Testing

The following permissions will be checked:

### Customer Module
- View customer records.
- Add new customers.
- Edit existing customer information.
- Delete or archive customer records, if supported.

### Product Module
- View product records.
- Add new products.
- Edit existing product information.
- Delete or archive products, if supported.
- Update product prices.
- View price history, if permission-controlled.

### Permission Enforcement
- Menu and button visibility.
- Page and action accessibility.
- Backend or server-side authorization.
- Direct requests made without the required permission.
- Consistency between assigned permissions and actual access.

## 3. Preconditions

- Use the designated testing environment.
- Prepare test accounts with different permission configurations.
- Use sample customer and product records.
- Confirm the approved permission matrix.
- Ensure that each test account has a known set of assigned rights.
- Use safe test data and avoid modifying production records.

## 4. Sample Test Cases

| Test ID | Test Scenario | Expected Result |
|---|---|---|
| PER-001 | Open the Customer Module with view permission | Customer records are accessible. |
| PER-002 | Open the Customer Module without view permission | Access is denied. |
| PER-003 | Add a customer with Add permission | The new customer is saved successfully. |
| PER-004 | Attempt to add a customer without Add permission | The operation is denied. |
| PER-005 | Edit a customer with Edit permission | Customer information is updated successfully. |
| PER-006 | Attempt to edit a customer without Edit permission | The operation is denied. |
| PER-007 | Delete a customer with Delete permission and no blocking restrictions | The deletion follows the approved system rules. |
| PER-008 | Attempt to delete a customer without Delete permission | The operation is denied. |
| PER-009 | Open the Product Module with view permission | Product records are accessible. |
| PER-010 | Open the Product Module without view permission | Access is denied. |
| PER-011 | Add a product with Add permission | The new product is saved successfully. |
| PER-012 | Attempt to add a product without Add permission | The operation is denied. |
| PER-013 | Edit a product with Edit permission | Product information is updated successfully. |
| PER-014 | Attempt to edit a product without Edit permission | The operation is denied. |
| PER-015 | Delete a product with Delete permission and no blocking restrictions | The deletion follows the approved system rules. |
| PER-016 | Attempt to delete a product without Delete permission | The operation is denied. |
| PER-017 | Update a product price with the required price permission | The price update is accepted. |
| PER-018 | Attempt to update a product price without the required price permission | The system denies the operation. |
| PER-019 | View price history with the required viewing permission | Available price history is displayed. |
| PER-020 | Attempt a restricted action through a direct request | The server rejects the unauthorized request. |
| PER-021 | Check restricted buttons and menu options | Unauthorized actions are hidden or disabled according to the design. |
| PER-022 | Change a user's permission and repeat the affected test | Access reflects the updated permission. |

## 5. Permission Verification

For each action, verify the following:

### User Interface
- Authorized users can see the appropriate actions.
- Unauthorized users cannot use restricted controls.
- Restricted pages are not accessible through direct navigation.

### Backend Authorization
- The server checks the user's permissions before performing an operation.
- Direct API or request attempts cannot bypass permission restrictions.
- Unauthorized requests do not modify customer or product records.
- Unauthorized price changes are rejected.

### Data Integrity
- Failed operations do not create, modify, or delete records.
- Product prices remain unchanged after unauthorized attempts.
- Existing customer and product information remains consistent.

## 6. Test Result Recording

For each executed test case, record:

- **Actual Result:** What happened during testing.
- **Status:** Passed, Failed, Blocked, or Not Run.
- **Evidence:** Screenshot or other supporting proof.
- **Remarks:** Additional observations or issues.

Record both successful and rejected operations. A hidden button alone does not prove that backend authorization is working.

## 7. Bug Reporting and Retesting

For any failed test, document:

- Bug title and description.
- Related test case ID.
- User role and assigned permission.
- Steps to reproduce.
- Expected result.
- Actual result.
- Severity and priority.
- Supporting evidence.
- Related GitHub issue, if created.

After a fix is implemented, repeat the affected test case and record the retest result.

## 8. Testing Summary

Complete this section after execution:

- Total test cases:
- Passed:
- Failed:
- Blocked:
- Not Run:
- Identified bugs:
- Verified fixes:
- Remaining permission issues:

## 9. Conclusion

The Customer and Product modules should enforce permissions consistently across the user interface and backend. Each Add, Edit, Delete, and price-related action must follow the approved permission rules. Unauthorized operations must be rejected without changing system data.

**Note:** These are proposed test scenarios. Use the actual permission names and rules defined by the project. Mark unsupported features as Not Applicable and record only results from tests that were genuinely executed.