import { test, expect } from '@playwright/test';
import { scenes } from '../../src/engine/timeline';
import { readFileSync } from 'node:fs';
const catalog = JSON.parse(readFileSync('src/data/content.json', 'utf8')) as {
  works: { category: string }[];
};
import AxeBuilder from '@axe-core/playwright';

test('tour loads, stations reverse, and detail navigation restores the scroll position', async ({
  page,
}) => {
  const errors: string[] = [];
  const missing: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400) missing.push(response.url());
  });
  await page.goto('/');
  await expect(page.locator('.tour')).toHaveClass(/is-ready/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('MOMO');
  await page.screenshot({ path: 'qa/desktop-entrada.png' });
  for (const id of ['vestibulo', 'trazo', 'vestibulo', 'entrada']) {
    await page.getByRole('button', { name: 'Abrir directorio de salas' }).click();
    await page.locator(`.directory a[href="/#${id}"]`).click();
    await expect(page.locator('.tour')).toHaveAttribute('data-active-scene', id);
    await page.screenshot({ path: `qa/desktop-${id}.png` });
  }
  await page.goto('/#trazo');
  await expect(page.locator('.tour')).toHaveClass(/is-ready/);
  await page.getByRole('button', { name: 'Ver Lo que permanece' }).click();
  await expect
    .poll(() =>
      page.evaluate(() => {
        const el = document.getElementById('trazo')!;
        return Math.abs(scrollY - (el.offsetTop + el.offsetHeight * 0.54));
      }),
    )
    .toBeLessThanOrEqual(1);
  await expect(page.locator('#trazo .scene-copy h2')).toHaveText('Lo que permanece');
  const before = await page.evaluate(() => scrollY);
  await page.getByRole('link', { name: /Ver obra completa/ }).click();
  await expect(page).toHaveURL(/\/obra\//);
  await page.getByRole('button', { name: /Ampliar Lo que/ }).click();
  await expect(page.locator('dialog.image-viewer')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.image-button')).toBeFocused();
  await page.goBack();
  await expect(page.locator('.tour')).toHaveClass(/is-ready/);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(before, 0);
  expect(errors).toEqual([]);
  expect(missing).toEqual([]);
});

test('archive filters, search, detail, demo contact and direct 404 work', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/archivo');
  await expect(page.locator('.work-card')).toHaveCount(catalog.works.length);
  await page.getByRole('button', { name: 'Pintura', exact: true }).click();
  await expect(page).toHaveURL(/categoria=pintura/);
  await expect(page.locator('.work-card')).toHaveCount(2);
  await page.getByRole('searchbox').fill('no existe');
  await expect(page.locator('.work-card')).toHaveCount(0);
  await page.getByRole('button', { name: 'Ver todos los estudios' }).click();
  await expect(page.locator('.work-card')).toHaveCount(catalog.works.length);
  await page.locator('.work-card').first().click();
  await page.getByRole('link', { name: 'Consultar referencia' }).click();
  await expect(page).toHaveURL(/contacto\?obra=/);
  await page.getByRole('button', { name: 'Copiar referencia' }).click();
  await expect(page.getByRole('status')).toContainText('Lista para compartir');
  await expect(page.locator('a[href^="mailto:"], a[href*="wa.me"]')).toHaveCount(0);
  await page.goto('/obra/no-existe');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Esta sala');
});

test('reduced motion and missing WebGL keep the same catalog available', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.simple-tour')).toBeVisible();
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.locator('.work-card')).toHaveCount(catalog.works.length);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      ...args: Parameters<typeof original>
    ) {
      if (String(args[0]).includes('webgl')) return null;
      return original.apply(this, args);
    } as typeof original;
  });
  await page.reload();
  await expect(page.locator('.simple-tour')).toBeVisible();
});

test('keyboard directory and accessible HTML pages', async ({ page }) => {
  await page.goto('/archivo');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Saltar al contenido' })).toBeFocused();
  await page.getByRole('button', { name: 'Abrir directorio de salas' }).click();
  await expect(page.locator('.directory')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Abrir directorio de salas' })).toBeFocused();
  for (const route of [
    '/archivo',
    '/obra/herbario-del-silencio',
    '/contacto',
    '/artista',
    '/serie/respirar-el-bosque',
    '/serie/la-luz-habita',
  ]) {
    await page.goto(route);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  }
});

test('context loss, persistent simple mode and clipboard failure have usable alternatives', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('.tour')).toHaveClass(/is-ready/);
  await page
    .locator('canvas')
    .evaluate((canvas) =>
      canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true })),
    );
  await expect(page.locator('.simple-tour')).toBeVisible();
  await page.getByRole('button', { name: 'Abrir directorio de salas' }).click();
  await page.getByRole('button', { name: /Modo sencillo/ }).click();
  await page.keyboard.press('Escape');
  await page.reload();
  await expect(page.locator('.simple-tour')).toBeVisible();
  await page.goto('/contacto?obra=herbario-del-silencio');
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new Error('Denied in test')) },
      configurable: true,
    });
  });
  await page.getByRole('button', { name: 'Copiar referencia' }).click();
  await expect(page.getByRole('textbox', { name: 'Referencia para copiar' })).toContainText(
    'demo-illust-01',
  );
});

test('all chapter samples are reversible and tour controls meet automated contrast checks', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('.tour')).toHaveClass(/is-ready/);
  for (const { id } of scenes) {
    for (const p of [0.01, 0.25, 0.5, 0.75, 0.99, 0.75, 0.5, 0.25, 0.01]) {
      await page.evaluate(
        ({ id, p }) => {
          const el = document.getElementById(id)!;
          scrollTo(0, el.offsetTop + el.offsetHeight * p);
        },
        { id, p },
      );
      await expect(page.locator('.tour')).toHaveAttribute('data-active-scene', id);
      await expect
        .poll(async () => Number(await page.locator('canvas').getAttribute('data-progress')))
        .toBeCloseTo(p, 2);
      if ([0.25, 0.75].includes(p)) await page.screenshot({ path: `qa/transition-${id}-${p}.png` });
    }
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  }
});

test('mural mask reverses exactly and every object opens its own record', async ({ page }) => {
  await page.goto('/#murales');
  await expect(page.locator('.tour')).toHaveClass(/is-ready/);
  const jump = async (p: number) => {
    await page.evaluate((p) => {
      const el = document.getElementById('murales')!;
      scrollTo(0, el.offsetTop + el.offsetHeight * p);
    }, p);
    await expect
      .poll(async () => Number(await page.locator('canvas').getAttribute('data-progress')))
      .toBeCloseTo(p, 2);
  };
  await jump(0.45);
  const first = await page.locator('canvas').screenshot({ path: 'qa/mural-half.png' });
  await jump(0.77);
  await jump(0.45);
  expect(await page.locator('canvas').screenshot()).toEqual(first);
  for (const title of ['Vasija de tierra', 'Semilla errante', 'Cuenco de calma']) {
    await page.goto('/#materia');
    await page.getByRole('button', { name: `Ver ${title}` }).click();
    await expect(page.locator('#materia .scene-copy h2')).toHaveText(title);
    await page.getByRole('link', { name: /Ver pieza completa/ }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.locator('dd').first()).toContainText('Render de modelo original');
  }
});

for (const [width, height] of [
  [390, 844],
  [360, 800],
  [1920, 1080],
  [3440, 1440],
  [844, 390],
]) {
  test(`responsive layout ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const { id } of scenes) {
      await page.goto(`/#${id}`);
      if (height < 500) await expect(page.locator('.simple-tour')).toBeVisible();
      else {
        await expect(page.locator('.tour')).toHaveClass(/is-ready/);
        await expect(page.locator('.tour')).toHaveAttribute('data-active-scene', id);
        if (id === 'mirada')
          await expect(page.locator('canvas')).toHaveAttribute('data-photos-ready', 'true');
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await page.screenshot({ path: `qa/${width}x${height}-${id}.png` });
    }
    await page.goto('/archivo');
    for (const card of await page.locator('.work-card').all()) await card.scrollIntoViewIfNeeded();
    await page.evaluate(() =>
      Promise.all([...document.images].map((img) => img.decode().catch(() => {}))),
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({ path: `qa/${width}x${height}-archivo.png`, fullPage: true });
  });
}

test('photographic series link tour, archive and detail with reversible optical transition', async ({
  page,
}) => {
  const errors: string[] = [];
  const missing: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400) missing.push(response.url());
  });
  await page.goto('/#objetivo');
  await expect(page.locator('.tour')).toHaveClass(/is-ready/);
  await expect(page.locator('canvas')).toHaveAttribute('data-photos-ready', 'true');
  const jump = async (p: number) => {
    await page.evaluate((p) => {
      const el = document.getElementById('objetivo')!;
      scrollTo(0, el.offsetTop + el.offsetHeight * p);
    }, p);
    await expect
      .poll(async () => Number(await page.locator('canvas').getAttribute('data-progress')))
      .toBeCloseTo(p, 2);
  };
  await jump(0.5);
  const first = await page.locator('.gallery-canvas').screenshot({ path: 'qa/lens-half.png' });
  for (const p of [0.64, 0.74, 0.76, 0.9, 0.99, 0.9, 0.76, 0.74, 0.64]) {
    await jump(p);
    if (p === 0.74 || p === 0.76)
      await expect(page.locator('.optical-curtain')).toHaveCSS('opacity', '1');
    await page.screenshot({ path: `qa/lens-${p}.png` });
  }
  await jump(0.5);
  expect(await page.locator('.gallery-canvas').screenshot()).toEqual(first);
  await page.getByRole('link', { name: 'Ir a fotografía' }).click();
  for (const [name, slug] of [
    ['Respirar el bosque', 'respirar-el-bosque'],
    ['La luz habita', 'la-luz-habita'],
  ]) {
    await page.getByRole('button', { name: `Ver serie ${name}` }).click();
    await expect
      .poll(() =>
        page.evaluate(
          (p) => {
            const el = document.getElementById('mirada')!;
            return Math.abs(scrollY - (el.offsetTop + el.offsetHeight * p));
          },
          name === 'Respirar el bosque' ? 0.28 : 0.7,
        ),
      )
      .toBeLessThanOrEqual(1);
    await expect(page.locator('#mirada .scene-copy h2')).toHaveText(name);
    const before = await page.evaluate(() => scrollY);
    await page.getByRole('link', { name: 'Explorar serie completa' }).click();
    await expect(page).toHaveURL(new RegExp(`/serie/${slug}`));
    await expect(page.locator('.series-sequence > li')).toHaveCount(3);
    await expect(page).toHaveTitle(`${name} — MOMO`);
    await page.locator('.series-image').first().click();
    await expect(page.locator('.work-info')).toContainText('generada con IA');
    await page.goBack();
    await page.goBack();
    await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(before, 0);
  }
  await page.goto('/archivo?categoria=fotografia');
  await expect(page.locator('.work-card')).toHaveCount(6);
  await page.goto('/serie/no-existe');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Esta sala');
  expect(errors).toEqual([]);
  expect(missing).toEqual([]);
});
