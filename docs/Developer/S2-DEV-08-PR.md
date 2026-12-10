# S2-DEV-08 — Current-price display on product page; per-action rights checks (Add/Edit/Delete) across both modules

## Description
Implement current-price display on the product page and enforce individual Add, Edit, and Delete permissions across both Customer and Product modules.

## Requirements

### Current Price Display
- Display the current price on the product details page.
- Retrieve the current price from the product price history.
- Use the effective date to determine the applicable current price.
- Handle products without an available price.
- Ensure displayed prices are accurate and updated.

### Per-Action Permission Checks
- Implement separate Add, Edit, and Delete permission checks.
- Apply permission checks to both Customer and Product modules.
- Show or hide actions based on the user's permissions.
- Enforce all permission checks on the server side.
- Prevent unauthorized requests from modifying records.
- Follow the existing project's permission and coding conventions.

## Testing Checklist
- [ ] Current product price displays correctly.
- [ ] Current price is determined using the effective date.
- [ ] Products without prices are handled correctly.
- [ ] Customer Add permission works independently.
- [ ] Customer Edit permission works independently.
- [ ] Customer Delete permission works independently.
- [ ] Product Add permission works independently.
- [ ] Product Edit permission works independently.
- [ ] Product Delete permission works independently.
- [ ] Unauthorized actions are rejected server-side.
- [ ] Existing functionality continues to work.

## Issue
Closes #91
