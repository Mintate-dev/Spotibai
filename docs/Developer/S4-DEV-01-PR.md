# S4-DEV-01 — Sales List with Search and New Sale Header

## Issue
#131

## Description
Implement a Sales list page with search functionality and a New Sale header form. The form must support automatically generated transaction numbers and customer and salesperson dropdowns.

## Requirements
- Display a list of sales transactions.
- Add search functionality for sales records.
- Provide a New Sale header form.
- Automatically generate a unique transaction number.
- Provide a customer dropdown using existing customer records.
- Provide a salesperson dropdown using eligible employee records.
- Validate required fields before saving.
- Prevent duplicate transaction numbers.
- Save sales header information correctly.
- Apply the existing role and permission rules.
- Follow the project's existing UI and database conventions.

## Acceptance Criteria
- Authorized users can access the Sales list.
- Users can search sales records.
- Users can open the New Sale form.
- Transaction numbers are generated automatically and uniquely.
- Customer and salesperson dropdowns display valid records.
- Required fields are validated.
- Saved sales transactions appear in the Sales list.
- Unauthorized users cannot access restricted actions.

## Testing Checklist
- [ ] Display the Sales list.
- [ ] Search sales transactions.
- [ ] Open the New Sale form.
- [ ] Verify automatic transaction numbering.
- [ ] Verify customer dropdown options.
- [ ] Verify salesperson dropdown options.
- [ ] Test required-field validation.
- [ ] Verify saved transactions appear in the list.
- [ ] Test access permissions.

## Notes
Implementation must follow the existing project architecture, database conventions, and authorization rules.
