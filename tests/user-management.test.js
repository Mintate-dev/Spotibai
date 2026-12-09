import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const dashboard = readFileSync('frontend/Dashboard/Dashboard.html', 'utf8');
const mainScript = [...dashboard.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .find(match => match[2].includes('async function saveProduct(e)'))?.[2];

assert.ok(mainScript, 'Dashboard application script is present');

function between(start, end) {
  const startIndex = mainScript.indexOf(start);
  const endIndex = mainScript.indexOf(end, startIndex + start.length);
  assert.ok(startIndex >= 0, `Missing source section: ${start}`);
  assert.ok(endIndex > startIndex, `Missing end section: ${end}`);
  return mainScript.slice(startIndex, endIndex);
}

const profileSource = between('function profileFromDatabase(', 'function recordFromDatabase(');
const actionArgumentSource = between('function dashboardActionArgument(', 'function getDashboardActivity(');
const userManagementSource = between('function canManageUserAccount(', 'function openAddUmUser(');
const inputValidationSource = between('function validateManagedUserInput(', 'async function saveUmUser(');
const statusChangeSource = between('function umSetStatus(', 'function openUmRights(');

test('user profile refresh selects and maps the profile creation date', async () => {
  let selectedColumns = '';
  const context = vm.createContext({
    memoryUsers: [],
    userProfilesLoaded: false,
    userProfilesLoadError: null
  });
  vm.runInContext(profileSource, context);

  const client = {
    from(table) {
      assert.equal(table, 'profiles');
      return this;
    },
    select(columns) {
      selectedColumns = columns;
      return this;
    },
    async order(column, options) {
      assert.equal(column, 'created_at');
      assert.equal(options.ascending, true);
      return {
        data: [{
          id: 'user-123',
          email: 'user@example.test',
          first_name: 'Test',
          last_name: '',
          role: 'user',
          account_status: 'active',
          permissions: {},
          created_at: '2026-12-01T10:00:00.000Z'
        }],
        error: null
      };
    }
  };

  await context.refreshUserProfiles(client);

  assert.match(selectedColumns, /\bcreated_at\b/);
  assert.equal(context.memoryUsers[0].createdAt, '2026-12-01T10:00:00.000Z');
  assert.equal(context.userProfilesLoaded, true);
  assert.equal(context.userProfilesLoadError, null);
});

test('Admin list omits Superadmin profiles and safely renders untrusted profile names', () => {
  const area = { innerHTML: '' };
  const context = vm.createContext({
    currentUser: { id: 'admin-1', role: 'admin' },
    userSearch: '',
    userProfilesLoaded: true,
    userProfilesLoadError: null,
    getUsers: () => [
      { id: 'super-1', email: 'super@example.test', firstName: 'Secret', role: 'superadmin', status: 'active' },
      {
        id: 'user-1',
        email: 'member@example.test',
        firstName: '<img src=x onerror=alert(1)>',
        lastName: '',
        role: 'user',
        status: 'active',
        createdAt: '2026-12-01T10:00:00.000Z'
      }
    ],
    document: { getElementById: () => area },
    escapeDashboardHtml: value => String(value == null ? '' : value).replace(/[&<>"']/g, character => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[character]),
    dashboardActionArgument: value => context.escapeDashboardHtml(JSON.stringify(String(value)))
  });
  vm.runInContext(userManagementSource, context);

  context.renderUserManagement();

  assert.doesNotMatch(area.innerHTML, /super@example\.test/);
  assert.match(area.innerHTML, /member@example\.test/);
  assert.doesNotMatch(area.innerHTML, /<img src=x onerror=alert\(1\)>/);
  assert.match(area.innerHTML, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.match(area.innerHTML, /<th>Created<\/th>/);
  assert.match(area.innerHTML, /openEditUmUser\(&quot;user-1&quot;\)/);
});

test('user form validation accepts optional last names and rejects invalid input', () => {
  const context = vm.createContext({});
  vm.runInContext(inputValidationSource, context);

  assert.equal(context.validateManagedUserInput('Taylor', '', 'taylor@example.test'), '');
  assert.match(context.validateManagedUserInput('', '', 'taylor@example.test'), /first name/i);
  assert.match(context.validateManagedUserInput('T'.repeat(81), '', 'taylor@example.test'), /80 characters/);
  assert.match(context.validateManagedUserInput('Taylor', '', 'invalid-email'), /valid email/i);
});

test('block and unblock actions require confirmation and permit only authorized status changes', () => {
  let confirmed = false;
  const changes = [];
  const context = vm.createContext({
    currentUser: { id: 'admin-1', role: 'admin' },
    findUserById: id => id === 'user-1'
      ? { id, email: 'member@example.test', firstName: 'Taylor', lastName: 'User', role: 'user' }
      : null,
    canManageUserAccount: user => user?.role === 'user',
    window: { confirm: () => confirmed },
    changeManagedUser: (id, update) => changes.push({ id, update })
  });
  vm.runInContext(statusChangeSource, context);

  context.umSetStatus('user-1', 'blocked');
  assert.equal(changes.length, 0);

  confirmed = true;
  context.umSetStatus('user-1', 'blocked');
  context.umSetStatus('user-1', 'active');
  context.umSetStatus('user-1', 'superadmin');

  assert.deepEqual(JSON.parse(JSON.stringify(changes)), [
    { id: 'user-1', update: { status: 'blocked' } },
    { id: 'user-1', update: { status: 'active' } }
  ]);
});
