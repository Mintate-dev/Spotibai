# S1-DEV-01 — Project Scaffold and Environment Configuration

## 1. Overview

This document records the project scaffold, environment configuration,
Supabase client setup, and validation performed for S1-DEV-01 (Issue #30).

Repository: Hope-Inc.
Branch: feature/s1-dev-01

## 2. Existing Project Structure

- frontend/ — HTML pages, styles, and client-side scripts.
- backend/supabase/ — Database setup, migrations, and Edge Functions.
- tests/ — Automated application tests.
- docs/ — Project and technical documentation.
- vite.config.js — Vite development and production build configuration.
- playwright.config.js — Playwright smoke-test configuration.

The project uses Vite, JavaScript, Supabase Auth, Supabase/PostgreSQL,
and Supabase Edge Functions.

## 3. Environment Configuration

The frontend Supabase client reads these Vite environment variables:

- VITE_SUPABASE_URL
- VITE_SUPABASE_PUBLISHABLE_KEY

A root-level .env.example file provides placeholder values for local setup.
Actual credentials must be supplied through a local, untracked environment
file such as .env.local.

Never commit real credentials or secret keys.

The Supabase service-role key is server-side only. It must never be placed
in frontend environment variables or exposed in browser code.

## 4. Supabase Client

The existing frontend/scripts/supabase-client.js:

- Reads the Supabase URL and publishable key from import.meta.env.
- Creates the Supabase client when configuration is available.
- Reports a configuration error when required values are missing.
- Uses PKCE authentication flow.
- Supports session persistence through localStorage or sessionStorage
  according to the Remember Me setting.

The frontend/scripts/supabase-bridge.js dispatches an event indicating
whether the Supabase client is ready or configuration is unavailable.

## 5. Backend Environment and Security

The invite-user Edge Function reads server-side environment variables:

- SUPABASE_URL
- SUPABASE_ANON_KEY
- SUPABASE_SERVICE_ROLE_KEY
- ALLOWED_ORIGINS

The function verifies the caller's authentication and administrator
permissions before performing an invitation.

The service-role key must remain in the secure server-side environment.

## 6. Git Ignore and Local Metadata

The root .gitignore excludes:

- node_modules/
- dist/
- .env and other .env.* files
- Playwright reports and test results
- backend/supabase/.temp/

The .env.example exception is retained so the placeholder configuration
template can be committed.

Previously tracked Supabase local metadata files are removed from the
Git index in this branch. Their local copies are retained.

## 7. Installation and Build Validation

Commands executed:

- npm ci — PASS
- npm run build — PASS

The production build completed successfully using Vite.
No dependency vulnerabilities were reported by npm ci.

## 8. Automated Smoke Test Results

Command executed:

npm run test:smoke

Results:

- SMK-01 Login page loads — PASS
- SMK-02 Empty credential validation — PASS
- SMK-03 Invalid email validation — PASS
- SMK-04 Wrong password rejection — SKIPPED
- SMK-05 Approved test account login and dashboard — SKIPPED
- SMK-06 Unauthenticated dashboard redirect — PASS

Summary: 4 passed, 2 skipped.

SMK-04 and SMK-05 were skipped because a verified isolated Supabase
test project and approved test account were not configured.

The skipped tests must not be interpreted as passed.

## 9. Database Connectivity and Permissions

A successful production build and browser smoke test do not prove live
database connectivity.

Live database connectivity, database permission validation, and
role-based access verification remain pending until an approved isolated
test environment and the required authorization are available.

No production records were modified for this validation.

## 10. Dependencies and Approval

The following project inputs must be reviewed against their approved
versions before implementation is considered fully signed off:

- Student Guide and user stories
- Approved UI/UX handoff
- Approved database schema
- Authentication and authorization requirements
- Existing project architecture and conventions

Any missing approval or reference must be recorded as pending rather
than assumed.

## 11. Completion Status

Completed:
- Existing repository structure inspected.
- Environment template created.
- Local Supabase metadata excluded from version control.
- Dependencies installed.
- Production build validated.
- Four automated smoke tests passed.

Pending:
- Isolated Supabase integration and connectivity validation.
- Skipped authentication smoke tests.
- Review of approved project dependencies and requirements.
- Final staged-file and security review.
- Pull request review and approval.

S1-DEV-01 must not be marked fully complete until the pending
requirements are validated and the pull request is reviewed and approved.
