# S4-DEV-06 — Balance View per Transaction and Customer

## Issue
#157

## Description
Implement balance viewing functionality that allows authorized users to see outstanding balances for individual sales transactions and customer accounts.

## Requirements

### 1. Balance per Transaction
- Display the total amount of each sales transaction.
- Display the total payments recorded against the transaction.
- Calculate and display the remaining outstanding balance.
- Display the payment status of each transaction.
- Show relevant payment details and dates.

### 2. Balance per Customer
- Display the customer's overall outstanding balance.
- Summarize outstanding balances across the customer's transactions.
- Display relevant transaction references.
- Allow users to view individual transaction balances.

### 3. Balance Calculations
- Calculate outstanding balance using total transaction amount minus recorded payments.
- Include valid recorded payments only.
- Update balances when payments are recorded or adjusted according to project rules.
- Prevent incorrect or duplicate payment calculations.
- Handle fully paid, partially paid, and unpaid transactions correctly.

### 4. Access and Permissions
- Apply existing role and permission rules.
- Enforce authorization on the server side.
- Prevent unauthorized users from viewing restricted customer financial information.

## Acceptance Criteria
- Authorized users can view balances per transaction.
- Authorized users can view customer outstanding balances.
- Transaction balances reflect recorded payments.
- Customer balances correctly summarize outstanding transactions.
- Fully paid, partially paid, and unpaid statuses are displayed correctly.
- Balance information remains accurate after payment updates.
- Unauthorized users cannot access restricted balance information.

## Testing Checklist
- [ ] Verify balance for an unpaid transaction.
- [ ] Verify balance for a partially paid transaction.
- [ ] Verify balance for a fully paid transaction.
- [ ] Verify customer outstanding balance.
- [ ] Verify customer transaction summaries.
- [ ] Record a payment and verify balance updates.
- [ ] Test multiple transactions for one customer.
- [ ] Test permission restrictions.
- [ ] Verify calculations and rounding.

## Notes
Implementation must follow existing project architecture, payment rules, database conventions, and authorization policies.
