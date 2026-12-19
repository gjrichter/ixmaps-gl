// .binding({depth}) / .binding({height}) and the depth style keys (ixmaps-gl only): which binding wins, the scale
// (0 = drawn as unbound), the z per record (unit, sign, non-numeric → sea level) and style.depthoffset, which lifts
// every deck layer of a theme by a model matrix (not under the globe).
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
const P = win.__ixmapsGlInternals.LayerRuntime.prototype;
const rt = (binding, style = {}, features = []) => ({ name: 't', binding, style, features, flags: new Set(['DOT']) });

test('depth spec: depth (sign -1) wins over height (sign +1); none bound → null', () => {
  assert.equal(P._depthSpec.call(rt({})), null);
  assert.deepEqual({ ...P._depthSpec.call(rt({ height: 'alt' })) }, { field: 'alt', sign: 1 });
  assert.deepEqual({ ...P._depthSpec.call(rt({ depth: 'dep', height: 'alt' })) }, { field: 'dep', sign: -1 });
});

test('depthscale: unset or invalid 1, 0 allowed (drawn as unbound), negative → 1', () => {
  const s = st => P._depthScale.call(rt({}, st));
  assert.equal(s({}), 1);
  assert.equal(s({ depthscale: 0 }), 0);
  assert.equal(s({ depthscale: '2.5' }), 2.5);
  assert.equal(s({ depthscale: -3 }), 1);
  assert.equal(s({ depthscale: 'x' }), 1);
});

test('depthoffset: in depthunit (km default, "m"), 0 / unset / invalid → 0', () => {
  const o = st => P._depthOffset.call(rt({}, st));
  assert.equal(o({}), 0);
  assert.equal(o({ depthoffset: 2500 }), 2500000);
  assert.equal(o({ depthoffset: '300', depthunit: 'm' }), 300);
  assert.equal(o({ depthoffset: 'x' }), 0);
});

test('depth z: signed metres per feature geometry; a non-numeric value is sea level (0), never NaN', () => {
  const g1 = { type: 'Point', coordinates: [16, 39] }, g2 = { type: 'Point', coordinates: [15, 38] };
  const r = rt({ depth: 'd' }, {}, [{ geometry: g1, properties: { d: '12.5' } }, { geometry: g2, properties: { d: '' } }]);
  const z = P._depthZ.call(r, P._depthSpec.call(r));
  assert.equal(z.get(g1), -12500);
  assert.equal(z.get(g2), 0);
  const zm = P._depthZ.call(Object.assign(r, { style: { depthunit: 'm' } }), { field: 'd', sign: 1 });
  assert.equal(zm.get(g1), 12.5);
});

test('buildDeckLayers: depthoffset clones every layer with a z-translating model matrix; not under the globe', () => {
  const layer = id => ({ id, props: {}, clone(p) { return Object.assign(layer(id), { props: p }); } });
  const r = Object.assign(rt({}, { depthoffset: 10 }), { flags: new Set(['FEATURE']),
    _buildDeckLayersDispatch: () => [layer('a'), layer('b')] });
  for (const k of ['_depthSpec', '_depthScale', '_depthOffset', '_depthSupported', '_withDepth']) r[k] = P[k];
  const out = P.buildDeckLayers.call(r, 6, [0, 0, 1, 1]);
  assert.equal(out.length, 2);
  for (const l of out) assert.deepEqual([...l.props.modelMatrix], [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 10000, 1]);
  const globe = P.buildDeckLayers.call(r, 6, [0, 0, 1, 1], 6, [12, 42]);
  assert.equal(globe[0].props.modelMatrix, undefined);
});
