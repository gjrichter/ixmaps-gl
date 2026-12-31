import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// style.minaggregation: cells with fewer records are not drawn. A number is the minimum; "auto" is
// √(mean records per cell) − 1, over all cells of the theme.

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'ixmaps-gl.js');
const win = { console: { info() {}, warn() {}, log() {}, error() {} }, location: { search: '' },
  document: { styleSheets: [], createElement: () => ({}), head: { appendChild() {} } } };
win.window = win; win.globalThis = win;
vm.runInNewContext(fs.readFileSync(ENGINE, 'utf8'), win, { filename: 'ixmaps-gl.js' });
const G = win.__ixmapsGlInternals;

const WORLD = [-180, -85, 180, 85], ZOOM = 8;
// one cell per entry: `n` records at a place of its own, 2 degrees apart
const cells = (...ns) => ns.flatMap((n, i) => Array.from({ length: n }, (_, k) => ({ lng: 2 * i, v: k + 1, c: k % 2 ? 'b' : 'a', f: 'f' + i })));
const runtime = (type, recs, style = {}, binding = { value: 'v' }) => new G.LayerRuntime(G.normalizeTheme({ layer: 'L', binding,
  style: { type, gridwidthpx: 20, ...style } }), { type: 'FeatureCollection',
  features: recs.map(p => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [p.lng, 45] }, properties: p })) }, {});
const count = p => (p.recordCounts ? [...p.recordCounts].reduce((a, b) => a + b, 0) : p.point_count || 1);
const drawn = (rt, zoom = ZOOM, bbox = WORLD) => {
  rt._ensureClusterIndices(zoom);
  const { individual, groups } = rt._computeAggregatedItems(bbox, zoom);
  return [...individual, ...groups].map(d => count(d.properties)).sort((a, b) => a - b);
};
const T = 'CHART|BUBBLE|AGGREGATE|SUM';

test('minaggregation: a number is the fewest records of a cell, "auto" follows the mean', () => {
  const recs = cells(1, 2, 3, 4, 90);               // mean 20: auto = 3.47
  assert.deepEqual(drawn(runtime(T, recs)), [1, 2, 3, 4, 90]);
  assert.deepEqual(drawn(runtime(T, recs, { minaggregation: 3 })), [3, 4, 90]);
  assert.deepEqual(drawn(runtime(T, recs, { minaggregation: '3' })), [3, 4, 90]);
  assert.deepEqual(drawn(runtime(T, recs, { minaggregation: 'auto' })), [4, 90]);
  for (const none of [0, '0', 'none', '']) assert.deepEqual(drawn(runtime(T, recs, { minaggregation: none })), [1, 2, 3, 4, 90], String(none));
});

test('minaggregation "auto": few records per cell on average, none is dropped', () => {
  assert.deepEqual(drawn(runtime(T, cells(1, 1, 3, 9), { minaggregation: 'auto' })), [1, 1, 3, 9]);   // mean 3.5: 0.87
});

test('minaggregation: the records are counted, whatever the aggregation and with RELOCATE', () => {
  for (const t of ['SUM', 'MEAN', 'MAX', 'MIN', 'SUM|RELOCATE', 'MAX|RELOCATE']) {
    const rt = runtime('CHART|BUBBLE|AGGREGATE|' + t, cells(1, 2, 5), { minaggregation: 2 });
    rt._ensureClusterIndices(ZOOM);
    const { individual, groups } = rt._computeAggregatedItems(WORLD, ZOOM);
    assert.deepEqual([...individual, ...groups].map(d => Math.round(d.geometry.coordinates[0] / 2)).sort(), [1, 2], t);
  }
});

test('minaggregation: a cell counts over its categories', () => {
  const rt = runtime('CHART|SYMBOL|SEQUENCE|CATEGORICAL|AGGREGATE', cells(1, 2, 4), { minaggregation: 2 }, { value: 'c' });
  assert.deepEqual(drawn(rt), [2, 4]);
  const pie = runtime('CHART|PIE|CATEGORICAL|AGGREGATE', cells(1, 2, 4), { minaggregation: 2 }, { value: 'c' });
  assert.deepEqual([...pie._partsItems(ZOOM, WORLD)].map(f => f.properties.agg.n).sort(), [2, 4]);
});

test('minaggregation "auto": the limit is that of all cells, not of the view', () => {
  const rt = runtime(T, cells(1, 2, 3, 4, 90), { minaggregation: 'auto' });
  assert.deepEqual(drawn(rt, ZOOM, [-1, 40, 5, 50]), []);
});

test('minaggregation: cells of a pixel grid are counted again at another zoom, and after a change of the style', () => {
  const rt = runtime(T, cells(1, 1, 1), { minaggregation: 2 });
  assert.deepEqual(drawn(rt), []);
  assert.deepEqual(drawn(rt, 0), [3]);
  assert.deepEqual(drawn(rt), []);
  rt.style.minaggregation = 1;
  assert.deepEqual(drawn(rt), [1, 1, 1]);
});

test('minaggregation: groups of an aggregationfield', () => {
  assert.deepEqual(drawn(runtime(T, cells(1, 2, 5), { minaggregation: 2, aggregationfield: 'f' })), [2, 5]);
});

test('minaggregation: not where nothing is aggregated', () => {
  assert.equal(drawn(runtime(T, cells(1, 2), { minaggregation: 2, aggregationupper: '1:1000' })).length, 2);
  const rt = runtime('CHART|BUBBLE', cells(1, 1), { minaggregation: 2 });
  assert.equal(rt._computeAggregatedItems(WORLD, ZOOM).individual.length, 2);
});

test('minaggregation: the GRIDSIZE mesh draws the same cells', () => {
  const mesh = min => { const rt = runtime('CHART|SYMBOL|AGGREGATE|SUM|GRIDSIZE', cells(1, 2, 3, 4, 90), { minaggregation: min, colorscheme: ['#f00'] }); rt._ensureGridIndex(ZOOM); return rt._gridIndex.length; };
  assert.deepEqual([mesh(undefined), mesh(3), mesh('auto')], [5, 3, 2]);
});
