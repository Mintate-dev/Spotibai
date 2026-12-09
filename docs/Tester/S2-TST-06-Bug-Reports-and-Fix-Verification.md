# S2-TST-06 — Bug Reports and Fix Verification

## 1. Objective

This document establishes a consistent process for reporting software defects, tracking their resolution, and verifying fixes in the Hope Inc. ERP system.

The goal is to ensure that reported problems contain enough information for developers to reproduce and resolve them, and that completed fixes are properly retested.

## 2. Scope

Testing and verification will cover:
- Identifying unexpected system behavior.
- Recording clear bug descriptions and reproduction steps.
- Comparing actual results with expected results.
- Assigning severity and priority.
- Providing screenshots or other supporting evidence.
- Tracking reported issues.
- Retesting fixes after developers make changes.
- Performing regression checks on related functions.

## 3. Bug Report Requirements

Each bug report should contain the following information:

| Field | Description |
|---|---|
| Bug ID | Unique identifier or linked GitHub issue number |
| Title | Short description of the problem |
| Module | Affected ERP module or feature |
| Environment | Testing environment and relevant browser or device |
| Preconditions | Required account, permissions, or test data |
| Steps to Reproduce | Numbered instructions to trigger the issue |
| Expected Result | What the system should do |
| Actual Result | What happened instead |
| Severity | Impact of the defect |
| Priority | Urgency of fixing the defect |
| Evidence | Screenshot, recording, or relevant error details |
| Status | Current progress of the reported issue |

## 4. Severity Classification

| Severity | Description |
|---|---|
| Critical | Major system failure, security issue, or loss of essential functionality |
| High | Important functionality is broken and significantly affects users |
| Medium | A feature has an issue but a workaround may exist |
| Low | Minor visual, wording, or usability problem |

## 5. Bug Reporting Test Cases

| Test ID | Test Scenario | Expected Result |
|---|---|---|
| BUG-001 | Identify an unexpected system behavior | The issue is documented clearly. |
| BUG-002 | Create a report with reproduction steps | The steps are complete and understandable. |
| BUG-003 | Record expected and actual results | Both results accurately describe the problem. |
| BUG-004 | Assign severity and priority | The defect is classified based on its impact and urgency. |
| BUG-005 | Attach supporting evidence | Relevant screenshots or error details are included. |
| BUG-006 | Link a bug report to its affected module or task | The relationship is documented. |
| BUG-007 | Review an existing bug report | The report contains enough information for investigation. |
| BUG-008 | Report an issue that cannot be reproduced consistently | Frequency and conditions are documented. |

## 6. Fix Verification Test Cases

| Test ID | Test Scenario | Expected Result |
|---|---|---|
| FIX-001 | Retest a reported bug after a fix is provided | The original problem no longer occurs. |
| FIX-002 | Repeat the original reproduction steps | The system produces the expected result. |
| FIX-003 | Verify the affected function with valid input | The function works correctly. |
| FIX-004 | Verify the affected function with invalid input | Existing validation rules still work. |
| FIX-005 | Check related functions after the fix | No new issues are introduced in related features. |
| FIX-006 | Retest a fix that does not resolve the issue | The issue remains documented and is returned for further investigation. |
| FIX-007 | Verify a previously resolved issue | The problem does not reappear during retesting. |
| FIX-008 | Record the final verification result | The issue has an accurate testing outcome and supporting evidence. |

## 7. Bug Report Template

### Bug Title
[Enter a short and descriptive title]

### Description
[Explain the problem and its impact.]

### Preconditions
- [Required account or role]
- [Required test data]
- [Required system state]

### Steps to Reproduce
1. Open the affected module.
2. Perform the action that triggers the problem.
3. Observe the system response.

### Expected Result
[Describe the correct behavior.]

### Actual Result
[Describe the observed behavior.]

### Severity and Priority
- Severity:
- Priority:

### Evidence
[Attach screenshots, recordings, or error details.]

### Related Issue
[Add the GitHub issue link, if applicable.]

## 8. Fix Verification Record

For every reported defect, record:

- Related bug issue:
- Original test case:
- Fix or pull request reference:
- Retest date:
- Retested by:
- Expected result:
- Actual result:
- Evidence:
- Final status:

Use the following statuses:

- **Passed:** The reported problem is resolved.
- **Failed:** The problem still occurs.
- **Blocked:** Verification cannot proceed because of a dependency or environment issue.
- **Not Run:** Verification has not yet been performed.

## 9. Regression Testing

After a fix is applied, check the affected functionality and relevant related features.

Regression checks should confirm that:
- Existing functions still behave correctly.
- Data remains accurate and consistent.
- User permissions are still enforced.
- Validation rules continue to work.
- The fix does not introduce another defect.

## 10. Testing Summary

Complete this section after actual testing:

- Total bug reports reviewed:
- New bugs identified:
- Fixes retested:
- Fixes passed:
- Fixes failed:
- Blocked verifications:
- Remaining issues:

## 11. Conclusion

Accurate bug reporting and proper fix verification help maintain the reliability of the Hope Inc. ERP system. Every reported defect should have clear reproduction steps, expected and actual results, and supporting evidence. Fixes should only be considered verified after the relevant tests have been executed and their results recorded.

**Note:** This document defines the reporting and verification process. Record actual bug reports, retest results, and evidence only when they are available. Do not mark an issue as fixed or a test as passed without verification.