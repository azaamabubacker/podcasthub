import { expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

export const inventory: { studios: { slug: string; name: string; booking: { url: string } }[] } = JSON.parse(readFileSync('docs/phase-1/studios.json', 'utf8'));

/** No document scroll and no element outside the viewport (the mobile strip list and backdrop may overflow internally). */
export async function expectNoOverflow(page: Page) {
  const r = await page.evaluate(() => {
    const d = document.documentElement;
    const list = document.querySelector('.set-list');
    const offenders = [...document.querySelectorAll('body *')]
      .filter((e) => {
        if (e.closest('.backdrop, dialog, .skip-link, .sr-only, [hidden]')) return false;
        if (list && list.contains(e) && e !== list) return false;
        const r = e.getBoundingClientRect();
        if (!r.width || !r.height) return false;
        return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1;
      })
      .slice(0, 5)
      .map((e) => `${e.tagName.toLowerCase()}.${[...e.classList].join('.')}`);
    return { scrollW: d.scrollWidth, scrollH: d.scrollHeight, w: innerWidth, h: innerHeight, offenders };
  });
  expect(r.offenders, `elements outside ${r.w}x${r.h}`).toEqual([]);
  expect(r.scrollW).toBeLessThanOrEqual(r.w);
  expect(r.scrollH).toBeLessThanOrEqual(r.h);
}

export function collectConsoleErrors(page: Page, ignore: RegExp[] = []) {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' && !ignore.some((re) => re.test(m.text()))) errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(String(e)));
  return errors;
}

export const visibleSet = (page: Page) => page.locator('article[id^="set-"]:visible');
