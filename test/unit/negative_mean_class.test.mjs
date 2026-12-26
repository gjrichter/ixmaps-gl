// A grid cell with a zero or negative total takes the color of its own class. The class used to be read back from the cell's
// one-hot counts as their largest entry: with a mean of -1 the empty classes (0) won and the item got the FIRST class color.
// The meteostat temperature labels: cells of several stations around -1 °C had the halo of the -60…-20 class.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'ixmaps-gl.js');
const win = { console: { info() {}, warn() {}, log() {}, error() {} }, location: { search: '' },
  document: { styleSheets: [], createElement: () => ({ getContext: () => null, style: {} }), head: { appendChild() {} } } };
win.window = win; win.globalThis = win;
vm.runInNewContext(fs.readFileSync(ENGINE, 'utf8'), win, { filename: 'ixmaps-gl.js' });
const G = win.__ixmapsGlInternals;
G.setDeckLayerClassesForTests({ TextLayer: class { constructor(p) { this.props = p; this.id = p.id; } } });

const COLORS = ['#313695', '#4575b4', '#74add1', '#abd9e9', '#e0f3f8', '#fee090', '#fdae61', '#f46d43', '#d73027', '#a50026'];
const RANGES = [-60, -20, -10, -5, 0, 5, 10, 15, 20, 30, 70];
const hex = rgb => '#' + Array.from(rgb).slice(0, 3).map(c => c.toString(16).padStart(2, '0')).join('');

// the stations' values, one array per place → { label text: halo color }
function halos(places) {
  const features = places.flatMap((values, i) => values.map(t => ({ type: 'Feature',
    geometry: { type: 'Point', coordinates: [-60 + i * 20, 45] }, properties: { t } })));
  const rt = new G.LayerRuntime(G.normalizeTheme({ layer: 'g', binding: { value: 't', position: 'geometry' },
    style: { type: 'CHART|LABEL|GRIDSIZE|AGGREGATE|RECT|MEAN|RELOCATE|VALUES|FIXSIZE|NOLEGEND|TEXTONLY',
      colorscheme: COLORS, ranges: RANGES, gridwidthpx: '40', valuedecimals: '1' } }), { type: 'FeatureCollection', features }, {});
  const out = {};
  for (const l of rt.buildDeckLayers(4, [-180, -85, 180, 85]).flat(Infinity)) {
    if (!l || !String(l.id).startsWith('ix-label-halo-')) continue;
    for (const d of l.props.data) out[d.text.trim()] = hex(l.props.getColor(d));
  }
  return out;
}

test('cells of several records: a negative or zero mean has its own class color', () => {
  const got = halos([[-30, -20.4], [-9, -7], [-1.5, -0.5], [-1, 1], [2, 4], [11, 13]]);
  assert.deepEqual(got, { '-25.2': COLORS[0], '-8.0': COLORS[2], '-1.0': COLORS[3], '0': COLORS[3], '3.0': COLORS[4], '12.0': COLORS[6] });
});

test('a cell of one record and a cell of several with the same value have the same color', () => {
  for (const v of [-8, -1, 3, 12]) assert.deepEqual(halos([[v]]), halos([[v - 1, v + 1]]), `value ${v}`);
});
