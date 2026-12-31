import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// FEATURE themes over line shapes: a line is painted in its class color, whatever the linecolor (the OSM speed
// limits map: FEATURES|CATEGORICAL|LINES with linecolor "none" drew no street at all).

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'ixmaps-gl.js');
const win = { console: { info() {}, warn() {}, log() {}, error() {} }, location: { search: '' },
  document: { styleSheets: [], createElement: () => ({}), head: { appendChild() {} } } };
win.window = win; win.globalThis = win;
vm.runInNewContext(fs.readFileSync(ENGINE, 'utf8'), win, { filename: 'ixmaps-gl.js' });
const G = win.__ixmapsGlInternals;
G.setDeckLayerClassesForTests({ GeoJsonLayer: class { constructor(props) { this.props = props; } } });

const LINE = [[12, 41], [12.1, 41.1]], RING = [[[12, 41], [12.1, 41], [12.1, 41.1], [12, 41]]];
const feature = (type, coordinates, k) => ({ type: 'Feature', geometry: { type, coordinates }, properties: { k } });
const line = feature('LineString', LINE, 'a'), multi = feature('MultiLineString', [LINE], 'b'), polygon = feature('Polygon', RING, 'a');
const props = (type, style = {}) => new G.LayerRuntime(G.normalizeTheme({ layer: 'L', binding: { geo: 'geometry', value: 'k' },
  style: { type, colorscheme: ['#ff0000', '#0000ff'], values: ['a', 'b'], ...style } }),
{ type: 'FeatureCollection', features: [line, multi, polygon] }, {})._buildFeaturesLayers(12, [-180, -85, 180, 85]).at(-1).props;
const color = (p, f) => [...(typeof p.getLineColor === 'function' ? p.getLineColor(f) : p.getLineColor)];

test('FEATURE|CATEGORICAL: lines in their category color, also with linecolor "none"', () => {
  for (const linecolor of [undefined, 'none', ['none'], 'black']) {
    const p = props('FEATURE|CATEGORICAL', { linecolor });
    assert.deepEqual(color(p, line), [255, 0, 0, 255], String(linecolor));
    assert.deepEqual(color(p, multi), [0, 0, 255, 255], String(linecolor));
  }
});

test('polygons keep their fill and the linecolor as outline', () => {
  const p = props('FEATURE|CATEGORICAL', { linecolor: 'black' });
  assert.equal(p.filled, true);
  assert.deepEqual(color(p, polygon).slice(0, 3), [0, 0, 0]);
  assert.equal(props('FEATURE|CATEGORICAL', { linecolor: 'none' }).stroked, false);
});

test('LINES: polygons are line shapes too — no fill, stroked in their category color', () => {
  const p = props('FEATURES|CATEGORICAL|LINES', { linecolor: ['none'] });
  assert.deepEqual([p.filled, p.stroked], [false, true]);
  assert.deepEqual(color(p, polygon), [255, 0, 0, 255]);
});

test('a value without a class keeps the plain linecolor', () => {
  assert.equal(color(props('FEATURES|CATEGORICAL|LINES', { linecolor: ['none'] }), feature('LineString', LINE, ''))[3], 0);
});
