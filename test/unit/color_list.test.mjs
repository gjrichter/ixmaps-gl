import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// A single color written as a list of one, textcolor: ["#ffffff"] (project JSON, theme editor), is that color — it was
// read as no color at all and drawn in the gray fallback.

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'ixmaps-gl.js');
const win = { console: { info() {}, warn() {}, log() {}, error() {} }, location: { search: '' },
  document: { styleSheets: [], createElement: () => ({}), head: { appendChild() {} } } };
win.window = win; win.globalThis = win;
vm.runInNewContext(fs.readFileSync(ENGINE, 'utf8'), win, { filename: 'ixmaps-gl.js' });
const G = win.__ixmapsGlInternals;
const theme = style => G.normalizeTheme({ layer: 'L', binding: { geo: 'geometry', value: 'k' }, style: { type: 'CHART|SYMBOL', ...style } });
const KEYS = ['textcolor', 'valuecolor', 'bordercolor', 'boxcolor', 'nodatacolor'];

test('a list of one color is the color', () => {
  for (const k of KEYS) assert.equal(theme({ [k]: ['#ffffff'] }).style[k], '#ffffff', k);
});

test('a plain color stays, and the page\'s own style object is not changed', () => {
  const style = { type: 'CHART|SYMBOL', textcolor: ['#ffffff'], valuecolor: 'red' };
  const out = G.normalizeTheme({ layer: 'L', binding: { geo: 'geometry', value: 'k' }, style });
  assert.equal(out.style.valuecolor, 'red');
  assert.deepEqual(style.textcolor, ['#ffffff']);
});

test('real lists stay lists', () => {
  const s = theme({ colorscheme: ['#ff0000'], linecolor: ['none'] }).style;
  assert.equal(s.colorscheme.length, 1);
  assert.ok(Array.isArray(s.linecolor));
});

test('a runtime style change is read the same way', () => {
  const rt = new G.LayerRuntime(theme({ textcolor: '#000000' }), { type: 'FeatureCollection', features: [] }, {});
  rt.setStyle({ textcolor: ['#ffffff'] });
  assert.equal(rt.style.textcolor, '#ffffff');
});
