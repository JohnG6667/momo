import sharp from 'sharp';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const content = JSON.parse(await readFile('src/data/content.json', 'utf8'));
const only = process.argv
  .find((arg) => arg.startsWith('--only='))
  ?.slice(7)
  .split(',');
const manifest = only
  ? JSON.parse(await readFile('src/data/assets.json', 'utf8')).filter(
      (asset) => !only.includes(asset.assetId),
    )
  : [];
for (const work of [...content.works, ...content.contextImages].filter(
  (work) => !only || only.includes(work.assetId),
)) {
  const source = resolve('incoming/generated', `${work.assetId}.png`);
  const output = `public/assets/${work.category === 'contexto' ? 'context' : 'artwork'}/${work.assetId}`;
  await mkdir(output, { recursive: true });
  for (const [variant, width, quality] of [
    ['preview', 640, 80],
    ['texture', 1024, 85],
    ['detail', 1600, 90],
  ]) {
    const path = `${output}/${variant}.webp`;
    const result = await sharp(source)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality })
      .toFile(path);
    manifest.push({
      assetId: work.assetId,
      category: work.category,
      variant,
      path: path.replace('public', ''),
      width: result.width,
      height: result.height,
      bytes: result.size,
      source:
        work.origin === 'model'
          ? `Original parametric geometry in src/scenes/${work.assetId === 'object-04' ? 'ClayArch' : 'Expansion'}.tsx, captured in ObjectStudio`
          : work.origin === 'procedural'
            ? 'Original vector composition in scripts/create-mural-study.mjs; rasterized locally'
            : 'OpenAI built-in image_gen; original prompt in docs/asset-prompts.json',
      author:
        work.origin === 'model'
          ? 'MOMO project prototype geometry'
          : work.origin === 'procedural'
            ? 'Original procedural prototype study'
            : 'AI-generated demonstration',
      license: 'Original demonstration resource; pending human review before release',
      placeholder: true,
      approval: 'pending',
      master: `incoming/generated/${work.assetId}.png`,
    });
  }
}
await writeFile('src/data/assets.json', JSON.stringify(manifest, null, 2) + '\n');
console.log(`Prepared ${manifest.length} local image variants.`);
