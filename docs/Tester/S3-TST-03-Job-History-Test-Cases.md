# S3-TST-03 — Job History Test Cases (Effective Date and Salary)

## 1. Objective

Verify that the Hope Inc. ERP system correctly records, validates, displays, and maintains employee job history, particularly changes involving effective dates and salary information.

Testing must confirm that job history records are accurate, properly associated with employees, and protected by the system's access permissions.

## 2. Scope

The test cases cover:

- Viewing an employee's job history.
- Identifying current, previous, upcoming, and inactive job-history records by effective date.
- Adding a job history record.
- Recording job titles, departments, and other supported job details.
- Validating effective dates.
- Recording salary information and salary changes.
- Maintaining the correct chronological order of history records.
- Preventing invalid or conflicting records where required by approved project rules.
- Editing or correcting existing records, if supported.
- Access control and protection of salary information.

**Important:** Follow the Student Guide and approved project decisions for the actual fields, business rules, and permissions. Do not assume that an optional feature is implemented. Mark unsupported or unconfirmed scenarios as Blocked or Not Applicable and explain why.

## 3. Preconditions

1. The application is running in the designated test environment.
2. A tester account with the required permissions is available.
3. At least one employee record exists.
4. The employee has an existing job assignment or job history, if required by the application.
5. Test accounts with different permission levels are available where applicable.
6. Safe sample salary and employee information is used. Do not use real confidential employee information.
7. The tester has reviewed the approved requirements for effective dates, salary updates, and job history.

## 4. Sample Test Data

Use only the fields supported by the application.

| Field | Sample Value |
|---|---|
| Employee | Test Employee 001 |
| Employee ID | EMP-TEST-001 |
| Current Job Title | Staff |
| New Job Title | Senior Staff |
| Current Department | Administration |
| New Department | Human Resources |
| Previous Salary | 20,000 |
| New Salary | 25,000 |
| Effective Date | 2026-12-01 |
| Second Effective Date | 2026-12-15 |

All sample information is for testing only. Adjust the values to match the application's accepted formats and validation rules.

## 5. Test Cases

### A. Job History Viewing

| Test ID | Scenario | Steps | Expected Result |
|---|---|---|---|
| JH-001 | View employee job history | Open an employee record and navigate to job history. | The system displays the employee's available job history records. |
| JH-002 | Verify job history details | Open an existing history record. | The displayed job details match the saved record. |
| JH-003 | Verify effective date display | Review the effective date of an existing record. | The effective date is displayed in the correct format and matches the saved value. |
| JH-004 | Verify salary history display | Open job history containing salary information using an authorized account. | Salary information is displayed accurately to authorized users. |
| JH-005 | View employee with no history | Open an employee record that has no job history, if such a record is allowed. | The system displays an appropriate empty state without errors. |

### B. Adding Job History Records

| Test ID | Scenario | Steps | Expected Result |
|---|---|---|---|
| JH-006 | Add a valid job history record | Open an employee's job history, enter valid job details and save. | The system saves the new job history record successfully. |
| JH-007 | Verify employee association | Add a history record for a selected employee and reopen that employee's record. | The new history record is associated with the correct employee. |
| JH-008 | Add a record with a new job title | Enter a valid new job title and save the record. | The system saves and displays the new job title correctly. |
| JH-009 | Add a record with a department change | Enter a supported department change and save. | The system records the correct department information. |
| JH-010 | Submit without required job details | Leave required fields empty and attempt to save. | The system prevents submission and identifies the missing required fields. |

### C. Effective Date Validation

| Test ID | Scenario | Steps | Expected Result |
|---|---|---|---|
| JH-011 | Save a valid effective date | Enter a valid effective date and save the record. | The system accepts and stores the effective date correctly. |
| JH-012 | Submit without an effective date | Leave the effective date blank and attempt to save. | The system applies the required-field validation if the date is mandatory. |
| JH-013 | Enter an invalid date format | Enter a date using an unsupported format. | The system rejects the invalid format or requests a valid date. |
| JH-014 | Enter an impossible calendar date | Enter an invalid calendar date, such as February 30. | The system rejects the invalid date. |
| JH-015 | Enter an effective date earlier than an existing record | Add a record with an earlier effective date. | The system applies the approved date-ordering rules and does not incorrectly alter the employee's history. |
| JH-016 | Enter a future effective date | Add a record with a future effective date. | The system handles the date according to the approved rules for future-dated job changes. |
| JH-017 | Add records with different effective dates | Add multiple valid records with different effective dates. | The records are retained and displayed in the correct chronological order. |
| JH-018 | Add a duplicate effective date | Attempt to add another record with an effective date already used for the same employee. | The system applies the approved duplicate-date rule and prevents unintended duplicate history. |

### D. Salary History Validation

| Test ID | Scenario | Steps | Expected Result |
|---|---|---|---|
| JH-019 | Record a valid salary | Enter a valid salary amount and save the job history record. | The salary is saved and displayed correctly to authorized users. |
| JH-020 | Update an employee's salary | Add a valid salary change with an effective date. | The system records the new salary and its effective date. |
| JH-021 | Verify previous salary history | Review the employee's history after a salary change. | The previous salary record remains available according to the approved history rules. |
| JH-022 | Submit without a required salary | Leave the salary field blank and attempt to save. | The system applies the required-field rule if salary is mandatory. |
| JH-023 | Enter a negative salary | Enter a negative salary amount. | The system rejects the invalid salary value. |
| JH-024 | Enter non-numeric salary characters | Enter letters or unsupported characters in the salary field. | The system rejects invalid input or displays a validation message. |
| JH-025 | Enter zero salary | Enter zero as the salary amount. | The system accepts or rejects the value according to the approved salary rules. |
| JH-026 | Enter an unusually high salary | Enter a salary amount beyond the normal test range. | The system applies any approved salary limits and handles the value without errors. |
| JH-027 | Verify salary and effective date association | Save a salary change with a specific effective date and review the record. | The salary change is associated with the correct effective date. |

### E. History Accuracy and Record Management

| Test ID | Scenario | Steps | Expected Result |
|---|---|---|---|
| JH-028 | Verify chronological history | Open an employee with multiple job history records. | Records appear in the order defined by the application requirements. |
| JH-029 | Verify history after page refresh | Save a job history record, refresh the page, and reopen the record. | The saved information remains accurate and available. |
| JH-030 | Verify history after navigating away | Save a record, navigate to another page, and return to job history. | The saved record remains available. |
| JH-031 | Edit an existing history record | Modify an existing record using an authorized account, if editing is supported. | The system saves the permitted changes correctly. |
| JH-032 | Verify history after an edit | Reopen the edited record. | The displayed information reflects the saved changes without unrelated records being altered. |
| JH-033 | Attempt to create conflicting job history | Add records with overlapping or conflicting effective periods, if the application supports period-based assignments. | The system applies the approved conflict-prevention rules. |
| JH-040 | Verify assignment status by effective date | Create or review an employee with a previous assignment, a current assignment, a future-dated assignment, and a soft-deleted record. | The latest non-deleted assignment effective today is Current; older non-deleted assignments are Previous; future assignments are Upcoming; soft-deleted records are Inactive. |

### F. Access Control and Data Protection

| Test ID | Scenario | Steps | Expected Result |
|---|---|---|---|
| JH-034 | Authorized user views job history | Sign in using an account with job history viewing permission. | The user can access permitted job history information. |
| JH-035 | Unauthorized user views job history | Sign in using an account without the required permission and attempt to access job history. | Access is denied according to the permission rules. |
| JH-036 | Authorized user adds job history | Sign in using an account with the required add permission and create a record. | The system permits the authorized action. |
| JH-037 | Unauthorized user adds job history | Sign in using an account without add permission and attempt to create a record. | The system prevents the unauthorized action. |
| JH-038 | Salary information visibility | Access salary history using accounts with different permission levels. | Salary information is visible only to roles authorized by the approved permission rules. |
| JH-039 | Unauthorized salary modification | Attempt to modify salary information using an account without the required permission. | The system blocks the modification, including requests made outside the normal user interface. |

## 6. Test Execution Record

Record the actual result of each test after execution. Do not mark a test as Passed unless it has been performed and its expected result has been verified.

| Test ID | Actual Result / Evidence | Status | Tester / Date |
|---|---|---|---|
| JH-001 |  | Not Run |  |
| JH-002 |  | Not Run |  |
| JH-003 |  | Not Run |  |
| JH-004 |  | Not Run |  |
| JH-005 |  | Not Run |  |
| JH-006 |  | Not Run |  |
| JH-007 |  | Not Run |  |
| JH-008 |  | Not Run |  |
| JH-009 |  | Not Run |  |
| JH-010 |  | Not Run |  |
| JH-011 |  | Not Run |  |
| JH-012 |  | Not Run |  |
| JH-013 |  | Not Run |  |
| JH-014 |  | Not Run |  |
| JH-015 |  | Not Run |  |
| JH-016 |  | Not Run |  |
| JH-017 |  | Not Run |  |
| JH-018 |  | Not Run |  |
| JH-019 |  | Not Run |  |
| JH-020 |  | Not Run |  |
| JH-021 |  | Not Run |  |
| JH-022 |  | Not Run |  |
| JH-023 |  | Not Run |  |
| JH-024 |  | Not Run |  |
| JH-025 |  | Not Run |  |
| JH-026 |  | Not Run |  |
| JH-027 |  | Not Run |  |
| JH-028 |  | Not Run |  |
| JH-029 |  | Not Run |  |
| JH-030 |  | Not Run |  |
| JH-031 |  | Not Run |  |
| JH-032 |  | Not Run |  |
| JH-033 |  | Not Run |  |
| JH-034 |  | Not Run |  |
| JH-035 |  | Not Run |  |
| JH-036 |  | Not Run |  |
| JH-037 |  | Not Run |  |
| JH-038 |  | Not Run |  |
| JH-039 |  | Not Run |  |

### Status Definitions

- **Passed:** Actual result matches the expected result.
- **Failed:** Actual result does not match the expected result.
- **Blocked:** Testing cannot proceed because of an environment, access, dependency, or requirement issue.
- **Not Run:** Test has not yet been executed.
- **Not Applicable:** The scenario is not supported or does not apply under the approved requirements. Include a reason.

## 7. Bug Reporting and Retesting

For every failed test:

1. Record the test ID and the affected feature.
2. Provide clear steps to reproduce the issue.
3. Include the expected result and actual result.
4. Attach screenshots or other relevant evidence.
5. Record the environment and test account role used.
6. Create a linked GitHub bug issue.
7. Retest the affected scenario after the fix is available.
8. Perform related regression tests to check that existing job history and salary records remain correct.

Do not include real employee salary information, passwords, access tokens, or other confidential data in bug reports or screenshots.

## 8. Test Summary

Complete this section after testing.

| Metric | Result |
|---|---:|
| Total Test Cases | 40 |
| Passed |  |
| Failed |  |
| Blocked |  |
| Not Run |  |
| Not Applicable |  |
| Linked Bug Issues |  |

### Key Findings

- **Job history viewing and recording:**
- **Effective date validation:**
- **Salary validation and history:**
- **Record accuracy and chronological order:**
- **Access control and data protection:**
- **Outstanding issues or blockers:**

## 9. Completion Checklist

- [ ] Reviewed the Student Guide and approved job history requirements.
- [ ] Confirmed the actual application fields and validation rules.
- [ ] Prepared safe test data.
- [ ] Reviewed all documented test cases.
- [ ] Executed applicable test cases.
- [ ] Recorded actual results and evidence.
- [ ] Created linked bug issues for confirmed failures.
- [ ] Retested fixes and performed relevant regression testing.
- [ ] Completed the test summary.
- [ ] Submitted the document for review.
- [ ] Recorded the approved pull request link.

## 10. Conclusion

This document provides test coverage for employee job history, with emphasis on effective dates, salary changes, record accuracy, and access permissions.

Testing results must be completed using the designated environment and approved project requirements. Any unsupported feature, failed test, or unresolved issue must be clearly documented before the task is considered complete.