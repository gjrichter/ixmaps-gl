// CHART|BAR|COLUMN|3D (gl only): each bar of the flat bar layout drawn as a deck.gl ColumnLayer column.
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
const { isColumnBars, flatBarLayout, LayerRuntime, setDeckLayerClassesForTests, objectZoomFactor } = win.__ixmapsGlInternals;
const flagsOf = t => { const f = new Set(t.split('|')); Object.defineProperty(f, 'typeString', { value: t }); return f; };

test('columns: only BAR with both COLUMN and 3D', () => {
  assert.equal(isColumnBars(flagsOf('CHART|BAR|COLUMN|3D')), true);
  assert.equal(isColumnBars(flagsOf('CHART|BAR|COLUMN|3D|SQUARE|SIZE')), true);
  assert.equal(isColumnBars(flagsOf('CHART|BAR|COLUMN')), false, 'COLUMN alone stays a plain bar');
  assert.equal(isColumnBars(flagsOf('CHART|BAR|3D')), false, '3D alone stays a plain bar');
  assert.equal(isColumnBars(flagsOf('CHART|PIE|COLUMN|3D')), false, 'only bar charts');
  assert.equal(isColumnBars(flagsOf('CHART|SYMBOL|BAR|COLUMN|3D')), false);
});

test('columns: one column per bar, the height the bar length in metres at the zoom, the footprint by SQUARE', () => {
  let made = null;
  setDeckLayerClassesForTests({ ColumnLayer: class { constructor(p) { made = p; } } });
  const t = 'CHART|BAR|COLUMN|3D|SQUARE';
  const layout = flatBarLayout([40, 10], t, { themeMin: 0, themeMax: 40, maxSize: 40, sizeField: false, measure: (x, f) => x.length * f });
  const charts = [{ c: [-66, 18], layout, properties: { value: 40 } }];
  const rt = Object.create(LayerRuntime.prototype);
  rt.flags = flagsOf(t); rt.style = {}; rt.name = 'cols';
  rt.classRgb = i => [i * 10, 0, 0];
  const unit = 1, liveZoom = 10;
  const out = rt._columnLayersFrom(charts, { unit, liveZoom, alphaOfClass: () => 1, num: v => Number(v) });
  assert.equal(out.length, 1);
  assert.equal(made.id, 'ix-bar-columns-cols');
  assert.equal(made.data.length, 2, 'a column per bar');
  const ref = rt._columnRefZoom;
  const mpp = 40075016.686 * Math.cos(18 * Math.PI / 180) / (512 * Math.pow(2, ref));
  const longest = layout.bars.reduce((a, b) => Math.max(a, b.len), 0);
  assert.ok(Math.abs(Math.max(...made.data.map(d => d.height)) - longest * objectZoomFactor(ref, {}) * mpp) < 1e-6, 'height = bar length · object scale · metres per px, both at the reference zoom');
  // the live zoom does not change the metres: a native, world-fixed column
  rt._columnLayersFrom(charts, { unit, liveZoom: 14, alphaOfClass: () => 1, num: v => Number(v) });
  assert.ok(Math.abs(Math.max(...made.data.map(d => d.height)) - longest * objectZoomFactor(ref, {}) * mpp) < 1e-6, 'same height at another live zoom');
  assert.ok(made.data[0].height > made.data[1].height, '40 is taller than 10');
  assert.equal(made.diskResolution, 4, 'SQUARE: a four-vertex footprint');
  assert.equal(made.extruded, true);
  assert.equal(made.data[0].properties.value, 40, 'the picked column carries its item\'s tooltip properties');
});
