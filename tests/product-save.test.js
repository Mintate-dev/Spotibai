import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const dashboard = readFileSync('frontend/Dashboard/Dashboard.html', 'utf8');
const mainScript = [...dashboard.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .find(match => match[2].includes('async function saveProduct(e)'))?.[2];

assert.ok(mainScript, 'Dashboard product script is present');

function between(start, end) {
  const startIndex = mainScript.indexOf(start);
  const endIndex = mainScript.indexOf(end, startIndex + start.length);
  assert.ok(startIndex >= 0, `Missing source section: ${start}`);
  assert.ok(endIndex > startIndex, `Missing end section: ${end}`);
  return mainScript.slice(startIndex, endIndex);
}

const databaseHelpers = between('function recordFromDatabase(', 'function setDatabaseCache(');
const authorizationHelpers = between('function hasProfilePermission(', 'function canModule(')
  + between('async function verifyProductAuthorization(', 'async function refreshProductPublishingData(');
const productErrorHelpers = between('function logProductSaveError(', 'async function saveProduct(e)');
const saveProductSource = between('async function saveProduct(e)', 'async function softDeleteProduct(code)');
const renderProductsSource = between('function renderProducts() {', 'function updateProductSearch(input)');
const priceModalSource = between('function showPriceModal()', 'function savePrice(e)');
const persistSource = between('async function persistDatabaseCollection(', 'function saveDatabaseCollection(');
const productStampFormatterSource = between('function formatProductStamp(', 'function formatCurrentErpPrice(');

function normalize(value) {
  return JSON.parse(JSON.stringify(value));
}

function makeDocument(values) {
  const errorClasses = new Set();
  const elements = {
    productError: {
      textContent: '',
      classList: {
        add: value => errorClasses.add(value),
        remove: value => errorClasses.delete(value)
      }
    },
    prodEditCode: { value: values.editCode || '' },
    prodCode: { value: values.prodCode || 'AD0001', readOnly: false },
    prodDesc: { value: values.description || 'Product' },
    prodUnit: { value: values.unit || 'pc' },
    prodStoreVisible: { checked: values.storeVisible === true },
    productModal: { classList: { add() {}, remove() {} } }
  };
  return {
    elements,
    errorClasses,
    document: {
      body: { style: { overflow: '' } },
      getElementById: id => elements[id],
      querySelector: () => ({})
    }
  };
}

function createSaveContext({ products = [], editCode = '', storeVisible = false, touched = false, saveError = null } = {}) {
  const dom = makeDocument({ editCode, storeVisible });
  const saved = [];
  const authorizationChecks = [];
  let modalClosed = false;
  const context = vm.createContext({
    console: { error() {} },
    document: dom.document,
    window: { spotibaiSupabaseReady: Promise.resolve({}) },
    currentUser: { id: 'auth-user' },
    productSaving: false,
    productVisibilityTouched: touched,
    getProducts: () => products,
    can: () => true,
    makeStamp: action => action,
    verifyProductAuthorization: async (_client, permission, action) => {
      authorizationChecks.push({ permission, action });
    },
    saveProducts: async (list, messages) => {
      saved.push({ list: normalize(list), messages });
      if (saveError) throw saveError;
    },
    setProductSavingState(isSaving) {
      context.productSaving = isSaving;
    },
    closeProductModal() {
      modalClosed = true;
    },
    renderProducts() {}
  });
  vm.runInContext(productErrorHelpers + saveProductSource, context);
  return {
    context,
    dom,
    saved,
    authorizationChecks,
    get modalClosed() { return modalClosed; }
  };
}

function makeProductClient({ userId = 'auth-user', profile }) {
  return {
    auth: {
      async getSession() {
        return { data: { session: userId ? { user: { id: userId } } : null }, error: null };
      },
      async getUser() {
        return { data: { user: userId ? { id: userId } : null }, error: null };
      }
    },
    from(table) {
      assert.equal(table, 'profiles');
      return {
        select() { return this; },
        eq(column, value) {
          assert.equal(column, 'id');
          assert.equal(value, userId);
          return this;
        },
        async maybeSingle() {
          return { data: profile, error: null };
        }
      };
    }
  };
}

test('active Super Admin and explicitly authorized users pass fresh product authorization', async () => {
  for (const profile of [
    { id: 'auth-user', role: 'superadmin', account_status: 'active', permissions: {} },
    { id: 'auth-user', role: 'user', account_status: 'active', permissions: { 'products.view': true, 'products.edit': true } }
  ]) {
    const context = vm.createContext({
      currentUser: { id: 'auth-user', email: 'retained@example.test', role: 'user', perms: {} },
      hasProfilePermission(profileRow, permission) {
        if (profileRow.role === 'superadmin') return true;
        return Boolean(profileRow.perms?.[permission] && profileRow.perms?.['products.view']);
      }
    });
    vm.runInContext(authorizationHelpers, context);
    context.can = permission => context.hasProfilePermission(context.currentUser, permission);
    await context.verifyProductAuthorization(makeProductClient({ profile }), 'products.edit', 'edit products');
    assert.equal(context.currentUser.email, 'retained@example.test');
    assert.equal(context.currentUser.role, profile.role);
  }
});

test('product authorization rejects inactive profiles, missing permissions, and missing sessions', async () => {
  const cases = [
    {
      profile: { id: 'auth-user', role: 'user', account_status: 'blocked', permissions: { 'products.view': true, 'products.edit': true } },
      userId: 'auth-user',
      message: /active profile/
    },
    {
      profile: { id: 'auth-user', role: 'user', account_status: 'active', permissions: { 'products.view': true } },
      userId: 'auth-user',
      message: /products\.edit permission/
    },
    { profile: null, userId: null, message: /session is unavailable/ }
  ];

  for (const scenario of cases) {
    const context = vm.createContext({
      currentUser: { id: 'auth-user', role: 'user', perms: { 'products.view': true, 'products.edit': true } },
      hasProfilePermission(profileRow, permission) {
        return profileRow.role === 'superadmin'
          || Boolean(profileRow.perms?.[permission] && profileRow.perms?.['products.view']);
      }
    });
    vm.runInContext(authorizationHelpers, context);
    context.can = permission => context.hasProfilePermission(context.currentUser, permission);
    await assert.rejects(
      context.verifyProductAuthorization(makeProductClient(scenario), 'products.edit', 'edit products'),
      scenario.message
    );
  }
});

test('manual publish and unpublish submit the explicit Store visibility choice', async t => {
  for (const [before, requested] of [[false, true], [true, false]]) {
    await t.test(`${before ? 'unpublish' : 'publish'} product`, async () => {
      const fixture = createSaveContext({
        products: [{ prodCode: 'AD0001', description: 'Product', unit: 'pc', storeVisible: before, isDeleted: false }],
        editCode: 'AD0001',
        storeVisible: requested,
        touched: true
      });

      await fixture.context.saveProduct({ preventDefault() {} });

      assert.equal(fixture.saved[0].list[0].storeVisible, requested);
      assert.equal(fixture.authorizationChecks[0].permission, 'products.edit');
      assert.equal(fixture.saved[0].messages.successMessage, requested
        ? 'Product published successfully.'
        : 'Product unpublished successfully.');
      assert.equal(fixture.modalClosed, true);
    });
  }
});

test('editing other fields preserves server-cached visibility when the toggle was untouched', async () => {
  const fixture = createSaveContext({
    products: [{ prodCode: 'AD0001', description: 'Old name', unit: 'pc', storeVisible: true, isDeleted: false }],
    editCode: 'AD0001',
    storeVisible: false,
    touched: false
  });
  fixture.dom.elements.prodDesc.value = 'Updated name';

  await fixture.context.saveProduct({ preventDefault() {} });

  assert.equal(fixture.saved[0].list[0].storeVisible, true);
  assert.equal(fixture.saved[0].messages.successMessage, 'Product updated successfully.');
});

test('editing a product keeps its row position by stable product-code ordering', () => {
  let products = [
    { prodCode: 'P003', description: 'Third', unit: 'pc', storeVisible: false, isDeleted: false },
    { prodCode: 'P001', description: 'First', unit: 'pc', storeVisible: false, isDeleted: false },
    { prodCode: 'P002', description: 'Second', unit: 'pc', storeVisible: false, isDeleted: false }
  ];
  const area = { innerHTML: '' };
  const context = vm.createContext({
    can: () => false,
    document: { getElementById: id => id === 'contentArea' ? area : null },
    escapeDashboardHtml: value => String(value),
    formatCurrentErpPrice: () => '$1.00',
    formatProductStamp: value => value,
    getProductStoreStatus: product => ({
      filter: product.storeVisible ? 'published' : 'unpublished',
      label: product.storeVisible ? 'PUBLISHED' : 'UNPUBLISHED',
      className: product.storeVisible ? 'store-status-published' : 'store-status-unpublished'
    }),
    getProducts: () => products,
    productFilter: 'active',
    productSearch: '',
    productStatusFilter: 'all'
  });
  vm.runInContext(renderProductsSource, context);

  context.renderProducts();
  const initialOrder = [...area.innerHTML.matchAll(/<td><strong>(P\d+)<\/strong><\/td>/g)]
    .map(match => match[1]);
  products = [
    { ...products[0], description: 'Renamed third product', storeVisible: true },
    products[2],
    products[1]
  ];
  context.renderProducts();
  const editedOrder = [...area.innerHTML.matchAll(/<td><strong>(P\d+)<\/strong><\/td>/g)]
    .map(match => match[1]);

  assert.deepEqual(initialOrder, ['P001', 'P002', 'P003']);
  assert.deepEqual(editedOrder, initialOrder);
});

test('price add and edit forms replace the history panel and return to its selected tab', () => {
  const activeClasses = new Set(['active']);
  const formClasses = new Set();
  const priceHistoryModal = {
    classList: {
      add: value => activeClasses.add(value),
      contains: value => activeClasses.has(value),
      remove: value => activeClasses.delete(value)
    }
  };
  const priceModal = {
    classList: {
      add: value => formClasses.add(value),
      contains: value => formClasses.has(value),
      remove: value => formClasses.delete(value)
    }
  };
  const elements = {
    priceHistModal: priceHistoryModal,
    priceModal,
    priceModalTitle: { textContent: '' },
    priceModalSub: { textContent: '' },
    priceSaveBtn: { textContent: '' },
    priceEditKey: { value: '' },
    priceProdCode: { value: '' },
    priceEffDate: { value: '', readOnly: false },
    priceUnitPrice: { value: '' },
    priceError: { classList: { remove() {} } }
  };
  const document = {
    body: { style: { overflow: '' } },
    getElementById: id => elements[id]
  };
  const context = vm.createContext({
    can: () => true,
    document,
    getPrices: () => [{ prodCode: 'P001', effDate: '2026-01-01', unitPrice: 10, isDeleted: false }],
    priceKey: price => `${price.prodCode}|${price.effDate}`,
    priceFilter: 'inactive',
    returnToPriceHistory: false
  });
  vm.runInContext(priceModalSource, context);

  context.openAddPrice('P001');
  assert.equal(activeClasses.has('active'), false);
  assert.equal(formClasses.has('active'), true);
  context.closePriceModal();
  assert.equal(activeClasses.has('active'), true);
  assert.equal(formClasses.has('active'), false);
  assert.equal(document.body.style.overflow, 'hidden');
  assert.equal(context.priceFilter, 'inactive');

  context.openEditPrice('P001', '2026-01-01');
  assert.equal(activeClasses.has('active'), false);
  assert.equal(formClasses.has('active'), true);
  context.closePriceModal();
  assert.equal(activeClasses.has('active'), true);
  assert.equal(formClasses.has('active'), false);
  assert.equal(document.body.style.overflow, 'hidden');
  assert.equal(context.priceFilter, 'inactive');
});

test('product creation honors an explicitly selected Store visibility value', async () => {
  const fixture = createSaveContext({ storeVisible: true, touched: true });

  await fixture.context.saveProduct({ preventDefault() {} });

  assert.equal(fixture.saved[0].list[0].storeVisible, true);
  assert.equal(fixture.authorizationChecks[0].permission, 'products.add');
  assert.equal(fixture.saved[0].messages.successMessage, 'Product created successfully.');
});

test('failed update keeps the editor open and maps the audit-stamp error safely', async () => {
  const error = Object.assign(new Error('value too long for type character varying(60)'), {
    code: '22001',
    details: 'internal database detail',
    hint: ''
  });
  const fixture = createSaveContext({
    products: [{ prodCode: 'AD0001', description: 'Product', unit: 'pc', storeVisible: false, isDeleted: false }],
    editCode: 'AD0001',
    storeVisible: true,
    touched: true,
    saveError: error
  });

  await fixture.context.saveProduct({ preventDefault() {} });

  assert.match(fixture.dom.elements.productError.textContent, /audit stamp.*60-character limit.*22001/i);
  assert.doesNotMatch(fixture.dom.elements.productError.textContent, /internal database detail/);
  assert.equal(fixture.modalClosed, false);
  assert.ok(fixture.dom.errorClasses.has('show'));
});

test('product updates send only changed columns and do not reset unchanged store_visible', async t => {
  const definition = {
    table: 'product',
    key: ['prodCode'],
    columns: {
      prodcode: 'prodCode',
      description: 'description',
      unit: 'unit',
      store_visible: 'storeVisible',
      is_deleted: 'isDeleted',
      stamp: 'stamp'
    }
  };
  const cases = [
    {
      before: { prodCode: 'AD0001', description: 'Old', unit: 'pc', storeVisible: true, isDeleted: false },
      after: { prodCode: 'AD0001', description: 'New', unit: 'pc', storeVisible: true, isDeleted: false },
      expected: { description: 'New' }
    },
    {
      before: { prodCode: 'AD0001', description: 'Old', unit: 'pc', storeVisible: false, isDeleted: false },
      after: { prodCode: 'AD0001', description: 'Old', unit: 'pc', storeVisible: true, isDeleted: false },
      expected: { store_visible: true }
    }
  ];

  for (const { before, after, expected } of cases) {
    await t.test(JSON.stringify(expected), async () => {
      let updatePayload;
      const returnedRow = {
        prodcode: after.prodCode,
        description: after.description,
        unit: after.unit,
        store_visible: after.storeVisible,
        is_deleted: after.isDeleted,
        stamp: 'EDIT'
      };
      const client = {
        from(table) {
          assert.equal(table, 'product');
          return {
            update(payload) {
              updatePayload = payload;
              return this;
            },
            eq() { return this; },
            select() { return this; },
            async single() { return { data: returnedRow, error: null }; }
          };
        }
      };
      const context = vm.createContext({
        window: { spotibaiSupabaseReady: Promise.resolve(client) },
        databaseSnapshots: { products: [before] },
        DATABASE_TABLES: { products: definition },
        activePage: 'products',
        setDatabaseCache() {},
        refreshDashboardActivity: async () => {},
        navigateTo() {},
        showBackendStatus() {}
      });
      vm.runInContext(`${databaseHelpers}\n${persistSource}`, context);

      await context.persistDatabaseCollection('products', [{ ...after }], { successMessage: 'saved' });

      assert.deepEqual(normalize(updatePayload), expected);
    });
  }
});

test('audit-stamp migration keeps every trigger action within varchar(60)', () => {
  const migration = readFileSync('backend/supabase/migrations/20261209030000_audit_stamp_length.sql', 'utf8');
  assert.match(migration, /left\(actor, greatest\(0, 60 - char_length\(action_label\) - char_length\(occurred_at\) - 2\)\)/i);

  const timestamp = '2026-12-09 03:23 AM';
  const actor = '12345678-1234-1234-1234-123456789012';
  for (const action of ['ADD', 'EDIT', 'DELETE', 'RESTORE']) {
    const maxActorLength = Math.max(0, 60 - action.length - timestamp.length - 2);
    const stamp = `${action} ${actor.slice(0, maxActorLength)} ${timestamp}`;
    assert.ok(stamp.length <= 60, `${action} stamp length was ${stamp.length}`);
    assert.ok(stamp.endsWith(timestamp));
  }
});

test('product stamp display removes a legacy UUID from EDIT stamps only', () => {
  const context = vm.createContext({});
  vm.runInContext(productStampFormatterSource, context);

  assert.equal(
    context.formatProductStamp('EDIT 12345678-1234-1234-1234-12345678901 2026-12-09 03:45 AM'),
    'EDIT system 2026-12-09 03:45 AM'
  );
  assert.equal(
    context.formatProductStamp('EDIT 2026-12-09 03:50 AM'),
    'EDIT system 2026-12-09 03:50 AM'
  );
  assert.equal(
    context.formatProductStamp('ADD 12345678-1234-1234-1234-123456789012 2026-12-09 03:45 AM'),
    'ADD 12345678-1234-1234-1234-123456789012 2026-12-09 03:45 AM'
  );
});
