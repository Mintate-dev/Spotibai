import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const dashboard = readFileSync('frontend/Dashboard/Dashboard.html', 'utf8');
const mainScript = [...dashboard.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .find(match => match[2].includes('function setProductUnit(unit)'))?.[2];

assert.ok(mainScript, 'Dashboard product unit selection logic is present');

const start = mainScript.indexOf('function setProductUnit(unit)');
const end = mainScript.indexOf('\n    function updateProductVisibilityUI()', start);
assert.ok(start >= 0 && end > start, 'Product editor open logic is present');

function createContext(product) {
  const elements = {
    productModalTitle: { textContent: '' },
    productModalSub: { textContent: '' },
    productSaveBtn: { textContent: '' },
    prodEditCode: { value: '' },
    prodCode: { value: '', readOnly: false, focus() {} },
    prodDesc: { value: '', focus() {} },
    prodUnit: {
      value: '',
      dispatchEvent(event) {
        if (event.type === 'change') {
          this.displayedValue = this.value || 'Select a unit';
        }
      }
    },
    prodStoreVisible: { checked: false },
    productError: { classList: { remove() {} } },
    productModal: { classList: { add() {} } }
  };
  const context = vm.createContext({
    Event: class Event {
      constructor(type, options) {
        this.type = type;
        this.bubbles = options.bubbles;
      }
    },
    can: () => true,
    document: {
      body: { style: { overflow: '' } },
      getElementById: id => elements[id]
    },
    getProducts: () => [product],
    productVisibilityTouched: false,
    updateProductVisibilityUI() {}
  });
  vm.runInContext(mainScript.slice(start, end), context);
  return { context, elements };
}

test('editing a product synchronizes the custom unit trigger with its saved unit', () => {
  const fixture = createContext({
    prodCode: 'P001',
    description: 'Sample',
    unit: 'pc',
    storeVisible: false,
    isDeleted: false
  });

  fixture.context.openEditProduct('P001');

  assert.equal(fixture.elements.prodUnit.value, 'pc');
  assert.equal(fixture.elements.prodUnit.displayedValue, 'pc');
});
