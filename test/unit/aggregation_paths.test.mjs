// Every aggregation path must put the same positions into the same grid cells. The reference is aggregateOnGrid
// (AGGREGATE charts); the stats worker, the category regrouping, the GRIDSIZE mesh and bundled flows are compared.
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

// 600 points around Essen with whole-number values, the same on every run
let seed = 7;
const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const points = Array.from({ length: 600 }, () => ({ c: [6.8 + rand() * 0.5, 51.3 + rand() * 0.3], v: 1 + Math.floor(rand() * 50) }));
const features = points.map(p => ({ type: 'Feature', geometry: { type: 'Point', coordinates: p.c }, properties: { v: p.v, value: p.v } }));
const FAR = [13.4, 52.5];   // the common destination of the flows, in a cell of its own

const ZOOMS = [8.4, 11.2], PX = 40;
const GRIDS = [['hex'], ['hex', 'RELOCATE'], ['RECT'], ['RECT', 'RELOCATE']];
const flagSet = extra => new Set(['CHART', 'AGGREGATE', 'SUM', ...extra.filter(f => f !== 'hex')]);
// cells as sorted "lng lat sum" lines, so that order does not matter
// (Array.from: the engine's arrays belong to the vm's realm, which deepEqual would report as a difference)
const lines = list => Array.from(list, ([lng, lat, v]) => `${lng.toFixed(7)} ${lat.toFixed(7)} ${v}`).sort();
const sums = list => Array.from(list, c => c[2]).sort((a, b) => a - b);
const runtime = (type, extra, fc) => new G.LayerRuntime(G.normalizeTheme({ layer: 'L', binding: { value: 'v' },
  style: { type: [type, ...extra.filter(f => f !== 'hex')].join('|'), gridwidthpx: PX } }), fc, {});

const reference = (zoom, flags) => G.aggregateOnGrid(features, zoom, PX, flags, undefined, null, null)
  .map(f => [...f.geometry.coordinates, f.properties.value]);

const PATHS = {
  'stats worker: cells': (zoom, extra, flags) => {
    const out = [], ctx = { Math, Map, Set, Int32Array, Float64Array, Array, Error, postMessage: m => out.push(m) };
    vm.createContext(ctx);
    vm.runInContext(G.statsWorkerSource(), ctx);
    const c = new G.GridAggregateIndex(PX, flags, undefined, null, null).load(features).columns();
    ctx.onmessage({ data: { op: 'load', key: 1, lng: c.lng, lat: c.lat, val: c.val } });
    ctx.onmessage({ data: { op: 'cells', key: 1, id: 1, zoom, cellPx: PX, flags: [...flags], rawAll: false } });
    const t = out[0].cells;
    return Array.from({ length: t.nc }, (_, i) => [t.lng[i], t.lat[i], t.val[i]]);
  },
  'category regrouping': (zoom, extra, flags) => G.groupCoLocated(
    features.map(f => ({ geometry: f.geometry, properties: { value: f.properties.value, cat: 0 } })),
    zoom, PX, 1, flags, !flags.has('RELOCATE'), null)
    .map(f => [...f.geometry.coordinates, f.properties.total]),
  'GRIDSIZE mesh': (zoom, extra) => {
    const rt = runtime('CHART|GRIDSIZE|AGGREGATE|SUM', extra, { type: 'FeatureCollection', features });
    rt._ensureGridIndex(zoom);
    return rt._gridIndex.map(c => [c.lng, c.lat, c.sum]);
  },
};

for (const [name, run] of Object.entries(PATHS)) {
  test(`cells of ${name} = cells of AGGREGATE charts`, () => {
    for (const extra of GRIDS) for (const zoom of ZOOMS) {
      const flags = flagSet(extra), ref = reference(zoom, flags);
      assert.ok(ref.length > 3 && ref.length < features.length, 'the grid merges some points, not all');
      assert.deepEqual(lines(run(zoom, extra, flags)), lines(ref), `${extra.join(' ')} @${zoom}`);
    }
  });
}

test('flow bundles = cells of AGGREGATE charts', () => {
  for (const extra of GRIDS) for (const zoom of ZOOMS) {
    const flags = flagSet(extra), ref = reference(zoom, flags), name = `${extra.join(' ')} @${zoom}`;
    const rt = runtime('CHART|VECTOR|AGGREGATE|SUM', extra, { type: 'FeatureCollection', features });
    rt.features.basePositions = [...points.map(p => p.c), FAR];
    const flows = points.map(p => ({ p1: p.c, p2: FAR, nSize: p.v, value: p.v, count: 1, raw: {} }));
    const out = rt._cellAggItems(flows, zoom);
    // with RELOCATE a bundle starts exactly where the chart of its cell stands; without, it starts at the
    // weighted centre of its flows: then the same sums
    if (flags.has('RELOCATE')) assert.deepEqual(lines(out.map(i => [...i.p1, i.nSize])), lines(ref), name);
    else assert.deepEqual(sums(out.map(i => [0, 0, i.nSize])), sums(ref), name);
  }
});
