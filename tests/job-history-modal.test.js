import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const dashboard = readFileSync('frontend/Dashboard/Dashboard.html', 'utf8');
const mainScript = [...dashboard.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .find(match => match[2].includes('function showJhFormModal()'))?.[2];

assert.ok(mainScript, 'Dashboard job history modal logic is present');

function between(start, end) {
  const startIndex = mainScript.indexOf(start);
  const endIndex = mainScript.indexOf(end, startIndex + start.length);
  assert.ok(startIndex >= 0, `Missing source section: ${start}`);
  assert.ok(endIndex > startIndex, `Missing end section: ${end}`);
  return mainScript.slice(startIndex, endIndex);
}

const modalSource = between('function showJhFormModal()', 'function saveJobHistory(ev)');

function createModalContext(filter) {
  const listClasses = new Set(['active']);
  const formClasses = new Set();
  const elements = {
    jhListModal: {
      classList: {
        add: value => listClasses.add(value),
        contains: value => listClasses.has(value),
        remove: value => listClasses.delete(value)
      }
    },
    jhFormModal: {
      classList: {
        add: value => formClasses.add(value),
        contains: value => formClasses.has(value),
        remove: value => formClasses.delete(value)
      }
    },
    jhFormTitle: { textContent: '' },
    jhSaveBtn: { textContent: '' },
    jhEditKey: { value: '' },
    jhEmpNo: { value: '' },
    jhEffDate: { value: '', readOnly: false },
    jhSalary: { value: '' },
    jhJobCode: { value: '' },
    jhDeptCode: { value: '' },
    jhError: { classList: { remove() {} } }
  };
  const document = {
    body: { style: { overflow: 'hidden' } },
    getElementById: id => elements[id],
    querySelector: () => null
  };
  const context = vm.createContext({
    can: () => true,
    document,
    fillJhSelects() {},
    getJobHist: () => [{
      empNo: 'E0001',
      jobCode: 'JOB1',
      effDate: '2025-01-01',
      salary: 30000,
      deptCode: 'D01',
      isDeleted: false
    }],
    jhKey: history => `${history.empNo}|${history.jobCode}|${history.effDate}`,
    jhFilter: filter,
    returnToJhList: false
  });
  vm.runInContext(modalSource, context);

  return { context, document, listClasses, formClasses };
}

test('adding or editing job history replaces the list and returns to it on close', () => {
  for (const filter of ['active', 'deleted', 'all']) {
    const fixture = createModalContext(filter);

    fixture.context.openAddJH('E0001');
    assert.equal(fixture.listClasses.has('active'), false);
    assert.equal(fixture.formClasses.has('active'), true);
    fixture.context.closeJhFormModal();
    assert.equal(fixture.listClasses.has('active'), true);
    assert.equal(fixture.formClasses.has('active'), false);
    assert.equal(fixture.document.body.style.overflow, 'hidden');
    assert.equal(fixture.context.jhFilter, filter);

    fixture.context.openEditJH('E0001', 'JOB1', '2025-01-01');
    assert.equal(fixture.listClasses.has('active'), false);
    assert.equal(fixture.formClasses.has('active'), true);
    fixture.context.closeJhFormModal();
    assert.equal(fixture.listClasses.has('active'), true);
    assert.equal(fixture.formClasses.has('active'), false);
    assert.equal(fixture.document.body.style.overflow, 'hidden');
    assert.equal(fixture.context.jhFilter, filter);
  }
});
