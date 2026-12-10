import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

const dashboard = readFileSync('frontend/Dashboard/Dashboard.html', 'utf8');
const dropdownScript = [...dashboard.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .map(match => match[2])
  .find(script => script.includes('const openDropdowns = new Set()'));
const dashboardStyles = readFileSync('frontend/Homepage/style.css', 'utf8');

test('custom dropdown stays open while scrolling and hides its scrollbar', async ({ page }) => {
  const options = Array.from({ length: 20 }, (_, index) =>
    `<option value="P${index}">Product ${index}</option>`
  ).join('');
  await page.setContent(`
    <body class="dashboard-page">
      <div class="form-group">
        <label for="productSelect">Product</label>
        <select id="productSelect">${options}</select>
      </div>
    </body>
  `);
  await page.addStyleTag({ content: dashboardStyles });
  await page.addScriptTag({ content: dropdownScript });

  const trigger = page.locator('.dashboard-select-trigger');
  await trigger.click();
  const menu = page.locator('.dashboard-select-menu');
  await expect(menu).toBeVisible();
  await expect(menu).toHaveCSS('scrollbar-width', 'none');
  await expect(menu).toHaveCSS('overflow-y', 'auto');
  await expect.poll(() => menu.evaluate(element => element.scrollHeight > element.clientHeight)).toBe(true);

  await menu.evaluate(element => {
    element.scrollTop = 100;
    element.dispatchEvent(new Event('scroll', { bubbles: true }));
    element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  await expect(menu).toBeVisible();
  await expect.poll(() => menu.evaluate(element => element.scrollTop)).toBe(100);

  await menu.locator('.dashboard-select-option').nth(10).click();
  await expect(menu).toBeHidden();
  await expect(trigger).toContainText('Product 10');
});
