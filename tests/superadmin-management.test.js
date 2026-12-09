import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const dashboard = readFileSync('frontend/Dashboard/Dashboard.html', 'utf8');
const migration = readFileSync(
  'backend/supabase/migrations/20261210000000_restore_superadmin_management.sql',
  'utf8'
);

const script = [...dashboard.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
  .find(match => match[1].includes('async function saveProduct(e)'))?.[1];

assert.ok(script, 'Dashboard script exists');

const start = script.indexOf('function canManageUserAccount(');
const end = script.indexOf('function openAddUmUser(', start);
assert.ok(start >= 0 && end > start, 'User management permission function exists');

const permissionSource = script.slice(start, end);

test('Superadmin can manage other Superadmins but not themselves', () => {
  const context = vm.createContext({
    currentUser: { id: 'super-1', role: 'superadmin' }
  });
  vm.runInContext(permissionSource, context);

  assert.equal(context.canManageUserAccount({ id: 'super-2', role: 'superadmin' }), true);
  assert.equal(context.canManageUserAccount({ id: 'admin-1', role: 'admin' }), true);
  assert.equal(context.canManageUserAccount({ id: 'user-1', role: 'user' }), true);
  assert.equal(context.canManageUserAccount({ id: 'super-1', role: 'superadmin' }), false);
});

test('Admin can manage Users only', () => {
  const context = vm.createContext({
    currentUser: { id: 'admin-1', role: 'admin' }
  });
  vm.runInContext(permissionSource, context);

  assert.equal(context.canManageUserAccount({ id: 'user-1', role: 'user' }), true);
  assert.equal(context.canManageUserAccount({ id: 'admin-2', role: 'admin' }), false);
  assert.equal(context.canManageUserAccount({ id: 'super-1', role: 'superadmin' }), false);
});

test('Database migration protects the last active Superadmin', () => {
  assert.match(migration, /pg_advisory_xact_lock\(73640192\)/);
  assert.match(migration, /count\(\*\).*active_superadmin_count/s);
  assert.match(migration, /active_superadmin_count <= 1/);
  assert.match(migration, /last active Super Admin cannot be demoted or disabled/i);
});

test('Database migration preserves Admin restrictions and authenticated-only execution', () => {
  assert.match(migration, /caller_role = 'admin'/);
  assert.match(migration, /target_role <> 'user' OR new_role <> 'user'/);
  assert.match(migration, /REVOKE ALL ON FUNCTION public\.manage_profile/);
  assert.match(migration, /GRANT EXECUTE ON FUNCTION public\.manage_profile.*TO authenticated/s);
});
