import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// A page's own color function gets the theme as flat gives it: szExactA (the class numbers) beside szLabelA, and the
// records without a value as the category "undefined" with UNDEFINEDISVALUE. The OSM trees map loops over szExactA and
// matches "undefined": it threw, and the theme was drawn in the default palette.

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'ixmaps-gl.js');
const win = { console: { info() {}, warn() {}, log() {}, error() {} }, location: { search: '' },
  document: { styleSheets: [], createElement: () => ({}), head: { appendChild() {} } } };
win.window = win; win.globalThis = win;
vm.runInNewContext(fs.readFileSync(ENGINE, 'utf8'), win, { filename: 'ixmaps-gl.js' });
const G = win.__ixmapsGlInternals;
win.ixmaps.colorScheme_trees = t => {
  for (let i = 0; i < t.szExactA.length; i++) t.colorScheme[i] = /undefined/.test(t.szLabelA[i]) ? 'rgb(130, 155, 30)' : '#EDC640';
};
const runtime = (values, type) => new G.LayerRuntime(
  G.normalizeTheme({ layer: 'L', binding: { geo: 'geometry', value: 'k' }, style: { type, colorscheme: 'ixmaps.colorScheme_trees' } }),
  { type: 'FeatureCollection', features: values.map(k => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [12, 41] }, properties: { k } })) }, {});

test('szExactA holds the class numbers', () => {
  let got;
  win.ixmaps.colorScheme_probe = t => { got = [...t.szExactA]; t.colorScheme.fill('#000000'); };
  G.resolveClassColors('ixmaps.colorScheme_probe', ['a', 'b', 'c']);
  assert.deepEqual(got, [1, 2, 3]);
});

test('a chart with UNDEFINEDISVALUE: empty values are one category "undefined", colored by the function', () => {
  const rt = runtime(['', 'Platanus', null, ' ', undefined], 'CHART|SYMBOL|SEQUENCE|CATEGORICAL|UNDEFINEDISVALUE|AGGREGATE');
  assert.deepEqual([...rt.categoryLabels], ['undefined', 'Platanus']);
  assert.deepEqual([...rt._featuresByCategory].map(c => c.length), [4, 1]);
  assert.deepEqual(Array.from(rt.categoryColorsRgb, c => [...c]), [[130, 155, 30], [237, 198, 64]]);
});

test('without the flag a chart keeps the empty category as it is', () => {
  assert.deepEqual([...runtime(['', 'Platanus'], 'CHART|SYMBOL|CATEGORICAL|AGGREGATE').categoryLabels], ['', 'Platanus']);
});
