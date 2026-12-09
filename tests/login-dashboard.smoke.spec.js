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
