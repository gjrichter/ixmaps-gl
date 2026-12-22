// Engine behaviors found porting ports/Piemonte/Piemonte_Rifiuti_2014_OnePage_rc2019 from flat (2026-12):
// style keys written as strings that the engine reads as numbers (a theme's "fadenegative": "0.5" fell back to
// 0.1, the negative arrows almost transparent). The live parts of that port — embedMap's legend buttons, the
// chart type menu, type changes and the SVG map's base layers — are checked by ../legacy.mjs.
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

test('typeStyleNumbers: the keys read as numbers are typed when a theme writes them as strings', () => {
  const keys = ['fadenegative', 'fadevaluepow', 'minvaluesize', 'minvaluevalue', 'treebias', 'treebiasfar',
    'dopacitymin', 'field100min', 'gapsize', 'dashcount', 'labelscale'];
  const style = Object.fromEntries(keys.map((k, i) => [k, String(0.5 + i)]));
  G.typeStyleNumbers(style);
  keys.forEach((k, i) => assert.equal(style[k], 0.5 + i, k));
});

test('typeStyleNumbers: valuedecimals stays as written (flat tells "0" from 0)', () => {
  const style = G.typeStyleNumbers({ valuedecimals: '0', fadenegative: 'auto' });
  assert.equal(style.valuedecimals, '0');
  assert.equal(style.fadenegative, 'auto', 'a non-numeric string is kept');
});
