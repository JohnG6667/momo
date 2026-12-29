import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { z } from 'zod';

const workSchema = z.object({
  id: z.string().min(1),
  assetId: z.string().regex(/^[a-z0-9-]+$/),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  category: z.enum(['ilustracion', 'pintura', 'mural', 'ceramica', 'objetos', 'fotografia']),
  alt: z.string().min(12),
  origin: z.enum(['ai', 'model', 'procedural', 'approved']),
  seriesId: z.string().nullable(),
  year: z.number().int().nullable(),
  technique: z.string().nullable(),
  dimensions: z
    .object({ width: z.number().positive(), height: z.number().positive(), unit: z.literal('cm') })
    .nullable(),
  price: z.object({ amount: z.number().nonnegative(), currency: z.literal('USD') }).nullable(),
  status: z
    .enum([
      'consultar',
      'disponible',
      'vendida',
      'bajo_pedido',
      'coleccion_privada',
      'no_publicada',
    ])
    .nullable(),
  placeholder: z.boolean(),
  visibility: z.enum(['demo', 'draft', 'public', 'private']),
  approval: z.enum(['pending', 'approved', 'rejected']),
});
const content = JSON.parse(await readFile('src/data/content.json', 'utf8'));
const assets = JSON.parse(await readFile('src/data/assets.json', 'utf8'));
const errors = [];
const site = JSON.parse(await readFile('src/data/site.json', 'utf8'));
const siteResult = z
  .object({
    origin: z.string().url().nullable(),
    approved: z.boolean(),
    description: z.string().min(40),
  })
  .safeParse(site);
if (!siteResult.success) errors.push('Invalid site metadata.');
if (site.origin) {
  const url = URL.canParse(site.origin) ? new URL(site.origin) : null;
  if (
    !url ||
    url.protocol !== 'https:' ||
    url.origin !== site.origin ||
    url.username ||
    url.password
  )
    errors.push(
      'Site origin must be a bare HTTPS origin without credentials, path, query or trailing slash.',
    );
}
const ids = new Set();
const slugs = new Set();
const seriesIds = new Set();
const seriesSlugs = new Set();
for (const series of content.series) {
  const result = z
    .object({
      id: z.string().min(1),
      slug: z.string().regex(/^[a-z0-9-]+$/),
      title: z.string().min(1),
      description: z.string().min(12),
      coverId: z.string(),
      placeholder: z.boolean(),
      approval: z.enum(['pending', 'approved', 'rejected']),
    })
    .safeParse(series);
  if (!result.success) errors.push(`Invalid series ${series.id}`);
  if (seriesIds.has(series.id) || seriesSlugs.has(series.slug))
    errors.push(`Duplicate series ${series.id}`);
  seriesIds.add(series.id);
  seriesSlugs.add(series.slug);
  if (!content.works.some((w) => w.id === series.coverId && w.seriesId === series.id))
    errors.push(`Invalid series cover ${series.id}`);
  if (content.works.filter((w) => w.seriesId === series.id).length < 2)
    errors.push(`Series needs at least two works: ${series.id}`);
}
for (const item of content.works) {
  if (['draft', 'private'].includes(item.visibility))
    errors.push(`Private/draft work must stay outside the bundled catalog: ${item.id}`);
  const result = workSchema.safeParse(item);
  if (!result.success) errors.push(`Invalid work ${item.id}: ${result.error.message}`);
  if (ids.has(item.id) || slugs.has(item.slug)) errors.push(`Duplicate ID or slug: ${item.id}`);
  ids.add(item.id);
  slugs.add(item.slug);
  if (item.seriesId && !seriesIds.has(item.seriesId)) errors.push(`Unknown series: ${item.id}`);
  for (const variant of ['preview', 'texture', 'detail']) {
    if (!assets.some((asset) => asset.assetId === item.assetId && asset.variant === variant))
      errors.push(`Missing ${variant}: ${item.id}`);
  }
}
for (const item of content.contextImages) {
  const result = z
    .object({
      id: z.string().min(1),
      assetId: z.string().regex(/^[a-z0-9-]+$/),
      alt: z.string().min(12),
      caption: z.string().min(12),
      origin: z.enum(['ai', 'approved']),
      placeholder: z.boolean(),
      visibility: z.enum(['demo', 'draft', 'public', 'private']),
      approval: z.enum(['pending', 'approved', 'rejected']),
    })
    .safeParse(item);
  if (!result.success || ids.has(item.id)) errors.push(`Invalid context image: ${item.id}`);
  ids.add(item.id);
  for (const variant of ['preview', 'texture', 'detail'])
    if (!assets.some((a) => a.assetId === item.assetId && a.variant === variant))
      errors.push(`Missing context ${variant}: ${item.id}`);
}
for (const asset of assets) {
  const absolute = resolve('public', `.${asset.path}`);
  if (!absolute.startsWith(resolve('public') + sep) || /privadas|incoming/.test(asset.path)) {
    errors.push(`Forbidden asset path ${asset.path}`);
    continue;
  }
  try {
    const file = await stat(absolute);
    if (file.size !== asset.bytes) errors.push(`Asset size mismatch: ${asset.path}`);
  } catch {
    errors.push(`Missing media: ${asset.path}`);
  }
  if (!asset.source || !asset.license || asset.width <= 0 || asset.height <= 0)
    errors.push(`Missing provenance: ${asset.path}`);
}
async function scan(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = `${directory}/${entry.name}`;
    if (/privadas|incoming|\.mp4$/i.test(path))
      errors.push(`Private material in publish directory: ${path}`);
    if (entry.isDirectory()) await scan(path);
  }
}
await scan('public');
if (process.argv.includes('--release')) {
  if (content.contextImages.some((item) => item.placeholder || item.approval !== 'approved'))
    errors.push('Release blocked: provisional context images remain.');
  if (content.series.some((s) => s.placeholder || s.approval !== 'approved'))
    errors.push('Release blocked: provisional series remain.');
  if (content.mode !== 'public') errors.push('Release blocked: site is in demo mode.');
  if (!content.artist.identityApproved)
    errors.push('Release blocked: identity has not been approved.');
  if (
    !content.works.length ||
    content.works.some(
      (w) => w.placeholder || w.approval !== 'approved' || w.visibility !== 'public',
    )
  )
    errors.push('Release blocked: provisional or unapproved works remain.');
  if (assets.some((asset) => asset.placeholder || asset.approval !== 'approved'))
    errors.push('Release blocked: provisional assets remain.');
  if (!site.approved || !site.origin)
    errors.push('Release blocked: public domain and editorial metadata need owner approval.');
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(
  `Content valid: ${content.works.length} works, ${assets.length} local image variants; no private media.`,
);
