// .data({type:"pmtiles"}) with .binding({height}): the native layer is a fill-extrusion of that height (depthunit,
// depthscale), a flat fill without it or at depthscale 0; data.maxzoom limits the source.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'ixmaps-gl.js');
const win = { console: { info() {}, warn() {}, log() {}, error() {} }, location: { search: '', href: 'http://localhost/page.html' }, URL,
  pmtiles: { Protocol: class { tile() {} } }, maplibregl: { addProtocol() {} },
  document: { styleSheets: [], createElement: () => ({}), head: { appendChild() {} } } };
win.window = win; win.globalThis = win;
vm.runInNewContext(fs.readFileSync(ENGINE, 'utf8'), win, { filename: 'ixmaps-gl.js' });
const { syncNativePmtiles, pickNativePmtiles, LayerRuntime } = win.__ixmapsGlInternals;
const plain = v => JSON.parse(JSON.stringify(v));

const fakeMap = () => {
  const layers = new Map(), sources = new Map();
  return { layers, sources, getLayer: id => layers.get(id), addLayer: l => layers.set(l.id, l), removeLayer: id => layers.delete(id),
    getSource: id => sources.get(id), addSource: (id, s) => sources.set(id, s), removeSource: id => sources.delete(id),
    getStyle: () => ({ layers: [...layers.values()] }), setPaintProperty(id, k, v) { layers.get(id).paint[k] = v; },
    setFilter() {}, getLayoutProperty() {}, setLayoutProperty() {} };
};
const theme = (binding, style, data = {}) => ({ name: 'b', meta: { name: 'b' }, binding, style, flags: new Set(['MLPMTILES', 'CHOROPLETH']),
  _definition: { data: { type: 'pmtiles', url: 'a.pmtiles', layer: 'buildings', ...data } },
  _depthSpec: LayerRuntime.prototype._depthSpec, _depthScale: LayerRuntime.prototype._depthScale });
const sync = async (map, rt) => { syncNativePmtiles(map, [rt], new Set()); await new Promise(r => setTimeout(r, 0)); return [...map.layers.values()]; };

test('native PMTiles: a bound height draws a fill-extrusion in metres, without an outline', async () => {
  const map = fakeMap();
  const [l, ...more] = await sync(map, theme({ height: 'h' }, { depthunit: 'm', depthscale: 1.5, fillopacity: 1, linecolor: 'red' }, { maxzoom: 14 }));
  assert.equal(more.length, 0);
  assert.equal(l.type, 'fill-extrusion');
  assert.deepEqual(plain(l.paint['fill-extrusion-height']), ['*', ['max', 0, ['to-number', ['get', 'h'], 0]], 1.5]);
  assert.equal(l.paint['fill-extrusion-opacity'], 1);
  assert.equal([...map.sources.values()][0].maxzoom, 14);
});

test('native PMTiles: without a height, or at depthscale 0, a flat fill; changing between them swaps the layer', async () => {
  const map = fakeMap();
  const [flat] = await sync(map, theme({}, { fillopacity: 0.5 }));
  assert.equal(flat.type, 'fill');
  assert.equal(flat.paint['fill-opacity'], 0.5);
  assert.equal('maxzoom' in [...map.sources.values()][0], false);
  const rt = theme({ height: 'h' }, { depthunit: 'm' });
  assert.equal((await sync(map, rt))[0].type, 'fill-extrusion');
  rt.style.depthscale = 0;
  assert.equal((await sync(map, rt))[0].type, 'fill');
});

// a screen looking north and down: x = lng, y = -lat - height/10; depth grows to the north. Ground at 100 m everywhere
const square = (lng, lat, s = 10) => ({ type: 'Polygon', coordinates: [[[lng, lat], [lng + s, lat], [lng + s, lat + s], [lng, lat + s], [lng, lat]]] });
const viewport = { project: ([lng, lat, z = 0]) => [lng, -lat - z / 10, 0.5 + lat / 1000 - z / 1e5] };
const pickMap = (features, terrain = true) => ({
  getLayer: () => ({}), getTerrain: () => (terrain ? {} : null), queryTerrainElevation: () => 100,
  unproject: ([x, y]) => ({ lng: x, lat: -y - 10 }),
  queryRenderedFeatures: (at, { layers }) => features.filter(f => layers.includes(f.layer.id)) });
const feature = (theme, id, geometry, properties = {}) => ({ id, geometry, properties, layer: { id: 'ixmaps-pmt:' + theme } });
const named = (name, binding) => Object.assign(theme(binding, { depthunit: 'm' }), { name, meta: { name } });
const zones = named('zones', {}), blocks = named('blocks', { height: 'h' });
const pick = (map, x, y, rts = [zones, blocks]) => pickNativePmtiles(map, rts, viewport, x, y);

test('native PMTiles pick on terrain: a block is hit on its roof and walls, the nearest one wins', () => {
  const map = pickMap([feature('blocks', 'far', square(0, 20), { h: 200 }), feature('blocks', 'near', square(0, 0), { h: 200 })]);
  assert.equal(pick(map, 5, -35).object.id, 'near');    // its roof (y -40 .. -30), in front of the far one's wall
  assert.equal(pick(map, 5, -20).object.id, 'near');    // its south wall
  assert.equal(pick(map, 5, -55).object.id, 'far');     // the far one's roof
  assert.equal(pick(map, 5, -55).rt, blocks);
  assert.equal(pick(map, 15, -35), null);               // beside them
});

test('native PMTiles pick on terrain: off the blocks the flat theme below answers; a hidden theme does not', () => {
  const map = pickMap([feature('zones', 'zone', square(-50, -50, 200)), feature('blocks', 'b', square(0, 0), { h: 50 })]);
  assert.equal(pick(map, 40, -12).object.id, 'zone');
  assert.equal(pick(map, 5, -12).object.id, 'b');
  const hidden = Object.assign(Object.create(blocks), { _hidden: true });
  assert.equal(pick(map, 5, -12, [zones, hidden]).object.id, 'zone');
});

test('native PMTiles pick without terrain: MapLibre\'s topmost feature', () => {
  const map = pickMap([feature('blocks', 'top', square(0, 0), { h: 5 }), feature('zones', 'zone', square(0, 0))], false);
  assert.equal(pick(map, 500, 500).object.id, 'top');
  assert.deepEqual(plain(pick(map, 1, -11).coordinate), [1, 1]);
});
