import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// A shape without a category value (empty or blank text) is in no category of a FEATURE|CATEGORICAL theme (flat's
// getStringValueIndex returns -1): it takes no color and no legend row from the real ones. UNDEFINEDISVALUE
// makes it the category "undefined". Charts keep drawing such records, as a category of their own.

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'ixmaps-gl.js');
const win = { console: { info() {}, warn() {}, log() {}, error() {} }, location: { search: '' },
  document: { styleSheets: [], createElement: () => ({}), head: { appendChild() {} } } };
win.window = win; win.globalThis = win;
vm.runInNewContext(fs.readFileSync(ENGINE, 'utf8'), win, { filename: 'ixmaps-gl.js' });
const G = win.__ixmapsGlInternals;
const runtime = (values, type = 'CHART|FEATURES|CATEGORICAL|LINES', style = {}) => new G.LayerRuntime(
  G.normalizeTheme({ layer: 'L', binding: { geo: 'geometry', value: 'k' }, style: { type, colorscheme: ['#ff0000', '#0000ff'], ...style } }),
  { type: 'FeatureCollection', features: values.map(k => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [12, 41] }, properties: { k } })) }, {});

test('empty and blank values are no category, wherever they come', () => {
  const rt = runtime(['', 'a', ' ', 'b', null, undefined, '  ', 'a ']);
  assert.deepEqual([...rt.categoryLabels], ['a', 'b']);
  assert.deepEqual(Array.from(rt.categoryColorsRgb.slice(0, 2), c => [...c]), [[255, 0, 0], [0, 0, 255]]);
  for (const v of ['', ' ', '  ', null, undefined]) assert.equal(rt._resolveClassIndex(v) ?? null, null, JSON.stringify(v));
  assert.deepEqual([rt._resolveClassIndex('a '), rt._resolveClassIndex('b')], [0, 1]);
});

test('charts keep the records without a category', () => {
  const rt = runtime(['', 'a', 'a', 'b', ' '], 'CHART|SYMBOL|CATEGORICAL|AGGREGATE');
  assert.deepEqual([...rt.categoryLabels], ['', 'a', 'b']);
  assert.deepEqual([...rt._featuresByCategory].map(c => c.length), [2, 2, 1]);
});

test('0 and false are values', () => {
  assert.deepEqual([...runtime([0, '0', false, 1]).categoryLabels], [0, '0', false, 1]);
});

test('UNDEFINEDISVALUE: they are the category "undefined"', () => {
  const rt = runtime(['a', '', null, ' '], 'FEATURE|CATEGORICAL|UNDEFINEDISVALUE');
  assert.deepEqual([...rt.categoryLabels], ['a', 'undefined']);
  assert.deepEqual(['', null, undefined, ' '].map(v => rt._resolveClassIndex(v)), [1, 1, 1, 1]);
});

test('an explicit list of values stays as written', () => {
  const rt = runtime(['', 'a', 'b'], undefined, { values: ['b', '', 'a'] });
  assert.deepEqual([...rt.categoryLabels], ['b', '', 'a']);
  assert.equal(rt._resolveClassIndex(''), 1);
});
