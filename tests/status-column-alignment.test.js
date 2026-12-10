import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const dashboard = readFileSync('frontend/Dashboard/Dashboard.html', 'utf8');
const styles = readFileSync('frontend/Homepage/style.css', 'utf8');

function functionSource(name) {
  const start = dashboard.indexOf(`function ${name}(`);
  assert.notEqual(start, -1, `Missing ${name} renderer`);
  const next = dashboard.indexOf('\n    function ', start + 1);
  return dashboard.slice(start, next === -1 ? undefined : next);
}

test('status headers and badge cells are marked for centered alignment', () => {
  const renderers = [
    'renderCustomers',
    'renderProducts',
    'renderPriceHistoryContent',
    'renderEmployeesTable',
    'renderJobsTable',
    'renderDeptsTable',
    'renderSales',
    'renderSdListContent',
    'renderPayments'
  ];

  for (const name of renderers) {
    const source = functionSource(name);
    assert.match(source, /<th[^>]*class="[^"]*status-column[^"]*"[^>]*>Status/, `${name} marks its Status header`);
    assert.match(source, /<td class="[^"]*status-column/, `${name} marks its status cells`);
  }

  assert.match(
    styles,
    /body\.dashboard-page \.data-table th\.status-column,\s*body\.dashboard-page \.data-table td\.status-column\s*\{\s*text-align:\s*center;/,
    'status headers and cells are centered'
  );
});
