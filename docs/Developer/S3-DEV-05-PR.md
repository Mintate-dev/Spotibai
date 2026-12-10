# S3-DEV-05 — Employee soft delete/restore and separation date

## Description
Implement employee soft delete and restore functionality, including the ability to record and manage employee separation dates.

## Requirements
- Add soft delete functionality for employee records.
- Preserve soft-deleted employee records in the database.
- Exclude separated or soft-deleted employees from active employee listings, according to project rules.
- Provide a way for authorized users to view separated or deleted employees.
- Add restore functionality for soft-deleted employee records.
- Allow authorized users to record an employee separation date.
- Validate separation dates.
- Preserve employee history and related records.
- Enforce server-side permission checks for delete and restore operations.
- Record relevant actions in the audit log if supported.
- Follow the existing project's UI and coding conventions.

## Testing Checklist
- [ ] Authorized users can soft-delete employee records.
- [ ] Soft-deleted employees are excluded from active listings.
- [ ] Employee records remain in the database.
- [ ] Authorized users can view separated or deleted employees.
- [ ] Authorized users can restore employee records.
- [ ] Restored employees appear in the appropriate listing.
- [ ] Separation dates can be recorded.
- [ ] Invalid separation dates are rejected.
- [ ] Employee history and related records are preserved.
- [ ] Unauthorized users cannot delete or restore employees.
- [ ] Server-side permission checks are enforced.
- [ ] Existing employee features continue to work.

## Issue
Closes #121
