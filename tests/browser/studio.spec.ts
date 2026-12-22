import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('final rooms are reachable and closing links leave the tour', async ({ page }) => {
  await page.goto('/#taller');
  await expect(page.locator('.tour')).toHaveAttribute('data-active-scene', 'taller');
  await page.locator('#taller').getByRole('link', { name: /Explorar el taller/ }).click();
  await expect(page).toHaveURL(/\/taller$/);
  await page.goto('/#contacto');
  await expect(page.locator('.tour')).toHaveAttribute('data-active-scene', 'contacto');
  await page.getByRole('link', { name: 'Consultar contacto' }).click();
  await expect(page).toHaveURL(/\/contacto$/);
  await page.goBack();
  await page.getByRole('link', { name: 'Volver al inicio', exact: false }).click();
  await expect(page.locator('.tour')).toHaveAttribute('data-active-scene', 'entrada');
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect(page.locator('.tour-end')).toBeInViewport();
});

for (const width of [1440, 390]) {
  test(`editorial studio remains accessible at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/taller');
    await expect(page).toHaveTitle('El origen — MOMO');
    await expect(page.locator('.studio-images img')).toHaveCount(2);
    for (const img of await page.locator('.studio-images img').all()) {
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
        .toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    expect(
      (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()).violations,
    ).toEqual([]);
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: `qa/${width}-taller-editorial.png`, fullPage: true });
    await page.getByRole('link', { name: 'Exposiciones y colaboraciones' }).click();
    await expect(page).toHaveURL(/\/eventos$/);
    await page.goBack();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('El origen.');
    expect(errors).toEqual([]);
  });
}
