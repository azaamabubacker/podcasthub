import { test, expect } from '@playwright/test';
import { collectConsoleErrors, expectNoOverflow, inventory, visibleSet } from './helpers';

const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
  { width: 390, height: 844 },
  { width: 375, height: 667 },
  { width: 360, height: 740 },
];

test.describe('one-screen layout', () => {
  test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || !!isMobile, 'viewport sweep runs once');
  for (const vp of VIEWPORTS) {
    test(`fits ${vp.width}x${vp.height} with no scroll and no console errors`, async ({ page }) => {
      await page.setViewportSize(vp);
      const errors = collectConsoleErrors(page);
      await page.goto('/studios');
      await page.waitForLoadState('networkidle');
      await expectNoOverflow(page);
      await expect(page.getByRole('link', { name: /^Book this set ?: View \(/ })).toBeInViewport();
      // The hero photo must be sharp (fetched at ≥ its rendered size) and, on mobile, confined to the top band.
      const hero = await page.locator('.backdrop img.is-on').evaluate((img: HTMLImageElement) => {
        const r = img.getBoundingClientRect();
        const scale = Math.max(r.width / 16, r.height / 9); // object-fit: cover of a 16:9 source
        return { natural: img.naturalWidth, needed: Math.round(scale * 16), height: r.height };
      });
      expect(hero.natural).toBeGreaterThanOrEqual(hero.needed * 0.95);
      if (vp.width < 760) expect(hero.height).toBeLessThanOrEqual(vp.height * 0.5);
      expect(errors).toEqual([]);
    });
  }

  test('very short viewports fall back to page scrolling so nothing is clipped', async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 480 });
    await page.goto('/studios');
    const canScroll = await page.evaluate(() => getComputedStyle(document.body).overflowY !== 'hidden' && document.documentElement.scrollHeight > innerHeight);
    expect(canScroll).toBe(true);
    const cta = page.getByRole('link', { name: /^Book this set ?: View \(/ });
    await cta.scrollIntoViewIfNeeded();
    await expect(cta).toBeInViewport();
  });
});

test.describe('journey', () => {
  test('no video bytes before Play, video after', async ({ page }) => {
    const videoRequests: string[] = [];
    page.on('request', (r) => r.url().includes('/setup-videos/') && videoRequests.push(r.url()));
    await page.goto('/studios');
    await page.waitForLoadState('networkidle');
    expect(videoRequests).toEqual([]);
    await page.getByRole('button', { name: 'Play video' }).click();
    await expect.poll(() => videoRequests.length).toBeGreaterThan(0);
  });

  test('does not prefetch the other set pages on load', async ({ page }) => {
    const prefetches: string[] = [];
    page.on('request', (r) => (r.headers()['rsc'] === '1' || r.url().includes('_rsc=')) && prefetches.push(r.url()));
    await page.goto('/studios');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(500);
    expect(prefetches).toEqual([]);
  });

  test('every thumbnail selects its set, updates the URL and the verified booking link', async ({ page }) => {
    await page.goto('/studios');
    const strip = page.getByRole('navigation', { name: 'All studio sets' });
    for (const [i, s] of inventory.studios.entries()) {
      await strip.getByRole('link', { name: new RegExp(`^${s.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} ?,`) }).click();
      await expect(visibleSet(page)).toHaveAttribute('id', `set-${s.slug}`);
      await expect(page).toHaveURL(i === 0 ? /\/studios$/ : new RegExp(`/studios/${s.slug}$`));
      await expect(visibleSet(page).getByRole('link', { name: /^Book / })).toHaveAttribute('href', s.booking.url);
    }
  });

  test('deep link renders that set first', async ({ page }) => {
    await page.goto('/studios/the-study');
    await expect(visibleSet(page)).toHaveAttribute('id', 'set-the-study');
    await expect(page.locator('.backdrop img.is-on')).toHaveAttribute('src', /the-study\/01\.jpg/);
  });

  test('a failed photo shows a named placeholder without breaking the page', async ({ page }) => {
    const errors = collectConsoleErrors(page, [/Failed to load resource/]);
    await page.route('**/render/image/public/setup-images/1778785992-amber-1.jpg*', (r) => r.abort());
    await page.goto('/studios');
    await page.getByRole('navigation', { name: 'All studio sets' }).getByRole('link', { name: /^Amber ?,/ }).click();
    await expect(page.locator('.backdrop-fallback')).toContainText('Amber');
    expect(errors).toEqual([]);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('thumbnail links still navigate to the set', async ({ page }) => {
    await page.goto('/studios');
    await page.getByRole('navigation', { name: 'All studio sets' }).getByRole('link', { name: /^Aura ?,/ }).click();
    await expect(page).toHaveURL(/\/studios\/aura$/);
    await expect(visibleSet(page)).toHaveAttribute('id', 'set-aura');
  });
});
