# S1-DEV-08 — Main page: sidebar and module tiles by role and rights, plus server-side permission

Closes #57

## Description
Implement the main page sidebar and module tiles based on the user's assigned role and permissions.

## Scope
- Display sidebar navigation according to user role and rights.
- Display module tiles only when the user has the required permission.
- Enforce permissions on the server side.
- Prevent unauthorized access to restricted modules.
- Follow the existing project structure, coding standards, and Supabase configuration.

## Testing
- [ ] Verify sidebar visibility by role.
- [ ] Verify module tiles visibility by rights.
- [ ] Verify unauthorized users cannot access restricted modules directly.
- [ ] Verify authorized users can access permitted modules.
- [ ] Run applicable tests and validation.

## Notes
This document records the PR scope. Actual implementation and testing must be completed separately.
