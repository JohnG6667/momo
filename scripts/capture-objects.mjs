import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

// Requires the local development server. This diagnostic route is absent in production.
await mkdir('incoming/generated', { recursive: true });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 1280 },
    deviceScaleFactor: 1,
  });
  const selected = process.argv[2] === undefined ? [0, 1, 2, 3] : [Number(process.argv[2])];
  if (selected.some((kind) => !Number.isInteger(kind) || kind < 0 || kind > 3))
    throw Error('Object kind must be 0–3.');
  for (const kind of selected) {
    await page.goto(`http://127.0.0.1:5173/__qa/object/${kind}`);
    await page.locator('canvas[data-studio="ready"]').waitFor();
    await page.waitForTimeout(400);
    await page.locator('canvas').screenshot({ path: `incoming/generated/object-0${kind + 1}.png` });
  }
} finally {
  await browser.close();
}
console.log(
  'Captured original model(s). Run node scripts/prepare-assets.mjs to refresh derivatives.',
);
