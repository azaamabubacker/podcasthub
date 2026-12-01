import { test, expect } from '@playwright/test';

test.describe('routes', () => {
  test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || !!isMobile, 'route checks are viewport-independent');

  test('/ redirects to /studios', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/studios$/);
  });

  test('/studios/the-study is pre-rendered with its own metadata and hero image', async ({ request }) => {
    const res = await request.get('/studios/the-study');
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html).toMatch(/<title>[^<]*The Study[^<]*<\/title>/);
    expect(html).toContain('rel="canonical" href="https://podcasthub.ae/studios/the-study"');
    expect(html).toMatch(/<link[^>]+rel="preload"[^>]+as="image"[^>]+studio-republik\/the-study\/01\.jpg/);
    const preload = html.match(/<link[^>]+rel="preload"[^>]+as="image"[^>]+the-study\/01\.jpg[^>]*>/)![0];
    expect(preload).toMatch(/fetchpriority="high"/i);
  });

  test('/studios defaults to View', async ({ request }) => {
    const html = await (await request.get('/studios')).text();
    expect(html).toContain('rel="canonical" href="https://podcasthub.ae/studios"');
    expect(html).toMatch(/<link[^>]+rel="preload"[^>]+as="image"[^>]+setup-images\/view-1\.jpg/);
  });

  test('unknown set returns 404', async ({ request }) => {
    expect((await request.get('/studios/nope')).status()).toBe(404);
  });
});
