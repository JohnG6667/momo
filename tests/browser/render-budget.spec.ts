import { test, expect } from '@playwright/test';

test('render budget reduces the real buffer under sustained load and stays idle afterward', async ({
  page,
}) => {
  await page.goto('/#trazo');
  await expect(page.locator('.tour')).toHaveClass(/is-ready/);
  const result = await page.evaluate(async () => {
    const moduleUrl = '/node_modules/.vite/deps/@react-three_fiber.js';
    const { _roots } = await import(moduleUrl);
    const canvas = document.querySelector('canvas')!;
    const state = _roots.get(canvas).store.getState();
    const before = { width: canvas.width, height: canvas.height, css: canvas.clientWidth };
    // Simulate expensive render submission without modifying production timing APIs.
    const original = state.scene.onBeforeRender;
    state.scene.onBeforeRender = () => {
      const until = performance.now() + 35;
      while (performance.now() < until) {
        /* Controlled render load. */
      }
    };
    for (let i = 0; i < 64; i++) {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      state.invalidate();
    }
    state.scene.onBeforeRender = original;
    await new Promise((resolve) => setTimeout(resolve, 400));
    const after = { width: canvas.width, height: canvas.height, css: canvas.clientWidth };
    const frames = state.gl.info.render.frame;
    await new Promise((resolve) => setTimeout(resolve, 400));
    return { before, after, idle: state.gl.info.render.frame === frames };
  });
  expect(result.before.width * result.before.height).toBeLessThanOrEqual(900_000);
  expect(result.after.width).toBeLessThan(result.before.width);
  expect(result.after.css).toBe(result.before.css);
  expect(result.idle).toBe(true);
});
