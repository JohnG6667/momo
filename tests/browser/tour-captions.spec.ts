import { test, expect } from '@playwright/test';

for (const width of [1440, 768, 601, 390, 360]) {
  test(`tour captions have inner space and prioritize the exhibit at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width < 601 ? 844 : 900 });
    for (const scene of ['vestibulo', 'trazo', 'murales', 'materia', 'mirada']) {
      await page.goto(`/#${scene}`);
      await expect(page.locator('.tour.is-ready')).toBeVisible();
      const card = page.locator(`#${scene} .scene-copy`);
      await expect(card).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(280);
      const metrics = await card.evaluate((element) => {
        const bounds = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        const heading = element.querySelector('h2')!;
        const range = document.createRange();
        range.selectNodeContents(heading);
        const text = range.getBoundingClientRect();
        const description = element.querySelector('.work-caption-description');
        const room = element.querySelector('.work-caption-room');
        return {
          padding: parseFloat(style.paddingLeft),
          inset: text.left - bounds.left,
          rightInset: bounds.right - text.right,
          overflow: element.scrollWidth - element.clientWidth,
          headingSize: parseFloat(getComputedStyle(heading).fontSize),
          roomSize: room ? parseFloat(getComputedStyle(room).fontSize) : 0,
          order:
            !room ||
            (heading.getBoundingClientRect().bottom <=
              description!.getBoundingClientRect().top + 1 &&
              description!.getBoundingClientRect().bottom < room.getBoundingClientRect().top),
        };
      });
      expect(metrics.padding).toBeGreaterThanOrEqual(18);
      expect(metrics.inset).toBeGreaterThanOrEqual(metrics.padding - 2);
      expect(metrics.rightInset).toBeGreaterThanOrEqual(metrics.padding - 2);
      expect(metrics.overflow).toBeLessThanOrEqual(1);
      expect(metrics.order).toBe(true);
      if (scene !== 'vestibulo') expect(metrics.headingSize).toBeGreaterThan(metrics.roomSize * 3);
      await page.screenshot({ path: `qa/captions-${width}-${scene}.png` });
    }
  });
}

test('station buttons travel through intermediate positions in both directions', async ({
  page,
}) => {
  for (const [scene, navName] of [
    ['trazo', 'Obras de la sala'],
    ['materia', 'Piezas de la sala'],
    ['mirada', 'Series fotográficas'],
  ]) {
    await page.goto(`/#${scene}`);
    await expect(page.locator('.tour.is-ready')).toBeVisible();
    const buttons = page.getByRole('navigation', { name: navName }).locator('button');
    for (const button of [buttons.last(), buttons.first()]) {
      const start = await page.evaluate(() => scrollY);
      const trace = page.evaluate(
        () =>
          new Promise<number[]>((resolve) => {
            const values: number[] = [];
            const begin = performance.now();
            const frame = () => {
              values.push(Number(document.querySelector('canvas')!.dataset.progress));
              if (performance.now() - begin < 1400) requestAnimationFrame(frame);
              else resolve(values);
            };
            requestAnimationFrame(frame);
          }),
      );
      await button.click();
      const values = await trace;
      expect(new Set(values).size).toBeGreaterThan(5);
      expect(Math.abs((await page.evaluate(() => scrollY)) - start)).toBeGreaterThan(100);
      await expect(button).toHaveAttribute('aria-current', 'true');
    }
  }
});
