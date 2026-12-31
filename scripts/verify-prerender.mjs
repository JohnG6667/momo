import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { publicRoutes } from '../src/utils/publicRoutes.ts';

const content = JSON.parse(await readFile('src/data/content.json', 'utf8'));
const site = JSON.parse(await readFile('src/data/site.json', 'utf8'));
const manifest = JSON.parse(await readFile('dist/prerender-manifest.json', 'utf8'));
assert.deepEqual(
  manifest.routes.map((item) => item.route),
  [...publicRoutes(content.works, content.series), '/404.html'],
);
if (process.argv.includes('--release'))
  assert.ok(
    content.mode === 'public' && site.approved && site.origin,
    'Release metadata must be approved',
  );
const server = await preview({
  base: manifest.base,
  preview: { host: '127.0.0.1', port: 0, open: false },
});
let browser;
try {
  const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
  const mount = origin + server.config.base;
  browser = await chromium.launch();
  const page = await browser.newPage({ javaScriptEnabled: false });
  for (const record of manifest.routes) {
    const html = await readFile(`dist/${record.file}`, 'utf8');
    assert.ok(html.includes('data-prerendered="true"'), `Missing snapshot: ${record.route}`);
    assert.ok(
      !/https?:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?/.test(html),
      'Build must not retain the temporary server address',
    );
    const response = await page.goto(mount + record.file);
    assert.equal(response.status(), 200);
    assert.equal(await page.title(), record.title);
    assert.equal(await page.locator('main h1').count(), 1, record.route);
    assert.ok((await page.locator('main').innerText()).length > 70, record.route);
    assert.equal(await page.locator('button, input, canvas').count(), 0, 'No inactive controls');
    assert.equal(await page.locator('.static-directory a').count(), 6);
    assert.ok(await page.locator('meta[name="description"]').getAttribute('content'));
    const work = content.works.find((item) => record.route === `/obra/${item.slug}`);
    if (work) {
      assert.equal(await page.locator('h1').innerText(), work.title);
      assert.ok((await page.locator('main').innerText()).includes(work.description));
      assert.ok(await page.locator('main img').count());
    }
    const indexable =
      content.mode === 'public' && site.approved && site.origin && record.route !== '/404.html';
    assert.equal(
      await page.locator('meta[name="robots"]').getAttribute('content'),
      indexable ? 'index,follow' : 'noindex,nofollow',
    );
    assert.equal(await page.locator('link[rel="canonical"]').count(), indexable ? 1 : 0);
  }
  await mkdir('qa/prerender', { recursive: true });
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto(mount + 'archivo');
    await page.locator('main .work-card').first().click();
    assert.equal(await page.locator('h1').innerText(), content.works[0].title);
    const imageLink = page.locator('.image-button');
    const imageResponse = await page.request.get(
      new URL(await imageLink.getAttribute('href'), origin).href,
    );
    assert.equal(imageResponse.status(), 200);
    assert.ok(imageResponse.headers()['content-type'].startsWith('image/'));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.screenshot({ path: `qa/prerender/work-${width}.png`, fullPage: true });
    await page.goBack();
    assert.equal(await page.locator('main .work-card').count(), content.works.length);
    await page.screenshot({ path: `qa/prerender/archive-${width}.png`, fullPage: true });
  }
  const interactive = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  interactive.on('pageerror', (error) => errors.push(error.message));
  await interactive.goto(`${mount}obra/${content.works[0].slug}/`);
  await interactive.locator('button.image-button').waitFor();
  assert.equal(await interactive.title(), `${content.works[0].title} — MOMO`);
  await interactive.locator('button.image-button').click();
  assert.equal(await interactive.locator('dialog[open]').count(), 1);
  await interactive.keyboard.press('Escape');
  await interactive.goto(`${mount}serie/${content.series[0].slug}`);
  await interactive.locator('.menu-button').waitFor();
  assert.equal(
    await interactive.locator('meta[name="description"]').getAttribute('content'),
    content.series[0].description,
  );
  await interactive.goto(mount);
  await interactive.locator('.menu-button').waitFor();
  assert.equal(
    await interactive.locator('meta[name="description"]').getAttribute('content'),
    site.description,
  );
  assert.deepEqual(errors, []);
  console.log(`Verified ${manifest.routes.length} HTML pages with JavaScript disabled.`);
} finally {
  await browser?.close();
  await new Promise((resolve, reject) =>
    server.httpServer.close((error) => (error ? reject(error) : resolve())),
  );
}
