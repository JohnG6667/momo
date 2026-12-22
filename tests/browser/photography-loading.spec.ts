import { test, expect } from '@playwright/test';

test('photography is deferred and a slow room retains its editorial image and links', async ({
  page,
}) => {
  const requested: string[] = [];
  page.on('request', (request) => requested.push(request.url()));
  await page.goto('/');
  await expect(page.locator('.tour')).toHaveClass(/is-ready/);
  expect(requested.filter((url) => /photo-[ab]-\d/.test(url))).toEqual([]);

  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/photo-*/texture.webp', async (route) => {
    await gate;
    await route.continue();
  });
  await page.goto('/#mirada');
  await expect(page.locator('.photo-loading-poster')).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator('.photo-loading-poster img')
        .evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0),
    )
    .toBe(true);
  await expect(page.getByRole('link', { name: 'Explorar serie completa' })).toBeVisible();
  release();
  await expect(page.locator('canvas')).toHaveAttribute('data-photos-ready', 'true');
  await expect(page.locator('.photo-loading-poster')).toHaveCount(0);
  const textures = new Set(requested.filter((url) => /photo-[ab]-\d+\/texture/.test(url)));
  expect(textures.size).toBe(2);
  await page.screenshot({ path: 'qa/photography-loaded.png' });
});
