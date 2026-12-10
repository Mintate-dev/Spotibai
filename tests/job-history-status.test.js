import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const dashboard = readFileSync('frontend/Dashboard/Dashboard.html', 'utf8');
const mainScript = [...dashboard.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .map(match => match[2])
  .find(script => script.includes('function getJobHistoryAssignmentStatus('));

assert.ok(mainScript, 'Dashboard job history status logic is present');

const start = mainScript.indexOf('function jhKey(');
const end = mainScript.indexOf('\n    function renderHR()', start);
assert.ok(start >= 0 && end > start, 'Job history status helper section is present');

const context = vm.createContext({});
vm.runInContext(mainScript.slice(start, end), context);

test('job history distinguishes current, previous, upcoming, and removed records', () => {
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const records = [
    { empNo: 'E001', jobCode: 'OLD', effDate: '2010-01-01', isDeleted: false },
    { empNo: 'E001', jobCode: 'NOW', effDate: today, isDeleted: false },
    { empNo: 'E001', jobCode: 'NEXT', effDate: tomorrow, isDeleted: false },
    { empNo: 'E001', jobCode: 'REM', effDate: yesterday, isDeleted: true }
  ];

  assert.equal(context.getJobHistoryAssignmentStatus(records[0], records).label, 'Previous');
  assert.equal(context.getJobHistoryAssignmentStatus(records[1], records).label, 'Current');
  assert.equal(context.getJobHistoryAssignmentStatus(records[2], records).label, 'Upcoming');
  assert.equal(context.getJobHistoryAssignmentStatus(records[3], records).label, 'Inactive');
});
