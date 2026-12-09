import { test, expect } from '@playwright/test';

async function blockSignupRequests(page) {
  let requestCount = 0;

  await page.route('**/auth/v1/signup', async route => {
    requestCount += 1;
    await route.abort();
  });

  return () => requestCount;
}

test.beforeEach(async ({ page }) => {
  await page.goto('/Login/Login.html?mode=signup');
});

test('REG-01 registration form displays all required fields', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();

  await expect(page.locator('#signupFirstName')).toBeVisible();
  await expect(page.locator('#signupLastName')).toBeVisible();
  await expect(page.locator('#signupEmail')).toBeVisible();
  await expect(page.locator('#signupPassword')).toBeVisible();
  await expect(page.locator('#signupConfirmPassword')).toBeVisible();
  await expect(page.locator('#signupForm button[type="submit"]')).toHaveText('Sign Up');
});

test('REG-02 empty registration fields show required-field errors', async ({ page }) => {
  const signupRequests = await blockSignupRequests(page);

  await page.locator('#signupForm button[type="submit"]').click();

  await expect(page.locator('#signupFirstNameError')).toHaveText('Please enter your first name.');
  await expect(page.locator('#signupLastNameError')).toHaveText('Please enter your last name.');
  await expect(page.locator('#signupEmailError')).toHaveText('Please enter your email address.');
  await expect(page.locator('#signupPasswordError')).toHaveText('Please enter a password.');
  await expect(page.locator('#signupConfirmPasswordError')).toHaveText('Please re-type your password.');

  expect(signupRequests()).toBe(0);
});

test('REG-03 malformed email is rejected before signup', async ({ page }) => {
  const signupRequests = await blockSignupRequests(page);

  await page.locator('#signupFirstName').fill('Test');
  await page.locator('#signupLastName').fill('User');
  await page.locator('#signupEmail').fill('not-an-email');
  await page.locator('#signupPassword').fill('StrongPass1!');
  await page.locator('#signupConfirmPassword').fill('StrongPass1!');

  await page.locator('#signupForm button[type="submit"]').click();

  await expect(page.locator('#signupEmail')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#signupEmailError')).toHaveText('Please enter a valid email address.');

  expect(signupRequests()).toBe(0);
});

test('REG-04 weak password is rejected', async ({ page }) => {
  const signupRequests = await blockSignupRequests(page);

  await page.locator('#signupFirstName').fill('Test');
  await page.locator('#signupLastName').fill('User');
  await page.locator('#signupEmail').fill('test@example.com');
  await page.locator('#signupPassword').fill('weak');
  await page.locator('#signupConfirmPassword').fill('weak');

  await page.locator('#signupForm button[type="submit"]').click();

  await expect(page.locator('#signupPassword')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#signupPasswordError')).toHaveText('Your password must meet all three requirements.');

  expect(signupRequests()).toBe(0);
});

test('REG-05 mismatched password confirmation is rejected', async ({ page }) => {
  const signupRequests = await blockSignupRequests(page);

  await page.locator('#signupFirstName').fill('Test');
  await page.locator('#signupLastName').fill('User');
  await page.locator('#signupEmail').fill('test@example.com');
  await page.locator('#signupPassword').fill('StrongPass1!');
  await page.locator('#signupConfirmPassword').fill('DifferentPass2!');

  await page.locator('#signupForm button[type="submit"]').click();

  await expect(page.locator('#signupConfirmPassword')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#signupConfirmPasswordError')).toHaveText('Passwords do not match.');

  expect(signupRequests()).toBe(0);
});
