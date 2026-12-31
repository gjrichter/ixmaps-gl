// MEAN on aggregated cells, and where a RELOCATE group stands. The expected numbers follow from what the flags
// say (the mean of the values that count, a ratio of sums, the mean of all records' positions), not from flat.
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

const WORLD = [-180, -85, 180, 85], ZOOM = 8, HERE = [10, 45];
const at = (c, properties) => ({ type: 'Feature', geometry: c && { type: 'Point', coordinates: c }, properties });
const here = list => list.map(p => at(HERE, p));
const FAR = at([20, 50], { v: 1, w: 1, p: 100, s: 1, c: 'a' });   // a cell of its own
const runtime = (type, binding, features, style = {}) => new G.LayerRuntime(G.normalizeTheme({ layer: 'L', binding,
  style: { type, gridwidthpx: 50, colorscheme: ['3', '#fff', '#000'], ...style } }), { type: 'FeatureCollection', features }, {});
const cellsOf = (rt, zoom = ZOOM) => { rt._ensureClusterIndices(zoom); return rt._computeAggregatedItems(WORLD, zoom); };
// the one cell of several records
const cell = (flags, binding, records, style) => {
  const { groups } = cellsOf(runtime('CHART|' + flags, binding, [...here(records), FAR], style));
  assert.equal(groups.length, 1);
  return groups[0].properties;
};
const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-6, `${msg || ''} ${a} != ${b}`);

const ZERO = [{ v: 10 }, { v: 20 }, { v: 0 }], EMPTY = [{ v: 10 }, { v: 20 }, { v: '' }];
for (const grid of ['', '|RELOCATE', '|RECT']) {
  test(`MEAN: ZEROISNOTVALUE and UNDEFINEDISNOTVALUE leave records out of the mean${grid}`, () => {
    near(cell('BUBBLE|AGGREGATE|MEAN|ZEROISNOTVALUE' + grid, { value: 'v' }, ZERO).total, 15);
    near(cell('BUBBLE|AGGREGATE|MEAN|UNDEFINEDISNOTVALUE' + grid, { value: 'v' }, EMPTY).total, 15);
    // without them a 0 is a value, and no number is a 0
    near(cell('BUBBLE|AGGREGATE|MEAN' + grid, { value: 'v' }, ZERO).total, 10);
    near(cell('BUBBLE|AGGREGATE|MEAN' + grid, { value: 'v' }, EMPTY).total, 10);
    // a sum does not change
    near(cell('BUBBLE|AGGREGATE|SUM|ZEROISNOTVALUE' + grid, { value: 'v' }, ZERO).total, 30);
  });
}

test('MEAN|ZEROISNOTVALUE: a cell of zeros only is 0, not NaN', () => {
  assert.equal(cell('BUBBLE|AGGREGATE|MEAN|ZEROISNOTVALUE', { value: 'v' }, [{ v: 0 }, { v: 0 }]).total, 0);
});

test('MEAN with a size field: the value leaves its zeros out, the size is the mean of all records', () => {
  const p = cell('BUBBLE|AGGREGATE|MEAN|ZEROISNOTVALUE', { value: 'v', size: 's' }, [{ v: 10, s: 3 }, { v: 20, s: 6 }, { v: 0, s: 9 }]);
  near(p.classTotal, 15); near(p.total, 6);
});

test('BUBBLE and PLOT have the same means', () => {
  const records = [{ v: 10, w: 20 }, { v: 20, w: 0 }, { v: 0, w: 60 }];
  for (const flag of ['ZEROISNOTVALUE', 'ZEROISVALUE']) {
    const series = cell('SYMBOL|SEQUENCE|AGGREGATE|MEAN|RECT|' + flag, { value: 'v|w' }, records).series;
    const plot = runtime('CHART|SYMBOL|SEQUENCE|PLOT|LINES|GRIDSIZE|AGGREGATE|MEAN|RECT|' + flag, { value: 'v|w' }, here(records))
      ._plotChartItems(ZOOM).items[0].properties.values;
    assert.deepEqual([...series], [...plot], flag);
    assert.deepEqual([...series], flag === 'ZEROISVALUE' ? [10, 80 / 3] : [15, 40]);
  }
});

test('several value fields: MEAN averages every field, SUM adds them', () => {
  const records = [{ v: 10, w: 20 }, { v: 20, w: 40 }];
  for (const type of ['SYMBOL|SEQUENCE', 'SYMBOL|DOMINANT']) {
    assert.deepEqual([...cell(type + '|AGGREGATE|MEAN', { value: 'v|w' }, records).series], [15, 30], type);
    assert.deepEqual([...cell(type + '|AGGREGATE|SUM', { value: 'v|w' }, records).series], [30, 60], type);
  }
});

test('field100 with MEAN is the ratio of the sums, not divided by the record count', () => {
  const records = [{ v: 10, p: 100 }, { v: 20, p: 100 }, { v: 30, p: 100 }];
  for (const f of ['MEAN', 'SUM']) near(cell('BUBBLE|AGGREGATE|' + f, { value: 'v', field100: 'p' }, records).total, 20, f);
});

test('DIFFERENCE with MEAN is the difference of the means; RELATIVE its percentage', () => {
  const records = [{ v: 10, w: 15 }, { v: 10, w: 15 }];
  near(cell('BUBBLE|AGGREGATE|MEAN|DIFFERENCE', { value: 'v|w' }, records).total, 5);
  near(cell('BUBBLE|AGGREGATE|SUM|DIFFERENCE', { value: 'v|w' }, records).total, 10);
  near(cell('BUBBLE|AGGREGATE|MEAN|DIFFERENCE|RELATIVE', { value: 'v|w' }, records).total, 50);
});

test('RELOCATE: a cell of several categories stands at the mean of all its records', () => {
  const features = [...Array(9)].map(() => at([10, 45], { c: 'a' })).concat(at([10.1, 45], { c: 'b' }));
  const { groups } = cellsOf(runtime('CHART|SYMBOL|SEQUENCE|CATEGORICAL|AGGREGATE|RELOCATE', { value: 'c' }, features, { gridwidthpx: 200 }));
  assert.equal(groups.length, 1);
  near(groups[0].geometry.coordinates[0], 10.01);
});

test('RELOCATE without a grid: records at one position stay one chart', () => {
  const features = [];
  for (let i = 0; i < 500; i++) {
    const c = [6 + i * 0.0137, 40 + ((i * 31) % 500) * 0.0113];
    features.push(...['a', 'a', 'a', 'b'].map(v => at(c, { c: v })));
  }
  const rt = runtime('CHART|SYMBOL|SEQUENCE|CATEGORICAL|AGGREGATE|RELOCATE', { value: 'c' }, features, { gridwidthpx: undefined });
  for (const zoom of [6.3, 10]) assert.equal(cellsOf(rt, zoom).groups.length, 500, `@${zoom}`);
});

test('GRIDSIZE mesh: a record without a position is left out, the others are drawn', () => {
  const rt = runtime('CHART|SYMBOL|GRIDSIZE|AGGREGATE|SUM', { value: 'v' }, [at(HERE, { v: 1 }), at(null, { v: 1 })], { colorscheme: undefined });
  rt._ensureGridIndex(ZOOM);
  assert.deepEqual(Array.from(rt._gridIndex, c => c.sum), [1]);
});
