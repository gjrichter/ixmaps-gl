// LABEL|TEXTONLY: a class color of "none" (or a fully transparent one) is no halo, as in flat, which strokes the text's
// background copy with the color as written (stroke:none). It used to fall back to a solid gray halo: "none" looked black.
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

// a cell of one record (-3) and a cell of two (mean 6) → the texts drawn, and { text: halo rgb }
function labels(colorscheme, ranges = [-60, 0, 70]) {
  const features = [[-3], [5, 7]].flatMap((v, i) => v.map(t => ({ type: 'Feature',
    geometry: { type: 'Point', coordinates: [i * 20, 45] }, properties: { t } })));
  const rt = new G.LayerRuntime(G.normalizeTheme({ layer: 'g', binding: { value: 't', position: 'geometry' },
    style: { type: 'CHART|LABEL|GRIDSIZE|AGGREGATE|RECT|MEAN|RELOCATE|VALUES|FIXSIZE|NOLEGEND|TEXTONLY', colorscheme, ranges, gridwidthpx: '40', valuedecimals: '0' } }),
  { type: 'FeatureCollection', features }, {});
  const texts = [], halo = {};
  for (const l of rt.buildDeckLayers(4, [-180, -85, 180, 85]).flat(Infinity).filter(Boolean)) {
    for (const d of l.props.data) {
      if (l.id.startsWith('ix-label-halo-')) halo[d.text.trim()] = Array.from(l.props.getColor(d)).slice(0, 3).join(',');
      else texts.push(d.text.trim());
    }
  }
  return { texts: texts.sort(), halo };
}

for (const cs of [['none'], ['none', 'none'], 'none', ['transparent', 'transparent'], ['rgba(255,255,255,0)', '#ff000000']]) {
  test(`colorscheme ${JSON.stringify(cs)}: the texts without a halo`, () => {
    assert.deepEqual(labels(cs), { texts: ['-3', '6'], halo: {} });
  });
}

test('a "none" class has no halo, the other class keeps its own', () => {
  assert.deepEqual(labels(['none', '#ff0000']), { texts: ['-3', '6'], halo: { 6: '255,0,0' } });
  assert.deepEqual(labels(['#0000ff', 'none']), { texts: ['-3', '6'], halo: { '-3': '0,0,255' } });
});

test('ordinary colors keep their halos', () => {
  assert.deepEqual(labels(['#0000ff', '#ff0000']).halo, { '-3': '0,0,255', 6: '255,0,0' });
});
