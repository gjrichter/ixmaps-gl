// CATEGORICAL|MEAN and field100 without a denominator on aggregated cells. The rules are the user's decisions,
// not flat's: a mean per category only of a size field (without one the records are counted), and a record whose
// field100 is 0 or missing is left out wherever field100 is divided by.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'ixmaps-gl.js');
const win = { console: { info() {}, warn() {}, log() {}, error() {} }, location: { search: '' },
  document: { styleSheets: [], createElement: () => ({}), head: { appendChild() {} } } };
win.window = win; win.globalThis = win;
vm.runInNewContext(fs.readFileSync(ENGINE, 'utf8'), win, { filename: 'ixmaps-gl.js' });
const G = win.__ixmapsGlInternals;

const WORLD = [-180, -85, 180, 85], ZOOM = 8;
const runtime = (type, binding, records, style = {}) => new G.LayerRuntime(G.normalizeTheme({ layer: 'L', binding,
  style: { type: 'CHART|' + type, gridwidthpx: 50, ...style } }), { type: 'FeatureCollection',
  features: records.map(properties => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [10, 45] }, properties })) }, {});
const itemsOf = rt => { rt._ensureClusterIndices(ZOOM); return rt._computeAggregatedItems(WORLD, ZOOM); };
const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, `${msg || ''} ${a} != ${b}`);

const CATS = [{ c: 'a', s: 10 }, { c: 'a', s: 20 }, { c: 'a', s: 30 }, { c: 'b', s: 25 }, { c: 'b', s: 35 }];
const ONE_B = CATS.slice(0, 4);

for (const relocate of ['', '|RELOCATE']) {
  test(`CATEGORICAL|MEAN: means of a size field, counts without one${relocate}`, () => {
    const counts = (type, binding) => {
      const sum = [0, 0];
      for (const g of itemsOf(runtime(type + relocate, binding, CATS)).groups) g.properties.counts.forEach((v, i) => { sum[i] += v; });
      return sum;
    };
    for (const type of ['BUBBLE|CATEGORICAL|AGGREGATE', 'SYMBOL|SEQUENCE|CATEGORICAL|AGGREGATE']) {
      assert.deepEqual(counts(type + '|MEAN', { value: 'c', size: 's' }), [20, 30], type);
      assert.deepEqual(counts(type + '|SUM', { value: 'c', size: 's' }), [60, 60], type);
      assert.deepEqual(counts(type + '|MEAN', { value: 'c' }), [3, 2], type + ' without a size field');
      assert.deepEqual(counts(type + '|MEAN', { value: 'c', size: '$item$' }), [3, 2], type + ' $item$');
      assert.deepEqual(counts(type + '|MEAN|MAX', { value: 'c', size: 's' }), [30, 35], type + ' MAX');
    }
  });
}

test('CATEGORICAL|DOMINANT|MEAN: the category with the biggest mean wins, with SUM the biggest sum', () => {
  const other = [{ c: 'a', s: 1 }, { c: 'b', s: 1 }];
  const winner = flag => {
    const rt = runtime('SYMBOL|CATEGORICAL|AGGREGATE|DOMINANT|' + flag, { value: 'c', size: 's' }, [...ONE_B, ...other]);
    // the second pair in a cell of its own: DOMINANT compares a part with its category's smallest one
    rt.features.slice(-2).forEach(f => { f.geometry.coordinates = [20, 50]; });
    rt._buildAggregationIndex(rt.features);
    return [...itemsOf(rt).individual].filter(d => d.geometry.coordinates[0] < 15).map(d => [d.properties.cat, d.properties.value]);
  };
  assert.deepEqual(winner('MEAN'), [[1, 25]]);
  assert.deepEqual(winner('SUM'), [[0, 60]]);
});

test('CATEGORICAL|MEAN pies follow the same rule', () => {
  const parts = binding => {
    const rt = runtime('PIE|CATEGORICAL|AGGREGATE|MEAN', binding, CATS);
    rt._ensureClusterIndices(ZOOM);
    return [...rt._partsOf(rt._partsItems(ZOOM, WORLD)[0].properties.agg).parts];
  };
  assert.deepEqual(parts({ value: 'c', size: 's' }), [20, 30]);
  assert.deepEqual(parts({ value: 'c' }), [3, 2]);
});

const RATIO = [{ v: 10, w: 20, p: 100 }, { v: 50, w: 50, p: 0 }, { v: 40, w: 40 }];
const range = { colorscheme: ['3', '#fff', '#000'] };
const only = rt => { const { individual, groups } = itemsOf(rt); assert.equal(individual.length + groups.length, 1); return (individual[0] || groups[0]).properties; };

test('field100 0 or missing: the record is left out of a ratio', () => {
  for (const [flag, expected] of [['SUM', 10], ['MEAN', 10], ['SUM|PERMILLE', 100], ['SUM|FRACTION', 0.1], ['SUM|INVERT', 90]]) {
    near(only(runtime('BUBBLE|AGGREGATE|' + flag, { value: 'v', field100: 'p' }, RATIO, range)).value, expected, flag);
  }
});

test('field100 0 is a value where nothing is divided by it', () => {
  const of = flag => only(runtime('BUBBLE|AGGREGATE|SUM|' + flag, { value: 'v', field100: 'p' }, RATIO, range)).total;
  near(of('DIFFERENCE'), 0);        // 100 - 100
  near(of('PRODUCT'), 10000);       // 100 * 100
});

test('field100 0 or missing: several value fields, and pies', () => {
  const p = only(runtime('SYMBOL|SEQUENCE|AGGREGATE|SUM', { value: 'v|w', field100: 'p' }, RATIO));
  assert.deepEqual([...p.series], [10, 20]);
  const rt = runtime('PIE|AGGREGATE|SUM', { value: 'v|w', field100: 'p' }, RATIO);
  rt._ensureClusterIndices(ZOOM);
  assert.deepEqual([...rt._partsOf(rt._partsItems(ZOOM, WORLD)[0].properties.agg).parts], [10, 20]);
});

test('field100 "$item$" is 1 per record, and leaves none out', () => {
  near(only(runtime('BUBBLE|AGGREGATE|SUM|FRACTION', { value: 'v', field100: '$item$' }, RATIO, range)).total, 100 / 3);
  const p = only(runtime('SYMBOL|SEQUENCE|AGGREGATE|SUM|FRACTION', { value: 'v|w', field100: '$item$' }, RATIO));
  near(p.series[0], 100 / 3);
});
