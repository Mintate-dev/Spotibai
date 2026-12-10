# S3-DEV-08 — Restrict Job History and Salary Visibility

## Issue
#127

## Description
Implement access restrictions for employee job history and salary information using the View Job History right.

## Requirements
- Add or use the View Job History permission.
- Only authorized users can view employee job history.
- Restrict salary information to users with the required permission.
- Hide restricted job history and salary details from unauthorized users.
- Enforce permission checks on the server side.
- Prevent unauthorized access through direct URLs or API requests.
- Apply the permission consistently across employee profiles and job timeline views.
- Follow the existing role and rights management system.
- Record relevant permission changes in the audit log if supported.

## Acceptance Criteria
- Users with the View Job History right can view permitted job history information.
- Users without the right cannot view job history.
- Unauthorized users cannot retrieve restricted salary information.
- Direct requests cannot bypass permission checks.
- Existing employee profile functionality remains intact.

## Testing Checklist
- [ ] Test with a user who has the View Job History right.
- [ ] Test with a user who does not have the right.
- [ ] Verify job history visibility.
- [ ] Verify salary information visibility.
- [ ] Test direct URL access.
- [ ] Test API authorization.
- [ ] Verify permissions across employee profile and timeline views.
- [ ] Verify audit logging if supported.

## Notes
Implementation must follow the existing project authorization architecture and database conventions.
