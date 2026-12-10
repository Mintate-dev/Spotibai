# S2-DEV-06 — Product soft delete and restore

## Description
Implement soft delete and restore functionality for product records, allowing authorized users to remove products from active listings without permanently deleting them.

## Requirements
- Add soft delete functionality for products.
- Mark deleted products as inactive or deleted in the database.
- Keep soft-deleted product records in the database.
- Exclude soft-deleted products from the active product list.
- Provide a way to view deleted products.
- Add restore functionality for soft-deleted products.
- Restore products to the active product list.
- Check user permissions before delete and restore operations.
- Enforce permission checks on the server side.
- Record delete and restore actions in the audit log if supported by the project.
- Follow the existing project's UI and coding conventions.

## Testing Checklist
- [ ] Authorized users can soft-delete products.
- [ ] Soft-deleted products no longer appear in the active list.
- [ ] Deleted product records remain in the database.
- [ ] Authorized users can view deleted products.
- [ ] Authorized users can restore deleted products.
- [ ] Restored products appear in the active list.
- [ ] Unauthorized users cannot delete or restore products.
- [ ] Server-side permission checks are enforced.
- [ ] Existing product features continue to work.

## Issue
Closes #88
