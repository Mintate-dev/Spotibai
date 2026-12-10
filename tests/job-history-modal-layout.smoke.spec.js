import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

const dashboardStyles = readFileSync('frontend/Homepage/style.css', 'utf8');

test('job history modal expands for its table and stays within the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.setContent(`
    <body class="dashboard-page">
      <div id="jhListModal" class="modal-overlay active">
        <div class="modal modal-xl">
          <div class="modal-header"><h2>Job History</h2></div>
          <div class="modal-body">
            <div class="data-table-wrap modal-body-scroll"><table class="data-table"></table></div>
          </div>
        </div>
      </div>
    </body>
  `);
  await page.addStyleTag({ content: dashboardStyles });

  const modal = page.locator('#jhListModal .modal');
  await expect(modal).toHaveCSS('width', '1180px');
  await expect(modal).toHaveCSS('max-height', '860px');

  await page.setViewportSize({ width: 800, height: 600 });
  await expect(modal).toHaveCSS('width', '752px');
  await expect(modal).toHaveCSS('max-height', '560px');
});

test('job history add button matches the Sales Detail add button', async ({ page }) => {
  await page.setContent(`
    <body class="dashboard-page">
      <div id="jhListModal"><div class="modal"><div id="jhListToolbar">
        <button class="btn btn-primary btn-sm">+ Add History</button>
      </div></div></div>
      <div id="sdListModal"><div class="modal"><div id="sdListToolbar">
        <button class="btn btn-primary btn-sm">+ Add Line</button>
      </div></div></div>
    </body>
  `);
  await page.addStyleTag({ content: dashboardStyles });

  const styles = selector => page.locator(selector).evaluate(element => {
    const style = getComputedStyle(element);
    return {
      backgroundImage: style.backgroundImage,
      border: style.border,
      boxShadow: style.boxShadow,
      color: style.color
    };
  });
  expect(await styles('#jhListToolbar .btn-primary')).toEqual(
    await styles('#sdListToolbar .btn-primary')
  );
});
