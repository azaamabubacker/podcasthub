import { test, expect } from '@playwright/test';

test('home responds without console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  const res = await page.goto('/');
  expect(res?.status()).toBe(200);
  expect(errors).toEqual([]);
});
