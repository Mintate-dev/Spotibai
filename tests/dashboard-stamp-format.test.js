import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const dashboard = readFileSync('frontend/Dashboard/Dashboard.html', 'utf8');
const mainScript = [...dashboard.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .find(match => match[2].includes('function formatDashboardStamp('))?.[2];

assert.ok(mainScript, 'Dashboard stamp formatter is present');

function functionSource(name) {
  const start = mainScript.indexOf(`function ${name}(`);
  const next = mainScript.indexOf('\n    function ', start + 1);
  assert.ok(start >= 0 && next > start, `Missing ${name} helper`);
  return mainScript.slice(start, next);
}

test('stamp formatting removes UUID actor IDs while retaining safe readable text', () => {
  const context = vm.createContext({});
  vm.runInContext([
    functionSource('escapeDashboardHtml'),
    functionSource('formatDashboardStamp')
  ].join('\n'), context);

  assert.equal(
    context.formatDashboardStamp('ADD db66040e-ebad-47fa-800f-85771ac2707d 2026-12-10 07:08 AM'),
    'ADD system 2026-12-10 07:08 AM'
  );
  assert.equal(
    context.formatDashboardStamp('EDIT db66040e-ebad-47fa-800f-85771ac2707 2026-12-10 09:32 AM'),
    'EDIT system 2026-12-10 09:32 AM'
  );
  assert.equal(context.formatDashboardStamp('EDIT admin 2026-12-10 07:08 AM'), 'EDIT admin 2026-12-10 07:08 AM');
  assert.equal(context.formatDashboardStamp('ADD <admin>'), 'ADD &lt;admin&gt;');
  assert.equal(context.formatDashboardStamp('db66040e-ebad-47fa-800f-85771ac2707d'), 'system');
});

test('Store enrollment updates preserve the ADD stamp for a customer inserted in the same transaction', () => {
  const migration = readFileSync(
    'backend/supabase/migrations/20261210110000_store_customer_stamp.sql',
    'utf8'
  );
  assert.match(migration, /pg_catalog\.age\(OLD\.xmin\)\s*=\s*'0'::pg_catalog\.xid/);
  assert.match(migration, /authorization_type\s*=\s*'customer_registration'/);
  assert.match(migration, /NEW\.stamp\s*:=\s*OLD\.stamp/);
  assert.match(migration, /audit_log\.action\s*=\s*'ADD'/);
});

test('all dashboard stamp cells use the shared formatter', () => {
  const stampCells = [...mainScript.matchAll(/<div class="stamp-text">([\s\S]*?)<\/div>/g)];
  assert.ok(stampCells.length > 0, 'Dashboard contains stamp cells');
  assert.ok(stampCells.every(match => match[1].includes('formatDashboardStamp(')));
});
