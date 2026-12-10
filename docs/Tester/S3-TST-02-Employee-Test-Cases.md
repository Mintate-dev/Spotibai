
# S3-TST-02 — Test Cases: Employee

## 1. Objective

Verify that the Employee module of the Hope Inc. ERP system works correctly and follows the approved project requirements.

The testing will focus on employee record management, including viewing, searching, adding, editing, validating, deleting, and restoring employee records. It will also cover employee job history, data integrity, and permission enforcement.

The objective is to ensure that employee information is stored correctly, unauthorized users cannot perform restricted actions, and employee records remain consistent throughout the system.

## 2. Scope of Testing

The following areas will be covered:

### Employee Management
- Viewing employee records.
- Adding new employee records.
- Editing existing employee information.
- Searching employees using employee numbers and names.
- Validating required fields.
- Checking employee number uniqueness.
- Validating gender and date fields.
- Handling optional separation dates.

### Employee Status Management
- Soft-deleting employee records.
- Viewing active and inactive employees.
- Filtering employee records.
- Restoring previously deleted employees.
- Verifying that deleted records are not permanently removed.

### Employee Job History
- Viewing an employee's job history.
- Adding job history records.
- Editing existing job history records.
- Deleting and restoring job history records.
- Validating salary and effective date information.
- Checking employee, job, and department relationships.

### Permission and Security
- Checking employee management permissions.
- Preventing unauthorized additions, edits, and deletions.
- Checking job history permissions.
- Verifying backend authorization.
- Ensuring unauthorized operations do not modify records.

### Data Integrity
- Verifying saved employee information.
- Checking database consistency.
- Confirming that changes remain after refreshing the application.
- Checking audit stamps and recorded changes where supported.

Only features included in the approved requirements and available in the designated testing environment should be tested.

## 3. Preconditions and Test Data

### Preconditions

Before executing the test cases:

1. Use the designated Hope Inc. ERP testing environment.
2. Ensure that the application is connected to the appropriate Supabase project.
3. Prepare authorized test accounts with the required employee and job history permissions.
4. Confirm the permission assignments before testing restricted actions.
5. Ensure that employee, department, and job records are available.
6. Use test records that will not affect actual business information.
7. Confirm the expected employee fields and validation rules using the Student Guide and approved project decisions.
8. Ensure that the tester can access the Employee module.
9. Prepare screenshots or other evidence for failed test cases.

### Employee Field Reference

| Field | Expected Requirement |
|---|---|
| Employee Number | Required, maximum 5 characters, unique |
| First Name | Required, maximum 15 characters |
| Last Name | Required, maximum 15 characters |
| Gender | Required, Male (M) or Female (F) |
| Birth Date | Required, valid date |
| Hire Date | Required, valid date |
| Separation Date | Optional, valid date when provided |

### Suggested Employee Test Data

| Field | Sample Value |
|---|---|
| Employee Number | 00991 |
| First Name | Alex |
| Last Name | Anderson |
| Gender | M |
| Birth Date | 1995-04-15 |
| Hire Date | 2026-01-05 |
| Separation Date | Leave blank |

### Additional Test Data

| Data | Sample Value |
|---|---|
| Second Employee Number | 00992 |
| Second First Name | Jamie |
| Second Last Name | Wilson |
| Existing Employee Number | 00001 |
| Existing Employee Name | John Smith |
| Invalid Gender | X |
| Invalid Employee Number | 009911 |
| Valid Job Code | PR1 |
| Valid Department Code | IT |
| Effective Date | 2026-01-05 |
| Valid Salary | 35000.00 |
| Invalid Salary | -1000.00 |

Use existing job and department codes from the testing database. Adjust sample data if the available records differ.

## 4. Employee Management Test Cases

| Test ID | Test Scenario | Test Steps | Expected Result |
|---|---|---|---|
| EMP-001 | Open the Employee module. | 1. Sign in using an authorized account. 2. Navigate to Human Resources. 3. Open Employees. | The Employee module loads successfully and displays the available employee records. |
| EMP-002 | View employee information. | 1. Open the Employee module. 2. Select an existing employee. 3. Review the displayed information. | Employee number, first name, last name, gender, birth date, hire date, and separation date are displayed correctly. |
| EMP-003 | Search using an employee number. | 1. Open Employees. 2. Enter an existing employee number in the search field. | The matching employee record is displayed. |
| EMP-004 | Search using an employee first or last name. | 1. Open Employees. 2. Enter an existing first or last name in the search field. | Matching employee records are displayed correctly. |
| EMP-005 | Search using a nonexistent employee. | 1. Open Employees. 2. Enter a name or employee number that does not exist. | The system displays an appropriate empty-result message without producing errors. |
| EMP-006 | Add an employee using valid information. | 1. Click Add Employee. 2. Enter all required fields using valid test data. 3. Save the record. | The employee is saved successfully and appears in the employee list. |
| EMP-007 | Add an employee with required fields empty. | 1. Open the Add Employee form. 2. Leave required fields empty. 3. Attempt to save. | The system displays appropriate validation messages and does not save the incomplete record. |
| EMP-008 | Add an employee with an invalid gender value. | 1. Open the employee form. 2. Attempt to submit a value outside the supported M/F options through an appropriate test request. | The system rejects the invalid gender value and does not create an invalid employee record. |
| EMP-009 | Add an employee using an existing employee number. | 1. Open Add Employee. 2. Enter an employee number that already exists. 3. Complete the remaining fields. 4. Save. | The system prevents duplicate employee numbers and displays an appropriate validation message. |
| EMP-010 | Enter an employee number exceeding the allowed length. | 1. Open Add Employee. 2. Enter an employee number longer than five characters. 3. Attempt to save. | The system prevents an employee number exceeding the supported field length. |
| EMP-011 | Enter first or last names exceeding the allowed length. | 1. Open Add Employee. 2. Enter a first or last name exceeding 15 characters. 3. Attempt to save. | The system prevents invalid field lengths according to the approved validation rules. |
| EMP-012 | Edit an existing employee record. | 1. Select an active employee. 2. Click Edit. 3. Change the first or last name. 4. Save the changes. | The updated information is saved and displayed correctly. |
| EMP-013 | Verify that the employee number cannot be changed during editing. | 1. Open an existing employee's Edit form. 2. Check the employee number field. 3. Attempt to change the identifier. | The employee number remains unchanged during editing, and the existing record retains its correct identity. |
| EMP-014 | Save an employee without a separation date. | 1. Open Add Employee. 2. Enter valid required information. 3. Leave Separation Date empty. 4. Save. | The employee is saved successfully because the separation date is optional. |
| EMP-015 | Enter invalid date information. | 1. Open the employee form. 2. Attempt to enter an invalid date through an appropriate test request. 3. Submit the record. | The system rejects invalid date values and does not save an invalid employee record. |
| EMP-016 | Verify employee information after refreshing the application. | 1. Add or edit an employee. 2. Save the changes. 3. Refresh the application. 4. Search for the affected employee. | The saved employee information remains available and consistent after refreshing. |

## 5. Employee Status, Soft Delete, and Restore Test Cases

| Test ID | Test Scenario | Test Steps | Expected Result |
|---|---|---|---|
| DEL-001 | Cancel an employee deletion. | 1. Open the Employee module. 2. Select an active employee. 3. Click Delete. 4. Cancel the confirmation prompt. | The employee remains active and no deletion is performed. |
| DEL-002 | Soft-delete an employee. | 1. Select an active test employee. 2. Click Delete. 3. Confirm the operation. | The employee is marked inactive and removed from the active employee list without permanent deletion. |
| DEL-003 | View inactive employee records. | 1. Sign in using an account with the required deletion or restoration permission. 2. Open Employees. 3. Select the Inactive filter. | Previously soft-deleted employee records are displayed correctly. |
| DEL-004 | View all employee records. | 1. Open Employees using an authorized account. 2. Select the All filter. | Both active and inactive employee records are displayed with the correct status. |
| DEL-005 | Restore a deleted employee. | 1. Open the Inactive employee list. 2. Select a deleted test employee. 3. Click Restore. | The employee becomes active again and appears in the active employee list. |
| DEL-006 | Verify restored employee information. | 1. Restore a previously deleted employee. 2. Open the employee record. 3. Review its information. | The employee's original information remains intact after restoration. |
| DEL-007 | Verify employee status after refreshing. | 1. Soft-delete or restore a test employee. 2. Refresh the application. 3. Review the active and inactive lists. | The employee's latest status remains consistent after refreshing. |
| DEL-008 | Verify employee deletion audit information. | 1. Soft-delete a test employee. 2. Review the available status and audit information. | The employee's deletion status and supported audit stamp are updated correctly. |

## 6. Employee Job History Test Cases

These test cases cover job history records associated with employees. Execute them only when the Job History functionality is available in the testing environment.

| Test ID | Test Scenario | Test Steps | Expected Result |
|---|---|---|---|
| JH-001 | View employee job history. | 1. Open Employees. 2. Select an active employee. 3. Click History. | The job history window opens and displays records associated with the selected employee. |
| JH-002 | Add a job history record using valid information. | 1. Open an employee's job history. 2. Click Add History. 3. Select a valid job and department. 4. Enter an effective date and nonnegative salary. 5. Save. | The job history record is saved and associated with the correct employee. |
| JH-003 | Add job history with required information missing. | 1. Open Add History. 2. Leave one or more required fields empty. 3. Attempt to save. | The system displays appropriate validation messages and prevents incomplete job history records. |
| JH-004 | Add job history with a negative salary. | 1. Open Add History. 2. Enter a negative salary. 3. Complete the remaining fields. 4. Save. | The system rejects the negative salary and does not save the invalid record. |
| JH-005 | Add job history using a valid zero salary. | 1. Open Add History. 2. Enter a salary of 0.00. 3. Complete all other required fields. 4. Save. | The system accepts the salary if the approved validation rule permits values greater than or equal to zero. |
| JH-006 | Add duplicate job history information. | 1. Open Add History. 2. Enter an existing employee, job code, and effective date combination. 3. Attempt to save. | The system prevents duplicate active job history entries with the same composite key. |
| JH-007 | Edit an existing job history record. | 1. Open an employee's job history. 2. Select an active entry. 3. Click Edit. 4. Change the salary or department. 5. Save. | The updated job history information is saved correctly. |
| JH-008 | Verify the effective date cannot be changed during editing. | 1. Open an existing job history entry for editing. 2. Check the effective date field. 3. Attempt to change it. | The existing effective date remains unchanged when editing the record. |
| JH-009 | Verify job and department selections. | 1. Open Add History. 2. Review the available job and department options. 3. Select valid records. | The form displays available active jobs and departments, and the selected references are saved correctly. |
| JH-010 | Soft-delete a job history record. | 1. Open an employee's job history. 2. Select an active history entry. 3. Click Delete. 4. Confirm the operation. | The selected history record is marked inactive without permanently removing the record. |
| JH-011 | Restore a deleted job history record. | 1. Open the inactive job history records using an authorized account. 2. Select a deleted entry. 3. Click Restore. | The job history entry becomes active and is displayed in the active history list. |
| JH-012 | Verify job history belongs to the correct employee. | 1. Open the history of one employee. 2. Review the displayed records. 3. Open another employee's history. | Each employee's job history contains only the records associated with that employee. |
| JH-013 | Verify job history after refreshing the application. | 1. Add or edit a job history record. 2. Save the changes. 3. Refresh the application. 4. Open the same employee's history. | The saved job history information remains consistent after refreshing. |

## 7. Permission and Access Control Test Cases

Use separate test accounts with known permission assignments. Verify both the interface and backend behavior.

The following permission identifiers should be checked against the actual project permission configuration:

| Permission | Purpose |
|---|---|
| `hr.empAdd` | Add employee records |
| `hr.empEdit` | Edit employee records |
| `hr.empDelete` | Delete and restore employee records |
| `hr.jhView` | View employee job history |
| `hr.jhAdd` | Add job history records |
| `hr.jhEdit` | Edit job history records |
| `hr.jhDelete` | Delete and restore job history records |

| Test ID | Test Scenario | Test Steps | Expected Result |
|---|---|---|---|
| ACC-001 | Add an employee with the required permission. | 1. Sign in using an account with `hr.empAdd`. 2. Open Employees. 3. Add an employee using valid information. | The authorized user can add an employee successfully. |
| ACC-002 | Attempt to add an employee without permission. | 1. Sign in using an account without `hr.empAdd`. 2. Attempt to access or submit the Add Employee action. | The system denies the operation and does not create an employee record. |
| ACC-003 | Edit an employee with the required permission. | 1. Sign in using an account with `hr.empEdit`. 2. Open an active employee. 3. Edit the record. | The authorized user can update the employee information. |
| ACC-004 | Attempt to edit an employee without permission. | 1. Sign in using an account without `hr.empEdit`. 2. Attempt to edit an employee through the interface or a direct request. | The system denies the operation and leaves the employee record unchanged. |
| ACC-005 | Delete an employee with the required permission. | 1. Sign in using an account with `hr.empDelete`. 2. Select an active test employee. 3. Delete the record. | The authorized user can soft-delete the employee. |
| ACC-006 | Attempt to delete an employee without permission. | 1. Sign in using an account without `hr.empDelete`. 2. Attempt to delete an employee through the interface or a direct request. | The system denies the operation and the employee remains unchanged. |
| ACC-007 | View job history with the required permission. | 1. Sign in using an account with `hr.jhView`. 2. Open an employee's History. | The authorized user can view the employee's job history. |
| ACC-008 | Attempt to view job history without permission. | 1. Sign in using an account without `hr.jhView`. 2. Attempt to open an employee's History. | The system prevents unauthorized access to the job history information. |
| ACC-009 | Add job history with the required permission. | 1. Sign in using an account with `hr.jhAdd`. 2. Open employee history. 3. Add a valid entry. | The authorized user can create the job history record. |
| ACC-010 | Attempt to add job history without permission. | 1. Sign in using an account without `hr.jhAdd`. 2. Attempt to submit a new job history record. | The system rejects the operation and does not create the record. |
| ACC-011 | Edit job history with the required permission. | 1. Sign in using an account with `hr.jhEdit`. 2. Open an existing history entry. 3. Update the information. | The authorized user can update the selected job history record. |
| ACC-012 | Attempt to edit job history without permission. | 1. Sign in using an account without `hr.jhEdit`. 2. Attempt to update an existing history entry. | The system denies the operation and leaves the record unchanged. |
| ACC-013 | Delete job history with the required permission. | 1. Sign in using an account with `hr.jhDelete`. 2. Select an active history entry. 3. Delete the record. | The authorized user can soft-delete the selected history record. |
| ACC-014 | Attempt to delete job history without permission. | 1. Sign in using an account without `hr.jhDelete`. 2. Attempt to delete an existing history entry. | The system denies the operation and preserves the existing record. |
| ACC-015 | Verify backend authorization for employee operations. | 1. Use an account without the required employee permission. 2. Attempt the corresponding database or API operation through an authorized testing method. 3. Review the response and database record. | Backend authorization prevents unauthorized modifications even when interface restrictions are bypassed. |
| ACC-016 | Verify backend authorization for job history operations. | 1. Use an account without the required job history permission. 2. Attempt a restricted job history operation through an appropriate direct request. 3. Review the result. | The backend rejects the unauthorized operation and preserves the existing data. |

## 8. Data Integrity and Audit Verification

The following checks should be performed during applicable employee test cases:

### Employee Data Integrity

- Employee numbers remain unique.
- Required employee information is not saved when missing.
- Gender values follow the supported M/F constraint.
- Employee dates are stored using valid date values.
- Optional separation dates can remain empty.
- Employee information remains consistent after editing.
- Soft-deleted employee records are retained according to the approved system design.
- Restored employees retain their original information.

### Job History Data Integrity

- Every job history record references an existing employee.
- Every job history record references a valid job.
- Every job history record references a valid department.
- Effective dates are required.
- Salary values cannot be negative.
- Duplicate composite-key records are rejected.
- Editing and deleting history entries do not unintentionally modify unrelated employee records.

### Audit Verification

Where supported by the application and database:

- Employee creation is recorded.
- Employee updates are recorded.
- Employee deletion is recorded.
- Employee restoration is recorded.
- Job history changes are recorded.
- Audit stamps reflect the appropriate operation.
- Existing audit records are not unintentionally modified or removed.

## 9. Test Execution Record

Record the actual outcome of each test case after execution.

Use the following status definitions:

| Status | Description |
|---|---|
| Passed | Actual result matches the expected result. |
| Failed | Actual result does not match the expected result. |
| Blocked | Testing cannot proceed because of a dependency or issue. |
| Not Run | Test has not yet been executed. |
| Not Applicable | The feature is not supported by the approved requirements or testing environment. |

### Employee Management Results

| Test ID | Actual Result | Status | Evidence / Bug Link |
|---|---|---|---|
| EMP-001 | Not yet executed | Not Run | — |
| EMP-002 | Not yet executed | Not Run | — |
| EMP-003 | Not yet executed | Not Run | — |
| EMP-004 | Not yet executed | Not Run | — |
| EMP-005 | Not yet executed | Not Run | — |
| EMP-006 | Not yet executed | Not Run | — |
| EMP-007 | Not yet executed | Not Run | — |
| EMP-008 | Not yet executed | Not Run | — |
| EMP-009 | Not yet executed | Not Run | — |
| EMP-010 | Not yet executed | Not Run | — |
| EMP-011 | Not yet executed | Not Run | — |
| EMP-012 | Not yet executed | Not Run | — |
| EMP-013 | Not yet executed | Not Run | — |
| EMP-014 | Not yet executed | Not Run | — |
| EMP-015 | Not yet executed | Not Run | — |
| EMP-016 | Not yet executed | Not Run | — |

### Employee Status Results

| Test ID | Actual Result | Status | Evidence / Bug Link |
|---|---|---|---|
| DEL-001 | Not yet executed | Not Run | — |
| DEL-002 | Not yet executed | Not Run | — |
| DEL-003 | Not yet executed | Not Run | — |
| DEL-004 | Not yet executed | Not Run | — |
| DEL-005 | Not yet executed | Not Run | — |
| DEL-006 | Not yet executed | Not Run | — |
| DEL-007 | Not yet executed | Not Run | — |
| DEL-008 | Not yet executed | Not Run | — |

### Employee Job History Results

| Test ID | Actual Result | Status | Evidence / Bug Link |
|---|---|---|---|
| JH-001 | Not yet executed | Not Run | — |
| JH-002 | Not yet executed | Not Run | — |
| JH-003 | Not yet executed | Not Run | — |
| JH-004 | Not yet executed | Not Run | — |
| JH-005 | Not yet executed | Not Run | — |
| JH-006 | Not yet executed | Not Run | — |
| JH-007 | Not yet executed | Not Run | — |
| JH-008 | Not yet executed | Not Run | — |
| JH-009 | Not yet executed | Not Run | — |
| JH-010 | Not yet executed | Not Run | — |
| JH-011 | Not yet executed | Not Run | — |
| JH-012 | Not yet executed | Not Run | — |
| JH-013 | Not yet executed | Not Run | — |

### Permission and Access Control Results

| Test ID | Actual Result | Status | Evidence / Bug Link |
|---|---|---|---|
| ACC-001 | Not yet executed | Not Run | — |
| ACC-002 | Not yet executed | Not Run | — |
| ACC-003 | Not yet executed | Not Run | — |
| ACC-004 | Not yet executed | Not Run | — |
| ACC-005 | Not yet executed | Not Run | — |
| ACC-006 | Not yet executed | Not Run | — |
| ACC-007 | Not yet executed | Not Run | — |
| ACC-008 | Not yet executed | Not Run | — |
| ACC-009 | Not yet executed | Not Run | — |
| ACC-010 | Not yet executed | Not Run | — |
| ACC-011 | Not yet executed | Not Run | — |
| ACC-012 | Not yet executed | Not Run | — |
| ACC-013 | Not yet executed | Not Run | — |
| ACC-014 | Not yet executed | Not Run | — |
| ACC-015 | Not yet executed | Not Run | — |
| ACC-016 | Not yet executed | Not Run | — |

## 10. Bug Reporting and Fix Retesting

For every failed test case, follow these steps:

1. Identify the failed test case ID.
2. Record the affected employee or job history operation.
3. Document the user account and permission configuration used.
4. Provide clear steps to reproduce the issue.
5. Record the expected result.
6. Record the actual result.
7. Attach screenshots, error messages, or other relevant evidence.
8. Identify the severity and priority of the issue.
9. Create a linked GitHub bug issue.
10. Coordinate with the responsible developer.
11. Retest the affected functionality after the fix is available.
12. Record the retest result.
13. Update the related test execution record.

### Bug Report Template

| Field | Description |
|---|---|
| Bug ID | GitHub issue number |
| Related Test Case | Failed test case ID |
| Bug Title | Short description of the problem |
| Module | Employee or Employee Job History |
| User Role | Account role and relevant permissions |
| Preconditions | Requirements before reproducing the issue |
| Steps to Reproduce | Exact steps that cause the problem |
| Expected Result | Correct system behavior |
| Actual Result | Observed incorrect behavior |
| Severity | Critical, High, Medium, or Low |
| Priority | Urgency of the fix |
| Evidence | Screenshot or supporting proof |
| Retest Result | Result after the fix is implemented |

### Retest Requirements

- Repeat the original failed test case.
- Confirm that the reported issue is resolved.
- Verify that the fix does not affect other employee operations.
- Check related permissions and data integrity.
- Update the test result after verification.
- Link the related bug issue and pull request when available.

## 11. Testing Summary

Complete the summary after the applicable test cases have been executed.

| Metric | Result |
|---|---|
| Total Employee Management Test Cases | 16 |
| Total Employee Status Test Cases | 8 |
| Total Job History Test Cases | 13 |
| Total Permission Test Cases | 16 |
| Total Test Cases | 53 |
| Passed | To be updated |
| Failed | To be updated |
| Blocked | To be updated |
| Not Run | To be updated |
| Not Applicable | To be updated |
| Identified Bugs | To be updated |
| Verified Fixes | To be updated |
| Remaining Issues | To be updated |

### Required Evidence

The following evidence should be collected when executing the tests:

- Employee list showing available records.
- Employee creation form and successful save.
- Employee editing results.
- Required-field and duplicate validation messages.
- Employee search results.
- Active and inactive employee lists.
- Employee restoration results.
- Employee job history records.
- Job history creation and editing results.
- Permission restriction results.
- Backend authorization responses.
- Screenshots of failed test cases.
- Retest evidence after fixes.

Do not mark a test as Passed without actually executing it and verifying its expected result.

## 12. Conclusion

The Employee module must be verified to ensure that employee records can be viewed, searched, created, edited, and managed correctly.

Testing must also confirm that employee information follows the required field constraints, duplicate employee numbers are prevented, and optional separation dates are handled correctly.

Employee job history must maintain valid relationships between employees, jobs, and departments. Salary validation, effective dates, soft deletion, and restoration must also follow the approved project requirements.

Permission enforcement must be consistent across the user interface and backend. Unauthorized users must not be able to perform restricted employee or job history operations through direct requests.

The task will be considered fully tested only after the applicable test cases have been executed, results have been recorded, failures have been reported, fixes have been retested, and the required evidence has been documented.

## 13. Completion Notes

- **GitHub Issue:** [#102 — S3-TST-02 — Test cases: employee](https://github.com/nikkobrycedua-maker/Hope-Inc.-/issues/102)
- **Role:** Tester
- **Sprint:** 3 (Week 5)
- **Due:** Sprint Day 5
- **Branch:** `test/s3-tst-02`
- **Deliverable:** `docs/Tester/S3-TST-02-Employee-Test-Cases.md`
- **Pull Request:** To be added after creation.
- **Test/Evidence:** To be updated after execution.
- **Blockers/Follow-up Issues:** To be updated if identified.

### Acceptance Criteria Checklist

- [x] Employee test scenarios and expected results are documented.
- [x] Preconditions and safe sample test data are provided.
- [x] Employee management test cases are prepared.
- [x] Employee status, soft-delete, and restoration scenarios are included.
- [x] Employee job history scenarios are included.
- [x] Permission and backend authorization scenarios are included.
- [x] Test execution recording tables are provided.
- [x] Bug reporting and retesting procedures are documented.
- [ ] Applicable test cases have been executed and actual results recorded.
- [ ] Failed cases have been reported and fixes retested where applicable.
- [ ] Required evidence has been attached or referenced.
- [ ] Pull request has been reviewed and approved.
- [ ] Pull request link has been recorded in the GitHub issue.
