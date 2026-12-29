// Independent acceptance cases, maintained outside the model's writable worktree scope.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const { publicRoutes } = await import(pathToFileURL(resolve('src/utils/publicRoutes.ts')).href);
const fixed = ['/', '/archivo', '/artista', '/eventos', '/contacto', '/taller'];
assert.deepEqual(publicRoutes([], []), fixed);
const works = [{ slug: 'jardin-del-viento' }, { slug: 'vasija-01' }, { slug: 'jardin-del-viento' }];
const series = [{ slug: 'botanica' }, { slug: 'botanica' }];
const before = JSON.stringify({ works, series });
assert.deepEqual(publicRoutes(works, series), [
  ...fixed,
  '/obra/jardin-del-viento',
  '/obra/vasija-01',
  '/serie/botanica',
]);
assert.equal(JSON.stringify({ works, series }), before, 'Inputs must not be mutated');
assert.deepEqual(
  publicRoutes([{ slug: 'z' }, { slug: 'a' }], [{ slug: 'y' }, { slug: 'b' }]),
  [...fixed, '/obra/z', '/obra/a', '/serie/y', '/serie/b'],
  'Editorial input order must be preserved, not sorted',
);
for (const slug of [
  '',
  '../private',
  'a/b',
  '/archivo',
  'a?x=1',
  'a#x',
  'a\\b',
  'Árbol',
  'A',
  '-a',
  'a-',
  'a--b',
  'a%2fb',
  'a b',
]) {
  assert.throws(() => publicRoutes([{ slug }], []), Error, `Invalid work slug: ${slug}`);
  assert.throws(() => publicRoutes([], [{ slug }]), Error, `Invalid series slug: ${slug}`);
}
assert.deepEqual(publicRoutes([{ slug: 'a' }], [{ slug: 'a' }]), [...fixed, '/obra/a', '/serie/a']);
console.log('Public routes: inventory, uniqueness, order, purity and invalid-path checks passed.');
