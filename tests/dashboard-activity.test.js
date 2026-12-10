import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const dashboard = readFileSync('frontend/Dashboard/Dashboard.html', 'utf8');
const mainScript = [...dashboard.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .find(match => match[2].includes('function getDashboardActivity({ todayOnly = false } = {})'))?.[2];

assert.ok(mainScript, 'Dashboard activity rendering logic is present');

const start = mainScript.indexOf('function getDashboardActivity({ todayOnly = false } = {})');
const end = mainScript.indexOf('\n    function formatActivityDate(date)', start);
assert.ok(start >= 0 && end > start, 'Dashboard activity mapper is present');
const salesStart = mainScript.indexOf('function getTodaysSales(');
const salesEnd = mainScript.indexOf('\n    let dashboardActivityResetTimer', salesStart);
assert.ok(salesStart >= 0 && salesEnd > salesStart, 'daily sales mapper is present');
const paymentsStart = mainScript.indexOf('function renderPayments()');
const paymentsEnd = mainScript.indexOf('\n    function fillPaymentSales', paymentsStart);
assert.ok(paymentsStart >= 0 && paymentsEnd > paymentsStart, 'payments renderer is present');
const saleTotalStart = mainScript.indexOf('function getSaleTotal(');
const saleTotalEnd = mainScript.indexOf('\n    function updateSalesSearch', saleTotalStart);
assert.ok(saleTotalStart >= 0 && saleTotalEnd > saleTotalStart, 'sales total mapper is present');

function activityFor(entries, permissions, options) {
  const context = vm.createContext({
    can: permission => permissions.includes(permission),
    currentUser: { id: 'user-1' },
    databaseCache: { activity: entries },
    findUserById: () => null
  });
  vm.runInContext(mainScript.slice(start, end), context);
  return context.getDashboardActivity(options);
}

test('activity panel maps create, edit, delete, and restore audit events', () => {
  const actions = ['ADD', 'EDIT', 'DELETE', 'RESTORE'];
  const entries = actions.map((action, index) => ({
    audit_id: index + 1,
    table_name: 'product',
    action,
    record_key: `P00${index + 1}`,
    new_values: { description: `Product ${index + 1}` },
    action_by: 'user-1',
    action_at: new Date(Date.now() - index * 1000).toISOString()
  }));
  const activity = activityFor(entries, ['products.view']);

  assert.deepEqual(activity.map(item => item.title), [
    'Created Product',
    'Updated Product',
    'Removed Product',
    'Restored Product'
  ]);
  assert.ok(activity.every(item => item.page === 'products'));
  assert.ok(activity.every(item => item.description.endsWith('by you')));
});

test('activity panel identifies product publish and unpublish edits', () => {
  const entry = {
    table_name: 'product',
    action: 'EDIT',
    record_key: 'P001',
    old_values: { description: 'Sample', store_visible: true },
    new_values: { description: 'Sample', store_visible: false },
    action_by: 'user-1',
    action_at: new Date().toISOString()
  };
  const activity = activityFor([entry], ['products.view']);

  assert.equal(activity[0].title, 'Unpublished Product');
});

test('dashboard recent activity is limited to the current local day', () => {
  const now = new Date();
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 12);
  const entries = [
    {
      table_name: 'product',
      action: 'ADD',
      record_key: 'TODAY',
      new_values: { description: 'Today' },
      action_by: 'user-1',
      action_at: now.toISOString()
    },
    {
      table_name: 'product',
      action: 'ADD',
      record_key: 'YESTERDAY',
      new_values: { description: 'Yesterday' },
      action_by: 'user-1',
      action_at: yesterday.toISOString()
    }
  ];

  assert.deepEqual(activityFor(entries, ['products.view'], { todayOnly: true }).map(item => item.description), [
    'Today · by you'
  ]);
  assert.equal(activityFor(entries, ['products.view']).length, 2);
});

test('activity panel respects granular read permissions', () => {
  const entries = [{
    table_name: 'jobhistory',
    action: 'ADD',
    record_key: 'E0001|JOB1|2025-01-01',
    new_values: { empno: 'E0001' },
    action_by: 'user-1',
    action_at: new Date().toISOString()
  }];

  assert.equal(activityFor(entries, ['hr.jhView']).length, 1);
  assert.equal(activityFor(entries, ['hr.view']).length, 0);
});

test('recent sales includes today transactions without audit entries and ignores inactive or old sales', () => {
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const dateKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const entries = [
    { table_name: 'sales', action: 'ADD', record_key: 'TODAY', new_values: { transno: 'TODAY' }, action_at: now.toISOString() },
    { table_name: 'sales', action: 'ADD', record_key: 'YESTERDAY', new_values: { transno: 'YESTERDAY' }, action_at: yesterday.toISOString() },
    { table_name: 'sales', action: 'ADD', record_key: 'DELETED', new_values: { transno: 'DELETED' }, action_at: now.toISOString() },
    { table_name: 'sales', action: 'EDIT', record_key: 'EDITED', new_values: { transno: 'EDITED' }, action_at: now.toISOString() }
  ];
  const sales = [
    { transNo: 'TODAY' },
    { transNo: 'STORE-TODAY', salesDate: dateKey(yesterday) },
    { transNo: 'DATE-TODAY', salesDate: dateKey(now) },
    { transNo: 'YESTERDAY', salesDate: dateKey(yesterday) },
    { transNo: 'DELETED', salesDate: dateKey(now), isDeleted: true },
    { transNo: 'EDITED', salesDate: dateKey(now), isDeleted: true }
  ];
  const context = vm.createContext({ databaseCache: { activity: entries }, Date, Map, Set, Number });
  vm.runInContext(mainScript.slice(salesStart, salesEnd), context);

  const results = Array.from(context.getTodaysSales(sales, [
    { transNo: 'STORE-TODAY', createdAt: now.toISOString() },
    { transNo: 'YESTERDAY', createdAt: yesterday.toISOString() }
  ]), item => item.sale.transNo);
  assert.deepEqual(results.sort(), ['TODAY', 'STORE-TODAY', 'DATE-TODAY'].sort());
});

function renderFilteredPayments({ sale, storeOrders = [], saleDetails = [], customers = [], permissions = [] }) {
  const contentArea = { innerHTML: '' };
  const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
  const context = vm.createContext({
    can: permission => permissions.includes(permission),
    paymentFilter: 'active',
    paymentSearch: '',
    paymentTransactionFilter: sale.transNo,
    getPayments: () => [],
    getStoreOrders: () => storeOrders,
    getSales: () => [sale],
    getSDetails: () => saleDetails,
    getCustomers: () => customers,
    latestUnitPrice: () => 0,
    storeOrderPaymentLabel: order => `Cash on delivery (${order.paymentTerm}) · Awaiting payment`,
    escapeDashboardHtml: escapeHtml,
    document: { getElementById: () => contentArea }
  });
  vm.runInContext(
    `${mainScript.slice(saleTotalStart, saleTotalEnd)}\n${mainScript.slice(paymentsStart, paymentsEnd)}\nrenderPayments();`,
    context
  );
  return contentArea.innerHTML;
}

test('filtered Store payments show the order receipt and explain missing payment receipts', () => {
  const html = renderFilteredPayments({
    sale: { transNo: 'SO000003', salesDate: '2026-12-10', custNo: 'C0001' },
    storeOrders: [{
      transNo: 'SO000003',
      orderTotal: 2715.34,
      paymentMethod: 'cash_on_delivery',
      paymentTerm: 'COD',
      paymentStatus: 'awaiting_payment'
    }]
  });

  assert.match(html, /Store order receipt/);
  assert.match(html, /SO000003/);
  assert.match(html, /\$2,715\.34/);
  assert.match(html, /No payment receipt number exists until a payment is recorded/);
  assert.match(html, /No payment has been recorded for transaction SO000003 yet/);
});

test('filtered non-Store sale shows its list details when no payment row exists', () => {
  const html = renderFilteredPayments({
    sale: { transNo: 'SA000012', salesDate: '2026-12-10', custNo: 'C0001' },
    saleDetails: [{ transNo: 'SA000012', prodCode: 'P001', quantity: 2, unitPrice: 25 }],
    customers: [{ custNo: 'C0001', custName: 'Sample Customer' }],
    permissions: ['customers.view']
  });

  assert.match(html, /Sales transaction/);
  assert.match(html, /SA000012/);
  assert.match(html, /2026-12-10/);
  assert.match(html, /Sample Customer/);
  assert.match(html, /\$50\.00/);
  assert.match(html, /No payment recorded/);
  assert.match(html, /No payment receipt number exists until a payment is recorded/);
});
