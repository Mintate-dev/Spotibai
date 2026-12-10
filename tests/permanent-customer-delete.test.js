import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const dashboard = readFileSync('frontend/Dashboard/Dashboard.html', 'utf8');
const migration = readFileSync(
  'backend/supabase/migrations/20261210040000_allow_safe_inactive_customer_purge.sql',
  'utf8'
);
const mainScript = [...dashboard.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .find(match => match[2].includes('function permanentlyDeleteCustomer('))?.[2];

assert.ok(mainScript, 'Customer permanent-delete handler is present');

function functionSource(name) {
  let start = mainScript.indexOf(`function ${name}(`);
  if (mainScript.slice(start - 6, start) === 'async ') start -= 6;
  const next = mainScript.indexOf('\n    function ', start + 1);
  assert.ok(start >= 0, `Missing ${name} handler`);
  assert.ok(next > start, `Missing end of ${name} handler`);
  return mainScript.slice(start, next);
}

function createDeleteContext({ confirmed, rpcError = null, isDeleted = true }) {
  const customer = { custNo: 'C0042', isDeleted, custName: 'Inactive customer' };
  const customers = [customer];
  const calls = [];
  const statusMessages = [];
  const context = vm.createContext({
    can: permission => permission === 'customers.delete',
    confirmDeleteAction: async options => {
      calls.push({ type: 'confirm', options });
      return confirmed;
    },
    getCustomers: () => customers,
    setDatabaseCache: (name, records) => {
      calls.push({ type: 'cache', name, records });
      customers.splice(0, customers.length, ...records);
    },
    renderCustomers: () => calls.push({ type: 'render' }),
    refreshDashboardActivity: async () => calls.push({ type: 'activity' }),
    showBackendStatus: (...args) => statusMessages.push(args),
    console: { error() {} },
    window: {
      spotibaiSupabaseReady: Promise.resolve({
        rpc: async (...args) => {
          calls.push({ type: 'rpc', args });
          return { error: rpcError };
        }
      })
    }
  });
  vm.runInContext(functionSource('permanentlyDeleteCustomer'), context);
  return { context, calls, customers, statusMessages };
}

test('inactive customer rows expose permanent delete separately from restore', () => {
  const customerRenderer = functionSource('renderCustomers');
  assert.match(customerRenderer, /if \(c\.isDeleted\)[\s\S]*Delete permanently/);
  assert.match(customerRenderer, /permanentlyDeleteCustomer\(\$\{dashboardActionArgument\(c\.custNo\)\}\)/);
});

test('permanent customer deletion requires confirmation and only updates UI after RPC success', async () => {
  const active = createDeleteContext({ confirmed: true, isDeleted: false });
  await active.context.permanentlyDeleteCustomer('C0042');
  assert.equal(active.calls.some(call => call.type === 'confirm'), false);
  assert.equal(active.calls.some(call => call.type === 'rpc'), false);

  const cancelled = createDeleteContext({ confirmed: false });
  await cancelled.context.permanentlyDeleteCustomer('C0042');
  assert.equal(cancelled.calls.some(call => call.type === 'rpc'), false);
  assert.equal(cancelled.customers.length, 1);

  const successful = createDeleteContext({ confirmed: true });
  await successful.context.permanentlyDeleteCustomer('C0042');
  const rpcArguments = successful.calls.find(call => call.type === 'rpc').args;
  assert.equal(rpcArguments[0], 'permanently_delete_inactive_customer');
  assert.equal(rpcArguments[1].p_custno, 'C0042');
  assert.equal(successful.customers.length, 0);
  assert.deepEqual(successful.statusMessages[0], ['Customer permanently deleted.', 'success']);

  const blocked = createDeleteContext({
    confirmed: true,
    rpcError: new Error('This customer has linked sales or Store history and cannot be permanently deleted.')
  });
  await blocked.context.permanentlyDeleteCustomer('C0042');
  assert.equal(blocked.customers.length, 1);
  assert.equal(blocked.statusMessages[0][1], 'error');
});

test('database purge requires delete permission and inactive unreferenced customer, then audits it', () => {
  assert.match(migration, /has_permission\('customers\.delete'\)/);
  assert.match(migration, /NOT customer_record\.is_deleted/);
  assert.match(migration, /FROM public\.sales WHERE custno = p_custno/);
  assert.match(migration, /FROM public\.store_customer_links WHERE custno = p_custno/);
  assert.match(migration, /FROM public\.store_orders WHERE custno = p_custno/);
  assert.match(migration, /INSERT INTO public\.audit_log/);
  assert.match(migration, /set_config\('spotibai\.customer_purge_custno'/);
  assert.doesNotMatch(migration, /GRANT\s+DELETE/i);
});
