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
- **Public product catalog** — Visitors can browse, search, and sort products
  published to the Store and view current catalog prices. A browser-based cart
  is available for preview; it does not place orders.

## Technology Stack

- **HTML, CSS, and JavaScript** for the website interface and client-side
  behavior.
- **Vite** for local development and frontend builds.
- **Supabase Auth** for authentication and account sessions.
- **Supabase and PostgreSQL** for business records, permissions, and activity
  data.
- **Supabase Edge Functions** for the administrator invitation flow.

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

The repository contains working implementations of the authentication flows,
role-aware business workspace, core record-management modules, reports,
activity feed, and public product catalog. The public Store supports browsing
and a local cart preview, but online ordering and checkout are not available.
Spotibai ERP remains under development, and the website's live data features
depend on the connected Supabase services and database.

## Repository Guide

- [`frontend/`](./frontend/) — Website pages, styles, and client-side scripts.
- [`backend/supabase/`](./backend/supabase/) — Database schema, migrations,
  and the invitation Edge Function.
- [`docs/`](./docs/) — Project and database documentation.
- [`tests/`](./tests/) — Focused application behavior tests.
