import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const store = readFileSync('frontend/Store/store.js', 'utf8');
const migration = readFileSync(
  'backend/supabase/migrations/20261210060000_refresh_store_customer_rpc.sql',
  'utf8'
);
const enrollmentMigration = readFileSync(
  'backend/supabase/migrations/20261210020000_store_customer_enrollment_recovery.sql',
  'utf8'
);
const enrollmentTypesMigration = readFileSync(
  'backend/supabase/migrations/20261210070000_store_enrollment_types_and_customer_terms.sql',
  'utf8'
);
const enrollmentAuthorizationMigration = readFileSync(
  'backend/supabase/migrations/20261210080000_store_enrollment_authorization_columns.sql',
  'utf8'
);
const permissionGuardMigration = readFileSync(
  'backend/supabase/migrations/20261210090000_store_permission_guard_row_type.sql',
  'utf8'
);
const errorMessageSource = store.match(/function errorMessage\(error, fallback\) \{[\s\S]*?\n\}/)?.[0];
const storeCustomerErrorMessageSource = store.match(
  /function storeCustomerErrorMessage\(error, fallback\) \{[\s\S]*?\n\}/
)?.[0];

assert.ok(errorMessageSource, 'Store error formatter is present');
assert.ok(storeCustomerErrorMessageSource, 'Store customer error formatter is present');

const context = vm.createContext({});
vm.runInContext(errorMessageSource, context);
vm.runInContext(storeCustomerErrorMessageSource, context);

test('missing Store customer RPC errors explain the required Supabase setup', () => {
  const message = context.errorMessage({
    code: 'PGRST202',
    message: 'Could not find the function public.get_store_customer_profile without parameters in the schema cache'
  }, 'Fallback message');

  assert.match(message, /Store account setup is incomplete in Supabase/i);
  assert.match(message, /migration/i);
  assert.match(message, /schema cache/i);
});

test('missing enrollment RPC errors point to the required Supabase migration', () => {
  const message = context.storeCustomerErrorMessage({
    code: 'PGRST202',
    message: 'Could not find the function public.enroll_store_customer(p_account_type, p_first_name) in the schema cache'
  }, 'Fallback message');

  assert.match(message, /20261210070000_store_enrollment_types_and_customer_terms\.sql/);
  assert.match(message, /same project configured for this Store site/i);
  assert.match(message, /schema cache/i);
});

test('Store enrollment schema errors preserve Supabase details', () => {
  const message = context.storeCustomerErrorMessage({
    code: 'PGRST204',
    message: "Could not find the 'store_account_type' column of 'store_customer_links' in the schema cache"
  }, 'Fallback message');

  assert.match(message, /PGRST204/);
  assert.match(message, /store_account_type/);
  assert.match(message, /same Supabase project configured for this Store site/i);
});

test('RPC refresh migration validates the function, grants execution, and reloads PostgREST schema', () => {
  assert.match(migration, /to_regprocedure\('public\.get_store_customer_profile\(\)'\)/);
  assert.match(migration, /GRANT EXECUTE ON FUNCTION public\.get_store_customer_profile\(\) TO authenticated/);
  assert.match(migration, /NOTIFY pgrst, 'reload schema'/);
});

test('customer registration trigger does not use the reserved authorization alias', () => {
  assert.match(enrollmentMigration, /FROM public\.store_checkout_authorizations AS customer_auth/);
  assert.doesNotMatch(enrollmentMigration, /\bAS\s+authorization\b/i);
});

test('Store enrollment persists the selected customer type, name, address, and payment term', () => {
  assert.match(enrollmentTypesMigration, /ADD COLUMN IF NOT EXISTS store_account_type text/);
  assert.match(enrollmentTypesMigration, /store_account_type IN \('self', 'organization'\)/);
  assert.match(enrollmentTypesMigration, /p_payment_term text/);
  assert.match(enrollmentTypesMigration, /SET custname = selected_name,[\s\S]*address = selected_address,[\s\S]*payterm = selected_term/);
  assert.match(enrollmentTypesMigration, /selected_term NOT IN \('COD', '30D', '45D'\)/);
});

test('Store enrollment migrations ensure checkout authorization columns exist', () => {
  for (const migrationSource of [enrollmentTypesMigration, enrollmentAuthorizationMigration]) {
    assert.match(migrationSource, /ADD COLUMN IF NOT EXISTS authorization_type text/);
    assert.match(migrationSource, /ADD COLUMN IF NOT EXISTS customer_number varchar\(5\)/);
    assert.match(migrationSource, /ADD COLUMN IF NOT EXISTS store_first_name varchar\(80\) NOT NULL DEFAULT ''/);
    assert.match(migrationSource, /ADD COLUMN IF NOT EXISTS store_delivery_address varchar\(240\) NOT NULL DEFAULT ''/);
    assert.match(migrationSource, /store_checkout_authorizations_type_check/);
  }
  assert.match(enrollmentAuthorizationMigration, /SET authorization_type = 'checkout'[\s\S]+WHERE authorization_type IS NULL/);
  assert.match(enrollmentAuthorizationMigration, /NOTIFY pgrst, 'reload schema'/);
});

test('permission guards only read customer fields for customer trigger rows', () => {
  for (const migrationSource of [enrollmentTypesMigration, permissionGuardMigration]) {
    const permissionGuard = migrationSource.match(
      /CREATE OR REPLACE FUNCTION public\.enforce_business_permissions\(\)[\s\S]*?\n\$\$;/
    )?.[0];
    assert.ok(permissionGuard, 'permission guard function is present');
    assert.match(permissionGuard, /IF TG_OP = 'INSERT' AND TG_TABLE_NAME = 'customer' THEN\s+IF EXISTS/);
    assert.match(permissionGuard, /IF TG_OP = 'UPDATE' AND TG_TABLE_NAME = 'customer' THEN\s+IF OLD\.custno/);
    assert.doesNotMatch(permissionGuard, /TG_TABLE_NAME = 'customer'\s+AND\s+EXISTS/);
    assert.doesNotMatch(permissionGuard, /TG_TABLE_NAME = 'customer'\s+AND\s+OLD\.custno/);
  }
});

test('Store-only registration and checkout cannot bypass the selected enrollment type', () => {
  const registration = enrollmentTypesMigration.match(
    /CREATE OR REPLACE FUNCTION public\.register_store_customer_account\(p_user_id uuid\)[\s\S]*?\n\$\$;/
  )?.[0];
  assert.ok(registration, 'Store registration trigger function is present');
  assert.doesNotMatch(registration, /ensure_store_customer_link_internal/);
  assert.match(enrollmentTypesMigration, /REVOKE ALL ON FUNCTION public\.ensure_store_customer_for_self\(\)[\s\S]+FROM PUBLIC, anon, authenticated/);
  assert.match(enrollmentTypesMigration, /Complete Store enrollment before checkout/);
  assert.match(enrollmentTypesMigration, /CREATE TRIGGER store_order_enrollment_choice_guard/);
});
