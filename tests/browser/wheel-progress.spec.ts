import { test, expect } from '@playwright/test';

test('a mouse wheel step produces intermediate camera progress and settles exactly in both directions', async ({
  page,
}) => {
  await page.goto('/#ascenso');
  await expect(page.locator('.tour')).toHaveClass(/is-ready/);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const start = await page.evaluate(() => scrollY);
  const trace = page.evaluate(
    () =>
      new Promise<{ y: number; p: number }[]>((resolve) => {
        const samples: { y: number; p: number }[] = [];
        const begin = performance.now();
        const frame = () => {
          samples.push({
            y: scrollY,
            p: Number(document.querySelector('canvas')!.dataset.progress),
          });
          if (performance.now() - begin < 850) requestAnimationFrame(frame);
          else resolve(samples);
        };
        requestAnimationFrame(frame);
      }),
  );
  await page.mouse.move(1000, 450);
  await page.mouse.wheel(0, 120);
  const samples = await trace;
  const finalY = samples.at(-1)!.y;
  expect(finalY - start).toBeCloseTo(120, 0);
  const intermediate = new Set(samples.filter((s) => s.y === finalY).map((s) => s.p));
  expect(intermediate.size).toBeGreaterThan(2);
  const expectedProgress = () =>
    page.evaluate(() => {
      const section = document.getElementById('ascenso')!;
      return (scrollY - section.offsetTop) / section.offsetHeight;
    });
  await expect
    .poll(async () =>
      Math.abs(
        Number(await page.locator('canvas').getAttribute('data-progress')) -
          (await expectedProgress()),
      ),
    )
    .toBeLessThan(0.0001);
  await page.mouse.wheel(0, -120);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(start);
  await expect
    .poll(async () =>
      Math.abs(
        Number(await page.locator('canvas').getAttribute('data-progress')) -
          (await expectedProgress()),
      ),
    )
    .toBeLessThan(0.0001);
  await page.screenshot({ path: 'qa/wheel-ascenso.png' });
});
