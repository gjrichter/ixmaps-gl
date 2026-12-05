// the DECLUTTER flag on USER charts: declutterBoxes moves overlapping screen boxes apart, leaves clear ones alone
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ENGINE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'ixmaps-gl.js');
const win = { document: undefined, console };
win.window = win; win.self = win; win.globalThis = win;
vm.runInNewContext(fs.readFileSync(ENGINE, 'utf8'), win, { filename: 'ixmaps-gl.js' });
const G = win.__ixmapsGlInternals;
const box = (x, y) => ({ x, y, l: -20, t: -60, r: 20, b: 30 });   // a 40 × 90 px chart standing on its point
const overlap = (a, da, b, db) => {
  const A = [a.x + da[0] + a.l, a.y + da[1] + a.t, a.x + da[0] + a.r, a.y + da[1] + a.b];
  const B = [b.x + db[0] + b.l, b.y + db[1] + b.t, b.x + db[0] + b.r, b.y + db[1] + b.b];
  return Math.min(A[2], B[2]) > Math.max(A[0], B[0]) && Math.min(A[3], B[3]) > Math.max(A[1], B[1]);
};

test('declutterOn: only the DECLUTTER type flag turns it on', () => {
  assert.equal(G.declutterOn(new Set(['CHART', 'USER', 'DECLUTTER'])), true);
  assert.equal(G.declutterOn(new Set(['CHART', 'USER'])), false);
  assert.equal(G.declutterOn(undefined), false);
});

test('declutterBoxes: clear boxes stay, overlapping ones part, order does not matter', () => {
  const clear = [box(0, 0), box(200, 0), box(0, 300)];
  assert.deepEqual(JSON.parse(JSON.stringify(G.declutterBoxes(clear))), [[0, 0], [0, 0], [0, 0]]);
  const pile = [box(100, 100), box(110, 105), box(95, 98), box(300, 300)];
  const d = G.declutterBoxes(pile);
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) assert.equal(overlap(pile[i], d[i], pile[j], d[j]), false, `${i}/${j} part`);
  assert.deepEqual(Array.from(d[3]), [0, 0], 'a far box does not move');
  // identical positions: still separated, deterministically
  const same = [box(50, 50), box(50, 50)], s = G.declutterBoxes(same), s2 = G.declutterBoxes(same);
  assert.equal(overlap(same[0], s[0], same[1], s[1]), false);
  assert.deepEqual(JSON.parse(JSON.stringify(s)), JSON.parse(JSON.stringify(s2)));
});
