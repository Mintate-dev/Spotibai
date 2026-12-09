Create the documentation file:

`docs/Tester/S1-TST-03-User-Management-Test-Cases.md`

This document is for GitHub Issue #41:

**S1-TST-03 — Test cases: User Management (add, edit, block/unblock, approve, designate admin; Admin cannot see or edit Superadmin; last-superadmin guard)**

Before writing, inspect the actual project implementation and documentation. Review:
- Hope Inc. ERP Student Guide.
- Approved project requirements and role/permission decisions.
- User Management frontend pages and components.
- Backend/API functions handling user management.
- Database schema, roles, permissions, and relevant constraints.
- Existing authentication and authorization logic.
- Existing test documentation for consistency.

Create detailed test cases covering:

1. Add a user.
2. Edit user information.
3. Block a user.
4. Unblock a user.
5. Approve a user.
6. Designate a user as Admin.
7. Verify that Admin cannot see Superadmin accounts.
8. Verify that Admin cannot edit Superadmin accounts.
9. Verify that the last remaining Superadmin cannot be removed or demoted.
10. Unauthorized access and invalid input scenarios.
11. Role and permission enforcement on both frontend and backend.

For every test case, include:
- Test Case ID
- Feature
- Objective
- Preconditions
- Test data
- Test steps
- Expected result
- Actual result
- Status
- Evidence or remarks

Important instructions:
- Base expected results on the actual implementation and approved requirements. Do not invent behavior.
- Use safe test data and a designated test environment.
- Do not modify application source code.
- Do not expose passwords, tokens, service-role keys, or other secrets.
- Do not claim tests passed unless they were actually executed.
- Mark unexecuted tests as `Not Run`.
- Record actual results and evidence honestly.
- Document any unclear requirements or missing implementation as blockers.
- Keep changes limited to the specified Markdown file.

Finish with an execution summary, defects found, linked bug issues if applicable, and recommendations.