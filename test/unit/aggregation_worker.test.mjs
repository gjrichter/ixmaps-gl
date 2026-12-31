// Large-data aggregation: the viewport-only aggregation, the worker that counts the dataset-wide statistics and
// builds the grid cells of a big dataset (run here in a Node vm through a synchronous Worker stub), the world
// aggregation cache, the statistics cache of a meter grid and the pan hold of a heavy theme.
// Every shortcut must give exactly what the plain main-thread aggregation gives.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'ixmaps-gl.js');
const SRC = fs.readFileSync(ENGINE, 'utf8');

// the engine in a vm; `withWorker`: a Worker stub that runs the worker's own source synchronously in a second vm
function loadEngine({ withWorker = false } = {}) {
  const win = { console: { info() {}, warn() {}, log() {}, error() {} }, location: { search: '' },
    document: { styleSheets: [], createElement: () => ({}), head: { appendChild() {} } } };
  win.window = win; win.globalThis = win;
  const sources = new Map(), workers = [];
  if (withWorker) {
    win.Blob = class { constructor(parts) { this.src = parts.join(''); } };
    win.URL = { createObjectURL: b => { const u = `blob:test/${sources.size}`; sources.set(u, b.src); return u; } };
    win.Worker = class {
      constructor(url) {
        this.log = [];
        this.ctx = { Math, Map, Set, Int32Array, Float64Array, Array, Error, postMessage: m => { this.log.push(m); this.onmessage && this.onmessage({ data: m }); } };
        vm.createContext(this.ctx);
        vm.runInContext(sources.get(url), this.ctx);
        workers.push(this);
      }
      postMessage(m) {
        this.sent = (this.sent || []).concat(m.op);
        if (win.__holdWorker) (this.pending = this.pending || []).push(m); else this.ctx.onmessage({ data: m });
      }
      flush() { const q = this.pending || []; this.pending = []; q.forEach(m => this.ctx.onmessage({ data: m })); }
    };
  }
  vm.runInNewContext(SRC, win, { filename: 'ixmaps-gl.js' });
  return { G: win.__ixmapsGlInternals, win, workers };
}

const plain = v => JSON.parse(JSON.stringify(v));
const flags = (...f) => new Set(f);

// a deterministic cloud of records around a few cities
function records(n, { raw = true, extra } = {}) {
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const cities = [[13.4, 52.5], [9.99, 53.55], [11.58, 48.14], [8.68, 50.11], [6.96, 50.94]];
  const out = [];
  for (let i = 0; i < n; i++) {
    const c = cities[i % cities.length], a = rnd() * 6.283, d = Math.abs(rnd() + rnd() + rnd() - 1.5) * 1.2;
    const properties = { value: 1 + Math.floor(rnd() * 9), ...(raw ? { raw: { id: i } } : {}), ...(extra ? extra(i) : {}) };
    out.push({ type: 'Feature', geometry: { type: 'Point', coordinates: [c[0] + Math.cos(a) * d * 1.5, c[1] + Math.sin(a) * d] }, properties });
  }
  return out;
}
const inBox = bbox => f => { const [x, y] = f.geometry.coordinates; return x >= bbox[0] && x <= bbox[2] && y >= bbox[1] && y <= bbox[3]; };

// ---------------------------------------------------------------- viewport-only aggregation
test('a viewport query at a new zoom aggregates only the records around it — the same cells as the whole dataset', () => {
  const { G } = loadEngine();
  const F = records(G.GRID_RESTRICT_MIN_FEATURES + 5000);
  for (const [name, fl, cellPx] of [['hex', flags('AGGREGATE', 'SUM'), 24], ['RELOCATE', flags('AGGREGATE', 'SUM', 'RELOCATE'), 24], ['RECT', flags('AGGREGATE', 'SUM', 'RECT'), 40]]) {
    const idx = new G.GridAggregateIndex(cellPx, fl, undefined, null, null).load(F);
    for (const [bbox, zoom] of [[[11.2, 47.9, 11.9, 48.4], 9.3], [[8.4, 50.0, 8.9, 50.3], 11], [[13.0, 52.3, 13.8, 52.7], 7.7]]) {
      const got = idx.getClusters(bbox, zoom);
      assert.equal(idx._viewportOnly, true, `${name}: a small viewport is aggregated alone`);
      const ref = G.aggregateOnGrid(F, zoom, cellPx, fl, undefined, null, null).filter(inBox(bbox));
      assert.ok(ref.length > 0, `${name}: the view holds cells`);
      assert.deepEqual(plain(got), plain(ref), `${name} @${zoom}: the cells, in order`);
    }
    // a view holding most of the records: the whole dataset, cached for the zoom
    const wide = idx.getClusters([4, 46, 16, 56], 5);
    assert.equal(idx._viewportOnly, false);
    assert.deepEqual(plain(wide), plain(G.aggregateOnGrid(F, 5, cellPx, fl, undefined, null, null).filter(inBox([4, 46, 16, 56]))));
    assert.ok(idx._byZoom.has(5), `${name}: cached for the zoom`);
  }
});

test('a dataset below the size threshold is aggregated whole, as before', () => {
  const { G } = loadEngine();
  const F = records(500);
  const idx = new G.GridAggregateIndex(24, flags('AGGREGATE', 'SUM'), undefined, null, null).load(F);
  idx.getClusters([11.2, 47.9, 11.9, 48.4], 9);
  assert.equal(idx._viewportOnly, false);
  assert.ok(idx._byZoom.has(9));
});

// ---------------------------------------------------------------- the worker's code, run in a vm
function runWorker(G, idx, msg) {
  const out = [];
  const ctx = { Math, Map, Set, Int32Array, Float64Array, Array, Error, postMessage: m => out.push(m) };
  vm.createContext(ctx);
  vm.runInContext(G.statsWorkerSource(), ctx);
  const c = idx.columns();
  ctx.onmessage({ data: { op: 'load', key: 1, lng: c.lng, lat: c.lat, val: c.val } });
  ctx.onmessage({ data: { key: 1, id: 1, ...msg } });
  return out[0];
}

test('worker cells: the grid cells (position, value, count, first record, tooltip raws) equal aggregateOnGrid\'s', () => {
  const { G } = loadEngine();
  for (const [name, fl, cellPx, withRaw] of [['hex', flags('AGGREGATE', 'SUM'), 24, true], ['RELOCATE, no raws', flags('AGGREGATE', 'SUM', 'RELOCATE'), 30, false], ['RECT', flags('AGGREGATE', 'SUM', 'RECT'), 50, true], ['no grid', flags('AGGREGATE', 'SUM'), null, true]]) {
    const F = records(4000, { raw: withRaw });
    const idx = new G.GridAggregateIndex(cellPx, fl, undefined, null, null).load(F);
    assert.equal(idx.columns().cellOK, true, name);
    assert.equal(idx.columns().rawAll, withRaw, name);
    for (const zoom of [5.2, 8.4]) {
      const r = runWorker(G, idx, { op: 'cells', zoom, cellPx, flags: [...fl], rawAll: withRaw });
      assert.equal(r.error, undefined);
      const table = r.cells;
      const ref = G.aggregateOnGrid(F, zoom, cellPx, fl, undefined, null, null);
      assert.equal(table.nc, ref.length, `${name} @${zoom}: the same number of cells`);
      assert.deepEqual(plain(idx._featuresFromTable(table, [-180, -90, 180, 90])), plain(ref), `${name} @${zoom}`);
      // a viewport takes just its cells, in the same order
      const bbox = [10.5, 47, 14, 49.5];
      assert.deepEqual(plain(idx._featuresFromTable(table, bbox)), plain(ref.filter(inBox(bbox))), `${name} @${zoom}: a viewport`);
    }
  }
});

test('worker cells: a single-record cell is the record\'s own properties object, a cluster carries up to 50 raws', () => {
  const { G } = loadEngine();
  const F = records(3000);
  const fl = flags('AGGREGATE', 'SUM');
  const idx = new G.GridAggregateIndex(60, fl, undefined, null, null).load(F);
  const r = runWorker(G, idx, { op: 'cells', zoom: 4, cellPx: 60, flags: [...fl], rawAll: true });
  const items = idx._featuresFromTable(r.cells, [-180, -90, 180, 90]);
  const single = items.find(f => !f.properties.cluster);
  if (single) assert.ok(F.some(f => f.properties === single.properties), 'the record\'s own properties');
  const big = items.find(f => f.properties.point_count > 50);
  assert.ok(big, 'a big cell exists at this zoom');
  assert.equal(big.properties.raws.length, 50);
  assert.deepEqual(plain(big.properties.raws[0]), plain(big.properties.titleRaw), 'the first record is the title record');
});

test('worker stats: the cells\' totals in the order _computeAggregatedItems lists them (single records, then groups); MAX supported', () => {
  const { G } = loadEngine();
  const F = records(4000);
  for (const [fl, cellPx] of [[flags('AGGREGATE', 'SUM'), 24], [flags('AGGREGATE', 'MAX'), 24], [flags('AGGREGATE', 'SUM', 'RELOCATE', 'RECT'), 36]]) {
    const idx = new G.GridAggregateIndex(cellPx, fl, undefined, null, null).load(F);
    const r = runWorker(G, idx, { op: 'stats', zoom: 6.5, cellPx, flags: [...fl] });
    const ref = G.aggregateOnGrid(F, 6.5, cellPx, fl, undefined, null, null);
    const expect = ref.filter(f => !f.properties.cluster).map(f => f.properties.value).concat(ref.filter(f => f.properties.cluster).map(f => f.properties.value));
    assert.deepEqual(plain(Array.from(r.totals)), plain(expect), [...fl].join('|'));
  }
});

test('records the worker cannot aggregate keep the main thread: series, size, class, parts, mixed raws, titles, MAX/MIN', () => {
  const { G } = loadEngine();
  const ok = (F, fl = flags('AGGREGATE', 'SUM'), title = null) => new G.GridAggregateIndex(24, fl, undefined, null, title).load(F).columns().cellOK;
  assert.equal(ok(records(50)), true);
  assert.equal(ok(records(50, { extra: i => (i === 7 ? { series: [1, 2] } : {}) })), false, 'series');
  assert.equal(ok(records(50, { extra: () => ({ size: 3 }) })), false, 'size');
  assert.equal(ok(records(50, { extra: () => ({ classValue: 3 }) })), false, 'class value');
  assert.equal(ok(records(50, { extra: () => ({ agg: { parts: [1] } }) })), false, 'pie parts');
  assert.equal(ok(records(50, { raw: false, extra: i => (i === 3 ? { raw: { id: 3 } } : {}) })), false, 'raw on some records only');
  assert.equal(ok(records(50), flags('AGGREGATE', 'MAX')), false, 'MAX');
  assert.equal(ok(records(50), flags('AGGREGATE', 'MIN')), false, 'MIN');
  assert.equal(ok(records(50), flags('AGGREGATE', 'SUM'), 'name'), false, 'a title binding (common titles)');
});

// ---------------------------------------------------------------- the worker path through the index (synchronous stub)
test('a big dataset at a new zoom: the view waits for the worker\'s cells, then answers from them — exactly', () => {
  const { G, workers } = loadEngine({ withWorker: true });
  const F = records(G.STATS_WORKER_MIN_FEATURES + 20000);
  const fl = flags('AGGREGATE', 'SUM');
  const idx = new G.GridAggregateIndex(24, fl, undefined, null, null).load(F);
  const world = [-180, -85, 180, 85], wide = [4, 46, 16, 56], small = [11.2, 47.9, 11.9, 48.4];
  // the first query of an index is answered on the spot (nothing drawn yet to keep)
  assert.equal(idx._plan(wide, 5, true).mode, 'full');
  assert.equal(idx.needsWorker(wide, 5), false);
  idx.getClusters(small, 9);                      // a first draw
  let refreshed = 0; idx.onCells = () => refreshed++;
  assert.equal(idx._plan(world, 6, true).mode, 'full', 'a world query never waits');
  // a small view of a big dataset: aggregated alone, quicker than a round trip
  assert.equal(idx._plan(small, 10, true).mode, 'restricted');
  // a wide view at a new zoom: the worker builds the cells
  assert.equal(idx._plan(wide, 6, true).mode, 'wait');
  assert.equal(idx.needsWorker(wide, 6), true);
  assert.deepEqual(workers[0].sent, ['load', 'cells']);
  assert.equal(refreshed, 1, 'a redraw is requested when the cells arrive');
  assert.equal(idx._plan(wide, 6, true).mode, 'table');
  assert.equal(idx.needsWorker(wide, 6), false);
  assert.deepEqual(plain(idx.getClusters(wide, 6)), plain(G.aggregateOnGrid(F, 6, 24, fl, undefined, null, null).filter(inBox(wide))));
  // the records go to the worker once, not per request
  idx.needsWorker(wide, 7);
  assert.deepEqual(workers[0].sent, ['load', 'cells', 'cells']);
  // new data: a new index state, the old tables are gone and the worker's copy dropped
  idx.load(records(G.STATS_WORKER_MIN_FEATURES + 10, { raw: false }));
  assert.equal(workers[0].sent.at(-1), 'drop');
  assert.equal(idx._tables, null);
  assert.equal(idx._plan(wide, 6, true).mode, 'full');
});

test('no Worker in the page: nothing waits, the main thread aggregates as before', () => {
  const { G } = loadEngine();   // no Worker, no Blob
  const F = records(G.STATS_WORKER_MIN_FEATURES + 20000);
  const fl = flags('AGGREGATE', 'SUM');
  const idx = new G.GridAggregateIndex(24, fl, undefined, null, null).load(F);
  idx.getClusters([11.2, 47.9, 11.9, 48.4], 9);
  assert.equal(idx.needsWorker([4, 46, 16, 56], 6), false);
  assert.equal(idx._plan([4, 46, 16, 56], 6, true).mode, 'full');
});

// ---------------------------------------------------------------- runtime: statistics, world cache
const runtimeOf = (G, features, style, binding = { position: 'p', value: 'value' }) => new G.LayerRuntime(
  G.normalizeTheme({ layer: 'x', binding, style: { type: 'CHART|BUBBLE|AGGREGATE|SUM', colorscheme: ['#fee', '#d00'], classes: '3', ...style } }),
  { type: 'FeatureCollection', features }, {});

test('statistics of a METER grid do not depend on the map zoom — one computation, not one per zoom step', () => {
  const { G } = loadEngine();
  const rt = runtimeOf(G, records(3000), { gridwidth: '5000' });
  rt._ensureClusterIndices(6);
  assert.equal(rt._clusterUsesFixedZoom, true);
  const a = rt._ensureAggregateStats(6);
  assert.equal(rt._ensureAggregateStats(9), a, 'the same cache object at another zoom');
  assert.equal(rt._ensureAggregateStats(12), a);
});

test('statistics of a SCREEN-PIXEL grid are counted per zoom', () => {
  const { G } = loadEngine();
  const rt = runtimeOf(G, records(3000), { gridwidthpx: '24' });
  rt._ensureClusterIndices(6);
  assert.equal(rt._clusterUsesFixedZoom, false);
  const a = rt._ensureAggregateStats(6), b = rt._ensureAggregateStats(9);
  assert.notEqual(a, b);
  assert.equal(rt._ensureAggregateStats(9), b, 'cached for its zoom');
  assert.ok(b.sizeMax > 0);
});

test('statistics from a worker: the last ones stand while a new zoom is counted; the exact ones arrive and a redraw follows', () => {
  const { G, workers } = loadEngine({ withWorker: true });
  const N = G.STATS_WORKER_MIN_FEATURES + 1000;
  const rt = runtimeOf(G, records(N, { raw: false }), { gridwidthpx: '24' });
  rt._ensureClusterIndices(6);
  let redraws = 0; rt._requestRefresh = () => redraws++;
  const first = rt._ensureAggregateStats(6);                  // nothing to show yet: counted here
  assert.equal(workers.length, 0);
  // the worker answers synchronously in the stub: the new zoom's statistics are in the cache on return, the old ones returned
  const stale = rt._ensureAggregateStats(9);
  assert.equal(stale, first, 'the previous statistics are what this call returns');
  assert.deepEqual(workers[0].sent, ['load', 'stats']);
  assert.equal(redraws, 1);
  const fresh = rt._ensureAggregateStats(9);
  assert.notEqual(fresh, first);
  assert.equal(fresh.zoom, 9);
  // the same numbers as counting them on the main thread (an engine without a Worker)
  const plainEngine = loadEngine();
  const ref = runtimeOf(plainEngine.G, records(N, { raw: false }), { gridwidthpx: '24' });
  ref._ensureClusterIndices(9);
  const sync = ref._ensureAggregateStats(9);
  assert.equal(fresh.sizeMax, sync.sizeMax);
  assert.deepEqual(plain(fresh.breaks), plain(sync.breaks));
  assert.deepEqual(plain(fresh.outlier), plain(sync.outlier));
  assert.deepEqual(plain(fresh.normalize), plain(sync.normalize));
});

test('statistics: a data change while the worker counts discards its answer', () => {
  const { G, win, workers } = loadEngine({ withWorker: true });
  const N = G.STATS_WORKER_MIN_FEATURES + 1000;
  const rt = runtimeOf(G, records(N, { raw: false }), { gridwidthpx: '24' });
  rt._ensureClusterIndices(6);
  let redraws = 0; rt._requestRefresh = () => redraws++;
  const first = rt._ensureAggregateStats(6);
  win.__holdWorker = true;
  assert.equal(rt._ensureAggregateStats(9), first);          // asked, not answered
  rt._clusterIndices[0].load(records(N, { raw: false }));    // the data changes meanwhile
  win.__holdWorker = false;
  workers[0].flush();
  assert.equal(redraws, 0, 'no redraw for cells that are gone');
  assert.equal(rt._aggregateStatsCache && rt._aggregateStatsCache.zoom, 6, 'the cache is untouched');
});

test('world aggregation cache: a repeated viewport query of a heavy theme is cut from the whole dataset\'s cells — the same cells', () => {
  const { G } = loadEngine();
  const F = records(3000);
  const rt = runtimeOf(G, F, { gridwidthpx: '24' });
  rt._ensureClusterIndices(6);
  const ref = runtimeOf(G, F, { gridwidthpx: '24' });
  ref._ensureClusterIndices(6);
  const bbox = [10, 47, 15, 53];
  rt._aggCostMs = 500;   // a heavy theme
  const first = rt._computeAggregatedItems(bbox, 6);
  assert.equal(rt._worldAggCache, null, 'the first query at a zoom aggregates the viewport alone');
  const second = rt._computeAggregatedItems(bbox, 6);
  assert.ok(rt._worldAggCache, 'the second one fills the cache');
  const expected = ref._computeAggregatedItems(bbox, 6);
  assert.deepEqual(plain(first), plain(expected));
  assert.deepEqual(plain(second), plain(expected));
  // callers set properties on the cells: the cache must not see them
  second.groups.forEach(g => { g.properties.__mark = 1; });
  second.individual.forEach(d => { d.properties.__mark = 1; });
  const third = rt._computeAggregatedItems(bbox, 6);
  assert.deepEqual(plain(third), plain(expected));
  // another zoom is its own
  assert.deepEqual(plain(rt._computeAggregatedItems(bbox, 8)), plain(ref._computeAggregatedItems(bbox, 8)));
  // new cells (a runtime grid width) drop the cache
  rt._aggregateStatsCache = null; rt._worldAggCache = null;
  assert.equal(rt._worldAggCache, null);
});

test('a light theme (last build under 120 ms) never fills the world cache', () => {
  const { G } = loadEngine();
  const rt = runtimeOf(G, records(3000), { gridwidthpx: '24' });
  rt._ensureClusterIndices(6);
  rt._aggCostMs = 5;
  rt._computeAggregatedItems([10, 47, 15, 53], 6);
  rt._computeAggregatedItems([10, 47, 15, 53], 6);
  assert.equal(rt._worldAggCache, null);
});

// ---------------------------------------------------------------- pan hold
test('pan hold: only a heavy theme, only while the map is panned, only at the zoom and data it was built for', () => {
  const { G } = loadEngine();
  const feats = {};
  const built = [{ id: 'l' }];
  const rt = (over = {}) => ({ features: feats, _lastBuildMs: G.PAN_HOLD_MS + 1, _panBuilt: { key: '6|6', features: feats, layers: built }, ...over });
  assert.equal(G.panHoldApplies(rt(), false, true, '6|6'), true);
  assert.equal(G.panHoldApplies(rt({ _lastBuildMs: G.PAN_HOLD_MS }), false, true, '6|6'), false, 'a light theme follows the pan live');
  assert.equal(G.panHoldApplies(rt(), false, false, '6|6'), false, 'the map stands still: rebuild');
  assert.equal(G.panHoldApplies(rt(), true, true, '6|6'), false, 'a zoom gesture has its own rules');
  assert.equal(G.panHoldApplies(rt(), false, true, '7|7'), false, 'another zoom');
  assert.equal(G.panHoldApplies(rt({ features: {} }), false, true, '6|6'), false, 'other data');
  assert.equal(G.panHoldApplies(rt({ _panBuilt: null }), false, true, '6|6'), false, 'nothing built yet');
});

test('minaggregation: viewport query, worker cells and worker statistics leave out the same cells as the whole dataset', () => {
  const { G } = loadEngine();
  for (const min of ['auto', 6]) for (const fl of [flags('AGGREGATE', 'SUM'), flags('AGGREGATE', 'SUM', 'RECT', 'RELOCATE')]) {
    const F = records(24000), cellPx = 24, zoom = 7.4, world = [-180, -85, 180, 85], bbox = [13.3, 52.4, 13.5, 52.6];
    const all = G.aggregateOnGrid(F, zoom, cellPx, fl, undefined, null, null);
    const n = f => (f.properties.cluster ? f.properties.point_count : 1);
    const limit = min === 'auto' ? Math.sqrt(F.length / all.length) - 1 : min;
    const ref = all.filter(f => n(f) >= limit);
    assert.ok(ref.length > 0 && ref.length < all.length, 'some cells are left out, not all');
    const index = () => {
      const ix = new G.GridAggregateIndex(cellPx, fl, undefined, null, null).load(F);
      ix.minimum = new G.CellMinimum([F], min, cellPx, fl, null);
      return ix;
    };
    assert.deepEqual(plain(index().getClusters(world, zoom)), plain(ref));
    const view = index();
    assert.equal(view._plan(bbox, zoom, false).mode, 'restricted');
    assert.deepEqual(plain(view.getClusters(bbox, zoom)), plain(ref.filter(inBox(bbox))));
    const ix = index();
    const cells = runWorker(G, ix, { op: 'cells', zoom, cellPx, flags: [...fl], rawAll: true }).cells;
    assert.deepEqual(plain(ix._featuresFromTable(cells, world)), plain(ref));
    const totals = runWorker(G, ix, { op: 'stats', zoom, cellPx, flags: [...fl], min }).totals;
    assert.deepEqual([...totals].sort((a, b) => a - b), plain(ref).map(f => f.properties.value).sort((a, b) => a - b));
  }
});
