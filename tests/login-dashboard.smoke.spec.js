import { test, expect } from '@playwright/test';

const testEnvironmentVerified = process.env.SMOKE_TEST_ENVIRONMENT === 'test'
  && process.env.SMOKE_TEST_CONFIRMATION === 'I_VERIFIED_THIS_IS_AN_ISOLATED_TEST_PROJECT'
  && Boolean(process.env.SMOKE_TEST_SUPABASE_URL?.trim())
  && Boolean(process.env.SMOKE_TEST_SUPABASE_PUBLISHABLE_KEY?.trim())
  && Boolean(process.env.SMOKE_TEST_EMAIL?.trim())
  && Boolean(process.env.SMOKE_TEST_PASSWORD);

test('SMK-01 login page loads with the sign-in form and required fields', async ({ page }) => {
  await page.goto('/Login/Login.html?mode=signin');

  await expect(page).toHaveTitle(/Hope, Inc\. ERP/);
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  await expect(page.locator('#signinEmail')).toBeVisible();
  await expect(page.locator('#signinPassword')).toBeVisible();
  await expect(page.locator('#signinForm button[type="submit"]')).toHaveText('Sign In');
});

test('SMK-02 missing credentials show field-level validation without authenticating', async ({ page }) => {
  await page.goto('/Login/Login.html?mode=signin');
  await page.locator('#signinForm button[type="submit"]').click();

  await expect(page.locator('#signinEmail')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#signinEmailError')).toHaveText('Please enter your email address.');
  await expect(page.locator('#signinPassword')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#signinPasswordError')).toHaveText('Please enter your password.');
  await expect(page).toHaveURL(/\/Login\/Login\.html\?mode=signin/);
});

test('SMK-03 malformed email is rejected before an authentication request', async ({ page }) => {
  await page.goto('/Login/Login.html?mode=signin');
  await page.locator('#signinEmail').fill('not-an-email');
  await page.locator('#signinForm button[type="submit"]').click();

  await expect(page.locator('#signinEmail')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#signinEmailError')).toHaveText('Please enter a valid email address.');
  await expect(page).toHaveURL(/\/Login\/Login\.html\?mode=signin/);
});

test('opening sign-in with an existing session signs out instead of auto-login', async ({ page }) => {
  await page.route(/\/auth\/v1\/token\?grant_type=password$/, async route => {
    await route.fulfill({ json: {
      access_token: 'existing-session-token',
      token_type: 'bearer',
      expires_in: 3600,
      refresh_token: 'existing-session-refresh-token',
      user: {
        id: 'existing-user',
        aud: 'authenticated',
        role: 'authenticated',
        email: 'existing.user@example.com',
        email_confirmed_at: '2026-12-10T00:00:00.000Z',
        app_metadata: { provider: 'email', providers: ['email'] },
        user_metadata: {}
      }
    } });
  });
  await page.route('**/Dashboard/Dashboard.html', async route => {
    await route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Dashboard</title>' });
  });

  await page.goto('/Login/Login.html?mode=signin');
  await page.locator('#signinEmail').fill('existing.user@example.com');
  await page.locator('#signinPassword').fill('SecurePassword123');
  await page.locator('#signinForm button[type="submit"]').click();
  await expect(page).toHaveURL(/\/Dashboard\/Dashboard\.html$/);

  await page.goto('/Login/Login.html?mode=signin');

  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  await expect(page).toHaveURL(/\/Login\/Login\.html\?mode=signin$/);
  await expect.poll(() => page.evaluate(() => (
    Object.keys(window.sessionStorage).some(key => key.endsWith('-auth-token'))
  ))).toBe(false);
});

test('Store-only accounts cannot use the ERP Homepage sign-in', async ({ page }) => {
  await page.route(/\/auth\/v1\/token/, async route => {
    await route.fulfill({ json: {
      access_token: 'store-customer-token',
      token_type: 'bearer',
      expires_in: 3600,
      refresh_token: 'store-customer-refresh-token',
      user: {
        id: 'store-only-user',
        aud: 'authenticated',
        role: 'authenticated',
        email: 'store.customer@example.com',
        email_confirmed_at: '2026-12-10T00:00:00.000Z',
        app_metadata: {
          provider: 'email',
          providers: ['email'],
          spotibai_store_customer: true
        },
        user_metadata: {}
      }
    } });
  });
  await page.route(/\/auth\/v1\/logout\?scope=local$/, async route => {
    await route.fulfill({ status: 204 });
  });
  await page.goto('/Login/Login.html?mode=signin');
  await page.locator('#signinEmail').fill('store.customer@example.com');
  await page.locator('#signinPassword').fill('SecurePassword123');
  await page.locator('#signinForm button[type="submit"]').click();

  await expect(page.locator('#signinStatus')).toContainText(
    'Store customer accounts should sign in through the Spotibai Store'
  );
  await expect(page).toHaveURL(/\/Login\/Login\.html\?mode=signin/);
});

test('Homepage registration still requires email confirmation', async ({ page }) => {
  let signupRedirect;
  await page.route(/\/auth\/v1\/signup(?:\?.*)?$/, async route => {
    signupRedirect = new URL(route.request().url()).searchParams.get('redirect_to');
    await route.fulfill({ json: {
      user: {
        id: 'homepage-user',
        aud: 'authenticated',
        role: 'authenticated',
        email: 'homepage.user@example.com',
        identities: [{ identity_id: 'homepage-user' }],
        app_metadata: { provider: 'email', providers: ['email'] },
        user_metadata: route.request().postDataJSON().data
      },
      session: null
    } });
  });
  await page.goto('/Login/Login.html?mode=signup');
  await page.locator('#signupFirstName').fill('Home');
  await page.locator('#signupLastName').fill('User');
  await page.locator('#signupEmail').fill('homepage.user@example.com');
  await page.locator('#signupPassword').fill('SecurePassword123');
  await page.locator('#signupConfirmPassword').fill('SecurePassword123');
  await page.locator('#signupForm button[type="submit"]').click();

  await expect(page.locator('#signupStatus')).toContainText('Check your email to confirm');
  expect(signupRedirect).toContain('Login.html?mode=signin&auth=confirmed');
});

test('SMK-04 wrong password is rejected by the isolated test Auth service', async ({ page }) => {
  const invalidPassword = process.env.SMOKE_TEST_INVALID_PASSWORD;
  test.skip(
    !testEnvironmentVerified || !invalidPassword || invalidPassword === process.env.SMOKE_TEST_PASSWORD,
    'Requires an isolated test project, approved test account, and a distinct invalid password in environment variables.'
  );

  await page.goto('/Login/Login.html?mode=signin');
  await page.locator('#signinEmail').fill(process.env.SMOKE_TEST_EMAIL);
  await page.locator('#signinPassword').fill(invalidPassword);
  await page.locator('#signinForm button[type="submit"]').click();

  await expect(page.locator('#signinStatus')).not.toBeEmpty();
  await expect(page).toHaveURL(/\/Login\/Login\.html\?mode=signin/);
});

test('SMK-05 approved test account signs in and the dashboard renders without critical errors', async ({ page, baseURL }) => {
  test.skip(
    !testEnvironmentVerified,
    'Requires explicitly verified isolated test-project and approved test-account environment variables.'
  );

  const pageErrors = [];
  const appConsoleErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('console', message => {
    if (message.type() !== 'error') return;
    const sourceUrl = message.location().url;
    if (!sourceUrl || sourceUrl.startsWith(baseURL)) appConsoleErrors.push(message.text());
  });

  await page.goto('/Login/Login.html?mode=signin');
  await page.locator('#signinEmail').fill(process.env.SMOKE_TEST_EMAIL);
  await page.locator('#signinPassword').fill(process.env.SMOKE_TEST_PASSWORD);
  await page.locator('#signinForm button[type="submit"]').click();

  await expect(page).toHaveURL(/\/Dashboard\/Dashboard\.html(?:\?.*)?$/);
  await expect(page.locator('#dashboard')).toBeVisible();
  await expect(page.locator('#dashboardInitError')).toBeHidden();
  await expect(page.locator('#pageTitle')).toHaveText('Dashboard');
  await expect(page.locator('.dashboard-heading')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Quick Actions' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Recent Activity' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'System Overview' })).toBeVisible();
  expect(pageErrors).toEqual([]);
  expect(appConsoleErrors).toEqual([]);
});

test('SMK-06 unauthenticated direct dashboard access redirects to sign-in', async ({ page }) => {
  await page.goto('/Dashboard/Dashboard.html');

  await expect(page).toHaveURL(/\/Login\/Login\.html\?mode=signin$/);
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  await expect(page.locator('#signinStatus')).toContainText('Sign in to access the dashboard.');
  await expect(page.locator('.dashboard-heading')).toHaveCount(0);
});
