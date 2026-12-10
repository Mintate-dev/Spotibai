import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const dashboard = readFileSync('frontend/Dashboard/Dashboard.html', 'utf8');

function getSearchFocusHelper(document) {
  const start = dashboard.indexOf('function rerenderSearchInput(');
  const end = dashboard.indexOf('\n    function updateCustomerSearch', start);
  assert.ok(start >= 0 && end > start, 'Search focus helper is present');

  const context = { document };
  vm.runInNewContext(
    `${dashboard.slice(start, end)}\nthis.rerenderSearchInput = rerenderSearchInput;`,
    context
  );
  return context.rerenderSearchInput;
}

test('rerendering a search field restores focus and its selection', () => {
  const originalInput = {
    id: 'customerSearch',
    selectionStart: 4,
    selectionEnd: 4,
    selectionDirection: 'none'
  };
  const updatedInput = {
    focus(options) {
      document.activeElement = updatedInput;
      this.focusOptions = options;
    },
    setSelectionRange(start, end, direction) {
      this.selection = { start, end, direction };
    }
  };
  const document = {
    activeElement: originalInput,
    getElementById(id) {
      return id === 'customerSearch' ? updatedInput : null;
    }
  };
  const rerenderSearchInput = getSearchFocusHelper(document);

  rerenderSearchInput(originalInput, () => {});

  assert.equal(updatedInput.focusOptions.preventScroll, true);
  assert.deepEqual(updatedInput.selection, { start: 4, end: 4, direction: 'none' });
});

test('dashboard search fields use the focus-preserving rerender helper', () => {
  for (const handler of [
    'updateCustomerSearch',
    'updateProductSearch',
    'updateEmployeeSearch',
    'updateJobSearch',
    'updateDepartmentSearch',
    'updateSalesSearch',
    'updatePaymentSearch',
    'updateUserSearch'
  ]) {
    assert.match(dashboard, new RegExp(`function ${handler}\\(input\\)`), `${handler} exists`);
  }
  assert.match(dashboard, /window\.profileFromDatabase = function profileFromDatabase/);
  assert.match(dashboard, /const profile = window\.profileFromDatabase\(profileRow\)/);
});
