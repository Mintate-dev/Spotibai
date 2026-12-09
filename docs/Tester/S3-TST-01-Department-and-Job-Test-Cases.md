# S3-TST-01 — Test Cases: Department and Job

## 1. Objective

Verify that the Department and Job modules in the Hope Inc. ERP system work correctly. Testing will cover viewing, creating, editing, searching, input validation, and access permissions based on the approved project requirements.

## 2. Scope

The test cases cover:

- Viewing department and job records.
- Adding new departments and jobs.
- Editing existing records.
- Searching and filtering records, where supported.
- Required-field and invalid-input validation.
- Department and job relationships, where applicable.
- Duplicate record handling.
- Access control and unauthorized actions.

Only test features that are included in the approved requirements and available in the test environment.

## 3. Preconditions and Test Data

Before testing:

1. Use the designated test environment.
2. Prepare authorized test accounts with the required roles.
3. Ensure test data does not affect production records.
4. Prepare sample department and job records.
5. Confirm the expected fields and validation rules using the Student Guide and approved project decisions.

Suggested sample data:

| Data | Sample value |
|---|---|
| Department name | Information Technology |
| Department description | Handles IT systems and technical support |
| Job title | IT Support Specialist |
| Job description | Provides technical assistance |
| Second department | Human Resources |
| Second job title | HR Assistant |

Adjust sample values to match the actual fields supported by the application.

## 4. Department Test Cases

| Test ID | Scenario | Expected Result |
|---|---|---|
| DEP-001 | Open the Department module. | Department page loads successfully. |
| DEP-002 | View the department list. | Existing departments are displayed correctly. |
| DEP-003 | Add a department with valid information. | Department is saved and appears in the list. |
| DEP-004 | Submit the department form with required fields empty. | Required-field validation is displayed and the record is not saved. |
| DEP-005 | Add a department using an existing department name. | Duplicate handling follows the approved validation rules. |
| DEP-006 | Edit an existing department. | Updated information is saved and displayed correctly. |
| DEP-007 | Search for an existing department. | The matching department is returned. |
| DEP-008 | Search using a nonexistent department name. | An appropriate empty result or message is displayed. |
| DEP-009 | Enter invalid or excessively long values. | Invalid input is rejected or handled according to field validation rules. |
| DEP-010 | Refresh the department list after saving changes. | Saved changes remain consistent. |

## 5. Job Test Cases

| Test ID | Scenario | Expected Result |
|---|---|---|
| JOB-001 | Open the Job module. | Job page loads successfully. |
| JOB-002 | View the job list. | Existing job records are displayed correctly. |
| JOB-003 | Add a job with valid information. | Job record is saved successfully. |
| JOB-004 | Submit the job form with required fields empty. | Required-field validation is displayed and the record is not saved. |
| JOB-005 | Add a job using an existing job title. | Duplicate handling follows the approved validation rules. |
| JOB-006 | Edit an existing job. | Updated job information is saved correctly. |
| JOB-007 | Search for an existing job title. | The matching job record is returned. |
| JOB-008 | Search using a nonexistent job title. | An appropriate empty result or message is displayed. |
| JOB-009 | Enter invalid or excessively long values. | Invalid input is rejected or handled according to field validation rules. |
| JOB-010 | Refresh the job list after saving changes. | Saved changes remain consistent. |

## 6. Department and Job Relationship Tests

Perform these tests only if the application supports a department-to-job relationship.

| Test ID | Scenario | Expected Result |
|---|---|---|
| REL-001 | Create or assign a job to a valid department. | The job is associated with the selected department. |
| REL-002 | View a job's department information. | The correct department is displayed. |
| REL-003 | Attempt to assign a job to a nonexistent or invalid department. | The system prevents the invalid association. |
| REL-004 | Change the department assigned to a job. | The updated relationship is saved correctly. |
| REL-005 | Refresh the relevant records after changing an assignment. | The updated relationship remains consistent. |

## 7. Permission and Access Control Tests

| Test ID | Scenario | Expected Result |
|---|---|---|
| ACC-001 | Open the Department module using an authorized account. | Access follows the account's assigned permissions. |
| ACC-002 | Open the Job module using an authorized account. | Access follows the account's assigned permissions. |
| ACC-003 | Attempt to add a department without the required permission. | The action is denied. |
| ACC-004 | Attempt to edit a job without the required permission. | The action is denied. |
| ACC-005 | Attempt a restricted action directly through a request or endpoint. | Server-side authorization prevents unauthorized changes. |

## 8. Test Execution Record

Record the actual outcome of every executed test case.

| Test ID | Actual Result | Status | Evidence / Bug Link |
|---|---|---|---|
| DEP-001 | Not yet executed | Not Run | — |
| DEP-002 | Not yet executed | Not Run | — |
| DEP-003 | Not yet executed | Not Run | — |
| DEP-004 | Not yet executed | Not Run | — |
| DEP-005 | Not yet executed | Not Run | — |
| DEP-006 | Not yet executed | Not Run | — |
| DEP-007 | Not yet executed | Not Run | — |
| DEP-008 | Not yet executed | Not Run | — |
| DEP-009 | Not yet executed | Not Run | — |
| DEP-010 | Not yet executed | Not Run | — |
| JOB-001 | Not yet executed | Not Run | — |
| JOB-002 | Not yet executed | Not Run | — |
| JOB-003 | Not yet executed | Not Run | — |
| JOB-004 | Not yet executed | Not Run | — |
| JOB-005 | Not yet executed | Not Run | — |
| JOB-006 | Not yet executed | Not Run | — |
| JOB-007 | Not yet executed | Not Run | — |
| JOB-008 | Not yet executed | Not Run | — |
| JOB-009 | Not yet executed | Not Run | — |
| JOB-010 | Not yet executed | Not Run | — |
| REL-001 | Not yet executed | Not Run | — |
| REL-002 | Not yet executed | Not Run | — |
| REL-003 | Not yet executed | Not Run | — |
| REL-004 | Not yet executed | Not Run | — |
| REL-005 | Not yet executed | Not Run | — |
| ACC-001 | Not yet executed | Not Run | — |
| ACC-002 | Not yet executed | Not Run | — |
| ACC-003 | Not yet executed | Not Run | — |
| ACC-004 | Not yet executed | Not Run | — |
| ACC-005 | Not yet executed | Not Run | — |

### Status Definitions

- **Passed:** Actual result matches the expected result.
- **Failed:** Actual result does not match the expected result.
- **Blocked:** Testing cannot proceed because of an issue or dependency.
- **Not Run:** Test has not been executed.

## 9. Bug Reporting and Retesting

For every failed test:

1. Record the affected test ID.
2. Provide clear reproduction steps.
3. Include the expected and actual results.
4. Attach screenshots or other relevant evidence.
5. Create a linked GitHub bug issue.
6. Retest the issue after the fix is available.
7. Record the retest result and reference the related issue.

## 10. Test Summary

Complete this section after executing the test cases.

| Metric | Result |
|---|---|
| Total test cases | 30 |
| Passed | To be updated |
| Failed | To be updated |
| Blocked | To be updated |
| Not Run | To be updated |
| Linked bug reports | To be updated |

## 11. Conclusion

The Department and Job modules must be verified against the approved Hope Inc. ERP requirements. Testing should confirm that records can be viewed and managed correctly, validation rules are enforced, department-job relationships remain accurate where supported, and restricted actions are protected by proper permissions.

Final completion should be recorded only after the applicable test cases have been executed and their results and evidence have been documented.