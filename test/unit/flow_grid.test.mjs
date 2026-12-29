// The grid width of bundled flows (CHART|VECTOR) is read as AGGREGATE charts read it (_gridPitchSpec).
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

// two flows whose ends are some 300 m apart: one bundle in a coarse grid, two without a grid
const flow = d => ({ p1: [7.0 + d, 51.45], p2: [7.5 + d, 51.45], nSize: 10, value: 10, count: 1, raw: {} });
const items = [flow(0), flow(0.004)];
function bundles(style, zoom = 11) {
  const rt = new G.LayerRuntime(G.normalizeTheme({ layer: 'L', binding: { value: 'v' },
    style: Object.assign({ type: 'CHART|VECTOR|AGGREGATE|RECT|SUM' }, style) }), { type: 'FeatureCollection', features: [
    { type: 'Feature', geometry: { type: 'Point', coordinates: [7, 51.45] }, properties: {} }] }, {});
  return rt._cellAggItems(items, zoom).length;
}

test('flow grid: no width, or gridwidthpx 0, leaves the flows as they are', () => {
  assert.equal(bundles({}), 2);
  assert.equal(bundles({ gridwidthpx: 0 }), 2);
  assert.equal(bundles({ gridwidthpx: '0' }), 2);
  assert.equal(bundles({ gridwidth: '0' }), 2);
});

test('flow grid: gridwidthpx, gridwidth in px and in metres bundle', () => {
  assert.equal(bundles({ gridwidthpx: 2000 }), 1);
  assert.equal(bundles({ gridwidthpx: '2000' }), 1, 'a string, as changeThemeStyle stores a new key');
  assert.equal(bundles({ gridwidth: '2000px' }), 1);
  assert.equal(bundles({ gridwidth: 20000 }), 1);
  assert.equal(bundles({ gridwidth: 20000 }, 6), 1, 'metres: the same cells at another zoom');
});

test('flow grid: aggregation brackets and aggregationupper / lower apply', () => {
  assert.equal(bundles({ aggregation: ['1:1', '2000px'] }), 1);
  assert.equal(bundles({ gridwidthpx: 2000, aggregationupper: '1:1000' }), 2, 'the map is farther out than upper');
  assert.equal(bundles({ gridwidthpx: 2000, aggregationlower: '1:100000000' }), 2, 'the map is closer than lower');
});

// one bundle of three records: two on one origin-destination pair, one 300 m beside it
const rec = (d, size) => ({ p1: [7.0 + d, 51.45], p2: [7.5 + d, 51.45], size, value: size, cat: null, raw: {} });
const records = [rec(0, 10), rec(0, 20), rec(0.004, 60)];
function bundle(flags) {
  const o = { aggregate: true, vectorKey: true, max: flags.includes('MAX'), min: flags.includes('MIN'), mean: flags.includes('MEAN'), sizeSum: flags.includes('SIZESUM') };
  const rt = new G.LayerRuntime(G.normalizeTheme({ layer: 'L', binding: { value: 'v' },
    style: { type: ['CHART|VECTOR|AGGREGATE|RECT', ...flags].join('|'), gridwidthpx: 2000 } }), { type: 'FeatureCollection', features: [] }, {});
  const out = rt._cellAggItems(G.flatVectorItems(records, o), 11);
  assert.equal(out.length, 1);
  return [out[0].nSize, out[0].value, out[0].count];
}

test('flow grid: a bundle combines its flows as a chart cell does (SUM, MAX, MIN, MEAN)', () => {
  assert.deepEqual(bundle(['SUM']), [90, 90, 3]);
  assert.deepEqual(bundle(['MAX']), [60, 60, 3]);
  assert.deepEqual(bundle(['MIN']), [10, 10, 3]);
  assert.deepEqual(bundle(['MEAN']), [30, 30, 3], 'the mean of the records, not of the two pairs');
  assert.deepEqual(bundle(['MEAN', 'SIZESUM']), [90, 30, 3], 'SIZESUM: the size stays summed');
});
