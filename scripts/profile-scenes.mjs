import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';

// Development-only inspection of R3F's exported roots; no diagnostics in the app bundle.
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://127.0.0.1:5173/#contacto');
  await page.locator('canvas[data-photos-ready="true"]').waitFor();
  const profile = await page.evaluate(async (mode) => {
    const { _roots } = await import('/node_modules/.vite/deps/@react-three_fiber.js');
    const canvas = document.querySelector('canvas');
    const { gl, scene } = _roots.get(canvas).store.getState();
    if (mode === 'no-local-lights')
      scene.traverse((object) => {
        if (object.isPointLight || object.isSpotLight) object.layers.disableAll();
      });
    const results = [];
    for (const dpr of [1]) {
      for (const id of [
        'entrada',
        'vestibulo',
        'trazo',
        'ascenso',
        'materia',
        'objetivo',
        'mirada',
        'taller',
        'contacto',
      ]) {
        const section = document.getElementById(id);
        scrollTo(0, section.offsetTop + section.offsetHeight * 0.25);
        await new Promise((resolve) => setTimeout(resolve, 250));
        const frames = [];
        const renderedBefore = gl.info.render.frame;
        let last = performance.now();
        const start = last;
        await new Promise((resolve) => {
          function step(now) {
            frames.push(now - last);
            last = now;
            scrollTo(
              0,
              section.offsetTop +
                section.offsetHeight * (0.25 + 0.3 * Math.min(1, (now - start) / 1400)),
            );
            if (now - start < 1400) requestAnimationFrame(step);
            else resolve();
          }
          requestAnimationFrame(step);
        });
        const intervals = frames.slice(1).sort((a, b) => a - b);
        results.push({
          id,
          dpr,
          bufferWidth: canvas.width,
          bufferHeight: canvas.height,
          fps: (intervals.length * 1000) / intervals.reduce((a, b) => a + b, 0),
          p95: intervals[Math.floor(intervals.length * 0.95)],
          renderedFrames: gl.info.render.frame - renderedBefore,
          calls: gl.info.render.calls,
          triangles: gl.info.render.triangles,
          programs: gl.info.programs.length,
        });
      }
    }
    return results;
  }, process.argv[3] || 'normal');
  await mkdir('qa', { recursive: true });
  const report = {
    date: new Date().toISOString(),
    browser: browser.version(),
    note: 'Development Chromium/SwiftShader, warmed scenes, rAF cadence; diagnostic light removal is never applied to the app.',
    mode: process.argv[3] || 'normal',
    profile,
  };
  await writeFile(`qa/${process.argv[2] || 'scene-profile'}.json`, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
}
