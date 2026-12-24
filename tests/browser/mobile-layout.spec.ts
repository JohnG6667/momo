import { test, expect } from '@playwright/test';

test('mobile entrance keeps its CSS viewport stable without scroll layout shifts', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('.tour')).toHaveClass(/is-ready/);
  await page.evaluate(() => document.fonts.ready);
  const result = await page.evaluate(async () => {
    let shifts = 0;
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & { hadRecentInput: boolean; value: number };
        if (!shift.hadRecentInput) shifts += shift.value;
      }
    });
    observer.observe({ type: 'layout-shift' });
    const canvas = document.querySelector('canvas')!;
    const initial = [canvas.clientWidth, canvas.clientHeight];
    const sizes = [];
    const section = document.getElementById('entrada')!;
    for (const p of [0.1, 0.35, 0.5, 0.65, 0.8, 0.99, 0.8, 0.65, 0.5, 0.35, 0.1]) {
      scrollTo(0, section.offsetTop + section.offsetHeight * p);
      await new Promise((resolve) => setTimeout(resolve, 120));
      // The drawing resolution may adapt to load; its CSS viewport must never jump.
      sizes.push([canvas.clientWidth, canvas.clientHeight]);
    }
    observer.disconnect();
    return { initial, sizes, shifts };
  });
  for (const size of result.sizes) expect(size).toEqual(result.initial);
  expect(result.shifts).toBeLessThan(0.03);
});
