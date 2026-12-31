import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';


// DOPACITY on charts: the fill of every symbol, bubble and label fades with its value, or with its alpha field.

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'ixmaps-gl.js');
const win = { console: { info() {}, warn() {}, log() {}, error() {} }, location: { search: '' },
  document: { styleSheets: [], createElement: () => ({}), head: { appendChild() {} } } };
win.window = win; win.globalThis = win;
vm.runInNewContext(fs.readFileSync(ENGINE, 'utf8'), win, { filename: 'ixmaps-gl.js' });
const G = win.__ixmapsGlInternals;

const WORLD = [-180, -85, 180, 85], ZOOM = 8;
const recs = (...rows) => rows.map((p, i) => ({ lng: 2 * i, ...p }));
const runtime = (type, rows, style = {}, binding = { value: 'v' }) => new G.LayerRuntime(G.normalizeTheme({ layer: 'L', binding,
  style: { type, gridwidthpx: 20, ...style } }), { type: 'FeatureCollection',
  features: rows.map(p => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [p.lng, 45] }, properties: p })) }, {});
// the fill opacities, west to east
const fills = (rt, bbox = WORLD) => {
  rt._ensureClusterIndices(ZOOM);
  const of = rt._fillDopacity(ZOOM);
  const { individual, groups } = rt._computeAggregatedItems(bbox, ZOOM);
  return of && [...individual, ...groups].sort((a, b) => a.geometry.coordinates[0] - b.geometry.coordinates[0]).map(of);
};
const V = recs({ v: 10 }, { v: 20 }, { v: 30 }, { v: 50 });

test('DOPACITY: symbols, bubbles and labels fade alike, by value between the smallest and the biggest', () => {
  for (const t of ['CHART|SYMBOL', 'CHART|BUBBLE', 'CHART|LABEL|VALUES', 'CHART|SYMBOL|GRIDSIZE|AGGREGATE|SUM|VALUES', 'CHART|BUBBLE|AGGREGATE|SUM'])
    assert.deepEqual(fills(runtime(t + '|DOPACITY', V)), [0, 0.26, 0.5, 1], t);
  assert.equal(fills(runtime('CHART|BUBBLE', V)), null);
});

test('DOPACITY: fillopacity, dopacityscale and dopacitypow', () => {
  assert.deepEqual(fills(runtime('CHART|SYMBOL|DOPACITY', V, { fillopacity: 0.5 })), [0, 0.12, 0.26, 0.5]);
  assert.deepEqual(fills(runtime('CHART|SYMBOL|DOPACITY', V, { dopacityscale: 2 })), [0, 0.5, 1, 1]);
  assert.deepEqual(fills(runtime('CHART|SYMBOL|DOPACITY', V, { dopacitypow: 2 })), [0, 0.5, 0.7, 1]);
});

test('DOPACITYMIN fades the big values, DOPACITYMINMAX the middle ones', () => {
  assert.deepEqual(fills(runtime('CHART|SYMBOL|DOPACITYMIN', V)), [1, 0.76, 0.5, 0]);
  assert.deepEqual(fills(runtime('CHART|SYMBOL|DOPACITYMINMAX', recs({ v: 0 }, { v: 10 }, { v: 30 }))), [1, 0, 1]);
});

test('DOPACITY: equal values are drawn at fillopacity', () => {
  assert.deepEqual(fills(runtime('CHART|SYMBOL|DOPACITY', recs({ v: 7 }, { v: 7 }), { fillopacity: 0.6 })), [0.6, 0.6]);
});

test('DOPACITY: the size field does not fade the fill, the value does', () => {
  const rows = recs({ v: 10, s: 9 }, { v: 20, s: 1 }, { v: 30, s: 5 });
  assert.deepEqual(fills(runtime('CHART|SYMBOL|AGGREGATE|SUM|DOPACITY', rows, {}, { value: 'v', size: 's' })), [0, 0.5, 1]);
});

test('DOPACITY with an alpha field: its share of the biggest, the value does not matter', () => {
  const rows = recs({ v: 9, a: 1 }, { v: 1, a: 4 }, { v: 5, a: 2 }, { v: 5, a: null });
  for (const t of ['CHART|SYMBOL', 'CHART|BUBBLE', 'CHART|SYMBOL|GRIDSIZE|AGGREGATE|SUM', 'CHART|BUBBLE|AGGREGATE|RELOCATE|SUM'])
    assert.deepEqual(fills(runtime(t + '|DOPACITY', rows, {}, { value: 'v', alpha: 'a' })), [0.26, 1, 0.5, 0], t);
});

test('DOPACITY with an alpha field: the records of a cell add up, "$item$" counts them', () => {
  const rows = [{ lng: 0, v: 1, a: 3, c: 'x' }, { lng: 0, v: 1, a: 5, c: 'y' }, { lng: 2, v: 9, a: 4, c: 'x' }];
  for (const t of ['CHART|SYMBOL|AGGREGATE|SUM', 'CHART|SYMBOL|AGGREGATE|RELOCATE|MEAN']) {
    assert.deepEqual(fills(runtime(t + '|DOPACITY', rows, {}, { value: 'v', alpha: 'a' })), [1, 0.5], t);
    assert.deepEqual(fills(runtime(t + '|DOPACITY', rows, {}, { value: 'v', alpha: '$item$' })), [1, 0.5], t);
  }
  // the dominant category of a cell has the alpha of the whole cell
  assert.deepEqual(fills(runtime('CHART|SYMBOL|CATEGORICAL|AGGREGATE|DOMINANT|DOPACITY', [...rows, { lng: 0, a: 0, c: 'x' }], {}, { value: 'c', alpha: 'a' })), [1, 0.5]);
});

test('DOPACITY: the ramp is the theme\'s, not the view\'s', () => {
  for (const t of ['CHART|SYMBOL|DOPACITY', 'CHART|SYMBOL|AGGREGATE|SUM|DOPACITY'])
    assert.deepEqual(fills(runtime(t, V), [1, 40, 5, 50]), [0.26, 0.5], t);
});

test('DOPACITY with an alpha field on a plain grid: each cell adds up its records\' alpha', () => {
  const rt = runtime('CHART|SYMBOL|GRIDSIZE|AGGREGATE|RECT|SUM|DOPACITY', [{ lng: 0, v: 1, a: 3 }, { lng: 0, v: 1, a: 5 }, { lng: 2, v: 9, a: 4 }], {}, { value: 'v', alpha: 'a' });
  rt._ensureGridIndex(ZOOM);
  assert.deepEqual([...rt._gridIndex].map(c => c.alpha), [8, 4]);
});

test('the legend of a one-colour DOPACITY theme: seven steps at the opacities the map gives those values', () => {
  const one = (type, style, binding) => { const rt = runtime(type, V, { colorscheme: ['1', '#ffeeee', '#dd0000'], ...style }, binding); rt._ensureClusterIndices(ZOOM); rt._ensureAggregateStats(ZOOM); return rt; };
  const grid = 'CHART|SYMBOL|GRIDSIZE|AGGREGATE|SUM|VALUES|QUANTILE|DOPACITY';
  const rt = one(grid), l = rt._legendFillSteps(), of = rt._fillDopacity(ZOOM);
  assert.deepEqual([l.min, l.max, l.steps.length], [10, 50, 7]);
  assert.deepEqual(l.steps.map(s => s.opacity), l.steps.map(s => of({ properties: { value: (s.from + s.to) / 2 } })));
  assert.ok(l.steps.every((s, i) => s.opacity > 0 && (!i || s.opacity > l.steps[i - 1].opacity)));
  const down = one(grid.replace('DOPACITY', 'DOPACITYMIN'))._legendFillSteps().steps;
  assert.ok(down[0].opacity > down[6].opacity);
  // with an alpha field the steps are the alpha's, from 0
  const a = one(grid, {}, { value: 'v', alpha: 'v' })._legendFillSteps();
  assert.deepEqual([a.alpha, a.min, a.max], [true, 0, 50]);
  // the panel is built before the first drawing: no steps yet, and no error
  assert.equal(runtime(grid, V, { colorscheme: ['1', '#ffeeee', '#dd0000'] })._legendFillSteps(), null);
  // nothing fades: no flag, or several colours
  assert.equal(one(grid.replace('|DOPACITY', ''))._legendFillSteps(), null);
  assert.equal(one(grid, { colorscheme: ['3', '#ffeeee', '#dd0000'] })._legendFillSteps(), null);
});

test('the legend steps of a one-colour choropleth follow its own ramp', () => {
  const rt = runtime('CHOROPLETH|QUANTILE|DOPACITYMAX', V, { colorscheme: ['1', '#ffeeee', '#dd0000'], fillopacity: 0.8 });
  const l = rt._legendFillSteps();
  assert.deepEqual([l.min, l.max], [10, 50]);
  l.steps.forEach((s, i) => assert.ok(Math.abs(s.opacity - 0.8 * (i + 0.5) / 7) < 1e-9));
});
