import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// The value texts of a chart are drawn over the basemap's 3D buildings like the chart itself: with the depth test on,
// the buildings cut the digits (seen on SEQUENCE charts from zoom 14 on).

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'ixmaps-gl.js');
const ctx2d = () => new Proxy({ measureText: t => ({ width: 6 * String(t).length }), getImageData: () => ({ data: [] }) },
  { get: (t, k) => (k in t ? t[k] : () => ({ addColorStop() {} })), set: () => true });
const win = { console: { info() {}, warn() {}, log() {}, error() {} }, location: { search: '' },
  document: { styleSheets: [], createElement: () => ({ getContext: ctx2d, toDataURL: () => 'data:,', style: {} }), head: { appendChild() {} } } };
win.window = win; win.globalThis = win;
vm.runInNewContext(fs.readFileSync(ENGINE, 'utf8'), win, { filename: 'ixmaps-gl.js' });
const G = win.__ixmapsGlInternals;
class Layer { constructor(p) { this.props = p; this.id = p.id; } clone(p) { return new this.constructor({ ...this.props, ...p }); } }
class TextLayer extends Layer {}
G.setDeckLayerClassesForTests({ TextLayer, IconLayer: class extends Layer {}, NoPickIconLayer: class extends Layer {}, ScatterplotLayer: class extends Layer {}, GeoJsonLayer: class extends Layer {} });

const rows = [...Array(12).fill('A'), ...Array(5).fill('B')];
const texts = type => new G.LayerRuntime(G.normalizeTheme({ layer: 'g', binding: { value: 'k', position: 'geometry' },
  style: { type, colorscheme: ['#ff0000', '#0000ff'], values: ['A', 'B'], gridwidthpx: '40', scale: 3 } }),
{ type: 'FeatureCollection', features: rows.map(k => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [12, 42] }, properties: { k } })) }, {})
  .buildDeckLayers(14, [11, 41, 13, 43]).flat(Infinity).filter(l => l instanceof TextLayer);

for (const type of ['CHART|SYMBOL|SEQUENCE|STAR|SIZE|VALUES|CATEGORICAL|AGGREGATE|SUM', 'CHART|SYMBOL|SEQUENCE|SIZE|VALUES|CATEGORICAL|AGGREGATE|SUM', 'CHART|BUBBLE|CATEGORICAL|AGGREGATE|SUM|VALUES']) {
  test(`${type}: no value text is depth tested`, () => {
    const layers = texts(type);
    assert.ok(layers.length > 0 && layers.some(l => l.props.data.length), 'draws values');
    for (const l of layers) assert.equal(l.props.parameters && l.props.parameters.depthCompare, 'always', l.id);
  });
}
