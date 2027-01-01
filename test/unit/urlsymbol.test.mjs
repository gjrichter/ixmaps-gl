// A symbol FILE (.svg/.png/.jpeg) in `symbols` is flat's <image> symbol: the
// plain (non-SEQUENCE) CHART|SYMBOL resolves it to a URL, never folds it to
// 'circle' like an unknown shape name.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'ixmaps-gl.js');
const win = { console: { info() {}, warn() {}, log() {}, error() {} }, location: { search: '' },
  document: { styleSheets: [], createElement: () => ({}), head: { appendChild() {} } } };
win.window = win; win.globalThis = win;
vm.runInNewContext(fs.readFileSync(ENGINE, 'utf8'), win, { filename: 'ixmaps-gl.js' });
const { LayerRuntime } = win.__ixmapsGlInternals;
const rt = style => Object.assign(Object.create(LayerRuntime.prototype), { style });

test('_urlSymbolOf: svg/png/jpeg files (query/hash allowed), not shape names', () => {
  const r = rt({});
  assert.equal(r._urlSymbolOf(' https://x/y/car.svg '), 'https://x/y/car.svg');
  assert.equal(r._urlSymbolOf('a.PNG?v=2'), 'a.PNG?v=2');
  assert.equal(r._urlSymbolOf('a.jpeg#x'), 'a.jpeg#x');
  assert.equal(r._urlSymbolOf('square'), null);
  assert.equal(r._urlSymbolOf(undefined), null);
});

test('_resolveSymbolUrl: per class, the last entry repeating (no symbolfield)', () => {
  const r = rt({ symbols: ['a.svg', 'square'] });
  assert.equal(r._resolveSymbolUrl({ cat: 0 }), 'a.svg');
  assert.equal(r._resolveSymbolUrl({ cat: 1 }), null);
  assert.equal(r._resolveSymbolUrl({ cat: 5 }), null);
  assert.equal(rt({ symbols: ['a.svg'] })._resolveSymbolUrl({ cat: 3 }), 'a.svg');
  assert.equal(rt({})._resolveSymbolUrl({ cat: 0 }), null);
});

test('_resolveSymbolUrl: symbolfield/symbolvalues picks the file by record value', () => {
  const r = rt({ symbolfield: 'k', symbolvalues: ['bus', 'car'], symbols: ['bus.svg', 'car.png'] });
  assert.equal(r._resolveSymbolUrl({ raw: { k: 'car' } }), 'car.png');
  assert.equal(r._resolveSymbolUrl({ raw: { k: 'bus' } }), 'bus.svg');
  assert.equal(r._resolveSymbolUrl({ raw: { k: 'tram' } }), null);
});

test('_urlSymbolOf: a data: image URI is a symbol file (fetch reads it on file:// pages), other data: is not', () => {
  const r = rt({});
  assert.equal(r._urlSymbolOf('data:image/svg+xml,%3Csvg%2F%3E'), 'data:image/svg+xml,%3Csvg%2F%3E');
  assert.equal(r._urlSymbolOf('data:image/png;base64,AAAA'), 'data:image/png;base64,AAAA');
  assert.equal(r._urlSymbolOf('data:text/html,<b>x</b>'), null);
  assert.equal(rt({ symbols: ['data:image/svg+xml,x'] })._resolveSymbolUrl({ cat: 0 }), 'data:image/svg+xml,x');
});

test('_urlSymbolIcon: until the symbol file is there its placeholder is fully transparent (it was a half-opaque blue pixel, drawn as violet squares)', () => {
  win.fetch = () => new Promise(() => {}); // the file never arrives
  const icon = rt({})._urlSymbolIcon('https://x/y/car.svg');
  assert.match(icon.id, /^seq-sym-pending:/);
  const png = Buffer.from(icon.url.split(',')[1], 'base64');
  assert.equal(png[25], 6); // RGBA
  const at = png.indexOf('IDAT');
  const row = zlib.inflateSync(png.subarray(at + 4, at + 4 + png.readUInt32BE(at - 4)));
  assert.equal(row.length, 5); // filter byte + one pixel
  assert.equal(row[4], 0); // alpha
});
