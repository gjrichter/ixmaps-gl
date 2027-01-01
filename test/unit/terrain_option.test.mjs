// The map options terrain and hillshade: MapLibre terrain and a hillshade layer, switched with the options.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'ixmaps-gl.js');
const win = { console: { info() {}, warn() {}, log() {}, error() {} }, location: { search: '' },
  document: { styleSheets: [], createElement: () => ({}), head: { appendChild() {} } } };
win.requestAnimationFrame = f => { win.frame = f; };
win.window = win; win.globalThis = win;
vm.runInNewContext(fs.readFileSync(ENGINE, 'utf8'), win, { filename: 'ixmaps-gl.js' });
const { terrainSpec, applyTerrain } = win.__ixmapsGlInternals;
const spec = o => JSON.parse(JSON.stringify(terrainSpec(o)));

const fakeMap = ids => {
  const layers = ids.map(id => ({ id, type: /label/.test(id) ? 'symbol' : 'fill' })), sources = {};
  const m = { terrain: null, sets: 0, order: () => layers.map(l => l.id), layer: id => layers.find(l => l.id === id),
    getTerrain: () => m.terrain, setTerrain(t) { m.terrain = t; m.sets++; },
    getSource: id => sources[id], addSource(id, s) { sources[id] = s; }, getLayer: id => layers.find(l => l.id === id),
    addLayer(l, before) { const i = layers.findIndex(x => x.id === before); layers.splice(i < 0 ? layers.length : i, 0, l); },
    removeLayer(id) { layers.splice(layers.findIndex(l => l.id === id), 1); },
    setPaintProperty(id, k, v) { m.getLayer(id).paint[k] = v; }, getStyle: () => ({ layers }) };
  return m;
};

test('terrain and hillshade values: true is the default, a number the strength, false or nothing is off', () => {
  assert.deepEqual(spec({}), { exaggeration: 0, hillshade: 0 });
  assert.deepEqual(spec({ terrain: true }), { exaggeration: 1.5, hillshade: 0.45 });
  assert.deepEqual(spec({ terrain: 'true', hillshade: false }), { exaggeration: 1.5, hillshade: 0 });
  assert.deepEqual(spec({ terrain: '2', hillshade: 0.3 }), { exaggeration: 2, hillshade: 0.3 });
  assert.deepEqual(spec({ terrain: 'false' }), { exaggeration: 0, hillshade: 0 });
  assert.deepEqual(spec({ hillshade: true }), { exaggeration: 0, hillshade: 0.45 });
});

test('terrain on, changed and off: the hillshade lies below the labels and the themes', () => {
  const map = fakeMap(['land', 'ixmaps-raster-basemap', 'ixmaps-pmt:zones', 'label']);
  applyTerrain(map, { terrain: true });
  assert.equal(map.terrain.exaggeration, 1.5);
  assert.deepEqual(map.order(), ['land', 'ixmaps-raster-basemap', 'ixmaps-hillshade', 'ixmaps-pmt:zones', 'label']);
  applyTerrain(map, { terrain: true });
  assert.equal(map.sets, 1);                          // unchanged: not set again
  applyTerrain(map, { terrain: 2, hillshade: 0.2 });
  assert.equal(map.terrain.exaggeration, 2);
  assert.equal(map.layer('ixmaps-hillshade').paint['hillshade-exaggeration'], 0.2);
  const before = map.sets, frame = win.frame;         // a changed shading is draped again, by setting the terrain
  frame();
  assert.equal(map.sets, before + 2);
  win.frame = null; frame();
  assert.equal(win.frame, frame);                     // and on the next frames, while MapLibre fades to the value
  assert.equal(map.terrain.exaggeration, 2);
  applyTerrain(map, { terrain: false });
  assert.equal(map.terrain, null);
  assert.equal(map.layer('ixmaps-hillshade'), undefined);
});

test('a terrain the page set itself stays', () => {
  const map = fakeMap(['land']);
  map.terrain = { source: 'mine', exaggeration: 1 };
  applyTerrain(map, {});
  assert.equal(map.terrain.source, 'mine');
});
