import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// A page's color function that crashes is reported with its own error: the console called it "neither a colorscheme
// function nor a color list", which hid the cause.

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'ixmaps-gl.js');
const warnings = [];
const win = { console: { info() {}, warn(...args) { warnings.push(args); }, log() {}, error() {} }, location: { search: '' },
  document: { styleSheets: [], createElement: () => ({}), head: { appendChild() {} } } };
win.window = win; win.globalThis = win;
vm.runInNewContext(fs.readFileSync(ENGINE, 'utf8'), win, { filename: 'ixmaps-gl.js' });
const colors = (scheme, labels = ['a', 'b']) => Array.from(win.__ixmapsGlInternals.resolveClassColors(scheme, labels), c => [...c]);
const FALLBACK = [[230, 25, 75], [60, 180, 75]];
beforeEach(() => { warnings.length = 0; });

test('a function that throws: its name and error, and the error object for the line', () => {
  win.ixmaps.colorScheme_bad = t => { t.colorScheme[0] = '#000000'; t.noSuchList.length; };
  assert.deepEqual(colors('ixmaps.colorScheme_bad'), FALLBACK);
  assert.equal(warnings.length, 1);
  assert.match(warnings[0][0], /colorscheme function "ixmaps\.colorScheme_bad" threw "TypeError: .*length/);
  assert.equal(warnings[0][1].name, 'TypeError');
});

test('a function text that cannot be read: the syntax error', () => {
  assert.deepEqual(colors('function(t) { t.colorScheme[0] = ; }'), FALLBACK);
  assert.equal(warnings.length, 1);
  assert.match(warnings[0][0], /cannot be read: "SyntaxError/);
});

test('a name that does not exist keeps the message', () => {
  assert.deepEqual(colors('ixmaps.noSuchFunction'), FALLBACK);
  assert.match(warnings[0][0], /neither a colorscheme function nor a color list/);
});

test('working functions and color lists do not warn', () => {
  win.ixmaps.colorScheme_good = t => { t.colorScheme[0] = '#010203'; t.colorScheme[1] = '#040506'; };
  assert.deepEqual(colors('ixmaps.colorScheme_good'), [[1, 2, 3], [4, 5, 6]]);
  assert.deepEqual(colors('#010203,#040506'), [[1, 2, 3], [4, 5, 6]]);
  assert.deepEqual(colors('rgb(1,2,3)|#040506'), [[1, 2, 3], [4, 5, 6]]);
  assert.deepEqual(warnings, []);
});
