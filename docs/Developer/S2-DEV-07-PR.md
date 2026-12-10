# S2-DEV-07 — Price history: add, edit and delete price with effective date

## Description
Implement price history management that allows authorized users to add, edit, and delete product prices with corresponding effective dates.

## Requirements
- Display the price history of each product.
- Allow authorized users to add a new product price.
- Allow authorized users to edit existing price records.
- Allow authorized users to delete price records.
- Require an effective date for each price record.
- Validate price values and effective dates.
- Display price history in chronological order.
- Preserve accurate historical price records.
- Check user permissions before add, edit, and delete operations.
- Enforce permission checks on the server side.
- Record price history changes in the audit log if supported.
- Follow the existing project's UI and coding conventions.

## Testing Checklist
- [ ] Users can view product price history.
- [ ] Authorized users can add a price with an effective date.
- [ ] Authorized users can edit existing price records.
- [ ] Authorized users can delete price records.
- [ ] Invalid prices are rejected.
- [ ] Invalid effective dates are rejected.
- [ ] Price history is displayed in chronological order.
- [ ] Unauthorized users cannot modify price history.
- [ ] Server-side permission checks are enforced.
- [ ] Existing product features continue to work.

## Issue
Closes #90
