import { test, expect } from '@playwright/test';

test('additional demo assets preserve provenance and remain accessible from the reading tour', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('#murales .work-card')).toHaveCount(2);
  await expect(page.locator('#materia .work-card')).toHaveCount(4);
  for (const [title, credit] of [
    ['Jardín mineral', 'Gráfico original de demostración'],
    ['Umbral de arcilla', 'Render de modelo original'],
  ]) {
    await page
      .getByRole('link')
      .filter({ has: page.getByRole('heading', { name: `${title} ↗`, exact: true }) })
      .click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.locator('dl')).toContainText(credit);
    await expect(page.locator('main')).toContainText('No está a la venta');
    await expect(page.locator('.work-image img')).toHaveJSProperty('complete', true);
    expect(
      await page
        .locator('.work-image img')
        .evaluate((image) => (image as HTMLImageElement).naturalWidth),
    ).toBeGreaterThan(600);
    await page.screenshot({
      path: `qa/${title === 'Jardín mineral' ? 'mural-02' : 'object-04'}-detail.png`,
      fullPage: true,
    });
    await page.goBack();
  }
});

test('the 3D room exposes only existing stations and links the rest of its catalog', async ({
  page,
}) => {
  await page.goto('/#materia');
  await expect(page.locator('.tour.is-ready')).toBeVisible();
  await expect(
    page.getByRole('navigation', { name: 'Piezas de la sala' }).locator('button'),
  ).toHaveCount(3);
  await page.getByRole('link', { name: 'Todas las piezas' }).click();
  await expect(page.locator('.work-card')).toHaveCount(4);
  await expect(page.locator('.work-card').filter({ hasText: 'Umbral de arcilla' })).toBeVisible();
});
