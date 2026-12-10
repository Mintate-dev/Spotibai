import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const store = readFileSync('frontend/Store/store.js', 'utf8');
const migration = readFileSync('backend/supabase/migrations/20261210050000_store_account_carts.sql', 'utf8');

function extractFunction(name) {
  const match = store.match(new RegExp(`(?:async\\s+)?function ${name}\\([^)]*\\) \\{[\\s\\S]*?\\n\\}`));
  assert.ok(match, `${name} is present`);
  return match[0];
}

function createCartContext({
  sessionCart = null,
  checkoutCart = null,
  localCart = null,
  accountCart = null,
  accountCartLoad = null
} = {}) {
  const sessionValues = new Map([
    ['spotibai-store-cart', sessionCart],
    ['spotibai-checkout-cart', checkoutCart]
  ]);
  let savedAccountCart = accountCart;
  const accountCartWrites = [];
  let queriedAccountId;
  const sessionStorage = {
    getItem(key) {
      return sessionValues.get(key) ?? null;
    },
    setItem(key, value) {
      sessionValues.set(key, value);
    },
    removeItem(key) {
      sessionValues.delete(key);
    }
  };
  const localStorage = {
    getItem() {
      return localCart;
    },
    setItem() {
      assert.fail('Cart data should not be written to localStorage');
    }
  };
  const products = [{
    code: 'AK0004',
    description: 'New product',
    unit: 'ea',
    numericPrice: 1,
    price: '1.00'
  }];
  const supabase = {
    from(table) {
      assert.equal(table, 'store_carts');
      return {
        upsert: async (record, options) => {
          accountCartWrites.push({ record, options });
          savedAccountCart = record.items;
          return { error: null };
        },
        select() {
          return {
            eq(column, value) {
              assert.equal(column, 'user_id');
              queriedAccountId = value;
              return {
                maybeSingle: async () => accountCartLoad
                  ? await accountCartLoad
                  : {
                    data: savedAccountCart === null ? null : { items: savedAccountCart },
                    error: null
                  }
              };
            }
          };
        }
      };
    }
  };
  const context = vm.createContext({
    cart: [],
    cartAccountId: null,
    cartPersistenceReady: true,
    cartLoadVersion: 0,
    cartSaveQueue: Promise.resolve(),
    cartStorageKey: 'spotibai-store-cart',
    checkoutCartStorageKey: 'spotibai-checkout-cart',
    maxCartQuantity: 99,
    catalogReady: true,
    products,
    getCartProduct: code => products.find(product => product.code === code),
    supabase,
    window: { sessionStorage, localStorage },
    console,
    cartFeedback: { textContent: '' },
    showToast() {},
    renderCart() {}
  });

  vm.runInContext([
    extractFunction('parseCart'),
    extractFunction('mergeCartItems'),
    extractFunction('saveCart'),
    extractFunction('updateCart'),
    extractFunction('addToCart'),
    extractFunction('initializeCart'),
    extractFunction('loadAccountCart')
  ].join('\n'), context);

  return {
    context,
    getSessionCart: () => sessionValues.get('spotibai-store-cart') ?? null,
    getCheckoutCart: () => sessionValues.get('spotibai-checkout-cart') ?? null,
    getAccountCart: () => savedAccountCart,
    getAccountCartWrites: () => accountCartWrites,
    getQueriedAccountId: () => queriedAccountId
  };
}

test('a cart saved by an earlier browser visit does not prefill a new session', () => {
  const fixture = createCartContext({
    localCart: JSON.stringify([{ productCode: 'AK0003', quantity: 1 }])
  });

  fixture.context.initializeCart();

  assert.deepEqual(JSON.parse(JSON.stringify(fixture.context.cart)), []);
});

test('cart changes persist across reloads in the same tab session', () => {
  const fixture = createCartContext();
  fixture.context.cart = [{ productCode: 'AK0003', quantity: 2 }];

  fixture.context.saveCart();

  assert.deepEqual(JSON.parse(fixture.getSessionCart()), [
    { productCode: 'AK0003', quantity: 2 }
  ]);

  const reloaded = createCartContext({ sessionCart: fixture.getSessionCart() });
  reloaded.context.initializeCart();
  assert.deepEqual(JSON.parse(JSON.stringify(reloaded.context.cart)), [
    { productCode: 'AK0003', quantity: 2 }
  ]);
});

test('checkout handoff cart is restored into the current tab cart', () => {
  const fixture = createCartContext({
    checkoutCart: JSON.stringify([{ productCode: 'AK0003', quantity: 2 }])
  });

  fixture.context.initializeCart();

  assert.deepEqual(JSON.parse(JSON.stringify(fixture.context.cart)), [
    { productCode: 'AK0003', quantity: 2 }
  ]);
  assert.equal(fixture.getCheckoutCart(), null);
  assert.deepEqual(JSON.parse(fixture.getSessionCart()), [
    { productCode: 'AK0003', quantity: 2 }
  ]);
});

test('a signed-in account cart is loaded, merged with guest items, and saved remotely', async () => {
  const fixture = createCartContext({
    sessionCart: JSON.stringify([{ productCode: 'AK0003', quantity: 1 }]),
    accountCart: [{ productCode: 'AK0003', quantity: 2 }]
  });
  fixture.context.initializeCart();

  await fixture.context.loadAccountCart('account-1');
  await fixture.context.cartSaveQueue;

  assert.deepEqual(JSON.parse(JSON.stringify(fixture.context.cart)), [
    { productCode: 'AK0003', quantity: 3 }
  ]);
  assert.equal(fixture.context.cartAccountId, 'account-1');
  assert.equal(fixture.getSessionCart(), null);
  assert.equal(fixture.getQueriedAccountId(), 'account-1');
  assert.deepEqual(JSON.parse(JSON.stringify(fixture.getAccountCart())), [
    { productCode: 'AK0003', quantity: 3 }
  ]);
  assert.deepEqual(JSON.parse(JSON.stringify(fixture.getAccountCartWrites()[0].record)), {
    user_id: 'account-1',
    items: [{ productCode: 'AK0003', quantity: 3 }]
  });
  assert.equal(fixture.getAccountCartWrites()[0].options.onConflict, 'user_id');
});

test('adding a product while the account cart loads keeps the item and merges it into the saved cart', async () => {
  let resolveAccountCart;
  const accountCartLoad = new Promise(resolve => {
    resolveAccountCart = resolve;
  });
  const fixture = createCartContext({ accountCartLoad });

  const loading = fixture.context.loadAccountCart('account-1');
  assert.equal(fixture.context.cartPersistenceReady, false);
  assert.equal(fixture.context.addToCart('AK0004'), true);

  resolveAccountCart({
    data: { items: [{ productCode: 'AK0003', quantity: 2 }] },
    error: null
  });
  await loading;
  await fixture.context.cartSaveQueue;

  assert.deepEqual(JSON.parse(JSON.stringify(fixture.context.cart)), [
    { productCode: 'AK0003', quantity: 2 },
    { productCode: 'AK0004', quantity: 1 }
  ]);
  assert.deepEqual(JSON.parse(JSON.stringify(fixture.getAccountCartWrites()[0].record.items)), [
    { productCode: 'AK0003', quantity: 2 },
    { productCode: 'AK0004', quantity: 1 }
  ]);
  assert.equal(fixture.context.cartPersistenceReady, true);
});

test('signing out clears the visible cart without deleting the saved account cart', () => {
  const removedStorageKeys = [];
  const elements = {
    profileDeliveryAddress: { value: 'Saved address' },
    storeEnrollmentNotice: { hidden: false }
  };
  const context = vm.createContext({
    cart: [{ productCode: 'AK0003', quantity: 3 }],
    cartAccountId: 'account-1',
    cartPersistenceReady: false,
    cartLoadVersion: 0,
    returnToCheckoutAfterSignIn: false,
    cartStorageKey: 'spotibai-store-cart',
    accountDataRequestVersion: 0,
    avatarRequestVersion: 0,
    currentAccount: { id: 'account-1' },
    accountButton: {
      hasAttribute: () => false,
      setAttribute() {},
      textContent: ''
    },
    document: {
      getElementById: id => elements[id],
      querySelectorAll: () => []
    },
    window: { sessionStorage: { removeItem: key => removedStorageKeys.push(key) } },
    setAuthMode() {},
    renderCart() {},
    showToast() {}
  });
  vm.runInContext(extractFunction('renderSignedOut'), context);

  context.renderSignedOut();

  assert.deepEqual(JSON.parse(JSON.stringify(context.cart)), []);
  assert.equal(context.cartAccountId, null);
  assert.equal(context.cartPersistenceReady, true);
  assert.deepEqual(removedStorageKeys, ['spotibai-store-cart']);
});

test('account carts are isolated by RLS and not available to anonymous users', () => {
  assert.match(migration, /ALTER TABLE public\.store_carts ENABLE ROW LEVEL SECURITY/);
  assert.match(migration, /FOR SELECT TO authenticated\s+USING \(user_id = \(SELECT auth\.uid\(\)\)\)/);
  assert.match(migration, /FOR INSERT TO authenticated\s+WITH CHECK \(user_id = \(SELECT auth\.uid\(\)\)\)/);
  assert.match(migration, /FOR UPDATE TO authenticated[\s\S]*USING \(user_id = \(SELECT auth\.uid\(\)\)\)[\s\S]*WITH CHECK \(user_id = \(SELECT auth\.uid\(\)\)\)/);
  assert.match(migration, /REVOKE ALL ON public\.store_carts FROM PUBLIC, anon/);
});
