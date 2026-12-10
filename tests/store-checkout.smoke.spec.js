import { test, expect } from '@playwright/test';

const userId = 'c8c0bb96-4834-4e31-95d8-60107a4f4101';
const authStorageKey = 'sb-smoke-test-auth-token';
const order = {
  transno: 'SO000001',
  user_id: userId,
  custno: 'C0001',
  order_status: 'confirmed',
  payment_term: 'COD',
  payment_method: 'cash_on_delivery',
  payment_status: 'awaiting_payment',
  contact_name: 'Store Customer',
  contact_email: 'customer@example.com',
  contact_phone: '+1 555 123 4567',
  delivery_address: '123 Market Street',
  city: 'Sacramento',
  province: 'California',
  postal_code: '95814',
  delivery_instructions: '',
  items_snapshot: [{
    product_code: 'PRD001',
    description: 'Catalog Item',
    unit: 'ea',
    quantity: 2,
    unit_price: 12.5,
    subtotal: 25
  }],
  total_quantity: 2,
  order_total: 25,
  terms_accepted: true,
  terms_accepted_at: '2026-12-10T00:00:00.000Z',
  terms_text: 'Your order is subject to product availability and the prices verified when it is submitted. Payment is due to the delivery provider when your order is delivered. No payment is collected when you place this order. Placing an order does not constitute payment or a charge.',
  created_at: '2026-12-10T00:00:00.000Z'
};

async function seedSignedInAccount(
  page,
  dashboardRole = null,
  storeOnly = false,
  cartItems = [{ productCode: 'PRD001', quantity: 2 }]
) {
  await page.addInitScript(({ authKey, accountId, role, isStoreOnly, savedCartItems }) => {
    localStorage.setItem('spotibai-remember-me', 'true');
    localStorage.setItem(authKey, JSON.stringify({
      access_token: 'local-browser-test-token',
      token_type: 'bearer',
      expires_in: 3600,
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      refresh_token: 'local-browser-test-refresh-token',
      user: {
        id: accountId,
        aud: 'authenticated',
        role: 'authenticated',
        email: 'customer@example.com',
        email_confirmed_at: '2026-12-10T00:00:00.000Z',
        app_metadata: {
          provider: 'email',
          providers: ['email'],
          role,
          ...(isStoreOnly ? { spotibai_store_customer: true } : {})
        },
        user_metadata: {}
      }
    }));
    sessionStorage.setItem('spotibai-store-cart', JSON.stringify(savedCartItems));
  }, {
    authKey: authStorageKey,
    accountId: userId,
    role: dashboardRole,
    isStoreOnly: storeOnly,
    savedCartItems: cartItems
  });
}

async function mockStoreBackend(page, {
  onPlaceOrder,
  orderRecord = order,
  delivery = {},
  checkoutContextError,
  ordersError,
  orders = null,
  ordersDelay = 0,
  profileDelay = 0,
  avatarPath = null,
  hasProfile = true,
  customerPaymentTerm = 'COD',
  storeCustomerEnrolled = true,
  catalogProducts = [{
    prodcode: 'PRD001',
    description: 'Catalog Item',
    unit: 'ea',
    unitprice: 12.5
  }],
  storeCartsDelay = 0,
  onStoreCartLoad,
  onEnroll,
  onProfileUpdate
} = {}) {
  let profile = hasProfile ? {
    id: userId,
    email: 'customer@example.com',
    first_name: 'Store',
    last_name: 'Customer',
    phone: '+1 555 123 4567',
    avatar_path: avatarPath,
    account_status: 'active'
  } : null;
  let userMetadata = { delivery_address: delivery.address || '' };
  let accountCart = null;
  let storeCustomer = storeCustomerEnrolled ? {
    enrolled: true,
    eligible: true,
    store_only: false,
    customer_number: 'C0001',
    customer_name: 'Store Customer',
    payment_term: customerPaymentTerm,
    first_name: 'Store',
    last_name: 'Customer',
    phone: '+1 555 123 4567',
    delivery_address: delivery.address || orderRecord.delivery_address || '',
    email: 'customer@example.com'
  } : {
    enrolled: false,
    eligible: false,
    store_only: false,
    first_name: 'Store',
    last_name: 'Customer',
    phone: '+1 555 123 4567',
    delivery_address: ''
  };
  let accountCartLoadStarted = false;
  await page.route('https://smoke-test.invalid/auth/v1/user', async route => {
    if (route.request().method() !== 'GET') {
      userMetadata = { ...userMetadata, ...(route.request().postDataJSON()?.data || {}) };
    }
    await route.fulfill({ json: {
      id: userId,
      aud: 'authenticated',
      role: 'authenticated',
      email: 'customer@example.com',
      email_confirmed_at: '2026-12-10T00:00:00.000Z',
      app_metadata: { provider: 'email', providers: ['email'] },
      user_metadata: userMetadata
    } });
  });
  await page.route('https://smoke-test.invalid/rest/v1/**', async route => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith('/store_carts')) {
      if (route.request().method() === 'GET') {
        accountCartLoadStarted = true;
        if (onStoreCartLoad) onStoreCartLoad();
        if (storeCartsDelay) await new Promise(resolve => setTimeout(resolve, storeCartsDelay));
        await route.fulfill({ json: accountCart });
      } else {
        accountCart = route.request().postDataJSON();
        await route.fulfill({ json: accountCart });
      }
      return;
    }
    if (url.pathname.endsWith('/profiles')) {
      if (profileDelay) await new Promise(resolve => setTimeout(resolve, profileDelay));
      const method = route.request().method();
      if (method === 'PATCH' && profile) {
        if (onProfileUpdate) onProfileUpdate(route.request().postDataJSON());
        profile = { ...profile, ...route.request().postDataJSON() };
      }
      await route.fulfill({ json: profile ? [{ ...profile }] : null });
      return;
    }
    if (url.pathname.endsWith('/rpc/get_store_customer_profile')) {
      await route.fulfill({ json: storeCustomer });
      return;
    }
    if (url.pathname.endsWith('/rpc/enroll_store_customer')) {
      const request = route.request().postDataJSON();
      const customerName = request.p_account_type === 'organization'
        ? request.p_organization_name
        : `${request.p_first_name} ${request.p_last_name}`.trim();
      storeCustomer = {
        ...storeCustomer,
        ...request,
        account_type: request.p_account_type,
        first_name: request.p_first_name,
        last_name: request.p_last_name,
        phone: request.p_phone,
        delivery_address: request.p_delivery_address,
        enrolled: true,
        eligible: true,
        customer_number: 'C0001',
        customer_name: customerName,
        payment_term: request.p_payment_term || customerPaymentTerm
      };
      if (onEnroll) await onEnroll(route, storeCustomer);
      else await route.fulfill({ json: storeCustomer });
      return;
    }
    if (url.pathname.endsWith('/rpc/update_store_customer_profile')) {
      const request = route.request().postDataJSON();
      storeCustomer = {
        ...storeCustomer,
        first_name: request.p_first_name,
        last_name: request.p_last_name,
        phone: request.p_phone,
        delivery_address: request.p_delivery_address
      };
      await route.fulfill({ json: storeCustomer });
      return;
    }
    if (url.pathname.endsWith('/rpc/get_store_checkout_context')) {
      if (checkoutContextError) {
        await route.fulfill({ status: 403, json: {
          code: checkoutContextError.code,
          message: checkoutContextError.message
        } });
        return;
      }
      await route.fulfill({ json: {
        user_id: userId,
        email: 'customer@example.com',
        first_name: 'Store',
        last_name: 'Customer',
        phone: '+1 555 123 4567',
        customer_number: storeCustomer.customer_number || 'C0001',
        customer_name: storeCustomer.customer_name || 'Store Customer',
        payment_term: customerPaymentTerm,
        delivery
      } });
      return;
    }
    if (url.pathname.endsWith('/rpc/get_store_catalog')) {
      await route.fulfill({ json: catalogProducts });
      return;
    }
    if (url.pathname.endsWith('/rpc/place_store_order')) {
      if (onPlaceOrder) await onPlaceOrder(route);
      else await route.fulfill({ json: orderRecord });
      return;
    }
    if (url.pathname.endsWith('/store_orders')) {
      if (ordersError) {
        await route.fulfill({ status: 404, json: ordersError });
        return;
      }
      if (ordersDelay) await new Promise(resolve => setTimeout(resolve, ordersDelay));
      if (url.searchParams.has('transno')) {
        await route.fulfill({ json: orderRecord });
        return;
      }
      await route.fulfill({ json: orders ?? [orderRecord] });
      return;
    }
    await route.fulfill({ status: 404, json: { message: 'Unexpected Supabase request.' } });
  });
  return {
    hasAccountCart: () => accountCart !== null,
    isAccountCartLoadStarted: () => accountCartLoadStarted
  };
}

async function mockPasswordSignIn(page, storeCustomer = false) {
  await page.route(/\/auth\/v1\/token\?grant_type=password$/, async route => {
    const expiresAt = Math.floor(Date.now() / 1000) + 3600;
    await route.fulfill({ json: {
      access_token: 'local-browser-test-token',
      token_type: 'bearer',
      expires_in: 3600,
      expires_at: expiresAt,
      refresh_token: 'local-browser-test-refresh-token',
      user: {
        id: userId,
        aud: 'authenticated',
        role: 'authenticated',
        email: 'customer@example.com',
        email_confirmed_at: '2026-12-10T00:00:00.000Z',
        app_metadata: {
          provider: 'email',
          providers: ['email'],
          ...(storeCustomer ? { spotibai_store_customer: true } : {})
        },
        user_metadata: {}
      }
    } });
  });
}

async function chooseEnrollmentPaymentTerm(page, term) {
  await page.locator('#enrollmentPaymentTermTrigger').click();
  await page.locator(`#enrollmentPaymentTermMenu [data-payment-term="${term}"]`).click();
}

test('Store brand links to the business workspace without a duplicate navigation link', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/Store/Store.html');

  const navigation = page.getByRole('navigation', { name: 'Main navigation' });
  await expect(navigation.getByRole('link', { name: 'Business workspace' })).toHaveCount(0);
  await expect(navigation.getByRole('link', { name: 'My orders' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Business workspace' }))
    .toHaveAttribute('href', '../Homepage/index.html');
});

test('account button keeps the restored account state visible on page refresh', async ({ page }) => {
  await seedSignedInAccount(page);
  await mockStoreBackend(page, { profileDelay: 300 });
  await page.goto('/Store/Store.html');

  const accountButton = page.locator('#accountButton');
  await expect(accountButton).toBeVisible();
  await expect(accountButton).toBeDisabled();
  await expect(accountButton).toHaveText('Account');
  await expect(accountButton).toBeEnabled();
  await expect(accountButton).toBeVisible();
});

test('adding a product remains available while the signed-in account cart loads', async ({ page }) => {
  await seedSignedInAccount(page, null, false, []);
  let markCartLoadStarted;
  const cartLoadStarted = new Promise(resolve => {
    markCartLoadStarted = resolve;
  });
  const backend = await mockStoreBackend(page, {
    storeCartsDelay: 1200,
    onStoreCartLoad: markCartLoadStarted
  });
  await page.goto('/Store/Store.html');

  await cartLoadStarted;
  const addButton = page.locator('[data-add-product="PRD001"]');
  await expect(addButton).toBeEnabled();
  await addButton.click();
  await expect(page.locator('#storeToast')).toContainText('Catalog Item added to your cart.');
  await expect(page.locator('#cartCount')).toHaveText('1');

  await page.locator('#cartButton').click();
  await expect(page.locator('#cartCheckoutButton')).toBeEnabled();
  await expect(page.locator('.cart-item')).toContainText('Catalog Item');
  await expect.poll(() => backend.hasAccountCart()).toBe(true);
});

test('guest My orders opens sign-in in place and resumes after sign-in', async ({ page }) => {
  await mockStoreBackend(page);
  await mockPasswordSignIn(page);
  await page.goto('/Store/Store.html');
  await expect(page.locator('#accountButton')).toBeEnabled();
  await page.evaluate(() => window.scrollTo(0, 500));
  const scrollBeforeClick = await page.evaluate(() => window.scrollY);

  await page.getByRole('link', { name: 'My orders' }).click();

  await expect(page).toHaveURL(/\/Store\/Store\.html(?:#catalog)?$/);
  await expect(page.locator('#accountDialog')).toBeVisible();
  await expect(page.locator('#storeLoginPanel')).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(scrollBeforeClick);

  await page.locator('#storeLoginEmail').fill('customer@example.com');
  await page.locator('#storeLoginPassword').fill('correct-horse-battery-staple');
  await page.locator('#storeLoginForm button[type="submit"]').click();
  await expect(page).toHaveURL(/\/Store\/orders\.html$/);
  await expect(page.getByRole('heading', { name: 'My orders' })).toBeVisible();
});

test('successful sign-in closes the account dialog instead of opening the profile panel', async ({ page }) => {
  await mockStoreBackend(page);
  await mockPasswordSignIn(page);
  await page.goto('/Store/Store.html');
  await page.locator('#accountButton').click();
  await page.locator('#storeLoginEmail').fill('customer@example.com');
  await page.locator('#storeLoginPassword').fill('correct-horse-battery-staple');
  await page.locator('#storeLoginForm button[type="submit"]').click();

  await expect(page.locator('#accountDialog')).toBeHidden();
  await expect(page.locator('#accountButton')).toHaveText('Account');
  await expect(page).toHaveURL(/\/Store\/Store\.html$/);
});

test('catalog search stays beside the heading without a keyboard badge', async ({ page }) => {
  await mockStoreBackend(page);
  await page.goto('/Store/Store.html');

  const search = page.locator('.catalog-heading .catalog-search');
  await expect(search).toBeVisible();
  await expect(page.locator('.catalog-search kbd')).toHaveCount(0);
  await expect(page.locator('.catalog-toolbar .catalog-search')).toHaveCount(0);
});

test('direct guest checkout returns to the Store sign-in dialog without losing the cart', async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem('spotibai-store-cart', JSON.stringify([
      { productCode: 'PRD001', quantity: 2 }
    ]));
  });
  await mockStoreBackend(page);
  await page.goto('/Store/checkout.html');

  await expect(page).toHaveURL(/\/Store\/Store\.html#catalog$/);
  await expect(page.locator('#accountDialog')).toBeVisible();
  await expect(page.locator('#storeLoginStatus')).toContainText('Sign in or create an account');
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('spotibai-store-cart')))
    .toContain('PRD001');
});

test('signing in after guest checkout returns the customer to checkout', async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem('spotibai-store-cart', JSON.stringify([
      { productCode: 'PRD001', quantity: 2 }
    ]));
  });
  await mockStoreBackend(page);
  await mockPasswordSignIn(page);
  await page.goto('/Store/checkout.html');
  await page.locator('#storeLoginEmail').fill('customer@example.com');
  await page.locator('#storeLoginPassword').fill('correct-horse-battery-staple');
  await page.locator('#storeLoginForm button[type="submit"]').click();

  await expect(page).toHaveURL(/\/Store\/checkout\.html$/);
  await expect(page.getByRole('heading', { name: 'Complete your order' })).toBeVisible();
  await expect(page.locator('#checkoutContent')).toBeVisible();
  await expect(page.locator('#summaryQuantity')).toHaveText('2');
});

test('guest cart checkout opens the Store sign-in dialog without leaving the Store', async ({ page }) => {
  await mockStoreBackend(page);
  await page.goto('/Store/Store.html');

  await expect(page.locator('[data-add-product="PRD001"]')).toBeEnabled();
  await page.locator('[data-add-product="PRD001"]').click();
  await page.locator('#cartButton').click();
  await expect(page.locator('#cartCheckoutButton')).toBeEnabled();
  await page.locator('#cartCheckoutButton').click();

  await expect(page).toHaveURL(/\/Store\/Store\.html$/);
  await expect(page.locator('#cartDialog')).toBeVisible();
  await expect(page.locator('#accountDialog')).toBeVisible();
  await expect(page.locator('#storeLoginStatus')).toContainText('Sign in or create an account');
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('spotibai-store-cart')))
    .toContain('PRD001');
});

test('Dashboard super-admin can explicitly enroll without changing ERP profile or permissions', async ({ page }) => {
  await seedSignedInAccount(page, 'superadmin');
  let enrollmentCalls = 0;
  let enrollmentRequest;
  let profileUpdates = 0;
  await mockStoreBackend(page, {
    storeCustomerEnrolled: false,
    onProfileUpdate: () => { profileUpdates += 1; },
    onEnroll: async (route, customer) => {
      enrollmentCalls += 1;
      enrollmentRequest = route.request().postDataJSON();
      await route.fulfill({ json: customer });
    }
  });
  await page.goto('/Store/checkout.html');

  await expect(page).toHaveURL(/\/Store\/Store\.html#catalog$/);
  await expect(page.locator('#storeEnrollmentTypePanel')).toBeVisible();
  await page.locator('input[name="storeAccountType"][value="self"]').check();
  await page.locator('#continueStoreEnrollmentButton').click();
  await expect(page.locator('#storeEnrollmentPanel')).toBeVisible();
  expect(enrollmentCalls).toBe(0);
  await page.locator('#enrollmentFirstName').fill('Admin');
  await page.locator('#enrollmentLastName').fill('Customer');
  await page.locator('#enrollmentPhone').fill('+1 555 123 4567');
  await page.locator('#enrollmentAddress').fill('88 Main Street');
  await chooseEnrollmentPaymentTerm(page, 'COD');
  await page.locator('#storeEnrollmentForm button[type="submit"]').click();

  await expect(page).toHaveURL(/\/Store\/checkout\.html$/);
  await expect(page.locator('#checkoutContent')).toBeVisible();
  expect(enrollmentCalls).toBe(1);
  expect(enrollmentRequest).toEqual({
    p_account_type: 'self',
    p_first_name: 'Admin',
    p_last_name: 'Customer',
    p_organization_name: '',
    p_phone: '+1 555 123 4567',
    p_delivery_address: '88 Main Street',
    p_payment_term: 'COD'
  });
  expect(profileUpdates).toBe(0);
  const accountMetadata = await page.evaluate(authKey =>
    JSON.parse(localStorage.getItem(authKey)).user.app_metadata,
  authStorageKey);
  expect(accountMetadata.role).toBe('superadmin');
  expect(accountMetadata.spotibai_store_customer).toBeUndefined();
});

test('Organization enrollment saves the organization name and payment terms for the dashboard customer record', async ({ page }) => {
  await seedSignedInAccount(page, null, true);
  let enrollmentRequest;
  await mockStoreBackend(page, {
    storeCustomerEnrolled: false,
    onEnroll: async (route, customer) => {
      enrollmentRequest = route.request().postDataJSON();
      await route.fulfill({ json: customer });
    }
  });
  await page.goto('/Store/Store.html');
  await expect(page.locator('#accountButton')).toBeEnabled();
  await page.locator('#accountButton').click();
  await expect(page.locator('#storeProfilePanel')).toBeVisible();
  await page.locator('#beginStoreEnrollmentButton').click();
  await expect(page.locator('#storeEnrollmentTypePanel')).toBeVisible();
  await page.locator('input[name="storeAccountType"][value="organization"]').check();
  await page.locator('#continueStoreEnrollmentButton').click();
  await expect(page.locator('#enrollmentOrganizationFields')).toBeVisible();
  await expect(page.locator('#enrollmentSelfFields')).toBeHidden();
  await expect(page.locator('#storeEnrollmentPanel [data-auth-mode="profile"]')).toHaveCount(0);
  await expect(page.locator('#storeEnrollmentPanel [data-auth-mode="enroll"]')).toHaveCount(0);
  await page.locator('#enrollmentOrganizationName').fill('Globus Medical, Inc');
  await page.locator('#enrollmentPhone').fill('+1 555 123 4567');
  await page.locator('#enrollmentAddress').fill('88 Main Street');
  const accountDialog = page.locator('#accountDialog');
  const dialogBoxBeforeMenu = await accountDialog.boundingBox();
  const dialogScrollHeightBeforeMenu = await accountDialog.evaluate(dialog => dialog.scrollHeight);
  await page.locator('#enrollmentPaymentTermTrigger').click();
  const paymentTermMenu = page.locator('#enrollmentPaymentTermMenu');
  await expect(paymentTermMenu).toBeVisible();
  await expect(page.locator('#enrollmentPaymentTermTrigger')).toHaveAttribute('aria-expanded', 'true');
  await expect.poll(() => paymentTermMenu.evaluate(menu => getComputedStyle(menu).position))
    .toBe('fixed');
  expect(await accountDialog.boundingBox()).toEqual(dialogBoxBeforeMenu);
  expect(await accountDialog.evaluate(dialog => dialog.scrollHeight)).toBe(dialogScrollHeightBeforeMenu);
  await page.getByRole('option', { name: '30 days' }).click();
  await expect(page.locator('#enrollmentPaymentTermTrigger')).toContainText('30 days');
  await expect(page.locator('#enrollmentPaymentTerm')).toHaveValue('30D');
  const paymentTermTriggerBox = await page.locator('#enrollmentPaymentTermTrigger').boundingBox();
  const enrollmentSubmitButton = page.locator('#storeEnrollmentForm > .store-primary-button');
  const enrollmentSubmitButtonBox = await enrollmentSubmitButton.boundingBox();
  const enrollmentFormBox = await page.locator('#storeEnrollmentForm').boundingBox();
  expect(enrollmentSubmitButtonBox.width).toBeLessThan(260);
  expect(Math.abs(
    enrollmentFormBox.x + enrollmentFormBox.width
    - enrollmentSubmitButtonBox.x - enrollmentSubmitButtonBox.width
  )).toBeLessThan(1);
  expect(enrollmentSubmitButtonBox.y - paymentTermTriggerBox.y - paymentTermTriggerBox.height)
    .toBeGreaterThanOrEqual(21);
  await page.locator('#storeEnrollmentForm button[type="submit"]').click();

  await expect(page.locator('#accountName')).toHaveText('Globus Medical, Inc');
  expect(enrollmentRequest).toEqual({
    p_account_type: 'organization',
    p_first_name: 'Store',
    p_last_name: 'Customer',
    p_organization_name: 'Globus Medical, Inc',
    p_phone: '+1 555 123 4567',
    p_delivery_address: '88 Main Street',
    p_payment_term: '30D'
  });
});

test('legacy Store-only accounts must choose their customer type before checkout', async ({ page }) => {
  await seedSignedInAccount(page, null, true);
  await page.addInitScript(() => {
    sessionStorage.setItem('spotibai-store-cart', JSON.stringify([
      { productCode: 'PRD001', quantity: 2 }
    ]));
  });
  await mockStoreBackend(page, { storeCustomerEnrolled: false });
  await page.goto('/Store/checkout.html');

  await expect(page).toHaveURL(/\/Store\/Store\.html/);
  await expect(page.locator('#storeEnrollmentTypePanel')).toBeVisible();
  await page.reload();
  await expect(page.locator('#accountButton')).toBeEnabled();
  await page.locator('#accountButton').click();
  await expect(page.locator('#storeProfilePanel')).toBeVisible();
  await page.locator('#beginStoreEnrollmentButton').click();
  await expect(page.locator('#storeEnrollmentTypePanel')).toBeVisible();
});

test('legacy Store-only accounts without a selected type cannot bypass enrollment at checkout', async ({ page }) => {
  await seedSignedInAccount(page, null, true);
  await mockStoreBackend(page, { storeCustomerEnrolled: false });
  await page.goto('/Store/checkout.html');

  await expect(page).toHaveURL(/\/Store\/Store\.html/);
  await expect(page.locator('#storeEnrollmentTypePanel')).toBeVisible();
  await expect(page.locator('#storeEnrollmentPanel')).toBeHidden();
});

test('new Store registration skips email confirmation but requires enrollment before checkout', async ({ page }) => {
  let registrationRequest;
  let registrationOrigin;
  let authSignupCalls = 0;
  await mockStoreBackend(page, { storeCustomerEnrolled: false });
  await mockPasswordSignIn(page, true);
  await page.route('https://smoke-test.invalid/functions/v1/store-register', async route => {
    registrationOrigin = new URL(route.request().url()).origin;
    registrationRequest = route.request().postDataJSON();
    await route.fulfill({ status: 201, json: { created: true } });
  });
  await page.route(/https:\/\/smoke-test\.invalid\/auth\/v1\/signup(?:\?.*)?$/, async route => {
    authSignupCalls += 1;
    await route.fulfill({ status: 500, json: { message: 'Store signup must use the registration function.' } });
  });
  await page.addInitScript(() => {
    sessionStorage.setItem('spotibai-checkout-cart', JSON.stringify([
      { productCode: 'PRD001', quantity: 2 }
    ]));
  });
  await page.goto('/Store/Store.html?auth=required&returnTo=checkout#catalog');
  await page.locator('[data-auth-mode="register"]').click();
  await page.locator('#storeFirstName').fill('New');
  await page.locator('#storeLastName').fill('Customer');
  await page.locator('#storeRegisterEmail').fill('new.customer@example.com');
  await page.locator('#storeRegisterPassword').fill('SecurePassword123');
  await page.locator('#storeConfirmPassword').fill('SecurePassword123');
  await page.locator('#storeRegisterForm button[type="submit"]').click();

  await expect(page.locator('#storeEnrollmentTypePanel')).toBeVisible();
  await page.locator('input[name="storeAccountType"][value="self"]').check();
  await page.locator('#continueStoreEnrollmentButton').click();
  await page.locator('#enrollmentFirstName').fill('New');
  await page.locator('#enrollmentLastName').fill('Customer');
  await page.locator('#enrollmentPhone').fill('+1 555 123 4567');
  await page.locator('#enrollmentAddress').fill('88 Main Street');
  await chooseEnrollmentPaymentTerm(page, 'COD');
  await page.locator('#storeEnrollmentForm button[type="submit"]').click();

  await expect(page).toHaveURL(/\/Store\/checkout\.html$/);
  await expect(page.locator('#checkoutContent')).toBeVisible();
  expect(registrationOrigin).toBe('https://smoke-test.invalid');
  expect(registrationRequest).toEqual({
    email: 'new.customer@example.com',
    first_name: 'New',
    last_name: 'Customer',
    password: 'SecurePassword123'
  });
  expect(authSignupCalls).toBe(0);
});

test('existing shared Auth account signs in instead of creating a duplicate', async ({ page }) => {
  let registrationCalls = 0;
  let registrationRequest;
  await mockStoreBackend(page);
  await page.route('https://smoke-test.invalid/functions/v1/store-register', async route => {
    registrationCalls += 1;
    registrationRequest = route.request().postDataJSON();
    await route.fulfill({
      status: 409,
      json: {
        code: 'user_already_exists',
        error: 'This email already has a Spotibai account. Sign in with that account instead.'
      }
    });
  });
  await mockPasswordSignIn(page);
  await page.goto('/Store/Store.html');
  await page.locator('#accountButton').click();
  await page.locator('[data-auth-mode="register"]').click();
  await page.locator('#storeFirstName').fill('Store');
  await page.locator('#storeLastName').fill('Customer');
  await page.locator('#storeRegisterEmail').fill('customer@example.com');
  await page.locator('#storeRegisterPassword').fill('SecurePassword123');
  await page.locator('#storeConfirmPassword').fill('SecurePassword123');
  await page.locator('#storeRegisterForm button[type="submit"]').click();

  await expect(page.locator('#storeLoginStatus')).toContainText('This email already has a Spotibai account');
  expect(registrationCalls).toBe(1);
  expect(registrationRequest).toEqual({
    email: 'customer@example.com',
    first_name: 'Store',
    last_name: 'Customer',
    password: 'SecurePassword123'
  });

  await page.locator('#storeLoginEmail').fill('customer@example.com');
  await page.locator('#storeLoginPassword').fill('correct-horse-battery-staple');
  await page.locator('#storeLoginForm button[type="submit"]').click();
  await expect(page.locator('#accountDialog')).toBeHidden();
  await expect(page.locator('#accountButton')).toHaveText('Account');
  await expect(page.locator('#accountName')).toHaveText('Store Customer');
  expect(registrationCalls).toBe(1);
});

test('checkout summary includes every item in the current Store cart', async ({ page }) => {
  await seedSignedInAccount(page, null, false, [
    { productCode: 'PRD001', quantity: 2 },
    { productCode: 'PRD002', quantity: 3 }
  ]);
  await page.addInitScript(() => {
    localStorage.setItem('spotibai-store-cart', JSON.stringify([
      { productCode: 'PRD001', quantity: 1 }
    ]));
  });
  await mockStoreBackend(page, {
    catalogProducts: [
      { prodcode: 'PRD001', description: 'Catalog Item', unit: 'ea', unitprice: 12.5 },
      { prodcode: 'PRD002', description: 'Second Catalog Item', unit: 'ea', unitprice: 5 }
    ]
  });
  await page.goto('/Store/Store.html');

  await expect(page.locator('#cartCount')).toHaveText('5');
  await page.locator('#cartButton').click();
  await expect(page.locator('#cartCheckoutButton')).toBeEnabled();
  await page.locator('#cartCheckoutButton').click();

  await expect(page).toHaveURL(/\/Store\/checkout\.html$/);
  await expect(page.locator('.checkout-item')).toHaveCount(2);
  await expect(page.locator('#summaryQuantity')).toHaveText('5');
  await expect(page.locator('#summaryTotal')).toHaveText('$40.00');
});

test('checkout validates delivery fields and displays the authoritative receipt response', async ({ page }) => {
  let placeOrderCalls = 0;
  const confirmedOrder = {
    ...order,
    items_snapshot: [{ ...order.items_snapshot[0], unit_price: 13, subtotal: 26 }],
    order_total: 26
  };
  await seedSignedInAccount(page);
  await mockStoreBackend(page, {
    orderRecord: confirmedOrder,
    onPlaceOrder: async route => {
      placeOrderCalls += 1;
      const requestBody = route.request().postDataJSON();
      expect(new URL(route.request().url()).pathname).toContain('/rpc/place_store_order');
      expect(requestBody.p_order.items).toEqual([{ productCode: 'PRD001', quantity: 2 }]);
      expect(requestBody.p_order).not.toHaveProperty('unit_price');
      expect(requestBody.p_order).not.toHaveProperty('total');
      expect(requestBody.p_order.payment_term).toBe('COD');
      expect(requestBody).not.toHaveProperty('user_id');
      await new Promise(resolve => setTimeout(resolve, 150));
      await route.fulfill({ json: confirmedOrder });
    }
  });
  await page.goto('/Store/checkout.html');

  await expect(page.getByRole('heading', { name: 'Complete your order' })).toBeVisible();
  await expect(page.locator('#summaryTotal')).toHaveText('$25.00');
  await expect(page.locator('.payment-assurance')).toHaveCount(0);
  await expect(page.locator('#contactFirstName')).toHaveValue('Store');
  await expect(page.locator('#contactLastName')).toHaveValue('Customer');
  await expect(page.locator('.checkout-form > .checkout-card').first().locator('#deliveryAddress')).toHaveCount(1);
  const contactFieldLayout = await page.evaluate(() => {
    const box = selector => {
      const { top, bottom } = document.querySelector(selector).getBoundingClientRect();
      return { top, bottom };
    };
    return {
      firstName: box('#contactFirstName'),
      lastName: box('#contactLastName'),
      phone: box('#contactPhone'),
      address: box('#deliveryAddress')
    };
  });
  expect(Math.abs(contactFieldLayout.firstName.top - contactFieldLayout.lastName.top)).toBeLessThan(2);
  expect(Math.abs(contactFieldLayout.phone.top - contactFieldLayout.address.top)).toBeLessThan(2);
  expect(contactFieldLayout.phone.top).toBeGreaterThan(contactFieldLayout.firstName.bottom);
  await expect(page.locator('#paymentTerm')).toHaveCount(0);
  await expect(page.locator('#paymentOptions input[type="radio"]')).toHaveCount(3);
  await expect(page.locator('#paymentTerm-COD')).toBeChecked();
  await expect(page.locator('#paymentTerm-30D')).toBeDisabled();
  await expect(page.locator('#paymentTerm-45D')).toBeDisabled();
  await expect(page.locator('#deliveryInstructions')).toHaveCSS('resize', 'none');
  await expect(page.locator('#deliveryInstructions')).toHaveCSS('height', '96px');
  await expect(page.locator('#deliveryInstructions')).toHaveCSS('overflow-y', 'auto');
  await page.locator('#deliveryAddress').fill('');
  await page.locator('#placeOrderButton').click();
  await expect(page.locator('#deliveryAddress')).toHaveJSProperty('validity.valueMissing', true);
  expect(placeOrderCalls).toBe(0);

  await page.locator('#deliveryAddress').fill('123 Market Street');
  await page.locator('#deliveryCity').fill('Sacramento');
  await page.locator('#deliveryProvince').fill('California');
  await page.locator('#deliveryPostal').fill('95814');
  const instructions = Array(201).fill('a').join(' ');
  await page.locator('#deliveryInstructions').fill(instructions);
  await expect(page.locator('#deliveryInstructions')).toHaveValue(instructions);
  await page.locator('#placeOrderButton').click();
  await expect(page.locator('#checkoutError')).toContainText('Delivery instructions are too long');
  expect(placeOrderCalls).toBe(0);
  await page.locator('#deliveryInstructions').fill('Leave at the front desk.');
  await page.locator('#termsAccepted').check();

  const submission = page.locator('#placeOrderButton').click();
  await expect(page.locator('#placeOrderButton')).toBeDisabled();
  await expect(page.locator('#placeOrderButton')).toHaveText('Placing order…');
  await submission;
  await expect(page).toHaveURL(/\/Store\/checkout\.html\?order=SO000001$/);
  await expect(page.getByRole('heading', { name: 'Order received' })).toBeVisible();
  await expect(page.locator('.receipt-paper')).toContainText('SO000001');
  await expect(page.locator('.receipt-paper')).toContainText('Awaiting payment');
  await expect(page.locator('.receipt-paper')).toContainText('$26.00');
  expect(placeOrderCalls).toBe(1);
});

test('receipt page scopes its order lookup to the signed-in account ID', async ({ page }) => {
  let receiptRequest;
  await seedSignedInAccount(page);
  await mockStoreBackend(page, {
    orderRecord: { ...order, transno: 'SO000003' }
  });
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.pathname.endsWith('/store_orders') && url.searchParams.has('transno')) {
      receiptRequest = url;
    }
  });
  await page.goto('/Store/checkout.html?order=SO000003');

  await expect(page.getByRole('heading', { name: 'Order received' })).toBeVisible();
  await expect(page.locator('.receipt-paper')).toContainText('SO000003');
  expect(receiptRequest?.searchParams.get('transno')).toBe('eq.SO000003');
  expect(receiptRequest?.searchParams.get('user_id')).toBe(`eq.${userId}`);
});

test('payment term cards are selectable only for terms approved to the customer', async ({ page }) => {
  await seedSignedInAccount(page);
  await mockStoreBackend(page, { customerPaymentTerm: '45D' });
  await page.goto('/Store/checkout.html');

  await expect(page.locator('#paymentTerm-45D')).toBeChecked();
  await expect(page.locator('#paymentTerm-COD')).toBeEnabled();
  await expect(page.locator('#paymentTerm-30D')).toBeEnabled();
  await page.locator('label[for="paymentTerm-30D"]').click();
  await expect(page.locator('#paymentTerm-30D')).toBeChecked();
  await expect(page.locator('#paymentExplanation')).toContainText('30 days');
  await page.locator('label[for="paymentTerm-45D"]').click();
  await expect(page.locator('#paymentTerm-45D')).toBeChecked();
  await expect(page.locator('#paymentExplanation')).toContainText('45 days');
});

test('checkout explains Store enrollment and ambiguous customer recovery', async ({ page }) => {
  await seedSignedInAccount(page);
  await mockStoreBackend(page, {
    checkoutContextError: {
      code: '42501',
      message: 'Your account is not linked to an active ERP customer. Contact Spotibai support.'
    }
  });
  await page.goto('/Store/checkout.html');

  await expect(page.locator('#checkoutStatus')).toContainText(
    'Complete Store enrollment with your existing Spotibai account'
  );
  await expect(page.locator('#checkoutStatus')).toContainText(
    'multiple possible ERP customer records'
  );
  await expect(page.locator('#checkoutContent')).toBeHidden();
});

test('guest order history returns to the Store sign-in dialog without losing the cart', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('spotibai-store-cart', JSON.stringify([
      { productCode: 'PRD001', quantity: 2 }
    ]));
  });
  await mockStoreBackend(page);
  await page.goto('/Store/orders.html');

  await expect(page).toHaveURL(/\/Store\/Store\.html#catalog$/);
  await expect(page.locator('#accountDialog')).toBeVisible();
  await expect(page.locator('#storeLoginStatus')).toContainText('Sign in or create an account');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('spotibai-store-cart')))
    .toContain('PRD001');
});

test('order history loading appears inside the empty-state panel', async ({ page }) => {
  await seedSignedInAccount(page);
  await mockStoreBackend(page, { orders: [], ordersDelay: 300 });
  await page.goto('/Store/orders.html');

  await expect(page.locator('#ordersList')).toBeVisible();
  await expect(page.locator('section.orders-empty #ordersStatus'))
    .toContainText('Loading your orders');
  await expect(page.locator('.orders-empty-mark')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'No orders yet' })).toBeVisible();
  await expect(page.locator('#ordersStatus')).toHaveCount(0);
  await expect(page.locator('.orders-empty-mark')).toHaveCount(0);
});

test('signed-in order history requests only the current account and offers receipts', async ({ page }) => {
  let orderHistoryRequest;
  await seedSignedInAccount(page);
  await mockStoreBackend(page);
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.pathname.endsWith('/store_orders')) {
      orderHistoryRequest = url;
    }
  });
  await page.goto('/Store/orders.html');

  await expect(page.getByRole('heading', { name: 'My orders' })).toBeVisible();
  await expect(page.locator('.order-history-card')).toContainText('SO000001');
  await expect(page.getByRole('link', { name: 'View receipt' })).toHaveAttribute('href', /SO000001/);
  expect(orderHistoryRequest?.searchParams.get('user_id')).toBe(`eq.${userId}`);
});

test('customer account shows own orders and full-width saved contact information without ERP roles', async ({ page }) => {
  let orderHistoryRequest;
  await seedSignedInAccount(page);
  await mockStoreBackend(page);
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.pathname.endsWith('/store_orders')) orderHistoryRequest = url;
  });
  await page.goto('/Store/Store.html');

  await expect(page.locator('#accountButton')).toHaveText('Account');
  await page.locator('#accountButton').click();
  await expect(page.locator('#storeProfilePanel')).toBeVisible();
  await expect(page.locator('#accountName')).toHaveText('Store Customer');
  await expect(page.locator('#accountRole')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Open Dashboard' })).toHaveCount(0);
  await expect(page.locator('label[for="profileDeliveryAddress"]')).toHaveText('Address');
  await expect(page.locator('#profileDeliveryAddress')).not.toHaveAttribute('placeholder');
  await expect(page.locator('#profileDeliveryAddress')).toHaveValue('123 Market Street');
  await expect(page.locator('#storeProfileForm .store-form-field small')).toHaveCount(0);
  const nameFieldWidth = await page.locator('#profileFirstName').evaluate(input => input.getBoundingClientRect().width);
  const phoneFieldWidth = await page.locator('#profilePhone').evaluate(input => input.getBoundingClientRect().width);
  expect(Math.abs(phoneFieldWidth - nameFieldWidth)).toBeLessThan(2);
  const phoneAndAddress = await page.evaluate(() => ({
    phoneRight: document.getElementById('profilePhone').getBoundingClientRect().right,
    addressLeft: document.getElementById('profileDeliveryAddress').getBoundingClientRect().left
  }));
  expect(phoneAndAddress.addressLeft).toBeGreaterThan(phoneAndAddress.phoneRight);
  const saveButtonRight = await page.locator('#saveProfileButton').evaluate(button => button.getBoundingClientRect().right);
  const formRight = await page.locator('#storeProfileForm').evaluate(form => form.getBoundingClientRect().right);
  expect(Math.abs(saveButtonRight - formRight)).toBeLessThan(2);
  const saveButtonTop = await page.locator('#saveProfileButton').evaluate(button => button.getBoundingClientRect().top);
  const addressFieldBottom = await page.locator('#profileDeliveryAddress').evaluate(input => input.getBoundingClientRect().bottom);
  expect(saveButtonTop - addressFieldBottom).toBeGreaterThanOrEqual(28);

  await page.locator('#profileFirstName').fill('');
  await page.locator('#saveProfileButton').click();
  await expect(page.locator('#storeProfileStatus')).toContainText('first and last name');
  await page.locator('#profileFirstName').fill('Store');
  await page.locator('#profilePhone').fill('not a phone');
  await page.locator('#saveProfileButton').click();
  await expect(page.locator('#storeProfileStatus')).toContainText('valid phone number');
  await page.locator('#profilePhone').fill('+1 555 123 4567');
  await page.locator('#profileDeliveryAddress').fill('45 New Market Street');
  await page.locator('#saveProfileButton').click();
  await expect(page.locator('#storeProfileStatus')).toHaveText('Profile saved.');
  await expect(page.locator('#profileDeliveryAddress')).toHaveValue('45 New Market Street');

  await page.locator('[data-account-view="orders"]').click();
  await expect(page.locator('#accountOrdersList')).toContainText('SO000001');
  await expect(page.locator('#accountOrdersList a')).toHaveAttribute('href', /SO000001/);
  expect(orderHistoryRequest?.searchParams.get('user_id')).toBe(`eq.${userId}`);

  await page.locator('[data-account-view="saved"]').click();
  await expect(page.locator('#savedAccountEmail')).toHaveText('customer@example.com');
  await expect(page.locator('#savedAccountPhone')).toHaveText('+1 555 123 4567');
  await expect(page.locator('#accountSavedSection .account-info-card')).toHaveCount(1);
  const { gridWidth, cardWidth } = await page.locator('.account-info-grid').evaluate(grid => ({
    gridWidth: grid.clientWidth,
    cardWidth: grid.querySelector('.account-info-card').clientWidth
  }));
  expect(cardWidth).toBeGreaterThan(gridWidth * 0.9);

  await page.locator('[data-account-view="security"]').click();
  await page.locator('#currentPassword').fill('CurrentPass1!');
  await page.locator('#newPassword').fill('NewPass2!');
  await page.locator('#confirmNewPassword').fill('OtherPass2!');
  await page.locator('#changePasswordButton').click();
  await expect(page.locator('#storePasswordStatus')).toContainText('new passwords do not match');
});

test('customer profile photo uploads only into the signed-in account folder', async ({ page }) => {
  let uploadedPath;
  const imageBytes = Buffer.from('local image upload');
  await seedSignedInAccount(page);
  await mockStoreBackend(page);
  await page.route('https://smoke-test.invalid/storage/**', async route => {
    const url = new URL(route.request().url());
    if (url.pathname.includes('/object/sign/') && route.request().method() === 'POST') {
      await route.fulfill({
        json: { signedURL: `${url.pathname.replace('/storage/v1', '')}?token=local` }
      });
      return;
    }
    if (route.request().method() === 'POST') {
      uploadedPath = url.pathname;
      await route.fulfill({ json: { Key: url.pathname.replace('/storage/v1/object/', '') } });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"><rect width="1" height="1" fill="#58d68d"/></svg>'
    });
  });
  await page.goto('/Store/Store.html');
  await page.locator('#accountButton').click();
  await page.locator('#profileAvatarInput').setInputFiles({
    name: 'portrait.png',
    mimeType: 'image/png',
    buffer: imageBytes
  });

  await expect(page.locator('#storeProfileStatus')).toHaveText('Profile photo updated.');
  await expect(page.locator('#accountAvatarImage')).toBeVisible();
  expect(uploadedPath).toMatch(new RegExp(`/object/avatars/${userId}/[0-9a-f-]+\\.png$`));
});

test('profile photo remove control appears on hover and restores the default avatar', async ({ page }) => {
  const avatarPath = `${userId}/existing.png`;
  let removedKeys = [];
  await seedSignedInAccount(page);
  await mockStoreBackend(page, { avatarPath });
  await page.route('https://smoke-test.invalid/storage/**', async route => {
    const url = new URL(route.request().url());
    if (url.pathname.includes('/object/sign/') && route.request().method() === 'POST') {
      await route.fulfill({
        json: { signedURL: `${url.pathname.replace('/storage/v1', '')}?token=local` }
      });
      return;
    }
    if (route.request().method() === 'DELETE') {
      removedKeys = route.request().postDataJSON().prefixes;
      await route.fulfill({ json: [{ name: 'existing.png' }] });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"><rect width="1" height="1" fill="#58d68d"/></svg>'
    });
  });
  await page.goto('/Store/Store.html');
  await page.locator('#accountButton').click();
  await expect(page.locator('#accountAvatarImage')).toBeVisible();
  await page.locator('.account-avatar-frame').hover();

  const removeButton = page.locator('#removeProfilePhotoButton');
  await expect(removeButton).toHaveCSS('opacity', '1');
  const removeIconCenter = await page.evaluate(() => {
    const avatar = document.querySelector('.account-avatar-frame').getBoundingClientRect();
    const button = document.getElementById('removeProfilePhotoButton').getBoundingClientRect();
    return {
      avatarX: avatar.left + avatar.width / 2,
      avatarY: avatar.top + avatar.height / 2,
      buttonX: button.left + button.width / 2,
      buttonY: button.top + button.height / 2
    };
  });
  expect(Math.abs(removeIconCenter.avatarX - removeIconCenter.buttonX)).toBeLessThan(1);
  expect(Math.abs(removeIconCenter.avatarY - removeIconCenter.buttonY)).toBeLessThan(1);
  await removeButton.click();

  await expect(page.locator('#accountAvatarImage')).toBeHidden();
  await expect(removeButton).toBeHidden();
  await expect(page.locator('#accountAvatar')).toBeVisible();
  await expect(page.locator('#storeProfileStatus')).toHaveText('Profile photo removed.');
  expect(removedKeys).toContain(avatarPath);
});

test('missing Store order schema shows customer-friendly messages', async ({ page }) => {
  await seedSignedInAccount(page);
  await mockStoreBackend(page, {
    ordersError: {
      code: 'PGRST205',
      message: "Could not find the table 'public.store_orders' in the schema cache"
    }
  });
  await page.goto('/Store/orders.html');

  await expect(page.locator('#ordersStatus')).toContainText('Order history is temporarily unavailable');
  await expect(page.locator('#ordersStatus')).not.toContainText('schema cache');
  await expect(page.locator('#ordersStatus')).not.toContainText('public.store_orders');

  await page.goto('/Store/Store.html');
  await page.locator('#accountButton').click();
  await page.locator('[data-account-view="orders"]').click();
  await expect(page.locator('#accountOrdersStatus')).toContainText('Your order history is temporarily unavailable');
  await expect(page.locator('#accountOrdersStatus')).not.toContainText('schema cache');
  await expect(page.locator('#accountOrdersStatus')).not.toContainText('public.store_orders');
});
