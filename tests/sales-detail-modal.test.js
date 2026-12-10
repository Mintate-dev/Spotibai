import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const dashboard = readFileSync('frontend/Dashboard/Dashboard.html', 'utf8');
const mainScript = [...dashboard.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .find(match => match[2].includes('function renderSdListContent()'))?.[2];

assert.ok(mainScript, 'Dashboard sales detail script is present');

function between(start, end) {
  const startIndex = mainScript.indexOf(start);
  const endIndex = mainScript.indexOf(end, startIndex + start.length);
  assert.ok(startIndex >= 0, `Missing source section: ${start}`);
  assert.ok(endIndex > startIndex, `Missing end section: ${end}`);
  return mainScript.slice(startIndex, endIndex);
}

const sdModalSource = between('function showSdFormModal()', 'function saveSalesDetail(ev)');

function createModalContext(filter) {
  const listClasses = new Set(['active']);
  const formClasses = new Set();
  const elements = {
    sdListModal: {
      classList: {
        add: value => listClasses.add(value),
        contains: value => listClasses.has(value),
        remove: value => listClasses.delete(value)
      }
    },
    sdFormModal: {
      classList: {
        add: value => formClasses.add(value),
        contains: value => formClasses.has(value),
        remove: value => formClasses.delete(value)
      }
    },
    sdFormTitle: { textContent: '' },
    sdSaveBtn: { textContent: '' },
    sdEditKey: { value: '' },
    sdTransNo: { value: '' },
    sdProdCode: { value: '', disabled: false },
    sdQty: { value: '' },
    sdError: { classList: { remove() {} } }
  };
  const document = {
    body: { style: { overflow: 'hidden' } },
    getElementById: id => elements[id]
  };
  const context = vm.createContext({
    can: () => true,
    document,
    fillSdProductSelect() {},
    getSDetails: () => [{ transNo: 'TR000001', prodCode: 'P001', quantity: 3, isDeleted: false }],
    sdFilter: filter,
    sdKey: detail => `${detail.transNo}|${detail.prodCode}`,
    updateSdPriceHint() {},
    returnToSdList: false
  });
  vm.runInContext(sdModalSource, context);

  return { context, document, listClasses, formClasses };
}

test('adding or editing a line replaces the detail list and returns to its selected tab', () => {
  for (const filter of ['active', 'deleted', 'all']) {
    const fixture = createModalContext(filter);

    fixture.context.openAddSD('TR000001');
    assert.equal(fixture.listClasses.has('active'), false);
    assert.equal(fixture.formClasses.has('active'), true);
    fixture.context.closeSdFormModal();
    assert.equal(fixture.listClasses.has('active'), true);
    assert.equal(fixture.formClasses.has('active'), false);
    assert.equal(fixture.document.body.style.overflow, 'hidden');
    assert.equal(fixture.context.sdFilter, filter);

    fixture.context.openEditSD('TR000001', 'P001');
    assert.equal(fixture.listClasses.has('active'), false);
    assert.equal(fixture.formClasses.has('active'), true);
    fixture.context.closeSdFormModal();
    assert.equal(fixture.listClasses.has('active'), true);
    assert.equal(fixture.formClasses.has('active'), false);
    assert.equal(fixture.document.body.style.overflow, 'hidden');
    assert.equal(fixture.context.sdFilter, filter);
  }
});
