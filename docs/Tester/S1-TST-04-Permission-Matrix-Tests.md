Create the documentation file:

`docs/Tester/S1-TST-04-Permission-Matrix-Tests.md`

This document is for GitHub Issue #46:

**S1-TST-04 — Permission matrix tests (superadmin/admin/user x each right), using registered and approved test accounts; menu, buttons and server all follow the rights**

Before writing, inspect the actual project implementation and documentation. Review:

- Hope Inc. ERP Student Guide.
- Approved project requirements and role/permission decisions.
- Existing user roles and permission definitions.
- Frontend navigation menus and page access restrictions.
- Buttons and actions that require specific permissions.
- Backend/API functions and authorization checks.
- Database policies, including Supabase RLS where applicable.
- Existing authentication and User Management test documentation.

Create a permission matrix covering these three roles:

1. Superadmin
2. Admin
3. User

For every relevant permission/right in the actual project, verify the expected behavior for each role.

Include test cases covering:

- Access to pages and navigation menus.
- Visibility and availability of action buttons.
- Performing permitted actions.
- Attempting actions without permission.
- Direct URL access to restricted pages.
- Direct API/backend requests without permission.
- Registered and approved test accounts.
- Differences between Superadmin, Admin, and User.
- Consistency between frontend restrictions and server-side authorization.
- Attempts to bypass restrictions by manually calling backend endpoints.

For every test case, include:

- Test Case ID
- Role
- Permission/right being tested
- Objective
- Preconditions
- Test account requirements
- Test steps
- Expected result
- Actual result
- Status
- Evidence or remarks

Important instructions:

- Derive the permission matrix from the actual implementation and approved requirements. Do not invent permissions.
- Clearly distinguish between hidden menu items, disabled buttons, and server-side authorization.
- A hidden button alone does not prove that access is properly restricted.
- Use only designated test accounts and a safe test environment.
- Never expose passwords, access tokens, service-role keys, or secrets.
- Do not modify application source code.
- Do not claim a test passed unless it was actually executed.
- Mark unexecuted tests as `Not Run`.
- Record unexpected behavior and evidence honestly.
- Document unclear permissions or missing backend enforcement as blockers.
- Keep changes limited to the specified Markdown file.

Finish with a test execution summary, defects found, recommendations, and any linked bug issues.