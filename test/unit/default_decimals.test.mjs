import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// Legend and tooltip numbers of a theme without valuedecimals follow flat (legend.js __formatValue with 2, whole
// results without decimals): a count reads "1 507", not "1 507.00". A given valuedecimals is kept as written.

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'ixmaps-gl.js');
const win = { console: { info() {}, warn() {}, log() {}, error() {} }, location: { search: '' },
  document: { styleSheets: [], createElement: () => ({}), head: { appendChild() {} } } };
win.window = win; win.globalThis = win;
vm.runInNewContext(fs.readFileSync(ENGINE, 'utf8'), win, { filename: 'ixmaps-gl.js' });
const G = win.__ixmapsGlInternals;
const texts = (values, style = {}) => {
  const rt = new G.LayerRuntime(G.normalizeTheme({ layer: 'L', binding: { geo: 'geometry', value: 'k' }, style: { type: 'CHART|SYMBOL|CATEGORICAL', ...style } }),
    { type: 'FeatureCollection', features: [] }, {});
  return values.map(v => rt._formatTooltipValue(v));
};

test('no valuedecimals: whole numbers without decimals', () => {
  assert.deepEqual(texts([1507, 146, 2, 0, -3, '28', 1234567, 99.999]), ['1 507', '146', '2', '0', '-3', '28', '1 234 567', '100']);
});

test('no valuedecimals: two decimals on a fraction', () => {
  assert.deepEqual(texts([1.5, 12.345, -0.25, 1507.1]), ['1.50', '12.35', '-0.25', '1 507.10']);
});

test('no valuedecimals: a small number does not become 0', () => {
  assert.deepEqual(texts([0.04, 0.004, 0.00123, -0.004]), ['0.04', '0.004', '0.0012', '-0.004']);
});

test('valuedecimals is kept as written', () => {
  assert.deepEqual(texts([1507, 0, 1.25], { valuedecimals: 2 }), ['1 507.00', '0.00', '1.25']);
  assert.deepEqual(texts([1507.6, 0], { valuedecimals: 0 }), ['1 508', '0']);
  assert.deepEqual(texts([1507, 2.44], { valuedecimals: '1' }), ['1 507.0', '2.4']);
});
