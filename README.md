# Spotibai ERP

Spotibai ERP is a web-based Enterprise Resource Planning system that brings
everyday business operations together in one place. It helps businesses keep
important records organized, monitor transactions, manage employee accounts,
and make operational information easier to access.

By connecting these activities through a centralized platform, Spotibai aims to
reduce scattered records and provide authorized personnel with a clearer view
of the information they need to support day-to-day work.

## About the Website

The website provides a business workspace for administrators and authorized
personnel to manage customer, product, employee, sales, payment, and account
information. Its dashboard brings key business records and activity into a
shared interface, helping teams work with consistent information and manage
routine tasks more efficiently.

Spotibai also includes a public-facing product catalog that lets visitors
browse products made visible by the business. The catalog is separate from the
staff-facing management workspace.

## Key Features

- **User authentication and account management** — Sign-in, registration,
  password recovery, profile editing, account approval, and administrator-led
  invitations are implemented.
- **Role-based access and permissions** — Super Admin, Admin, and User roles
  control access to user management and business modules. Granular permissions
  further determine which records and reports an account can access.
- **Dashboard and business overview** — A central dashboard presents business
  summaries, search, notifications, and recent activity.
- **Customer management** — Authorized personnel can view, search, add, edit,
  and restore customer records.
- **Product and pricing management** — Product records, current prices, price
  history, and public-catalog visibility can be managed from the workspace.
- **Sales and sales details** — Sales transactions and their associated
  customer, employee, and product details can be maintained.
- **Payment recording and monitoring** — Payment records can be linked to sales
  transactions and reviewed in the workspace and reports.
- **Reports and business analytics** — Available reports include top
  customers, product lists and prices, top products, employee reports, top
  sales, and payment reports. Report access depends on assigned permissions.
- **Activity tracking** — The dashboard displays recent recorded changes from
  the activity log.
- **Employee and HR management** — Employee, department, job, and job-history
  records are available, with related employee reports.
- **Store checkout and order history** — Signed-in customers can review their
  cart, submit delivery details, select terms already authorized for their ERP
  customer account, and view printable receipts and order history. Checkout
  validates current prices and creates the existing ERP sales records
  atomically. Checkout never creates a payment record; payment entries recorded
  by authorized staff in the existing ERP Payments module update Store order
  payment status. Store and Dashboard use the same Supabase Auth project and
  shared client session. Store registrations receive a linked ERP customer
  record keyed by Auth user ID. Existing shared accounts must explicitly enroll;
  enrollment reuses a customer only when the account's own Store order history
  identifies exactly one active ERP customer. Otherwise it creates a new
  customer record. Ambiguous history is blocked for administrator review, and
  customer names are never used to match accounts. Store registration skips
  confirmation emails, while Homepage registration retains its
  email-confirmation flow.

## Technology Stack

- **HTML, CSS, and JavaScript** for the website interface and client-side
  behavior.
- **Vite** for local development and frontend builds.
- **Supabase Auth** for authentication and account sessions.
- **Supabase and PostgreSQL** for business records, permissions, and activity
  data.
- **Supabase Edge Functions** for administrator invitations and Store account
  registration.

## Installation

### Prerequisites

- Node.js 18 or newer
- npm
- A Supabase project

### Setup

1. Clone the repository and open it in a terminal.

   ```powershell
   git clone https://github.com/Mintate-dev/Spotibai.git
   cd Spotibai
   ```

2. Install the project dependencies.

   ```powershell
   npm ci
   ```

3. Create a `.env.local` file in the repository root:

   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
   ```

   Use the Supabase project URL and publishable key from **Project Settings >
   API**. Never commit real keys or credentials.

4. Start the local development server.

   ```powershell
   npm run dev
   ```

   Open the local address printed by Vite, usually
   `http://127.0.0.1:5173`.

### Build for Production

```powershell
npm run build
npm run preview
```

The production files are written to `dist/`.

## Testing

Install the Chromium browser used by Playwright once after installing the
dependencies:

```powershell
npx playwright install chromium
```

Run the smoke-test suite:

```powershell
npm run test:smoke
```

The Playwright configuration starts Vite on `http://127.0.0.1:4179` and stops
it after the test run. Without smoke-test credentials, tests that require
authentication are skipped.

For authenticated smoke tests, use only an isolated Supabase test project. Set
the following environment variables before running the suite:

```powershell
$env:SMOKE_TEST_ENVIRONMENT="test"
$env:SMOKE_TEST_CONFIRMATION="I_VERIFIED_THIS_IS_AN_ISOLATED_TEST_PROJECT"
$env:SMOKE_TEST_SUPABASE_URL="https://your-test-project-ref.supabase.co"
$env:SMOKE_TEST_SUPABASE_PUBLISHABLE_KEY="your-test-publishable-key"
$env:SMOKE_TEST_EMAIL="isolated-test-user@example.com"
$env:SMOKE_TEST_PASSWORD="isolated-test-password"
$env:SMOKE_TEST_INVALID_PASSWORD="another-invalid-password"
npm run test:smoke
```

## Development Team

| Team Member | Role |
|---|---|
| Vinz Harvey D. Palivino| DB Admin |
| Derek Mathew P. Gines | Developer |
| Nikko Bryce O. Dua | Scrum Master |
| Ashley Lyza G. Raguine | UI/UX Designer |
| Kirst Raven S. Dote | Tester |

## Project Goals

- Improve everyday business workflows through connected operational modules.
- Keep customer, product, sales, payment, and employee records centralized.
- Strengthen access control by matching account roles and permissions to
  responsibilities.
- Make business information easier for authorized personnel to find, review,
  and maintain.
- Provide a public catalog for sharing selected product information.

## Project Status

The repository contains working implementations of authentication, the
role-aware business workspace, core record-management modules, reports,
activity feed, public catalog, and Store checkout interface. Store checkout
uses the existing shared Supabase Auth profile, private order table, and
checkout RPCs. The checkout migration was applied previously. The additive
`20261210010000_store_customer_auto_registration.sql` and
`20261210020000_store_customer_enrollment_recovery.sql` migrations and the
`20261210110000_store_customer_stamp.sql` migration and the `store-register`
Edge Function are required for automatic Store customer creation, account
enrollment, legacy-link recovery, and Store customer audit-stamp handling.
These changes have not been applied or deployed in this work.
Deploy `store-register` with the included function configuration and set its
`ALLOWED_ORIGINS` secret to the production Store origin(s).
New Store registrations skip email confirmation; Homepage-created accounts
retain it. Existing shared accounts can explicitly enroll without changing
their Dashboard roles or permissions. Enrollment recovers an ERP relationship
only from a unique customer in the account's own Store order history; otherwise
it creates a new ERP customer. Ambiguous order history requires administrator
review. Store-specific profile fields do not overwrite Dashboard contact data.
Store and Dashboard use the same existing Supabase URL and publishable key.

## Repository Guide

- [`frontend/`](./frontend/) — Website pages, styles, and client-side scripts.
- [`backend/supabase/`](./backend/supabase/) — Database schema, migrations,
  and the invitation Edge Function.
- [`docs/`](./docs/) — Project and database documentation.
- [`tests/`](./tests/) — Focused application behavior tests.
