import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const migration = readFileSync(
  'backend/supabase/migrations/20261210030000_restore_business_write_policies.sql',
  'utf8'
);

test('business write policies pair permissive policies with restrictive permissions', () => {
  const permissions = [
    ['customer', 'customers.add', 'customers.edit', 'customers.delete'],
    ['department', 'hr.deptAdd', 'hr.deptEdit', 'hr.deptDelete'],
    ['employee', 'hr.empAdd', 'hr.empEdit', 'hr.empDelete'],
    ['job', 'hr.jobAdd', 'hr.jobEdit', 'hr.jobDelete'],
    ['jobhistory', 'hr.jhAdd', 'hr.jhEdit', 'hr.jhDelete'],
    ['payment', 'sales.add', 'sales.edit', 'sales.delete'],
    ['pricehist', 'products.priceAdd', 'products.priceEdit', 'products.priceDelete'],
    ['product', 'products.add', 'products.edit', 'products.delete'],
    ['sales', 'sales.add', 'sales.edit', 'sales.delete'],
    ['salesdetail', 'sales.detailAdd', 'sales.detailEdit', 'sales.detailDelete']
  ];

  assert.match(migration, /ENABLE ROW LEVEL SECURITY/);
  assert.match(migration, /CREATE POLICY spotibai_insert_access[\s\S]*WITH CHECK \(true\)/);
  assert.match(migration, /CREATE POLICY spotibai_update_access[\s\S]*USING \(true\) WITH CHECK \(true\)/);
  assert.match(migration, /AS RESTRICTIVE FOR INSERT[\s\S]*public\.has_permission\(%L\)/);
  assert.match(migration, /AS RESTRICTIVE FOR UPDATE[\s\S]*public\.has_permission\(%L\)/);
  for (const [table, ...actions] of permissions) {
    const values = [table, ...actions].map(value => value.replaceAll('.', '\\.'));
    assert.match(
      migration,
      new RegExp(`\\('${values[0]}',\\s*'${values[1]}',\\s*'${values[2]}',\\s*'${values[3]}'\\)`),
      `permission mapping exists for ${table}`
    );
  }
});
