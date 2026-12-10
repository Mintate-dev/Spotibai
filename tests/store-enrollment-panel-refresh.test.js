import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const store = readFileSync('frontend/Store/store.js', 'utf8');
const renderAccountProfile = store.match(
  /function renderAccountProfile\([^)]*\) \{[\s\S]*?\n\}/
)?.[0];

assert.ok(renderAccountProfile, 'Store account renderer is present');

function createContext(accountId) {
  const ids = [
    'accountName',
    'accountEmail',
    'accountAvatar',
    'profileFirstName',
    'profileLastName',
    'profilePhone',
    'profileDeliveryAddress',
    'savedAccountEmail',
    'savedAccountPhone',
    'storeEnrollmentNotice',
    'storeEnrollmentNoticeText',
    'beginStoreEnrollmentButton',
    'enrollmentFirstName',
    'enrollmentLastName',
    'enrollmentPhone',
    'enrollmentAddress'
  ];
  const elements = Object.fromEntries(ids.map(id => [id, { textContent: '', value: '', hidden: false }]));
  const modes = [];
  const context = vm.createContext({
    currentAccount: {
      id: accountId,
      profile: { email: 'account@example.test', first_name: 'First', last_name: 'Last' },
      storeCustomer: { enrolled: false },
      userMetadata: {}
    },
    accountButton: { textContent: '', setAttribute() {} },
    profilePanel: { hidden: true },
    returnToCheckoutAfterSignIn: false,
    document: { getElementById: id => elements[id] },
    loadProfileAvatar() {},
    setAuthMode: mode => modes.push(mode)
  });
  vm.runInContext(renderAccountProfile, context);
  return { context, modes };
}

test('refreshing the same account does not dismiss the Store enrollment form', () => {
  const fixture = createContext('account-1');
  fixture.context.renderAccountProfile(
    { email: 'account@example.test', first_name: 'First', last_name: 'Last' },
    { id: 'account-1', email: 'account@example.test', user_metadata: {} },
    { enrolled: false, needs_review: false }
  );

  assert.deepEqual(fixture.modes, []);
});

test('switching to a different account still opens that account profile', () => {
  const fixture = createContext('account-1');
  fixture.context.renderAccountProfile(
    { email: 'new@example.test', first_name: 'New', last_name: 'Account' },
    { id: 'account-2', email: 'new@example.test', user_metadata: {} },
    { enrolled: true, eligible: true }
  );

  assert.deepEqual(fixture.modes, ['profile']);
});
