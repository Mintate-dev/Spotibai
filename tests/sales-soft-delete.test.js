import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const migration = readFileSync(
  'backend/supabase/migrations/20261210100000_allow_sales_soft_delete_with_details.sql',
  'utf8'
);
const setup = readFileSync('backend/supabase/setup/001_initial_schema.sql', 'utf8');
const snapshot = readFileSync('backend/supabase/remote_schema_snapshot.sql', 'utf8');

test('sales can be soft-deleted while keeping their linked history', () => {
  assert.match(migration, /DROP TRIGGER IF EXISTS sales_bu_check ON public\.sales/);
  assert.match(setup, /IF r\.tbl <> 'sales' THEN[\s\S]*?trg_check_children\(\)[\s\S]*?END IF;/);
  assert.doesNotMatch(snapshot, /CREATE OR REPLACE TRIGGER "sales_bu_check"/);
  assert.match(snapshot, /CREATE OR REPLACE TRIGGER "sales_bd_block"/);
});
