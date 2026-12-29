import { chromium } from 'playwright';
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';

await mkdir('qa', { recursive: true });
const hardware = process.argv.includes('--hardware');
const browser = await chromium.launch({
  args: hardware ? ['--use-angle=d3d11', '--enable-gpu'] : ['--enable-unsafe-swiftshader'],
});
const report = {
  date: new Date().toISOString(),
  browser: browser.version(),
  requestedRenderer: hardware ? 'D3D11 hardware (verify reported GPU)' : 'SwiftShader allowed',
  environment:
    'Windows, local Vite preview, headless Chromium, no CPU/network throttling; laboratory only',
  views: [],
};
for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.addInitScript(() => {
    window.momoMetrics = { lcp: 0, cls: 0 };
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.momoMetrics.lcp = e.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) window.momoMetrics.cls += e.value;
    }).observe({ type: 'layout-shift', buffered: true });
  });
  const errors = [];
  const warnings = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'warning' || m.type() === 'error') warnings.push(m.text());
  });
  await page.goto('http://127.0.0.1:4173/');
  await page.locator('.tour.is-ready').waitFor();
  await page.evaluate(() => document.fonts.ready);
  const metrics = await page.evaluate(async () => {
    const entries = performance.getEntriesByType('resource');
    const multimediaBytes = entries
      .filter((entry) => /\.(webp|woff2?)($|\?)/.test(entry.name))
      .reduce((sum, entry) => sum + entry.encodedBodySize, 0);
    const canvas = document.querySelector('canvas');
    const gl = canvas.getContext('webgl2');
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const gpu = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'unavailable';
    const initialPaint = { ...window.momoMetrics };
    const initialBuffer = { width: canvas.width, height: canvas.height };
    const frameTimes = [];
    let last = performance.now();
    const start = last;
    await new Promise((resolve) => {
      function sample(now) {
        frameTimes.push(now - last);
        last = now;
        scrollTo(
          0,
          Math.min(1, (now - start) / 8000) *
            (document.getElementById('contacto').offsetTop +
              document.getElementById('contacto').offsetHeight * 0.81),
        );
        if (now - start < 8000) requestAnimationFrame(sample);
        else resolve();
      }
      requestAnimationFrame(sample);
    });
    const sorted = frameTimes.slice(1).sort((a, b) => a - b);
    return {
      initialPaint,
      initialBuffer,
      finalBuffer: { width: canvas.width, height: canvas.height },
      includingProgrammaticScroll: { ...window.momoMetrics },
      multimediaBytes,
      gpu,
      observedRafFpsDuringScroll:
        ((frameTimes.length - 1) * 1000) / frameTimes.slice(1).reduce((a, b) => a + b, 0),
      p95FrameMs: sorted[Math.floor(sorted.length * 0.95)],
      note: 'rAF cadence while scrolling, not a hardware GPU frame-time benchmark',
    };
  });
  report.views.push({ width, height, ...metrics, errors, warnings });
  await page.close();
}
report.javascript = [];
for (const file of await readdir('dist/assets')) {
  if (file.endsWith('.js')) {
    const buffer = await readFile(`dist/assets/${file}`);
    report.javascript.push({ file, bytes: buffer.length, gzipBytes: gzipSync(buffer).length });
  }
}
report.totalJsGzipBytes = report.javascript.reduce((n, file) => n + file.gzipBytes, 0);
await writeFile(
  hardware ? 'qa/metrics-hardware.json' : 'qa/metrics.json',
  JSON.stringify(report, null, 2),
);
console.log(JSON.stringify(report, null, 2));
await browser.close();
