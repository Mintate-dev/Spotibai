# S4-DEV-02 — Sale Details: Manage Line Items

## Issue
#137

## Description
Implement sale detail management that allows authorized users to add, edit, and delete product line items. Unit prices must automatically be retrieved from product price history based on the sale date.

## Requirements
- Allow users to add product line items to a sale.
- Allow users to edit existing line items.
- Allow users to delete line items.
- Provide a product dropdown populated from existing product records.
- Allow users to enter and update product quantities.
- Automatically retrieve the applicable unit price from price history.
- Determine the unit price using the latest effective price on or before the sale date.
- Do not use future-dated prices for a sale.
- Validate product selection, quantity, and applicable price.
- Calculate line totals using quantity multiplied by unit price.
- Recalculate sale totals whenever line items change.
- Preserve the correct historical unit price for completed sales.
- Apply server-side permission checks.
- Follow existing project database and validation conventions.

## Acceptance Criteria
- Authorized users can add, edit, and delete sale line items.
- Product options display valid products.
- Unit price is automatically filled based on the sale date.
- Future-dated prices are not applied.
- Quantity and price validation work correctly.
- Line totals and sale totals update correctly.
- Historical sale prices remain accurate.

## Testing Checklist
- [ ] Add a product line item.
- [ ] Edit a product line item.
- [ ] Delete a product line item.
- [ ] Verify product dropdown options.
- [ ] Verify unit price from price history.
- [ ] Test sales dates with multiple historical prices.
- [ ] Verify future-dated prices are excluded.
- [ ] Test quantity validation.
- [ ] Verify line total calculations.
- [ ] Verify sale total recalculation.
- [ ] Test permissions.

## Notes
Implementation must follow the existing project architecture, database conventions, and authorization rules.
