// CHART|VECTOR|TREE flow trees (flowTreeSegments / flowTreeKeepBiggest), the twin lanes and bows of opposite flows
// (flowTreeMarkTwins / flowLaneOffset / flowBowControl) and the dash spec of the flow dashes (flowDashSpec).
// They are pure functions of points and sizes, so they are tested here without a map.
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
const { flowTreeSegments, flowTreeKeepBiggest, flowTreeMarkTwins, flowLaneOffset, flowBowControl, flowBowAt, flowDashSpec } = win.__ixmapsGlInternals;

// a hub at the origin, a middle origin M (5, 2) and a far origin F (10, 0): the straight line F -> hub is
// shorter than F -> M -> hub, so alpha 1 (a shortest-path star) gives F its own line to the hub, while
// alpha 0 attaches F to the nearest point of the tree, which is M.
const item = (lng, lat) => ({ p1: [lng, lat], p2: [0, 0], nSize: 1 });
const items = () => [item(5, 2), item(10, 0)];
const farSeg = segs => segs.find(s => Math.abs(s.a[0] - 10) < 1e-6);
const endsAtHub = s => Math.abs(s.b[0]) < 1e-6 && Math.abs(s.b[1]) < 1e-6;

test('flow tree: alpha 1 is a star, alpha 0 merges the far origin into the middle one', () => {
  assert.ok(endsAtHub(farSeg(flowTreeSegments(items(), 1, 1))), 'alpha 1: F runs straight to the hub');
  assert.ok(!endsAtHub(farSeg(flowTreeSegments(items(), 0, 1))), 'alpha 0: F attaches to the tree');
});

test('flow tree: far < 1 lowers alpha with distance, so the far origin merges although the middle one does not', () => {
  const segs = flowTreeSegments(items(), 1, 0);
  assert.ok(!endsAtHub(farSeg(segs)), 'far 0: the farthest origin uses alpha 0 and merges');
  const mid = segs.find(s => Math.abs(s.a[0] - 5) < 1e-6);
  assert.ok(endsAtHub(mid), 'the middle origin keeps most of its alpha and goes to the hub');
  assert.ok(endsAtHub(farSeg(flowTreeSegments(items(), 1, 1))), 'far 1: the same alpha for all origins');
  assert.ok(endsAtHub(farSeg(flowTreeSegments(items(), 1))), 'far omitted behaves like 1');
});

test('flow tree: cumulative sizes still add up toward the hub', () => {
  const segs = flowTreeSegments(items(), 0, 1);
  const into = segs.filter(endsAtHub).reduce((t, s) => t + s.cum, 0);
  assert.equal(into, 2);
});

test('flow tree: maxcharts keeps the biggest segments as a connected tree with their true sizes', () => {
  // a chain: A (2,0) -> B (4,0) -> hub, plus C (0,3) straight to the hub; sizes 1, 2 and 10
  const its = [{ p1: [2, 0.001], p2: [0, 0], nSize: 1 }, { p1: [4, 0], p2: [0, 0], nSize: 2 }, { p1: [0.001, 3], p2: [0, 0], nSize: 10 }];
  const all = flowTreeSegments(its, 0, 1);
  assert.equal(all.length, 3);
  const kept = flowTreeKeepBiggest(all.slice(), 2);
  assert.equal(kept.length, 2);
  assert.deepEqual(Array.from(kept.map(s => s.cum).sort((a, b) => b - a)), [10, 3], 'the biggest cumulative sizes, true values (B carries A)');
  const endsAtHub = s => Math.abs(s.b[0]) < 1e-6 && Math.abs(s.b[1]) < 1e-6;
  assert.ok(kept.every(endsAtHub), 'both kept segments run into the hub, none is cut off');
  assert.equal(flowTreeKeepBiggest(all.slice(), 0).length, 3, 'maxcharts 0 or unset keeps all');
  assert.equal(flowTreeKeepBiggest(all.slice(), 5).length, 3, 'more than there are keeps all');
});

test('flow tree: equal sizes keep the segment nearer the hub', () => {
  // a single chain A -> B -> hub: both segments carry 1
  const chain = flowTreeSegments([{ p1: [10, 0.001], p2: [0, 0], nSize: 1 }, { p1: [5, 0], p2: [0, 0], nSize: 0.0000001 }], 0, 1);
  const kept = flowTreeKeepBiggest(chain.slice(), 1);
  assert.ok(Math.abs(kept[0].b[0]) < 1e-6, 'the kept one ends at the hub');
});

test('flow tree lanes: a segment has a twin when the opposite segment with the same end points exists', () => {
  // A (0,0) <-> B (1,0) as two one-origin trees, and C (2,2) -> A alone
  const mk = (a, b) => ({ a, b, cum: 1 });
  const segs = flowTreeMarkTwins([mk([0, 0], [1, 0]), mk([1, 0], [0, 0]), mk([2, 2], [0, 0])]);
  assert.deepEqual(Array.from(segs.map(s => s.twin)), [true, true, false]);
});

test('flow tree lanes: twins are shifted to the right of their direction, half a width apart each', () => {
  const o = flowLaneOffset(10, 0, 4);         // east: right is south (y down)
  assert.ok(Math.abs(o[0]) < 1e-9 && Math.abs(o[1] - 2.5) < 1e-9, 'half the width plus half a pixel');
  const back = flowLaneOffset(-10, 0, 4);     // west: right is north
  assert.ok(Math.abs(back[1] + 2.5) < 1e-9, 'the opposite direction goes the opposite way');
  assert.deepEqual(Array.from(flowLaneOffset(0, 0, 4)), [0, 0], 'a point has no direction');
});

test('flow tree twinbow: the bow sags to the right of the direction, by bow * length but at least a stroke', () => {
  const a = [0, 0], b = [100, 0];                       // east: right is south (y down)
  const c = flowBowControl(a, b, 0.08, 4);
  const mid = flowBowAt(a, c, b, 0.5).p;
  assert.ok(Math.abs(mid[0] - 50) < 1e-9 && Math.abs(mid[1] - 8) < 1e-9, 'the sag is 8% of the 100 px chord');
  assert.ok(Math.abs(flowBowAt(a, c, b, 0).p[0]) < 1e-9 && Math.abs(flowBowAt(a, c, b, 1).p[0] - 100) < 1e-9, 'it runs from a to b');
  const back = flowBowAt(b, flowBowControl(b, a, 0.08, 4), a, 0.5).p;
  assert.ok(Math.abs(back[1] + 8) < 1e-9, 'the opposite direction bows to the opposite side');
  const thick = flowBowAt(a, flowBowControl(a, b, 0.01, 20), b, 0.5).p;
  assert.ok(Math.abs(thick[1] - 10.5) < 1e-9, 'never less than half the stroke width plus half a pixel');
  const shortSeg = flowBowAt([0, 0], flowBowControl([0, 0], [10, 0], 0.01, 40), [10, 0], 0.5).p;
  assert.ok(Math.abs(shortSeg[1] - 3) < 1e-9, 'at most 30% of the chord');
});

test('flow dash: dashlength / dashgap in stroke widths or in px, null when the style names none', () => {
  assert.equal(flowDashSpec({}, 1, 10), null, 'no keys: the caller draws its default');
  assert.deepEqual(Array.from(flowDashSpec({ dashlength: 2.5, dashgap: 1.5 }, 1, 10)), [25, 15], 'stroke widths');
  assert.deepEqual(Array.from(flowDashSpec({ dashlength: 2.5 }, 1, 10)), [25, 15], 'a missing gap is 1.5 widths');
  assert.deepEqual(Array.from(flowDashSpec({ dashlength: 2.5, dashgap: 1.5 }, 1, 1)), [8, 6], 'at least 8 and 6 px');
  assert.deepEqual(Array.from(flowDashSpec({ dashlength: 20, dashgap: 4, dashunits: 'px' }, 1.5, 10)), [30, 6], 'px at the object scale');
  assert.deepEqual(Array.from(flowDashSpec({ dashgap: 8, dashunits: 'px' }, 1, 10)), [50, 8], 'a missing dash is flat\'s 50');
});
