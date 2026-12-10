# S4-DEV-07 — Sales Soft Delete and Restore

## Issue
#158

## Description
Implement soft delete and restore functionality for sales transactions, including status and timestamp tracking. Enforce Sale and Sale Detail permissions for all applicable actions.

## Requirements

### 1. Sales Soft Delete
- Allow authorized users to soft-delete sales transactions.
- Do not permanently remove sales records from the database.
- Update the transaction status when a sale is deleted.
- Record the deletion timestamp.
- Record the user responsible for the deletion, if supported.
- Prevent deleted sales from appearing in the active Sales list by default.

### 2. Sales Restore
- Allow authorized users to restore soft-deleted sales transactions.
- Update the transaction status after restoration.
- Record the restoration timestamp.
- Record the user responsible for restoration, if supported.
- Restore the transaction without losing its sale details, payments, or history.

### 3. Sale and Sale Detail Permissions
- Enforce the Sale rights for sales transaction actions.
- Enforce Sale Detail rights for line-item actions.
- Apply permission checks on the server side.
- Prevent unauthorized users from deleting, restoring, viewing, or modifying restricted records.
- Do not rely only on hidden buttons or frontend restrictions.

### 4. Data Integrity
- Preserve sales transaction and detail records.
- Maintain payment and transaction history.
- Prevent invalid operations on deleted transactions.
- Follow existing project status and audit-log conventions.

## Acceptance Criteria
- Authorized users can soft-delete sales transactions.
- Deleted transactions are excluded from the active list by default.
- Authorized users can restore deleted transactions.
- Status and timestamps are recorded correctly.
- Sale and Sale Detail permissions are enforced independently.
- Existing sale details and payment records remain intact.
- Unauthorized requests are rejected server-side.

## Testing Checklist
- [ ] Soft-delete a sales transaction.
- [ ] Verify deleted transaction status.
- [ ] Verify deletion timestamp and user stamp.
- [ ] Verify deleted transaction is hidden from the active list.
- [ ] Restore a deleted transaction.
- [ ] Verify restored status and timestamp.
- [ ] Verify sale details remain intact.
- [ ] Verify payment history remains intact.
- [ ] Test Sale permissions.
- [ ] Test Sale Detail permissions.
- [ ] Test unauthorized direct requests.
- [ ] Verify audit logging if supported.

## Notes
Implementation must follow existing project architecture, database conventions, status handling, audit logging, and authorization rules.
