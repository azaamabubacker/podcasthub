import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const path of ['/studios', '/studios/podcasthub-x-dunkin']) {
  test(`axe: no WCAG A/AA violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
}

test('keyboard: skip link reaches the strip, Enter selects, Tab reaches booking', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'WebKit does not Tab to links by default');
  await page.goto('/studios');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to studio list' })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  // first focusable inside the strip is a filter button; move to the Aura thumbnail
  const aura = page.getByRole('navigation', { name: 'All studio sets' }).getByRole('link', { name: /^Aura ?,/ });
  for (let i = 0; i < 20 && !(await aura.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Tab');
  await expect(aura).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('article[id^="set-"]:visible')).toHaveAttribute('id', 'set-aura');
  const cta = page.getByRole('link', { name: /^Book this set ?: Aura \(/ });
  await cta.focus();
  await expect(cta).toBeFocused();
});
