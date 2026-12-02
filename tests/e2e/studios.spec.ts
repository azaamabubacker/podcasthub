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
  test.skip(({ isMobile }) => !!isMobile, 'viewport sweep runs in the desktop Chromium and WebKit projects');
  for (const vp of VIEWPORTS) {
    test(`fits ${vp.width}x${vp.height} with no scroll and no console errors`, async ({ page }) => {
      await page.setViewportSize(vp);
      const errors = collectConsoleErrors(page);
      await page.goto('/studios');
      await page.waitForLoadState('networkidle');
      await expectNoOverflow(page);
      await expect(page.getByRole('link', { name: /^Book this set ?: View \(/ })).toBeInViewport();
      // The hero photo must be requested at ≥ the device pixels it covers, or the largest
      // candidate offered (sources are 1440px; hi-DPI wide screens can't be served sharper).
      const hero = await page.locator('.backdrop img.is-on').evaluate((img: HTMLImageElement) => {
        const r = img.getBoundingClientRect();
        const scale = Math.max(r.width / 16, r.height / 9); // object-fit: cover of a 16:9 source
        const widths = img.srcset.split(',').map((c) => parseInt(c.trim().split(' ')[1]));
        const chosen = Number(new URL(img.currentSrc).searchParams.get('width'));
        return { chosen, maxOffered: Math.max(...widths), neededDevicePx: Math.round(scale * 16 * devicePixelRatio), height: r.height };
      });
      expect(hero.chosen).toBeGreaterThanOrEqual(Math.min(hero.neededDevicePx * 0.95, hero.maxOffered));
      if (vp.width < 760) expect(hero.height).toBeLessThanOrEqual(vp.height * 0.5);
      expect(errors).toEqual([]);
    });
  }

  test('200% zoom equivalent (720x450) keeps every control reachable', async ({ page }) => {
    await page.setViewportSize({ width: 720, height: 450 });
    await page.goto('/studios');
    await page.waitForLoadState('networkidle');
    const visible = page.locator('article[id^="set-"]:visible');
    const controls = [
      visible.getByRole('link', { name: /^Book this set/ }),
      visible.getByRole('button', { name: 'Details' }),
      page.getByRole('button', { name: 'Play video' }),
      page.getByRole('button', { name: 'Next photo' }),
      ...(await page.getByRole('group', { name: /^Filter by/ }).getByRole('button').all()),
      ...(await page.getByRole('navigation', { name: 'All studio sets' }).getByRole('link').all()),
    ];
    expect(controls.length).toBeGreaterThanOrEqual(4 + 9 + 9);
    for (const c of controls) {
      await c.scrollIntoViewIfNeeded();
      await expect(c).toBeInViewport();
    }
  });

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

test.describe('touch', () => {
  test.skip(({ isMobile, browserName }) => !isMobile || browserName !== 'chromium', 'touch pointer emulation');
  test('a real touch swipe across the photo moves to the next photo', async ({ page }) => {
    await page.goto('/studios');
    await page.waitForLoadState('networkidle');
    const vp = page.viewportSize()!;
    // A point in the middle of the photo band, clear of the controls.
    const y = Math.round(vp.height * 0.22);
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x: number) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
    const dot2 = page.getByRole('button', { name: 'Photo 2 of 3' });
    // Retry until hydration has attached the handlers (the first attempt may land before it).
    await expect(async () => {
      await touch('touchStart', Math.round(vp.width * 0.8));
      for (const f of [0.65, 0.5, 0.35]) await touch('touchMove', Math.round(vp.width * f));
      await touch('touchEnd', Math.round(vp.width * 0.2));
      await expect(dot2).toHaveAttribute('aria-current', 'true', { timeout: 500 });
    }).toPass({ timeout: 8000 });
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
