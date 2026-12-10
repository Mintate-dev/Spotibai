import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const dashboard = readFileSync('frontend/Dashboard/Dashboard.html', 'utf8');
const mainScript = [...dashboard.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .find(match => match[2].includes('function saveEmployee(ev)'))?.[2];

assert.ok(mainScript, 'Employee save handler is present');

const start = mainScript.indexOf('function saveEmployee(ev)');
const end = mainScript.indexOf('\n    async function softDeleteEmp', start);
assert.ok(start >= 0 && end > start, 'Employee save handler section is present');

function createSaveContext(editNo = '') {
  const elements = {
    empError: { textContent: '', classList: { remove() {}, add() {} } },
    empEditNo: { value: editNo },
    empNo: { value: editNo || 'E0002' },
    empFirst: { value: 'Rae' },
    empLast: { value: 'Smith' },
    empGender: { value: 'F' },
    empBirth: { value: '1990-04-12' },
    empHire: { value: '2020-06-01' },
    empSep: { value: '' }
  };
  const initialEmployees = editNo
    ? [{
      empNo: editNo,
      firstName: 'Old',
      lastName: 'Name',
      gender: 'M',
      birthDate: '1980-01-01',
      hireDate: '2010-01-01',
      sepDate: '2025-01-01',
      isDeleted: false
    }]
    : [];
  let savedEmployees;
  const context = vm.createContext({
    can: () => true,
    document: { getElementById: id => elements[id] },
    getEmployees: () => initialEmployees,
    saveEmployees: employees => { savedEmployees = employees; },
    closeEmpModal() {},
    renderHR() {},
    makeStamp: action => action
  });
  vm.runInContext(mainScript.slice(start, end), context);
  return {
    context,
    elements,
    getSavedEmployees: () => savedEmployees
  };
}

test('blank optional separation date is persisted as null for new and edited employees', () => {
  for (const editNo of ['', 'E0001']) {
    const fixture = createSaveContext(editNo);
    fixture.context.saveEmployee({ preventDefault() {} });

    assert.equal(fixture.getSavedEmployees()[0].sepDate, null);
    assert.equal(fixture.elements.empError.textContent, '');
  }
});
