# S2-TST-03 — Soft Delete and Restore Test Cases

## 1. Objective

This document defines test cases for soft deletion and restoration in the Hope Inc. ERP system. It also verifies that records with active child or dependent records cannot be deleted when restricted by the system's business rules.

## 2. Scope of Testing

Testing covers:

- Soft deletion of existing records.
- Confirmation that deleted records are no longer shown in normal active lists.
- Preservation of deleted records in the database.
- Restoration of previously deleted records.
- Prevention of duplicate or invalid restoration.
- Blocking deletion when active child records exist.
- Allowing deletion when dependent records are no longer active, if permitted by project rules.
- Access control for delete and restore operations.
- Correct handling of invalid or unauthorized requests.

## 3. Preconditions

- Use the designated development or testing environment.
- Prepare sample parent records and their related child records.
- Have accounts with the necessary permissions.
- Identify which records support soft deletion and restoration.
- Confirm the project's rules for active and inactive child records.
- Avoid using real production records.

## 4. Sample Test Cases

| Test ID | Test Scenario | Expected Result |
|---|---|---|
| DEL-001 | Open a module containing records that support soft deletion | The records are displayed correctly. |
| DEL-002 | Soft-delete an existing record without active children | The record is marked as deleted and removed from the normal active list. |
| DEL-003 | Check whether a soft-deleted record remains stored | The record is retained with its deleted status or deletion marker. |
| DEL-004 | Attempt to delete a parent record with active child records | The system blocks the deletion and displays an appropriate message. |
| DEL-005 | Attempt to delete a parent record with multiple active child records | The system prevents deletion while restricted active children remain. |
| DEL-006 | Delete a parent record after its child records are no longer active | The operation follows the approved deletion rules. |
| DEL-007 | Restore a soft-deleted record | The record becomes active and appears in the appropriate list again. |
| DEL-008 | Attempt to restore a record that is already active | The system handles the request safely without creating duplicate records. |
| DEL-009 | Check the restored record's information | The original record information remains intact. |
| DEL-010 | Search for a soft-deleted record in the normal active list | The deleted record is not displayed unless the system supports showing deleted records. |
| DEL-011 | Attempt deletion using an unauthorized account | The system denies the operation. |
| DEL-012 | Attempt restoration using an unauthorized account | The system denies the operation. |
| DEL-013 | Attempt to delete a record that does not exist | The system handles the request safely and displays an appropriate response. |
| DEL-014 | Attempt to restore a record that does not exist | The system handles the request safely without creating an invalid record. |

## 5. Important Verification Points

### Soft Delete

- The record is not permanently removed when soft deletion is used.
- The deletion status or marker is updated correctly.
- Deleted records are excluded from normal active listings.
- Related information remains consistent.
- Repeated delete requests are handled safely.

### Delete Blocked by Active Children

- The system checks for active dependent records before deletion.
- Deletion is blocked when active children violate the approved business rules.
- The user receives a clear explanation when deletion is rejected.
- The parent record remains unchanged after a blocked operation.
- The system does not leave related records in an inconsistent state.

### Restore

- Only eligible deleted records can be restored.
- Restored records appear in the correct active list.
- Original record information is preserved.
- Restoration does not create duplicate records.
- Related records remain consistent after restoration.

## 6. Test Result Recording

For every executed test case, record:

- **Actual Result:** What happened during execution.
- **Status:** Passed, Failed, Blocked, or Not Run.
- **Evidence:** Screenshot or supporting proof, especially for failures.
- **Remarks:** Additional observations or issues.

Do not mark a test as Passed unless it has actually been executed and verified.

## 7. Bug Reporting and Retesting

For failed test cases, record:

- Bug title and description.
- Related test case ID.
- Steps to reproduce.
- Expected result.
- Actual result.
- Severity and priority.
- Supporting evidence.
- Related GitHub issue, if created.

After a fix is implemented, repeat the affected test and record the retest result.

## 8. Testing Summary

Complete this section after execution:

- Total test cases:
- Passed:
- Failed:
- Blocked:
- Not Run:
- Identified bugs:
- Verified fixes:
- Remaining issues:

## 9. Conclusion

Soft deletion and restoration should preserve record integrity and follow the approved business rules of the ERP system. Deletion must be prevented when active child records make the operation invalid. Any failed or blocked test cases should be documented and addressed before approval.

**Note:** These are proposed test scenarios. Apply them only to modules and relationships supported by the current implementation. Record actual execution results honestly.