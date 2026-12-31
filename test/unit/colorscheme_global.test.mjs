import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// flat's global ColorScheme.createColorScheme, called by the pages' own colorscheme functions (the OSM street surface
// map): without it the function threw and the theme fell back to the default palette. Expected colors: flat's
// colorscheme.js run on the same arguments.

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'ixmaps-gl.js');
const load = (extra = {}) => {
  const win = { console: { info() {}, warn() {}, log() {}, error() {} }, location: { search: '' },
    document: { styleSheets: [], createElement: () => ({}), head: { appendChild() {} } }, ...extra };
  win.window = win; win.globalThis = win;
  vm.runInNewContext(fs.readFileSync(ENGINE, 'utf8'), win, { filename: 'ixmaps-gl.js' });
  return win;
};
const create = (...args) => [...load().ColorScheme.createColorScheme(...args)];

test('a named palette, the count as text, repeated beyond its length', () => {
  const colors = create('tableau10', '', '100');
  assert.equal(colors.length, 100);
  assert.deepEqual(colors.slice(0, 3), ['#1F77B4', '#FF7F0E', '#2CA02C']);
  assert.equal(colors[20], '#1F77B4');
});

test('a sweep between two colors', () => {
  assert.deepEqual(create('#56A651', '#794073', 5, '3colors', '#DDA729'), ['#56A651', '#99A63D', '#DDA729', '#AB734E', '#794073']);
});

test('a page\'s own ColorScheme stays', () => {
  const own = { createColorScheme: () => ['own'] };
  assert.equal(load({ ColorScheme: own }).ColorScheme, own);
});

test('a page function that uses it colors the theme', () => {
  const win = load();
  const colors = win.__ixmapsGlInternals.resolveClassColors(
    'function(t) { var d = ColorScheme.createColorScheme("tableau10", "", "100"); for (var i = 0; i < t.szLabelA.length; i++) t.colorScheme[i] = t.szLabelA[i] === "asphalt" ? "#888888" : d[i]; }',
    ['sett', 'asphalt', 'grass']);
  assert.deepEqual(Array.from(colors, c => [...c]), [[31, 119, 180], [136, 136, 136], [44, 160, 44]]);
});
