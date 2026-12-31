// Build-time browser snapshots preserve the existing client-only 3D architecture.
// The exported HTML uses the semantic reading view; React mounts the interactive tour normally.
import { chromium } from 'playwright';
import { preview } from 'vite';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { publicRoutes } from '../src/utils/publicRoutes.ts';

const content = JSON.parse(await readFile('src/data/content.json', 'utf8'));
const site = JSON.parse(await readFile('src/data/site.json', 'utf8'));
const routes = publicRoutes(content.works, content.series);
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
let browser;
const records = [];
const snapshots = [];
try {
  const address = server.httpServer.address();
  const origin = `http://127.0.0.1:${address.port}`;
  const base = server.config.base;
  const routeUrls = routes.map((route) => base + route.slice(1));
  browser = await chromium.launch();
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  await page.addInitScript(() => localStorage.setItem('momo-simple', 'true'));
  const failures = [];
  page.on('pageerror', (error) => failures.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`);
  });
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    return url.origin === origin || url.protocol === 'data:' ? route.continue() : route.abort();
  });
  for (const route of [...routes, '/__momo_missing__']) {
    await page.goto(origin + base + route.slice(1), { waitUntil: 'networkidle' });
    await page.locator('main h1').waitFor();
    await page.evaluate(() => document.fonts.ready);
    if (failures.length) throw Error(failures.join('\n'));
    const title = await page.title();
    // Remove controls that need JavaScript, preserving image access as ordinary links.
    await page.evaluate(
      ({ base, routeUrls }) => {
        document.querySelectorAll('button.image-button').forEach((button) => {
          const image = button.querySelector('img');
          const link = document.createElement('a');
          link.className = button.className;
          link.href = image ? new URL(image.currentSrc || image.src).pathname : base + 'archivo/';
          link.innerHTML = button.innerHTML;
          button.replaceWith(link);
        });
        document
          .querySelectorAll('button, dialog, .archive-tools, noscript')
          .forEach((node) => node.remove());
        const directory = document.createElement('nav');
        directory.className = 'static-directory';
        directory.setAttribute('aria-label', 'Directorio de páginas');
        const links = [
          ['/', 'Exposición'],
          ['/archivo', 'Archivo'],
          ['/artista', 'La artista'],
          ['/eventos', 'Trayectoria'],
          ['/taller', 'Taller'],
          ['/contacto', 'Contacto'],
        ];
        for (const [href, label] of links) {
          const anchor = document.createElement('a');
          anchor.href = base + href.slice(1);
          anchor.textContent = label;
          directory.append(anchor);
        }
        document.getElementById('root').append(directory);
        // Directory URLs work on ordinary file servers without SPA rewrites.
        document.querySelectorAll('a[href]').forEach((anchor) => {
          const url = new URL(anchor.getAttribute('href'), location.origin);
          if (url.origin === location.origin && routeUrls.includes(url.pathname)) {
            anchor.setAttribute(
              'href',
              `${url.pathname === base ? base : url.pathname + '/'}${url.search}${url.hash}`,
            );
          }
        });
        document.documentElement.dataset.prerendered = 'true';
      },
      { base, routeUrls },
    );
    const file =
      route === '/__momo_missing__'
        ? '404.html'
        : route === '/'
          ? 'index.html'
          : `${route.slice(1)}/index.html`;
    snapshots.push({ file, html: await page.content() });
    records.push({ route: route === '/__momo_missing__' ? '/404.html' : route, file, title });
  }
  // Write only after every route has rendered successfully; never capture a previous snapshot.
  for (const { file, html } of snapshots) {
    const target = resolve('dist', file);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, html);
  }
  const indexable = content.mode === 'public' && site.approved && site.origin;
  await writeFile(
    'dist/robots.txt',
    indexable
      ? `User-agent: *\nAllow: ${base}\nSitemap: ${site.origin}${base}sitemap.xml\n`
      : 'User-agent: *\nDisallow: /\n',
  );
  // Demo has no sitemap and no invented canonical domain.
  if (indexable)
    await writeFile(
      'dist/sitemap.xml',
      `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routeUrls.map((url) => `<url><loc>${site.origin}${url === base ? base : url + '/'}</loc></url>`).join('')}</urlset>`,
    );
  await writeFile(
    'dist/prerender-manifest.json',
    JSON.stringify({ mode: content.mode, base, routes: records }, null, 2),
  );
  console.log(`Prerendered ${records.length} HTML pages, including 404; mode=${content.mode}.`);
} finally {
  await browser?.close();
  await new Promise((resolve, reject) =>
    server.httpServer.close((error) => (error ? reject(error) : resolve())),
  );
}
