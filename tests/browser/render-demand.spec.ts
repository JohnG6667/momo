import { test, expect } from '@playwright/test';

test('reading stations keep the canvas idle and camera travel resumes rendering', async ({
  page,
}) => {
  await page.goto('/#trazo');
  await expect(page.locator('.tour')).toHaveClass(/is-ready/);
  const jump = async (p: number) => {
    await page.evaluate((p) => {
      const section = document.getElementById('trazo')!;
      scrollTo(0, section.offsetTop + section.offsetHeight * p);
    }, p);
    await expect
      .poll(async () => Number(await page.locator('canvas').getAttribute('data-progress')))
      .toBeCloseTo(p, 2);
    // Let queued frames settle before measuring the renderer, rather than rAF cadence.
    await page.waitForTimeout(300);
  };
  const renderedFrames = () =>
    page.evaluate(async () => {
      const moduleUrl = '/node_modules/.vite/deps/@react-three_fiber.js';
      const { _roots } = await import(moduleUrl);
      return _roots.get(document.querySelector('canvas')).store.getState().gl.info.render
        .frame as number;
    });
  await jump(0.23);
  const resting = await renderedFrames();
  await jump(0.31);
  expect(await renderedFrames()).toBe(resting);
  await jump(0.43);
  expect(await renderedFrames()).toBeGreaterThan(resting);
  await jump(0.23);
  const returned = await renderedFrames();
  await jump(0.31);
  expect(await renderedFrames()).toBe(returned);
});
