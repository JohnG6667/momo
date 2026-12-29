import { test, expect } from '@playwright/test';

for (const width of [1440, 390]) {
  test(`archive search ignores accents and outer spaces at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/archivo');
    const search = page.getByRole('searchbox');
    for (const query of ['jardin', 'JARDÍN', '  jardin  ']) {
      await search.fill(query);
      await expect(search).toHaveValue(query);
      await expect(page.locator('.work-card')).toHaveCount(2);
      await expect(
        page.locator('.work-card').filter({ hasText: 'Jardín del viento' }),
      ).toBeVisible();
      await expect(page.locator('.work-card').filter({ hasText: 'Jardín mineral' })).toBeVisible();
      expect(new URL(page.url()).searchParams.get('q')).toBe(query);
    }
    await page.reload();
    await expect(page.locator('.work-card')).toHaveCount(2);
    await page.screenshot({ path: `qa/ai/archive-search-${width}.png`, fullPage: true });
    await page.getByRole('button', { name: 'Pintura', exact: true }).click();
    await expect(page.locator('.work-card')).toHaveCount(0);
    await expect(
      page.getByRole('heading', { name: 'No hay obras con esa búsqueda.' }),
    ).toBeVisible();
  });
}
