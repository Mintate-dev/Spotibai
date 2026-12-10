# S3-TST-06 — Bug Reports and Fix Verification

**GitHub Issue:** [#125 — S3-TST-06 — Bug reports and fix verification](https://github.com/nikkobrycedua-maker/Hope-Inc.-/issues/125)  
**Project:** Hope Inc. ERP  
**Sprint:** Sprint 3 (Week 6)  
**Role:** Tester  
**Task Type:** Bug Reporting and Fix Verification  
**Branch:** `test/s3-tst-06`  
**Execution Status:** Not Run

---

## 1. Objective

This document establishes the process for identifying, reporting, tracking, retesting, and verifying software defects in the Hope Inc. ERP system.

The objective is to ensure that every reported defect contains sufficient information for developers to reproduce and investigate the problem. After a fix is provided, the tester must repeat the original test steps, verify the expected behavior, and check related functionality for possible regressions.

This task covers the bug reporting and fix verification workflow across the application features developed during Sprints 1, 2, and 3.

The testing process aims to:

- Identify unexpected application behavior.
- Compare actual results with expected results.
- Prepare clear and reproducible bug reports.
- Assign severity and priority based on impact and urgency.
- Attach appropriate screenshots, logs, or other evidence.
- Link defects to their affected modules and test cases.
- Coordinate with developers or responsible team members.
- Retest fixes using the same reproduction steps.
- Perform regression checks on related functionality.
- Record the final verification result accurately.

## 2. Scope

### 2.1 Sprint 1 — Authentication and User Management

Defect reporting and verification may cover:

- User registration and validation.
- Login and logout.
- Password reset and token validation.
- Account approval and account status.
- User creation and editing.
- Blocking and unblocking accounts.
- Role assignment.
- Superadmin and Admin restrictions.
- Dashboard access and navigation.
- Role-based permissions.

### 2.2 Sprint 2 — Customer and Product Management

Defect reporting and verification may cover:

- Customer creation, viewing, editing, and searching.
- Customer input validation.
- Product creation, viewing, editing, and searching.
- Product price updates.
- Product price history.
- Soft deletion and restoration.
- Customer and Product permissions.
- Backend authorization and data consistency.

### 2.3 Sprint 3 — HR and Employee Management

Defect reporting and verification may cover:

- Department and Job management.
- Employee creation and editing.
- Employee information validation.
- Job history records.
- Effective dates and salary values.
- Salary visibility.
- HR per-right permissions.
- Job history view, add, edit, and delete permissions.
- Direct URL and backend access restrictions.

### 2.4 Out of Scope

- Implementing application fixes as part of the tester's documentation task.
- Changing production records to reproduce defects.
- Using real customer or employee information as test data.
- Marking defects as fixed without actual verification.
- Closing issues solely because a developer submitted a pull request.

## 3. Test Environment and Preconditions

All defect reproduction and fix verification must use the designated test environment.

### 3.1 Environment Requirements

| Item | Requirement |
|---|---|
| Application | Hope Inc. ERP |
| Environment | Isolated Test Environment |
| Application Build | Record the tested commit or build |
| Browser | Record browser and version |
| Operating System | Record operating system |
| Database | Designated Test Database |
| Test Accounts | Approved test accounts |
| Test Data | Synthetic test records |
| Evidence Storage | Linked GitHub issue or approved project location |
| Tester | Record the responsible tester |
| Execution Date | Record the actual execution date |

### 3.2 Preconditions

Before reproducing or verifying a defect:

1. Confirm that the application is running in the designated test environment.
2. Identify the application build or commit being tested.
3. Review the original requirement or approved project decision.
4. Identify the affected module and functionality.
5. Prepare the required synthetic test records.
6. Confirm the test account's role, status, and relevant permissions.
7. Review the existing bug report, if available.
8. Confirm that the defect can be investigated without changing production data.
9. Prepare an appropriate method for capturing sanitized evidence.

Do not use production credentials, production records, or real personal information.

## 4. Bug Report Requirements

Create a separate GitHub issue for each independently reproducible defect.

Every report must provide enough information for another team member to understand the problem and reproduce it.

### 4.1 Required Bug Report Fields

| Field | Description |
|---|---|
| Bug ID | Unique identifier or GitHub issue number |
| Bug Title | Short and descriptive defect title |
| Module | Affected ERP module or feature |
| Environment | Test environment, application build, browser, and OS |
| Preconditions | Required account role, status, permissions, and test data |
| Steps to Reproduce | Numbered steps that trigger the defect |
| Expected Result | Correct behavior according to requirements |
| Actual Result | Behavior observed during testing |
| Severity | Impact of the defect |
| Priority | Urgency of resolving the defect |
| Evidence | Screenshot, recording, logs, or other supporting details |
| Related Test Case | Test case that identified the defect |
| Related Issue or PR | Related GitHub issue or candidate fix pull request |
| Assigned Owner | Responsible developer or team member |
| Status | Current issue or verification status |

### 4.2 Bug Title Format

Use a clear title that identifies the affected module and unexpected behavior.

Suggested format:

`[Module] Short description of the observed defect`

Examples:

- `[Authentication] Login accepts an inactive test account`
- `[User Management] Admin can access a restricted Superadmin action`
- `[Customer] Customer record is not updated after saving`
- `[Product] Price history does not display the latest update`
- `[HR] User without job history permission can access job history`
- `[Employee] Invalid employee information is accepted`

These are examples of title formatting, not confirmed application defects.

## 5. Severity and Priority Classification

### 5.1 Severity

Severity describes the impact of a defect on the application or its users.

| Severity | Description | Example |
|---|---|---|
| Critical | Major system failure, serious security exposure, or loss of essential functionality. | Unauthorized access to protected business information. |
| High | Important functionality is broken and significantly affects normal operations. | Users cannot save important employee or customer records. |
| Medium | A feature has a problem, but a workaround may exist. | A search or filtering function returns incorrect results. |
| Low | Minor visual, wording, or usability issue. | Incorrect label, spacing, or non-critical display issue. |

### 5.2 Priority

Priority describes how urgently a defect should be addressed.

| Priority | Description |
|---|---|
| P1 — Urgent | Requires immediate attention because of serious operational or security impact. |
| P2 — High | Should be resolved as soon as possible because an important workflow is affected. |
| P3 — Medium | Should be addressed in the normal development schedule. |
| P4 — Low | Can be scheduled after higher-impact defects. |

Severity and priority must be assessed separately. A low-severity visual issue may still receive a higher priority when it affects an important deadline or user workflow.

The final classification should follow the team's approved defect-management decisions.

## 6. Bug Reporting Test Cases

All cases below are planned test procedures. Their statuses must be updated after actual execution.

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| BUG-001 | Identify unexpected application behavior | An application feature is available for testing | 1. Execute the assigned workflow. 2. Compare actual behavior with the requirement. 3. Record any unexpected result. | The unexpected behavior is identified and documented clearly. | Not Recorded | Not Run |
| BUG-002 | Prepare a descriptive bug title | A defect has been identified | 1. Identify the affected module. 2. Summarize the observed behavior. 3. Prepare a title using the approved format. | The title identifies the affected module and defect without unnecessary details. | Not Recorded | Not Run |
| BUG-003 | Record reproduction preconditions | A defect has been identified | 1. Identify the required account role and status. 2. Record relevant permissions. 3. Identify required test data. | Preconditions are complete and allow another tester to prepare the same scenario. | Not Recorded | Not Run |
| BUG-004 | Record numbered reproduction steps | A defect can be reproduced | 1. Repeat the workflow. 2. Write each action in order. 3. Have another tester review the steps where possible. | The steps are clear, ordered, and sufficient to reproduce the problem. | Not Recorded | Not Run |
| BUG-005 | Record expected and actual results | A defect has been observed | 1. Review the approved requirement. 2. Write the expected result. 3. Describe the actual result. | Expected and actual results are specific and clearly distinguishable. | Not Recorded | Not Run |
| BUG-006 | Assign defect severity | A defect report is available | 1. Assess the effect on users and application operations. 2. Check whether security or data integrity is affected. 3. Assign a severity. | Severity reflects the actual impact of the defect. | Not Recorded | Not Run |
| BUG-007 | Assign defect priority | A defect report is available | 1. Review operational impact. 2. Consider affected workflows and urgency. 3. Assign a priority. | Priority reflects the urgency of resolving the defect. | Not Recorded | Not Run |
| BUG-008 | Attach supporting evidence | A defect has been reproduced | 1. Capture a screenshot or relevant error output. 2. Remove sensitive information. 3. Attach the sanitized evidence. | Evidence supports the reported behavior without exposing sensitive information. | Not Recorded | Not Run |
| BUG-009 | Link a defect to its test case | A defect was identified during a test | 1. Record the test case ID. 2. Add the related issue reference. 3. Verify the relationship. | The defect can be traced to the test case that identified it. | Not Recorded | Not Run |
| BUG-010 | Report a defect that occurs inconsistently | A defect occurs intermittently | 1. Repeat the workflow several times. 2. Record successful and unsuccessful attempts. 3. Document relevant conditions. | The report includes reproduction frequency and conditions without claiming consistent reproduction. | Not Recorded | Not Run |
| BUG-011 | Review an existing bug report | A GitHub bug issue exists | 1. Open the issue. 2. Review its title, preconditions, steps, results, severity, and evidence. 3. Identify missing details. | The report is sufficiently complete or missing information is requested. | Not Recorded | Not Run |
| BUG-012 | Check a duplicate defect report | A similar defect report exists | 1. Search existing issues. 2. Compare affected functionality and reproduction steps. 3. Determine whether the report describes the same defect. | Duplicate reports are linked to the existing issue instead of creating unnecessary duplicate work. | Not Recorded | Not Run |
| BUG-013 | Verify evidence contains no secrets | A screenshot or log is prepared | 1. Inspect the evidence. 2. Check for passwords, tokens, keys, and personal information. 3. Remove or redact sensitive content. | Only sanitized evidence is attached to the issue. | Not Recorded | Not Run |
| BUG-014 | Update the defect report after investigation | A defect issue is under investigation | 1. Review new findings. 2. Add relevant reproduction details. 3. Update the issue with the new evidence or status. | The issue accurately reflects the latest investigation results. | Not Recorded | Not Run |

## 7. Fix Verification Test Cases

A fix must be available in the designated test environment before verification begins.

The tester must repeat the original reproduction steps and compare the result with the expected behavior recorded in the bug issue.

| Test ID | Test Scenario | Preconditions | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| FIX-001 | Verify a candidate fix is available | A developer has provided a candidate fix | 1. Identify the linked pull request or commit. 2. Confirm it is included in the test build. 3. Record the build reference. | The candidate fix can be identified and tested in the designated environment. | Not Recorded | Not Run |
| FIX-002 | Reproduce the original defect before retesting | Original bug report and affected build are available | 1. Review the original preconditions. 2. Repeat the reproduction steps on the reported build when available. 3. Record the result. | The original defect is reproduced or its non-reproduction is documented accurately. | Not Recorded | Not Run |
| FIX-003 | Repeat the original steps after the fix | Candidate fix is deployed to the test environment | 1. Use equivalent synthetic data. 2. Repeat the original steps. 3. Observe the system response. | The original defect no longer occurs and the expected behavior is observed. | Not Recorded | Not Run |
| FIX-004 | Verify valid input after the fix | Affected form or workflow is available | 1. Enter valid test data. 2. Submit the operation. 3. Inspect the saved result. | Valid input is processed correctly. | Not Recorded | Not Run |
| FIX-005 | Verify invalid input after the fix | Affected form or workflow is available | 1. Enter invalid or incomplete test data. 2. Submit the operation. 3. Inspect validation behavior. | Existing validation rules remain functional and invalid data is rejected appropriately. | Not Recorded | Not Run |
| FIX-006 | Verify authorization after the fix | Affected feature has permission restrictions | 1. Test with an authorized account. 2. Test with an unauthorized account. 3. Compare the results. | Authorized access works and unauthorized access remains blocked. | Not Recorded | Not Run |
| FIX-007 | Verify data integrity after the fix | Affected feature changes application data | 1. Execute the corrected workflow. 2. Refresh the page. 3. Inspect the affected test record. | Data is saved accurately without unintended changes or loss. | Not Recorded | Not Run |
| FIX-008 | Check related functionality after the fix | Candidate fix is available | 1. Identify related features. 2. Execute their relevant test cases. 3. Compare the results. | The fix does not introduce failures in related functionality. | Not Recorded | Not Run |
| FIX-009 | Verify a fix that does not resolve the defect | A candidate fix is available | 1. Deploy the candidate build. 2. Repeat the original reproduction steps. 3. Record the remaining failure. | The issue is marked Failed Retest and returned for further investigation. | Not Recorded | Not Run |
| FIX-010 | Verify a fix that introduces a new defect | Candidate fix is available | 1. Execute the original test. 2. Execute related workflows. 3. Identify any newly introduced failure. | The new failure is documented and linked to the candidate fix. | Not Recorded | Not Run |
| FIX-011 | Verify a previously resolved defect | A defect was previously marked Fixed | 1. Repeat the original test. 2. Check the affected workflow again. 3. Record the result. | The defect does not reappear. | Not Recorded | Not Run |
| FIX-012 | Record the final verification result | Fix verification has been completed | 1. Record the tested build. 2. Record expected and actual results. 3. Attach evidence. 4. Update the linked issue. | The issue contains an accurate and traceable verification result. | Not Recorded | Not Run |
| FIX-013 | Verify an unavailable candidate fix | A bug report exists but no test build includes the fix | 1. Check the linked pull request or commit. 2. Confirm the fix is unavailable in the test environment. 3. Record the dependency. | Verification is marked Blocked or Not Run rather than Passed. | Not Recorded | Not Run |
| FIX-014 | Verify a defect that cannot be reproduced | A defect report is available | 1. Confirm the recorded environment. 2. Repeat the documented steps. 3. Record attempts and conditions. | The result is marked Not Reproducible, not Fixed, unless a verified fix is established. | Not Recorded | Not Run |

## 8. Module-Specific Fix Verification Checklist

When a defect affects one of the following modules, use the relevant checks in addition to the general FIX test cases.

### 8.1 Authentication and User Management

- Verify valid and invalid login behavior.
- Verify account status restrictions.
- Verify registration and required-field validation.
- Verify password reset and token handling.
- Verify account approval, blocking, and unblocking.
- Verify role assignment and access restrictions.
- Verify that protected routes remain inaccessible to unauthorized accounts.

### 8.2 Customer and Product Management

- Verify customer creation and editing.
- Verify product creation and editing.
- Verify required-field and duplicate validation.
- Verify product price updates.
- Verify price history records and dates.
- Verify soft-delete and restore behavior.
- Verify customer and product permissions.
- Verify rejected operations do not change records.

### 8.3 Department, Job, and Employee Management

- Verify department and job creation and editing.
- Verify employee information and required fields.
- Verify relationships between employee, department, and job records.
- Verify that invalid or incomplete data is rejected.
- Verify role-based access to HR records.
- Verify unauthorized requests do not expose or modify protected records.

### 8.4 Job History and Salary Permissions

- Verify job history visibility.
- Verify job history add, edit, and delete permissions independently.
- Verify effective date validation.
- Verify salary values and historical records.
- Verify unauthorized users cannot access restricted job history data.
- Verify salary visibility follows the approved project requirements.
- Verify rejected operations do not alter job history records.

Do not assume a separate salary permission exists unless it is defined in the approved permission configuration or project decisions.

## 9. Bug Report Template

Use this template when creating a new GitHub bug issue.

### Bug Title

`[Affected Module] Short description of the defect`

### Description

Describe the problem, its impact, and the affected functionality.

### Environment

- Application:
- Environment:
- Build / Commit:
- Browser and Version:
- Operating System:
- Test Database:

### Preconditions

1. Required account role:
2. Account status:
3. Required permissions:
4. Required synthetic test data:
5. Required application state:

### Steps to Reproduce

1. Open the affected module.
2. Perform the action that triggers the defect.
3. Submit or confirm the operation.
4. Observe the application response.

### Expected Result

Describe the behavior required by the approved requirement or project decision.

### Actual Result

Describe the behavior observed during testing.

### Severity

- Critical / High / Medium / Low

### Priority

- P1 / P2 / P3 / P4

### Evidence

- Screenshot:
- Console output:
- Application log:
- Other supporting evidence:

### Related References

- Test Case ID:
- Related GitHub Issue:
- Related Pull Request:
- Candidate Fix Commit:

### Ownership and Status

- Assigned Owner:
- Current Status:
- Tester:
- Report Date:

## 10. Fix Verification Record Template

Complete one record for every defect that receives a candidate fix.

| Field | Details |
|---|---|
| Bug ID / GitHub Issue | To be recorded |
| Bug Title | To be recorded |
| Affected Module | To be recorded |
| Original Test Case | To be recorded |
| Candidate Fix PR | To be recorded |
| Candidate Fix Commit | To be recorded |
| Test Build | To be recorded |
| Retest Date | To be recorded |
| Retested By | To be recorded |
| Preconditions | To be recorded |
| Expected Result | To be recorded |
| Actual Result | To be recorded |
| Evidence | To be recorded |
| Regression Tests Executed | To be recorded |
| Final Verification Status | Not Run |

### 10.1 Verification Status Definitions

| Status | Meaning |
|---|---|
| Fixed | The original defect was confirmed resolved, the expected behavior was observed, and relevant regression checks passed. |
| Failed Retest | The original defect still occurs or the candidate fix introduced a failure. |
| Not Reproducible | The defect could not be reproduced under the documented conditions. This does not prove that it is fixed. |
| Blocked | Verification cannot proceed because a required build, environment, account, or dependency is unavailable. |
| Not Run | Verification has not been attempted. |

Only use **Fixed** after the original defect has been retested successfully and the required related checks have passed.

## 11. Defect Tracking and Coordination Workflow

Follow this workflow for every identified defect:

1. **Identify:** Detect unexpected behavior while executing an approved test.
2. **Reproduce:** Repeat the steps to confirm the issue and determine its conditions.
3. **Document:** Record the environment, preconditions, expected result, and actual result.
4. **Capture evidence:** Attach sanitized screenshots or relevant logs.
5. **Report:** Create a GitHub issue with a descriptive title and complete reproduction steps.
6. **Classify:** Assign severity and priority according to the defect's impact and urgency.
7. **Link:** Connect the defect to its test case, affected task, and related module.
8. **Coordinate:** Notify the responsible developer or team member and provide the reproduction information.
9. **Review the fix:** Identify the candidate pull request, commit, or build.
10. **Retest:** Repeat the original steps in the designated test environment.
11. **Regress:** Execute related tests to check for unintended side effects.
12. **Record:** Update the bug issue with the actual retest result and evidence.
13. **Follow up:** Return failed fixes for investigation or report blockers.
14. **Complete:** Mark the defect verified only when all required verification criteria are met.

### 11.1 Defect Workflow

```text
Defect Identified
       |
       v
Reproduce the Problem
       |
       v
Prepare Bug Report
       |
       v
Create / Link GitHub Issue
       |
       v
Developer Investigation and Fix
       |
       v
Candidate Fix Available?
       |
   +---+---+
   |       |
  No      Yes
   |       |
   v       v
Blocked   Retest Original Steps
           |
           v
      Expected Result Met?
           |
       +---+---+
       |       |
      No      Yes
       |       |
       v       v
 Failed     Run Related
 Retest     Regression Tests
       |       |
       |       v
       |  Regression Passed?
       |       |
       |   +---+---+
       |   |       |
       |  No      Yes
       |   |       |
       v   v       v
   Return for     Mark Fix
   Investigation  Verified
```

## 12. Evidence Requirements

Evidence must support the reported or verified result.

Acceptable evidence may include:

- Screenshots showing the unexpected behavior.
- Sanitized browser console output.
- Relevant application logs.
- Test execution output.
- The affected test case ID.
- Application build or commit reference.
- The account role and relevant permission configuration.
- Before-and-after results using synthetic data.

Before attaching evidence, verify that it does not expose:

- Passwords or authentication credentials.
- Access tokens or password reset tokens.
- API keys, service-role keys, or secrets.
- Real customer or employee information.
- Production records.
- Private account identifiers.

Use redacted screenshots and logs whenever necessary.

## 13. Existing QA Evidence and Known Limitations

The following information is based on previously recorded tester documentation. It is reference evidence, not a new execution of the test cases in this task.

### 13.1 Previous Smoke Test Results

The existing document `docs/Tester/S1-TST-05-Automated-Smoke-Test.md` records the following local results from 2026-12-10:

| Test | Previously Recorded Result |
|---|---|
| SMK-01 — Sign-in page loads | Passed |
| SMK-02 — Empty credential validation | Passed |
| SMK-03 — Malformed email validation | Passed |
| SMK-04 — Invalid password against isolated test Auth | Not Run |
| SMK-05 — Approved account login and dashboard | Not Run |
| SMK-06 — Protected dashboard route | Passed |

The same report records:

- Four smoke checks passed.
- Two authenticated checks were not run.
- The focused product-save test suite recorded 13 passing tests.
- The production build completed successfully.
- Authenticated checks remained blocked by the absence of a verified isolated test project and approved test account.

These results must not be treated as verification of a new application fix.

### 13.2 Previous Bug Reporting Documentation

The existing Sprint 1 and Sprint 2 bug-report documents define the reporting and verification process.

No defect should be marked Fixed based only on the existence of a test document, code change, or pull request. A linked defect and actual verification evidence are required.

### 13.3 Current Limitations

- No specific application defect was supplied in GitHub issue #125.
- No candidate fix was identified in the task description.
- Defect-specific reproduction and retesting depend on actual bug reports and candidate fixes.
- Authenticated testing requires an approved isolated test environment and test account.
- Any unavailable prerequisites must be recorded as Blocked or Not Run.

Do not invent bug IDs, reproduction results, candidate fixes, or verification outcomes.

## 14. Test Execution Summary

Complete this section after actual execution.

| Metric | Result |
|---|---|
| Total Planned Bug Reporting Cases | 14 |
| Bug Reporting Cases Passed | To be updated |
| Bug Reporting Cases Failed | To be updated |
| Total Planned Fix Verification Cases | 14 |
| Fix Verification Cases Passed | To be updated |
| Fix Verification Cases Failed | To be updated |
| Blocked Cases | To be updated |
| Not Run Cases | To be updated |
| Defects Identified | To be updated |
| Bug Issues Created | To be updated |
| Candidate Fixes Received | To be updated |
| Fixes Verified | To be updated |
| Fixes Returned for Further Work | To be updated |
| Remaining Defects | To be updated |

### 14.1 Defect Tracking Table

| Bug ID | Module | Severity | Priority | Related Test Case | Assigned Owner | Current Status |
|---|---|---|---|---|---|---|
| To be recorded | To be recorded | To be recorded | To be recorded | To be recorded | To be recorded | Not Recorded |

Add one row for each actual defect.

### 14.2 Fix Verification Summary

| Bug ID | Candidate Fix Reference | Retest Result | Regression Result | Final Status |
|---|---|---|---|---|
| To be recorded | To be recorded | Not Run | Not Run | Not Run |

Add one row for each actual candidate fix.

## 15. Acceptance Criteria

The task may be submitted for approval when:

- The bug reporting and fix verification process is documented.
- Bug report requirements and severity classifications are defined.
- Reproduction steps, expected results, and actual results are recorded for identified defects.
- Relevant evidence is attached and sanitized.
- Defects are linked to their affected modules and test cases.
- Candidate fixes are identified and retested when available.
- Related regression checks are completed for verified fixes.
- Failed, blocked, and not-run tests are clearly identified.
- No defect is marked Fixed without actual verification.
- No unrelated files or secrets are included.
- Required review is approved.
- The pull request link and test evidence are recorded.

## 16. Conclusion

This document establishes a consistent bug reporting and fix verification process for the Hope Inc. ERP system.

It provides test cases for identifying defects, preparing reproducible reports, assigning severity and priority, collecting evidence, retesting candidate fixes, and checking related functionality for regressions.

Every defect must be supported by actual observations. A fix is considered verified only after the original problem has been retested successfully and the required regression checks have passed.

**Final Task Status:** Not Run  
**Tester:** To be recorded  
**Execution Date:** To be recorded  
**Pull Request:** To be recorded  
**Review Approval:** Pending

---

**End of Document**