// style.dynamicscalepow: the exponent of the dynamic object scaling (a map option in flat) set on one theme.
// LayerRuntime.mapOptions merges it over the map's options for that theme only, and objectZoomFactor reads it.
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
const { objectZoomFactor, LayerRuntime } = win.__ixmapsGlInternals;

test('style.dynamicscalepow replaces the map\'s exponent for that theme only', () => {
  const desc = Object.getOwnPropertyDescriptor(LayerRuntime.prototype, 'mapOptions');
  const mapOptions = { objectscaling: 'dynamic', normalSizeScale: '200000', dynamicScalePow: '3' };
  const themeWith = style => { const rt = { style, _mapOptions: mapOptions }; return desc.get.call(rt); };
  // no key (or an unusable one): the map's own options, the very same object
  assert.equal(themeWith({}), mapOptions);
  assert.equal(themeWith({ dynamicscalepow: 'x' }), mapOptions);
  // the theme's exponent wins, the other options are kept and the map's options stay untouched
  const own = themeWith({ dynamicscalepow: 1.5 });
  assert.equal(own.dynamicScalePow, 1.5);
  assert.equal(own.normalSizeScale, '200000');
  assert.equal(mapOptions.dynamicScalePow, '3');
  // a smaller exponent follows the zoom more steeply: 3 zoom steps below the reference are 2^(-3/1.5) = 1/4 against 2^(-3/3) = 1/2
  const zoomRef = 10.9;
  const steep = objectZoomFactor(zoomRef - 3, own) / objectZoomFactor(zoomRef, own);
  const gentle = objectZoomFactor(zoomRef - 3, mapOptions) / objectZoomFactor(zoomRef, mapOptions);
  assert.ok(Math.abs(steep - 0.25) < 1e-9 && Math.abs(gentle - 0.5) < 1e-9, steep + ' ' + gentle);
});
