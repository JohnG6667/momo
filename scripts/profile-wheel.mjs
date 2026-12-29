import { chromium } from 'playwright';
import { writeFile } from 'node:fs/promises';

const hardware = process.argv.includes('--hardware');
const browser = await chromium.launch({
  args: hardware ? ['--use-angle=d3d11', '--enable-gpu'] : ['--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${process.argv[2] || 'http://127.0.0.1:5173'}/#ascenso`);
  await page.locator('.tour.is-ready').waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const gpu = await page.evaluate(() => {
    const gl = document.querySelector('canvas').getContext('webgl2');
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'unavailable';
  });
  const sample = page.evaluate(
    () =>
      new Promise((resolve) => {
        const points = [];
        const start = performance.now();
        const frame = () => {
          points.push({
            ms: performance.now() - start,
            y: scrollY,
            p: Number(document.querySelector('canvas').dataset.progress),
          });
          if (performance.now() - start < 850) requestAnimationFrame(frame);
          else resolve(points);
        };
        requestAnimationFrame(frame);
      }),
  );
  await page.mouse.move(1000, 450);
  await page.mouse.wheel(0, 120);
  const points = await sample;
  const finalY = points.at(-1).y;
  const report = {
    date: new Date().toISOString(),
    note: 'One native wheel step; visual progress samples, not GPU FPS.',
    gpu,
    intermediatePositions: new Set(points.filter((p) => p.y === finalY).map((p) => p.p)).size,
    points,
  };
  await writeFile(`qa/${process.argv[3] || 'wheel-profile'}.json`, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
}
