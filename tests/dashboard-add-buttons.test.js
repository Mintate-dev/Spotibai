import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const dashboard = readFileSync('frontend/Dashboard/Dashboard.html', 'utf8');
const mainScript = [...dashboard.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .find(match => match[2].includes('function openAddCustomer()'))?.[2];

assert.ok(mainScript, 'Dashboard add-button handlers are present');

function functionSource(name) {
  const start = mainScript.indexOf(`function ${name}(`);
  const next = mainScript.indexOf('\n    function ', start + 1);
  assert.ok(start >= 0, `Missing ${name} handler`);
  assert.ok(next > start, `Missing end of ${name} handler`);
  return mainScript.slice(start, next);
}

function createButtonFixture() {
  const elements = Object.create(null);
  const createElement = () => {
    const classes = new Set();
    return {
      value: '',
      textContent: '',
      readOnly: false,
      checked: false,
      hidden: false,
      disabled: false,
      dataset: {},
      classList: {
        add: value => classes.add(value),
        remove: value => classes.delete(value),
        contains: value => classes.has(value)
      },
      dispatchEvent() {},
      focus() {}
    };
  };
  const document = {
    body: { style: { overflow: '' } },
    getElementById(id) {
      if (!elements[id]) elements[id] = createElement();
      return elements[id];
    }
  };
  const context = vm.createContext({
    Event: class {},
    can: () => true,
    document,
    fillSalesSelects() {},
    fillJhSelects() {},
    fillSdProductSelect() {},
    fillPaymentSales() {},
    setProductUnit() {},
    updateProductVisibilityUI() {},
    updateSdPriceHint() {},
    showJhFormModal() {
      document.getElementById('jhFormModal').classList.add('active');
    },
    showSdFormModal() {
      document.getElementById('sdFormModal').classList.add('active');
    },
    paymentTransactionFilter: ''
  });

  vm.runInContext([
    'openAddCustomer',
    'openAddProduct',
    'openAddEmp',
    'openAddSale',
    'openAddPayment'
  ].map(name => functionSource(name)).join('\n'), context);

  return { context, document };
}

test('all seven primary Add buttons are wired to their handlers', () => {
  const buttonHandlers = [
    /onclick="openAddCustomer\(\)"/,
    /onclick="openAddProduct\(\)"/,
    /onclick="openAddEmp\(\)"/,
    /onclick="openAddSale\(\)"/,
    /onclick="openAddJH\('\$\{selectedEmpNo\}'\)"/,
    /onclick="openAddSD\('\$\{selectedTransNo\}'\)"/,
    /onclick="openAddPayment\(\)"/
  ];

  for (const handler of buttonHandlers) {
    assert.match(dashboard, handler);
  }
});

test('Customer, Product, Employee, Sale, and Payment Add handlers open their forms', () => {
  const { context, document } = createButtonFixture();
  const cases = [
    ['openAddCustomer', 'customerModal', 'customerModalTitle', 'Add Customer'],
    ['openAddProduct', 'productModal', 'productModalTitle', 'Add Product'],
    ['openAddEmp', 'empModal', 'empModalTitle', 'Add Employee'],
    ['openAddSale', 'salesModal', 'salesModalTitle', 'New Sale'],
    ['openAddPayment', 'paymentModal', 'paymentModalTitle', 'Add Payment']
  ];

  for (const [handler, modalId, titleId, title] of cases) {
    context[handler]();
    assert.equal(document.getElementById(modalId).classList.contains('active'), true, `${handler} opens its form`);
    assert.equal(document.getElementById(titleId).textContent, title);
  }

  assert.equal(document.body.style.overflow, 'hidden');
});
