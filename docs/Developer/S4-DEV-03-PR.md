# S4-DEV-03 — Record Payment Against a Transaction

## Issue
#143

## Description
Implement payment recording functionality that allows authorized users to record payments against existing sales transactions.

## Requirements
- Allow users to select an existing sales transaction.
- Display transaction details and outstanding balance.
- Record payment amount.
- Record payment date.
- Provide payment method selection based on supported project options.
- Allow optional payment reference or remarks.
- Validate payment amount and required fields.
- Prevent payments exceeding the outstanding balance unless the project explicitly supports overpayments.
- Update the transaction's paid amount and outstanding balance.
- Update payment status based on the amount paid.
- Preserve payment records and transaction history.
- Apply server-side permission checks.
- Record payment activities in the audit log if supported.

## Acceptance Criteria
- Authorized users can record payments against valid transactions.
- Payment details are saved correctly.
- Invalid payment amounts are rejected.
- Outstanding balance is recalculated correctly.
- Payment status reflects the current payment state.
- Payment records remain associated with the correct transaction.
- Unauthorized users cannot record payments.

## Testing Checklist
- [ ] Select an existing sales transaction.
- [ ] Verify transaction details and outstanding balance.
- [ ] Record a full payment.
- [ ] Record a partial payment.
- [ ] Test invalid payment amounts.
- [ ] Verify payment date and method.
- [ ] Verify updated paid amount.
- [ ] Verify outstanding balance.
- [ ] Verify payment status.
- [ ] Test permissions.
- [ ] Verify audit logging if supported.

## Notes
Implementation must follow existing project architecture, database conventions, payment rules, and authorization policies.
