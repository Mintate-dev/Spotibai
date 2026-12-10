import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const dashboard = readFileSync('frontend/Dashboard/Dashboard.html', 'utf8');
const migration = readFileSync(
  'backend/supabase/migrations/20261210120000_allow_safe_inactive_product_sale_purge.sql',
  'utf8'
);
const productHistoryMigration = readFileSync(
  'backend/supabase/migrations/20261210130000_allow_product_history_purge.sql',
  'utf8'
);
const mainScript = [...dashboard.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .find(match => match[2].includes('function permanentlyDeleteProduct('))?.[2];

assert.ok(mainScript, 'Product and sale permanent-delete handlers are present');

function functionSource(name) {
  let start = mainScript.indexOf(`function ${name}(`);
  if (mainScript.slice(start - 6, start) === 'async ') start -= 6;
  const next = mainScript.indexOf('\n    function ', start + 1);
  assert.ok(start >= 0, `Missing ${name} handler`);
  assert.ok(next > start, `Missing end of ${name} handler`);
  return mainScript.slice(start, next);
}

function createDeleteContext({ confirmed, permission = true, rpcError = null }) {
  const products = [{ prodCode: 'P00001', isDeleted: true }];
  const prices = [{ prodCode: 'P00001' }];
  const sales = [{ transNo: 'TR000001', isDeleted: true }];
  const saleDetails = [{ transNo: 'TR000001', prodCode: 'P00001' }];
  const calls = [];
  const statusMessages = [];
  const context = vm.createContext({
    can: () => permission,
    confirmDeleteAction: async options => {
      calls.push({ type: 'confirm', options });
      return confirmed;
    },
    getProducts: () => products,
    getPrices: () => prices,
    getSales: () => sales,
    getSDetails: () => saleDetails,
    setDatabaseCache: (name, records) => {
      calls.push({ type: 'cache', name });
      if (name === 'products') products.splice(0, products.length, ...records);
      if (name === 'prices') prices.splice(0, prices.length, ...records);
      if (name === 'sales') sales.splice(0, sales.length, ...records);
      if (name === 'saleDetails') saleDetails.splice(0, saleDetails.length, ...records);
    },
    renderProducts: () => calls.push({ type: 'render-products' }),
    renderSales: () => calls.push({ type: 'render-sales' }),
    clearBackendStatus: () => calls.push({ type: 'clear-backend-status' }),
    refreshDashboardActivity: async () => calls.push({ type: 'activity' }),
    showBackendStatus: (...args) => statusMessages.push(args),
    console: { error() {} },
    selectedProdCode: null,
    window: {
      spotibaiSupabaseReady: Promise.resolve({
        rpc: async (...args) => {
          calls.push({ type: 'rpc', args });
          return { error: rpcError };
        }
      }),
      alert: message => statusMessages.push([message, 'alert'])
    }
  });
  vm.runInContext(functionSource('permanentlyDeleteProduct'), context);
  vm.runInContext(functionSource('permanentlyDeleteSale'), context);
  return { context, calls, products, sales, saleDetails, statusMessages };
}

test('inactive product and sale rows expose permanent delete alongside restore', () => {
  assert.match(functionSource('renderProducts'), /if \(p\.isDeleted\)[\s\S]*permanentlyDeleteProduct/);
  assert.match(functionSource('renderSales'), /s\.isDeleted[\s\S]*permanentlyDeleteSale/);
});

test('permanent product and sale deletion require inactive rows, permission, and confirmation', async () => {
  const active = createDeleteContext({ confirmed: true });
  active.products[0].isDeleted = false;
  active.sales[0].isDeleted = false;
  await active.context.permanentlyDeleteProduct('P00001');
  await active.context.permanentlyDeleteSale('TR000001');
  assert.equal(active.calls.some(call => call.type === 'confirm' || call.type === 'rpc'), false);

  const denied = createDeleteContext({ confirmed: true, permission: false });
  await denied.context.permanentlyDeleteProduct('P00001');
  await denied.context.permanentlyDeleteSale('TR000001');
  assert.equal(denied.calls.some(call => call.type === 'confirm' || call.type === 'rpc'), false);

  const cancelled = createDeleteContext({ confirmed: false });
  await cancelled.context.permanentlyDeleteProduct('P00001');
  await cancelled.context.permanentlyDeleteSale('TR000001');
  assert.equal(cancelled.calls.some(call => call.type === 'rpc'), false);
});

test('successful purge calls the guarded RPC and removes matching cached rows', async () => {
  const context = createDeleteContext({ confirmed: true });
  await context.context.permanentlyDeleteProduct('P00001');
  await context.context.permanentlyDeleteSale('TR000001');
  const rpcCalls = context.calls.filter(call => call.type === 'rpc').map(call => call.args);
  assert.equal(rpcCalls[0][0], 'permanently_delete_inactive_product');
  assert.equal(rpcCalls[0][1].p_prodcode, 'P00001');
  assert.equal(rpcCalls[1][0], 'permanently_delete_inactive_sale');
  assert.equal(rpcCalls[1][1].p_transno, 'TR000001');
  assert.equal(context.products.length, 0);
  assert.equal(context.calls.some(call => call.type === 'cache' && call.name === 'prices'), true);
  assert.equal(context.sales.length, 0);
  assert.equal(context.saleDetails.length, 0);
  assert.equal(context.statusMessages.length, 0);
  assert.equal(context.calls.filter(call => call.type === 'clear-backend-status').length, 2);
});

test('database rejections preserve cached rows and display the backend reason', async () => {
  const context = createDeleteContext({
    confirmed: true,
    rpcError: new Error('This sale has payment or Store-order history and cannot be permanently deleted.')
  });
  await context.context.permanentlyDeleteSale('TR000001');
  assert.equal(context.sales.length, 1);
  assert.equal(context.saleDetails.length, 1);
  assert.equal(context.statusMessages[0][0], 'This sale has payment or Store-order history and cannot be permanently deleted.');
  assert.equal(context.statusMessages[0][1], 'alert');
});

test('database purges enforce inactive rows, preserve references, and audit permanent deletes', () => {
  assert.match(migration, /has_permission\('products\.delete'\)/);
  assert.match(migration, /has_permission\('sales\.delete'\)/);
  assert.match(migration, /NOT product_record\.is_deleted/);
  assert.match(migration, /NOT sale_record\.is_deleted/);
  assert.match(migration, /FROM public\.payment WHERE transno = p_transno/);
  assert.match(migration, /FROM public\.store_orders WHERE transno = p_transno/);
  assert.match(migration, /DELETE FROM public\.salesdetail WHERE transno = sale_record\.transno/);
  assert.match(migration, /INSERT INTO public\.audit_log/);
  assert.match(migration, /spotibai\.product_purge_prodcode/);
  assert.match(migration, /spotibai\.sale_purge_transno/);
  assert.match(productHistoryMigration, /DELETE FROM public\.salesdetail WHERE prodcode = product_record\.prodcode/);
  assert.match(productHistoryMigration, /DELETE FROM public\.pricehist WHERE prodcode = product_record\.prodcode/);
  assert.match(productHistoryMigration, /INSERT INTO public\.audit_log/);
  assert.doesNotMatch(migration, /GRANT\s+DELETE/i);
});
