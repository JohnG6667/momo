import { test, expect } from '@playwright/test';

test('paper ornament becomes relief and reverses without replacing the view', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.tour')).toHaveClass(/is-ready/);
  const jump = async (p: number) => {
    await page.evaluate((p) => {
      const section = document.getElementById('entrada')!;
      scrollTo(0, section.offsetTop + section.offsetHeight * p);
    }, p);
    await expect
      .poll(async () => Number(await page.locator('canvas').getAttribute('data-progress')))
      .toBeCloseTo(p, 2);
  };
  await jump(0.25);
  const paper = await page.locator('canvas').screenshot({ path: 'qa/entrance-paper.png' });
  await jump(0.58);
  const relief = await page.locator('canvas').screenshot({ path: 'qa/entrance-relief.png' });
  expect(relief).not.toEqual(paper);
  await jump(0.9);
  await jump(0.25);
  expect(await page.locator('canvas').screenshot()).toEqual(paper);
});
