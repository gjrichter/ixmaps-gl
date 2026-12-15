// Chart placement on FEATURE layers, flat's aggregation grid origin,
// aggregation by scale (px / meters / field), DIFFERENCE on the cell sums,
// and the chart/feature/box scale gates — against flat's own rules and
// values read from flat.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

test('MULTIGRID / MULTIFIX: items at one position in rows of gridx (7) going up; UP: columns (flat, MUDE page)', () => {
  const at = (x, y) => ({ geometry: { type: 'Point', coordinates: [x, y] } });
  const items = Array.from({ length: 30 }, () => at(13.07, 43.14)).concat([at(13.5, 43.0)]);
  const step = 2 * 10 * 1;
  const cell = (o, i) => plain(o.offset.get(items[i]).map(v => Math.round(v / step) || 0));
  // measured on flat (zoom 9, 187 items at Camerino): x = (k % 7) · step, y = −⌊k / 7⌋ · step
  const g = G.multiQuadOffsets(items, 10, 1, 0, 'grid');
  assert.deepEqual([0, 1, 6, 7, 8, 14, 29].map(i => cell(g, i)),
    [[0, 0], [1, 0], [6, 0], [0, -1], [1, -1], [0, -2], [1, -4]], 'rows of 7, going up');
  assert.deepEqual(cell(G.multiQuadOffsets(items, 10, 1, 5, 'grid'), 7), [2, -1], 'gridx sets the row length');
  const up = G.multiQuadOffsets(items, 10, 1, 0, 'gridUp');
  assert.deepEqual([0, 1, 6, 7, 8].map(i => cell(up, i)), [[0, 0], [0, -1], [0, -6], [1, 0], [1, -1]], 'UP: columns of 7 (flat source, maptheme.js 18627)');
  assert.deepEqual(plain(g.extent.get(items[0]).map(v => Math.round(v / step) || 0)), [0, -4, 6, 0], 'the BOX encloses the whole grid');
  assert.equal(g.index.get(items[30]), 0, 'another position starts again');
  assert.deepEqual(cell(G.multiQuadOffsets(items, 10, 1, 0), 3), [1, 0], 'without grid: MULTIQUAD as before');
});

test('freezeOnPan (flat\'s map option): true / "true" holds the layers during a zoom gesture', () => {
  assert.equal(G.freezeOnPanOn({ freezeOnPan: true }), true);
  assert.equal(G.freezeOnPanOn({ freezeonpan: ' True ' }), true);
  assert.equal(G.freezeOnPanOn({ freezeOnPan: false }), false);
  assert.equal(G.freezeOnPanOn({ freezeOnPan: 'false' }), false);
  assert.equal(G.freezeOnPanOn({}), false);
  assert.equal(G.freezeOnPanOn(undefined), false);
});

test('liftedPosition: anchors get the terrain elevation as z; unknown elevation is 0; a 3D position is left alone', () => {
  const elev = (lng, lat) => (lng === 1 ? 100 : lng === 2 ? null : 5);
  const f = G.liftedPosition(d => d.c, elev);
  assert.deepEqual(Array.from(f({ c: [1, 7] })), [1, 7, 100]);
  assert.deepEqual(Array.from(f({ c: [2, 7] })), [2, 7, 0]);
  assert.deepEqual(Array.from(f({ c: [3, 7, 42] })), [3, 7, 42]);
  assert.equal(f({ c: null }), null);
});

test('backToFront: nearer to the viewer = lower on the SCREEN = later; a tie keeps its order', () => {
  const pts = [{ n: 's', y: 100 }, { n: 'n', y: 0 }, { n: 'm', y: 50 }, { n: 't', y: 50 }];
  assert.deepEqual(G.backToFront(pts).map(p => p.n), ['n', 'm', 't', 's']);
});

test('stackTiers: a position goes above every EARLIER position it overlaps (flat draws position after position)', () => {
  const box = (key, x0, y0, x1, y1) => ({ key, rect: [x0, y0, x1, y1] });
  const t = G.stackTiers([box('a', 0, 0, 100, 100), box('b', 50, 50, 150, 150), box('c', 120, 120, 200, 200),
    box('d', 500, 500, 600, 600), box('e', 90, 90, 130, 130)]);
  assert.deepEqual([...t].map(([k, v]) => k + v), ['a0', 'b1', 'c2', 'd0', 'e3'], 'b over a, c over b, d apart, e over a, b and c');
  assert.equal(G.stackTiers([box('a', 0, 0, 10, 10), box('b', 10, 0, 20, 10)]).get('b'), 0, 'touching is not overlapping');
  assert.equal(G.stackTiers([box('a', 0, 0, 1000, 1000), box('b', 900, 900, 1100, 1100)]).get('b'), 1, 'across the 256 px hash cells');
  const chain = Array.from({ length: 10 }, (_, i) => box('k' + i, 0, 0, 10, 10));
  assert.equal(Math.max(...G.stackTiers(chain, 4).values()), 3, 'capped: the rest draws in the last tier');
});

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'ixmaps-gl.js');
const win = { console: { info() {}, warn() {}, log() {}, error() {} }, location: { search: '' },
  document: { styleSheets: [], createElement: () => ({}), head: { appendChild() {} } } };
win.window = win; win.globalThis = win;
vm.runInNewContext(fs.readFileSync(ENGINE, 'utf8'), win, { filename: 'ixmaps-gl.js' });
const G = win.__ixmapsGlInternals;
const flags = (...f) => new Set(f);
const plain = v => JSON.parse(JSON.stringify(v));
const near = (a, b, msg, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${msg}: ${a} vs ${b}`);

// a FEATURE runtime stand-in: joinChartPositions reads name, flags, binding.id, features
const featureRt = (name, id, features) => ({ name, flags: flags('FEATURE'), binding: { id }, features });
const pt = (props, lng, lat) => ({ type: 'Feature', properties: props, geometry: { type: 'Point', coordinates: [lng, lat] } });
const poly = (props, ring) => ({ type: 'Feature', properties: props, geometry: { type: 'Polygon', coordinates: [ring] } });
const square = [[10, 44], [12, 44], [12, 46], [10, 46], [10, 44]];

test('placement: the first shape of an id stays (a point has no area), as flat — the comuni sit on their urban centroid', () => {
  const rts = [featureRt('L', 'PRO_COM', [pt({ PRO_COM: 1001 }, 7.7686, 45.36343)]), featureRt('L', 'PRO_COM', [poly({ PRO_COM: 1001 }, square)])];
  const spec = { name: 'L', flags: flags('CHART'), binding: { lookup: 'k' }, style: {} };
  const fc = G.joinChartPositions(spec, { rows: [{ k: '1001', v: 1 }] }, rts);
  assert.deepEqual(plain(fc.features.map(f => f.geometry.coordinates)), [[7.7686, 45.36343]], 'measured on flat: distance 0 to the point');
});

test('placement: a polygon is placed at flat\'s shape center, the vertex mean in Mercator', () => {
  const c = G.flatShapeCenter({ type: 'Polygon', coordinates: [square] });
  near(c[0], (10 + 12 + 12 + 10 + 10) / 5, 'lon: vertex mean');
  const merc = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360));
  const my = (merc(44) * 3 + merc(46) * 2) / 5;
  near(c[1], (2 * Math.atan(Math.exp(my)) - Math.PI / 2) * 180 / Math.PI, 'lat: mean in Mercator');
});

test('placement: the lookup key is padded to lookupdigits and read as a number with lookuptonumber; records without a shape are left out', () => {
  const rts = [featureRt('L', 'PRO_COM', [pt({ PRO_COM: 1001 }, 7, 45)])];
  const spec = style => ({ name: 'L', flags: flags('CHART'), binding: { lookup: 'k' }, style });
  const rows = { rows: [{ k: '1001' }, { k: '9999' }] };
  assert.equal(G.joinChartPositions(spec({ lookupdigits: '6', lookuptonumber: true }), rows, rts).features.length, 1, '"001001" → 1001');
  assert.equal(G.joinChartPositions(spec({ lookupdigits: '6' }), rows, rts).features.length, 0, '"001001" is not 1001');
  assert.equal(G.flatLookupKey('ab', { lookuptoupper: 'true' }), 'AB');
});

test('placement: a theme on "a|b" is placed on each layer; a DIFFERENCE theme only on the last (flat empties the earlier layers\' values)', () => {
  const rts = [featureRt('a', 'id', [pt({ id: 'x' }, 1, 1)]), featureRt('b', 'id', [pt({ id: 'x' }, 2, 2)])];
  const rows = { rows: [{ k: 'x' }] };
  const both = G.joinChartPositions({ name: 'a|b', flags: flags('CHART'), binding: { lookup: 'k' }, style: {} }, rows, rts);
  assert.deepEqual(plain(both.features.map(f => f.geometry.coordinates)), [[1, 1], [2, 2]]);
  const last = G.joinChartPositions({ name: 'a|b', flags: flags('CHART', 'DIFFERENCE'), binding: { lookup: 'k' }, style: {} }, rows, rts);
  assert.deepEqual(plain(last.features.map(f => f.geometry.coordinates)), [[2, 2]]);
});

test('grid: flat\'s origin — the equator and lon -50.8192 (flat\'s map x = 1355.178 + 26.667·lon)', () => {
  const z = 5.2768;
  const world = 512 * Math.pow(2, z);
  const ox = (-50.81917438040 + 180) / 360 * world, oy = world / 2;
  const s = G.snapToAggregationGrid(ox + 37.4, oy - 12.2, 25, flags('RECT'), z);
  near(s.x, ox + 25, 'x rounds to origin + n·cell', 1e-6);
  near(s.y, oy - 0, 'y rounds to the equator + n·cell', 1e-6);
});

test('aggregation scale: the last matching bracket wins; a field name groups by that field, "0" is no grid', () => {
  const agg = ['1:1', 'PROCOM.1', '1:10000', '50px', '1:2000000', '25px', '1:7000000', 'REGIONE.1'];
  const at = flatZoom => G.resolveAggregationPx(agg, G.flatToMapLibreZoom(flatZoom), null, 0);
  assert.deepEqual([at(6.28).px, at(6.28).field], [25, null], 'flat zoom 6.28 = 1:5.7M → 25px (flat)');
  assert.deepEqual([at(5.8).field, at(5.8).matched], ['REGIONE.1', true], 'flat zoom 5.8 = 1:7.9M → REGIONE.1 (flat)');
  const small = ['1:1', '0', '1:10000', '50px'];
  assert.equal(G.resolveAggregationPx(small, G.flatToMapLibreZoom(15), null, 0).px, 50, '1:13 517 is above 1:10 000 → 50px');
  assert.equal(G.resolveAggregationPx(small, G.flatToMapLibreZoom(16), null, 0).px, 0, '1:6 758 → "0", no grid');
  assert.equal(G.resolveAggregationPx(null, 8, null, 0).matched, false);
});

test('aggregation by field: one cell per value, at the members\' mean position; DIFFERENCE|RELATIVE on the cell sums', () => {
  const f = (region, lng, s1, s2) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [lng, 45] }, properties: { value: 0, series: [s1, s2], raw: { REG: region } } });
  const fl = flags('AGGREGATE', 'DIFFERENCE', 'RELATIVE');
  const post = (v, v100, series) => (series ? G.cellAggregatedValues({ sums: series, counts: [1, 1] }, fl, {})[0] : v);
  const cells = G.aggregateOnGrid([f('A', 9, 100, 110), f('A', 11, 300, 270), f('B', 12, 50, 50)], 6, null, fl, post, 'REG');
  const a = cells.find(c => c.properties.point_count === 2);
  near(a.geometry.coordinates[0], 10, 'mean lng');
  near(a.properties.value, 100 / 400 * (380 - 400), '(Σv2 − Σv1) in % of Σv1 = −5');
  assert.equal(cells.length, 2);
});

test('scale gates: chartupper / chartlower (flat: hidden above upper, at or below lower), layerupper as their stand-in', () => {
  const ml = flatZoom => G.flatToMapLibreZoom(flatZoom);
  // flat zoom 6.28 ≈ 1:5.7M, 10 = 1:432 533, 12 = 1:108 133
  assert.equal(G.chartHiddenByScale({ chartupper: '1:500000' }, ml(6.28)), true);
  assert.equal(G.chartHiddenByScale({ chartupper: '1:500000' }, ml(10)), false);
  assert.equal(G.chartHiddenByScale({ chartlower: '1:150000' }, ml(12)), true);
  assert.equal(G.chartHiddenByScale({ chartlower: '1:150000' }, ml(10)), false);
  assert.equal(G.chartHiddenByScale({ layerupper: '1:500000' }, ml(6.28)), true);
  assert.equal(G.featuresHiddenByScale({ featureupper: '1:150000' }, ml(12)), false);
  assert.equal(G.boxHiddenByScale({ boxupper: '1:200000' }, ml(10)), true);
});

test('range classes: rangecentervalue makes the range symmetric around it (flat: 2 classes split at −0.45 for ±15.45)', () => {
  const values = [-15.1205, 15.4465];
  const parts = G.flatRangeParts(values, -15.1205, 15.4465, 2, flags(), 0);
  near(parts[0].min, -15.4465, 'symmetric min', 1e-3);
  near(parts[0].max, -0.4465, 'flat\'s split', 1e-3);
});

test('shadow gate: style.shadow true, at most maxshadow (1000) shapes, within shadowupper / shadowlower — as flat', () => {
  const ml = flatZoom => G.flatToMapLibreZoom(flatZoom);
  assert.equal(G.flatShadowOn({ shadow: true }, 21, ml(6.28)), true);
  assert.equal(G.flatShadowOn({ shadow: 'true' }, 21, ml(6.28)), true);
  assert.equal(G.flatShadowOn({}, 21, ml(6.28)), false);
  assert.equal(G.flatShadowOn({ shadow: true }, 1001, ml(6.28)), false, 'flat: nToDraw > nMaxShadowCharts');
  assert.equal(G.flatShadowOn({ shadow: true, maxshadow: 5000 }, 1001, ml(6.28)), true);
  assert.equal(G.flatShadowOn({ shadow: true, shadowupper: '1:1000000' }, 21, ml(6.28)), false, '1:5.7M is above 1:1M');
  assert.equal(G.flatShadowOn({ shadow: true, shadowlower: '1:1000000' }, 21, ml(12)), false, '1:108 133 is below 1:1M');
});

test('glow gate: glowupper / glowlower (flat: the halo at scales <= glowupper and >= glowlower, both inclusive)', () => {
  const ml = flatZoom => G.flatToMapLibreZoom(flatZoom);
  // flat zoom 10 = 1:432 533, 12 = 1:108 133, 13 = 1:54 067
  assert.equal(G.glowHiddenByScale({}, ml(13)), false, 'no gate: always');
  assert.equal(G.glowHiddenByScale({ glowlower: '1:100000' }, ml(12)), false, '1:108 133 >= 1:100 000: glow');
  assert.equal(G.glowHiddenByScale({ glowlower: '1:100000' }, ml(13)), true, '1:54 067 < 1:100 000: no glow');
  assert.equal(G.glowHiddenByScale({ glowupper: '1:200000' }, ml(10)), true, '1:432 533 > 1:200 000: no glow');
  assert.equal(G.glowHiddenByScale({ glowupper: '1:200000' }, ml(12)), false);
});

test('CHART|LABEL routes to the symbol chart pipeline (flat: the BUBBLE/SQUARE/LABEL branch)', () => {
  assert.equal(G.isSymbolChart(flags('CHART', 'LABEL', 'VALUES', 'TEXTONLY')), true);
  assert.equal(G.isSymbolChart(flags('CHART', 'SYMBOL')), true);
  assert.equal(G.isSymbolChart(flags('CHART', 'USER')), true);
  assert.equal(G.isSymbolChart(flags('LABEL')), false, 'CHART is required');
  assert.equal(G.isSymbolChart(flags('CHART', 'PIE')), false);
});

test('chart position: align / offsetx / offsety, as measured on flat (the chart group moved by -ptNull)', () => {
  const off = (style, g) => plain(G.flatChartAlignOffset(style, g));
  // flat's bbox radii include the stroke
  const nearPair = (a, b, msg) => { near(a[0], b[0], msg + ' x', 0.15); near(a[1], b[1], msg + ' y', 0.15); };
  const u = 14.357; // flat's normalX(1) on screen at the test view (nDynamicObjectScale)
  // TEXTONLY label (concessioni_demaniali "2left"): +2r, flat's translate 54.23 units x 0.718
  nearPair(off({ align: '2left' }, { unit: u, half: 10, orig: 10 }), [20, 0], 'TEXTONLY 2left');
  // BUBBLE r = 119.04: ptNull.y left by the branch is r + 5 units
  const bub = r => ({ unit: u, half: r, orig: r + 5 * u });
  nearPair(off({ align: 'left' }, bub(119.04)), [190.72, 0], 'BUBBLE left (flat 190.72)');
  nearPair(off({ align: '2left' }, bub(119.04)), [309.76, 0], 'BUBBLE 2left (flat 309.76)');
  nearPair(off({ offsetx: 10 }, bub(119.04)), [-143.57, 0], 'BUBBLE offsetx 10 (flat -143.57)');
  nearPair(off({ offsety: 5 }, bub(119.04)), [0, 71.79], 'BUBBLE offsety 5 (flat 71.79)');
  nearPair(off({ align: '2left', offsetx: 10, offsety: 5 }, bub(119.04)), [309.76, 71.79], 'align overrides offsetx, keeps offsety');
  // SYMBOL: h is the normal radius (15 units), the offsets scale with r / chart size
  const sym = r => ({ unit: u, half: 15 * u, orig: r + 5 * u, symbolScale: r / (30 * u) });
  nearPair(off({ align: '2left' }, sym(118.4)), [405.55, 0], 'SYMBOL 2left (flat 405.55)');
  nearPair(off({ align: '23right' }, sym(119.04)), [-143.57, 0], 'SYMBOL 23right (flat -143.57)');
  nearPair(off({ offsetx: 10, offsety: 5 }, sym(119.04)), [-39.68, 19.84], 'SYMBOL offsets (flat -39.68, 19.84)');
  nearPair(off({ align: 'above' }, bub(10)), [0, -(10 + 5 * u)], 'above: moved up');
  assert.deepEqual(off({}, bub(10)), [0, 0]);
  assert.equal(G.flatChartBranch(flags('CHART', 'SYMBOL')), 'symbol');
  const bubbleFlags = flags('CHART', 'BUBBLE', 'SYMBOL'); Object.defineProperty(bubbleFlags, 'typeString', { value: 'CHART|BUBBLE' });
  assert.equal(G.flatChartBranch(bubbleFlags), 'bubble');
  assert.equal(G.flatChartBranch(flags('CHART', 'LABEL', 'TEXTONLY')), 'bubble');
});

test('flat chart colors: ColorScheme.getDerivateColor / ChartColors.textColor (colorscheme.js 46-116)', () => {
  assert.deepEqual(plain(G.flatDerivateRgb([200, 100, 50], 0.7)), [140, 70, 35]);
  assert.deepEqual(plain(G.flatDerivateRgb([10, 100, 200], 1.5)), [135, 150, 255], 'brighten: channels lifted to 90 first, capped at 255');
  assert.deepEqual(plain(G.flatDerivateRgb([255, 10, 10], 3)), [255, 243, 243], 'a channel >= 250: factor max(0.9 f, 1.1) = 2.7');
  assert.deepEqual(plain(G.flatChartTextRgb([221, 221, 221])), [132, 132, 132], 'light: x 0.6');
  assert.deepEqual(plain(G.flatChartTextRgb([30, 60, 90])), [255, 255, 255], 'dark: x 3');
});

test('chart value text: valuefield value, flat grouping, unit with its leading space', () => {
  const st = { valuefield: 'canone', units: '€', valuedecimals: '0' };
  // read off flat: "339 296 €", "352 €"
  assert.equal(G.flatValueText({ canone: '339296' }, null, 1, st, flags()), '339 296 €');
  assert.equal(G.flatValueText({ canone: '352.4' }, null, 1, st, flags()), '352 €');
  assert.equal(G.flatValueText({ canone: '0.42' }, null, 1, st, flags()), '0 €', 'a string valuedecimals "0" is truthy in flat\'s `nValueDecimals || default`: 0 decimals (maptheme.js 1831 keeps the raw style value)');
  assert.equal(G.flatValueText({ canone: 'n.d.' }, null, 1, st, flags()), 'n.d.', 'a non-number prints as is');
  assert.equal(G.flatValueText({}, null, 1234, { units: '.km' }, flags()), '1 234.km', 'a unit starting with "." gets no space');
  assert.equal(G.flatValueText({}, null, 5, { units: 'abcdef' }, flags()), '5', 'units over 5 characters are left out');
  assert.equal(G.flatValueText({}, 'Rimini', 5, { valuefield: '$title$' }, flags()), 'Rimini');
  assert.equal(G.flatValueText({}, null, 3, {}, flags('SIGN')), '+3');
  assert.equal(G.flatValueText(null, null, 0, { valuedecimals: 2 }, flags()), '0', 'flat prints 0 as is');
  assert.equal(G.flatValueText(null, null, 2021, {}, flags(), { noBreaks: true }), '2021', 'NOBREAKS (years)');
  assert.equal(G.flatValueText(null, null, 0.5, {}, flags(), { maxValue: 1 }), '0.5');
  assert.equal(G.flatValueText(null, null, 1, {}, flags(), { maxValue: 1 }), '1.0', 'max value <= 1: one decimal');
  assert.equal(G.flatNoBreaks(1990, 2023), true);
  assert.equal(G.flatNoBreaks(Infinity, -Infinity), false, 'no numeric values (a text value field): breaks');
});

test('CATEGORICAL bubble VALUES: the size value when size is bound to a field (flat)', () => {
  const binding = { value: 'type', size: 'canone' };
  const v = G.resolveAggregateValue(binding, flags('CHART', 'BUBBLE', 'CATEGORICAL'), { type: 'TURISTICO', canone: '40850' });
  assert.equal(v, 40850);
  assert.equal(G.flatValueText({ type: 'TURISTICO', canone: '40850' }, null, v, { units: '€' }, flags('CATEGORICAL')), '40 850 €');
});

test('CATEGORICAL VALUES with valuefield = the categorical field: the class name, also for an aggregated part', () => {
  const st = { valuefield: 'type', units: '€' }, binding = { value: 'type', size: 'canone' }, f = flags('CHART', 'BUBBLE', 'CATEGORICAL', 'AGGREGATE');
  const labels = ['TURISTICO RICREATIVO', 'VARIO'];
  assert.equal(G.flatValueText({ type: 'VARIO', canone: '120' }, null, 120, st, f), 'VARIO', 'a record prints its own valuefield value');
  const rec = G.categoryValueRecord(st, binding, f, labels, 1);
  assert.equal(G.flatValueText(rec, null, 4200, st, f), 'VARIO', 'an aggregated part prints its class name');
  assert.equal(G.categoryValueRecord({}, binding, f, labels, 1), null, 'no valuefield: the value');
  assert.equal(G.categoryValueRecord({ valuefield: 'canone' }, binding, f, labels, 1), null, 'another valuefield: not the class');
  assert.equal(G.flatValueText(null, null, 4200, {}, f), '4 200');
});

test('marked legend classes on a group (flat isolate): only the marked parts, own size, at the center', () => {
  const counts = [6, 3, 1];
  const full = G.computeBubblePackLayout(counts, 64);
  const iso = G.isolatedBubblePackLayout(counts, 64, new Set([1]));
  assert.deepEqual(plain(iso.present.map(p => p.i)), [1], 'the other categories are hidden');
  near(iso.radii[0], full.radii[1], 'the marked part keeps its size');
  near(iso.fitScale, full.fitScale, 'and the group scale');
  assert.deepEqual(plain(iso.offsets), [{ x: 0, y: 0 }], 'at the group center');
  const two = G.isolatedBubblePackLayout(counts, 64, new Set([2, 0]));
  assert.deepEqual(plain(two.present.map(p => p.i)), [0, 2], 'biggest first, the smaller on top');
  assert.equal(G.isolatedBubblePackLayout([6, 0, 1], 64, new Set([1])), null, 'no marked category in the group');
});

test('SEQUENCE|STAR layout, as measured on flat (PNRR regions, Lombardia, radius / object scale)', () => {
  // flat chart_reg: normalsizevalue 2e9, SIZEP2, max radius 15 units; parts in units of the object scale
  // M1..M6 from flat's radii / object scale (14.63, 29.01, 20.41, 26.06, 15.21, 17.27): v = 2e9 · (r / 15)²
  const counts = [14.63, 29.01, 20.41, 26.06, 15.21, 17.27].map(r => 2e9 * (r / 15) ** 2);
  const f = flags('CHART', 'SYMBOL', 'SEQUENCE', 'STAR', 'SORT', 'DOWN', 'SIZEP2', 'CATEGORICAL', 'AGGREGATE');
  const radiusOf = v => 15 * Math.sqrt(v / 2e9);
  const parts = G.sequenceLayout(counts, f, radiusOf, { maxRadius: 15 });
  assert.deepEqual(plain(parts.map(p => p.i)), [1, 3, 2, 5, 4, 0], 'SORT DOWN: biggest first, it is the center');
  assert.deepEqual([parts[0].x, parts[0].y], [0, 0]);
  near(parts[0].r, 29.01, 'center radius (flat 9.04 / 0.3116)', 0.05);
  // the next part touches the center at the half angle it spans: flat (15.1, 8.1) / 0.3116
  near(parts[1].x, 48.5, 'first satellite x', 0.3);
  near(parts[1].y, 26.0, 'first satellite y', 0.3);
  near(Math.hypot(parts[1].x, parts[1].y), parts[0].r + parts[1].r, 'tangent');
  const ex = G.sequenceLayout(counts, new Set([...f, 'EXPAND']), radiusOf, { maxRadius: 15 });
  near(Math.hypot(ex[1].x, ex[1].y), 1.5 * (ex[0].r + ex[1].r), 'EXPAND: 1.5 × the distance');
  const noStar = G.sequenceLayout([0, 2, 1], flags('SEQUENCE'), v => v, {});
  // flat without STAR, HORZ or CENTER piles the parts: measured on flat's CATEGORICAL|AGGREGATE|SEQUENCE cells (181 of 183
  // displaced symbols are exactly vertical), each part centered on the top edge of the one before
  assert.deepEqual(plain(noStar), [{ i: 1, v: 2, r: 2, x: 0, y: 0 }, { i: 2, v: 1, r: 1, x: 0, y: -2 }], 'no layout flag: a pile, zero parts left out');
  const centered = G.sequenceLayout([0, 2, 1], flags('SEQUENCE', 'CENTER'), v => v, {});
  assert.deepEqual(plain(centered), [{ i: 1, v: 2, r: 2, x: 0, y: 0 }, { i: 2, v: 1, r: 1, x: 0, y: 0 }], 'CENTER: all on the center');
  const horz = G.sequenceLayout([1, 2], flags('SEQUENCE', 'HORZ'), v => v, {});
  assert.deepEqual(plain(horz.map(p => p.x)), [1, 4], 'HORZ: side by side');
});

test('SEQUENCE|RANDOM and BASE layouts, as measured on flat (three parts of radius 5.7 / 11.3 / 15, max radius 15)', () => {
  const counts = [5.7, 11.3, 15], radiusOf = v => v;
  // RANDOM: on a circle, 360/n apart from angle 0, a part's distance its radius; flat's px: part 1 at (-5.6, 9.8), part 2 at (-7.5, -13)
  const rnd = G.sequenceLayout(counts, flags('SEQUENCE', 'RANDOM'), radiusOf, { maxRadius: 15 });
  near(rnd[0].x, 5.7, 'part 0 x', 0.05); near(rnd[0].y, 0, 'part 0 y', 0.05);
  near(rnd[1].x, -5.65, 'part 1 x', 0.1); near(rnd[1].y, 9.79, 'part 1 y', 0.1);
  near(rnd[2].x, -7.5, 'part 2 x', 0.1); near(rnd[2].y, -12.99, 'part 2 y', 0.1);
  // EXPAND 1.5x and EXPANDMAX 2x the radius, never beyond the biggest radius (flat: part 0 at 8.5 / 11.4, the others at 15)
  const ex = G.sequenceLayout(counts, flags('SEQUENCE', 'RANDOM', 'EXPAND'), radiusOf, { maxRadius: 15 });
  near(Math.hypot(ex[0].x, ex[0].y), 8.55, 'EXPAND', 0.05); near(Math.hypot(ex[1].x, ex[1].y), 15, 'capped at the biggest radius', 0.05);
  const em = G.sequenceLayout(counts, flags('SEQUENCE', 'RANDOM', 'EXPANDMAX'), radiusOf, { maxRadius: 15 });
  near(Math.hypot(em[0].x, em[0].y), 11.4, 'EXPANDMAX', 0.05);
  // with STAR, RANDOM alone does nothing (flat: STAR|RANDOM = STAR); CENTER wins over both
  const starOnly = plain(G.sequenceLayout(counts, flags('SEQUENCE', 'STAR'), radiusOf, { maxRadius: 15 }));
  assert.deepEqual(plain(G.sequenceLayout(counts, flags('SEQUENCE', 'STAR', 'RANDOM'), radiusOf, { maxRadius: 15 })), starOnly);
  // STAR|SORT|RANDOM: the first part stays the center, the satellites start at the item's random angle (degrees):
  // flat measured the first satellite at (-11.5, 12.5), i.e. angle 91 + the 41.7 step, distance 5.7 + 11.3
  const rs = G.sequenceLayout(counts, flags('SEQUENCE', 'STAR', 'SORT', 'RANDOM'), radiusOf, { maxRadius: 15, rand: [91.2 / 360, 0.99, 0.99, 0.99] });
  assert.deepEqual([rs[0].i, rs[0].x, rs[0].y], [0, 0, 0]);
  near(rs[1].x, -11.5, 'satellite x', 0.15); near(rs[1].y, 12.5, 'satellite y', 0.15);
  assert.deepEqual(plain(G.sequenceLayout(counts, flags('SEQUENCE', 'RANDOM', 'CENTER'), radiusOf, { maxRadius: 15 }).map(p => [p.x, p.y])), [[0, 0], [0, 0], [0, 0]]);
  // SORT|RANDOM: flat shuffles the order and starts at a random angle per item; here the item's own fixed random numbers
  const a = G.sequenceRandom('9.1,45.3', 4), b = G.sequenceRandom('9.2,45.3', 4);
  assert.deepEqual(plain(a), plain(G.sequenceRandom('9.1,45.3', 4)), 'the same item draws the same');
  assert.notDeepEqual(plain(a), plain(b));
  const sr = key => G.sequenceLayout(counts, flags('SEQUENCE', 'SORT', 'RANDOM'), radiusOf, { maxRadius: 15, rand: G.sequenceRandom(key, 4) });
  assert.deepEqual(plain(sr('9.1,45.3')), plain(sr('9.1,45.3')));
  assert.deepEqual(plain(sr('9.1,45.3').map(p => p.i).sort()), [0, 1, 2], 'every part once');
  assert.deepEqual(plain(G.sequenceLayout(counts, flags('SEQUENCE', 'SORT', 'RANDOM'), radiusOf, { maxRadius: 15 })), plain(rnd), 'no item: unsorted, angle 0');
  assert.deepEqual(plain(G.sequenceLayout(counts, flags('SEQUENCE', 'SORT', 'UP', 'RANDOM'), radiusOf, { maxRadius: 15, rand: a }).map(p => p.i)), [0, 1, 2], 'UP sorts, no shuffle');
  // BASE lifts the pile by the running sum of the radii (flat: part 0 at -5.7, 1 at -22.7, 2 at -49), 1.25x with VALUES (-7.1, -26.9, -57)
  const base = G.sequenceLayout(counts, flags('SEQUENCE', 'BASE'), radiusOf, {});
  assert.deepEqual(plain(base.map(p => Math.round(p.y * 10) / 10)), [-5.7, -22.7, -49]);
  const bv = G.sequenceLayout(counts, flags('SEQUENCE', 'BASE', 'VALUES'), radiusOf, {});
  assert.deepEqual(plain(bv.map(p => Math.round(p.y * 10) / 10)), [-7.1, -26.9, -57]);
  // BOTTOM, TOP, CONE and BYMEAN / BYMEDIAN change nothing on flat's SYMBOL|SEQUENCE: the plain pile
  const pile = plain(G.sequenceLayout(counts, flags('SEQUENCE'), radiusOf, {}));
  for (const f of ['BOTTOM', 'TOP', 'CONE']) assert.deepEqual(plain(G.sequenceLayout(counts, flags('SEQUENCE', f), radiusOf, {})), pile, f);
  assert.deepEqual(plain(G.sequenceLayout(counts, flags('SEQUENCE', 'SORT', 'BYMEAN'), radiusOf, {})), pile, 'SORT|BYMEAN');
});

test('SEQUENCE|STAR|SORT|UP|EXPAND: the star radius is set by the FIRST part of the order only — a chart with a zero part stays on its center', () => {
  // flat maptheme.js 22301-22340: nStarRadius (0 per chart) is set at `i === 0`, a part of value 0 is skipped
  // before (22222); with UP every other part sits on the circle of radius nStarRadius · (1 + parts / 5) · 1.5,
  // which is 0 when the first (smallest) part of a CATEGORICAL AGGREGATE cell is a category it lacks
  const f = flags('CHART', 'SYMBOL', 'SEQUENCE', 'STAR', 'SORT', 'UP', 'EXPAND', 'CATEGORICAL', 'AGGREGATE');
  const radiusOf = v => 15 * Math.sqrt(v / 100);
  const opts = { maxRadius: 15, maxValue: 100, nParts: 3 };
  const single = G.sequenceLayout([0, 0, 25], f, radiusOf, opts);
  assert.deepEqual(plain(single.map(p => [p.x, p.y])), [[0, 0]], 'one part of three categories: on the center, not on the star circle');
  const withZero = G.sequenceLayout([0, 9, 25], f, radiusOf, opts);
  assert.deepEqual(plain(withZero.map(p => [p.x, p.y])), [[0, 0], [0, 0]], 'a zero first part: every part on the center');
  const full = G.sequenceLayout([4, 9, 25], f, radiusOf, opts);
  assert.ok(full.every(p => Math.hypot(p.x, p.y) > 0), 'all parts non-zero: every part on the star circle');
  near(Math.hypot(full[0].x, full[0].y), 0.5 * 15 * Math.sqrt(25 / 100) * (1 + 3 / 5) * 1.5, 'its distance: star radius · (1 + parts / 5) · EXPAND');
});

test('NOSIZE radius by flat\'s symbol sub-branch, as measured on the fire areas SIF chart', () => {
  const opts = { objectscaling: 'fixed' };
  const r = f => G.valueRadius(1, 10, { scale: 1, normalsizevalue: 1000 }, opts, flags('CHART', ...f), 1000);
  // flat: CHART|SYMBOL|NOSIZE r 60 units at normalX(1) 20 → 3 of the 15-unit normal radius
  near(r(['SYMBOL', 'NOSIZE']), 3, 'per-part ladder: nMaxRadius / 5');
  near(r(['SYMBOL', 'NOSIZE', 'SEQUENCE']), 10, 'SEQUENCE: normalX(chart size / 3)');
  near(r(['SYMBOL', 'NOSIZE', 'CATEGORICAL']), 15, 'CATEGORICAL without AGGREGATE ("symbol equals value"): the normal radius');
  near(r(['SYMBOL', 'NOSIZE', 'CATEGORICAL', 'AGGREGATE']), 3, 'CATEGORICAL|AGGREGATE takes the per-part ladder');
  near(r(['BUBBLE', 'NOSIZE']), 7.5, 'BUBBLE: half the normal radius');
});

test('SYMBOL without a size field: a fixed normal radius only in flat\'s "symbol equals value" branch, value-scaled elsewhere', () => {
  const opts = { objectscaling: 'fixed' };
  const r = (v, ...f) => G.valueRadius(v, 10, { scale: 1 }, opts, flags('CHART', 'SYMBOL', ...f), 100);
  near(r(25, 'CATEGORICAL'), 15, 'CATEGORICAL without AGGREGATE: the normal radius (maptheme.js 21612)');
  near(r(100, 'CATEGORICAL'), 15, 'whatever the value');
  near(r(25, 'CATEGORICAL', 'AGGREGATE'), 7.5, 'CATEGORICAL|AGGREGATE: the per-part ladder, by the value (sizepow 2)');
  near(r(25), 7.5, 'a plain symbol chart: by the value');
  near(r(25, 'LINEAR'), 3.75, 'LINEAR: proportional');
});

test('SYMBOL|CATEGORICAL with a bound size field is sized by the value, not the fixed normal radius (.binding({size}))', () => {
  const opts = { objectscaling: 'fixed' };
  const f = flags('CHART', 'SYMBOL', 'SIZE', 'CATEGORICAL');
  const r = (v, bound) => G.valueRadius(v, 10, { scale: 1, normalsizevalue: 100, sizepow: 1 }, opts, f, 100, bound);
  near(r(25, false), 15, 'no size field: the fixed normal radius');
  near(r(25, true), 3.75, 'a bound size field: value-scaled (25/100 · 15)');
  near(r(100, true), 15, 'normalsizevalue maps to the normal radius');
  assert.ok(r(25, true) < r(100, true), 'bigger value, bigger symbol');
});

test('_sizeBound: .binding({size}) counts, "$item$" and none do not, and setSizeField rebinds it live', () => {
  const rt = size => new G.LayerRuntime(G.normalizeTheme({ layer: 'L', binding: { position: 'a|b', value: 'v', size },
    style: { type: 'CHART|SYMBOL|SIZE|CATEGORICAL' } }),
  { type: 'FeatureCollection', features: [1, 2].map(v => pt({ v, s: v * 10 }, 11 + v / 10, 45)) }, {});
  assert.equal(rt('s')._sizeBound(), true);
  assert.equal(rt(undefined)._sizeBound(), false);
  assert.equal(rt('$item$')._sizeBound(), false);
  const live = rt('s');
  live.setSizeField(null);
  assert.equal(live._sizeBound(), false, 'unbinding at runtime falls back to the fixed radius');
});

test('GRIDSIZE: a classed symbol chart sized to its grid cell, a plain one-color grid stays a mesh', () => {
  const rt = (type, colorscheme) => new G.LayerRuntime(G.normalizeTheme({ layer: 'L', binding: { position: 'a|b', value: 'v' },
    style: { type, colorscheme, aggregationscale: ['1:1', '5px'] } }),
  { type: 'FeatureCollection', features: [1, 2, 3].map(v => pt({ v }, 11 + v / 10, 45)) }, {});
  const classed = rt('GLOW|CHART|SYMBOL|SIZE|VALUES|QUANTILE|AGGREGATE|RECT|MEAN|GRIDSIZE|GAP', ['9', '#56A651', '#794073', '3colors', '#DDA729']);
  assert.ok(!classed._isPlainGridMesh(), 'classes, VALUES, GLOW: drawn as a symbol chart');
  classed._clusterRadiusPx = 5; classed._clusterUsesFixedZoom = false;
  // fuel-price page on flat: 5 px cells, RECT|GAP → nGridSize 4.35 px, circle r 2.17 px
  near(classed._gridChartRadiusPx(7, 7), 5 / 1.15 / 2, 'r = cell / 1.15 / 2', 1e-9);
  near(classed._gridChartRadiusPx(7, 8), 2 * 5 / 1.15 / 2, 'scales with the live zoom like the cell', 1e-9);
  const plain = rt('CHART|SYMBOL|SIZE|QUANTILE|AGGREGATE|RECT|MEAN|GRIDSIZE', ['rgba(255,255,255,0.3)']);
  assert.ok(plain._isPlainGridMesh(), 'one color, no VALUES/GLOW: the uniform grid mesh (Germany/accidents companion grid)');
  assert.ok(rt('CHART|SYMBOL|AGGREGATE|RECT|GRIDSIZE', ['none'])._isPlainGridMesh(), 'colorscheme "none" (plot_curves grid)');
});

test('valuedecimals as flat reads it: the raw style value (a string "0" counts, a number 0 does not)', () => {
  assert.equal(G.explicitValueDecimals({ valuedecimals: '0' }), 0);
  assert.equal(G.explicitValueDecimals({ valuedecimals: 0 }), null, 'number 0: `||` default');
  assert.equal(G.explicitValueDecimals({}), null);
  assert.equal(G.explicitValueDecimals({ valuedecimals: '2' }), 2);
  // fire areas page: valuedecimals "0", units "ha" — flat prints 0.48 as "1 ha"
  assert.equal(G.flatValueText(null, null, 0.4803, { valuedecimals: '0', units: 'ha' }, flags()), '1 ha');
  assert.equal(G.legendDecimals({ valuedecimals: 0 }), 0, 'the legend tests "defined", not truthy (legend.js 610)');
  assert.equal(G.legendDecimals({}), 2);
  const st = G.normalizeTheme({ layer: 'x', style: { type: 'CHART|SYMBOL', valuedecimals: '0' } }).style;
  assert.equal(st.valuedecimals, '0', 'not typed: the raw string survives normalizeTheme');
});

test('SEQUENCE|RINGS layout, as measured on flat (NYC status: e-bikes | bikes | empty docks)', () => {
  // flat: max radius 300 units, nMax 117 (biggest field value), LINEAR;
  // 63 | 75 | 3 → circles r 161.5 (63), 353.8 (138), 361.5 (141)
  const radiusOf = v => 300 * v / 117;
  const rings = G.ringsLayout([63, 75, 3], radiusOf);
  assert.deepEqual(plain(rings.map(p => p.i)), [2, 1, 0], 'biggest ring first, the first part on top');
  assert.deepEqual(plain(rings.map(p => p.v)), [3, 75, 63], 'each part keeps its own value (the value text)');
  near(rings[0].r, 361.54, 'docks ring: the running total 141', 0.01);
  near(rings[1].r, 353.85, 'bikes ring: 138', 0.01);
  near(rings[2].r, 161.54, 'e-bikes ring: 63', 0.01);
  assert.ok(rings.every(p => p.x === 0 && p.y === 0), 'all on the center');
  // flat: 0 | 1 | 67 → no e-bikes circle; r 2.56 (1) and 174.36 (68)
  const noE = G.ringsLayout([0, 1, 67], radiusOf);
  assert.deepEqual(plain(noE.map(p => [p.i, p.c])), [[2, 68], [1, 1]], 'a zero part is left out and adds nothing');
});

test('SEQUENCE over several value fields (no CATEGORICAL/AGGREGATE): a part per field', () => {
  const spec = G.normalizeTheme({ layer: 'Station', binding: { lookup: 'station_id', value: 'e|b|d' },
    style: { type: 'GAUGE|CENTERVALUES|CHART|SYMBOL|SEQUENCE|CENTER|RINGS|LINEAR|SIZE|FAST|SUM|GAUGE',
      colorscheme: ['#ff0000', 'RGB(57,162,225)', 'none'], label: ['e-bikes', 'bikes', 'empty docks'] } });
  const rt = new G.LayerRuntime(spec, { type: 'FeatureCollection', features: [
    pt({ e: 63, b: 75, d: 3 }, 0, 0), pt({ e: 0, b: 1, d: 67 }, 1, 1), pt({ e: 'x', b: 117, d: 2 }, 2, 2)] }, {});
  assert.ok(rt._isMultiFieldSequence());
  assert.deepEqual(plain(rt.categoryDisplayLabels), ['e-bikes', 'bikes', 'empty docks'], 'the fields\' labels');
  assert.deepEqual([...rt._partNoFill], [2], 'colorscheme "none": the part is only its outline');
  assert.equal(rt._multiFieldPartMax, 117, 'flat\'s nMax: the biggest single field value');
  assert.deepEqual(plain(rt._featuresByCategory[0].map(f => f.properties.parts)), [[63, 75, 3], [0, 1, 67], [0, 117, 2]]);
  assert.deepEqual(plain(rt._featuresByCategory[0].map(f => f.properties.value)), [63, 0, 0], 'the draw order: the first field, as flat\'s chart value');
  const single = new G.LayerRuntime(G.normalizeTheme({ layer: 'S', binding: { value: 'e' }, style: { type: 'CHART|SYMBOL|SEQUENCE' } }),
    { type: 'FeatureCollection', features: [pt({ e: 1 }, 0, 0)] }, {});
  assert.ok(!single._isMultiFieldSequence(), 'one value field: not a per-field chart');
});

test('SEQUENCE on a field aggregation: the categories of one field value form one chart', () => {
  // two categories of one comune, each at the (float) mean of its own records
  const feats = [
    { geometry: { type: 'Point', coordinates: [12.4963655, 41.9027835] }, properties: { cat: 0, value: 5, point_count: 2, aggKey: 'f:058091' } },
    { geometry: { type: 'Point', coordinates: [12.4963655000001, 41.9027834999999] }, properties: { cat: 2, value: 7, point_count: 3, aggKey: 'f:058091' } },
    { geometry: { type: 'Point', coordinates: [12.4963655000001, 41.9027834999999] }, properties: { cat: 1, value: 1, aggKey: 'f:058032' } },
  ];
  const groups = G.groupCoLocated(feats, 9, null, 3, flags('CHART', 'SYMBOL', 'SEQUENCE', 'CATEGORICAL', 'AGGREGATE'));
  assert.equal(groups.length, 2, 'merged by the field value, not by position');
  const roma = groups.find(g => g.properties.counts[0] === 5);
  assert.deepEqual(plain(roma.properties.counts), [5, 0, 7]);
  assert.deepEqual(plain(roma.properties.recordCounts), [2, 0, 3]);
});

test('CHOROPLETH|DOMINANT|CATEGORICAL|AGGREGATE: a polygon takes the class of its biggest category sum (flat)', () => {
  const binding = { value: 'missione', size: 'importo' };
  const f = flags('CHOROPLETH', 'DOMINANT', 'CATEGORICAL', 'AGGREGATE', 'SUM', 'DOPACITYMAX');
  assert.equal(G.isAggregatedCategoricalChoropleth({ flags: f, binding }), true);
  assert.equal(G.isAggregatedCategoricalChoropleth({ flags: f, binding: { value: 'a|b' } }), false, 'multi-field DOMINANT is the other mode');
  const idx = new Map([['M1', 0], ['M2', 1], ['M3', 2]]);
  const rows = [{ missione: 'M1', importo: '10' }, { missione: 'M2', importo: '7' }, { missione: 'M2', importo: '8' }, { missione: 'M9', importo: '99' }];
  const agg = G.aggregatedCategoricalClass(rows, binding, f, idx, 3);
  assert.deepEqual(plain(agg.parts), [10, 15, 0], 'sum of the size field per category, unknown values left out');
  assert.equal(agg.index, 1);
  assert.equal(G.aggregatedCategoricalClass([{ missione: 'M1', importo: '0' }], binding, f, idx, 3), null, 'no part above 0: no item');
  // flat: dopacityscale · (v / max)^(1/dopacitypow), at most 0.9
  near(G.dominantDopacityAlpha({ dopacityscale: 0.5, dopacitypow: 3 }, f, 1e6, 8e9), 0.5 * Math.cbrt(1e6 / 8e9), 'DOPACITYMAX');
  assert.equal(G.dominantDopacityAlpha({ dopacityscale: 2 }, f, 8e9, 8e9), 0.9, 'capped');
});

test('MULTIQUAD: items at one position fill quads, then rows of gridx upward (flat, PNRR "details")', () => {
  const at = (x, y) => ({ geometry: { type: 'Point', coordinates: [x, y] } });
  const items = Array.from({ length: 405 }, () => at(12.49, 41.9)).concat([at(9.19, 45.46)]);
  // flat: r = 17.17 px, steps 37.8 px = 2 · r · rangescale 1.1
  const { offset, index, extent } = G.multiQuadOffsets(items, 17.17, 1.1, 20);
  const step = 2 * 17.17 * 1.1;
  const cell = i => plain(offset.get(items[i]).map(v => Math.round(v / step)));
  assert.deepEqual([cell(0), cell(1), cell(2), cell(3)], [[0, 0], [0, -1], [1, -1], [1, 0]], 'measured on flat: (0,0) (0,-1) (1,-1) (1,0)');
  assert.deepEqual(cell(4), [0, -2], 'the next quad starts on top');
  assert.deepEqual(cell(400), [0, -20], 'from 20 x 20 on: rows of gridx upward');
  assert.deepEqual(cell(404), [4, -20]);
  assert.equal(index.get(items[405]), 0, 'another position starts again');
  near(offset.get(items[3])[0], 37.774, 'step = 2 r rangescale', 0.01);
  // the BOX encloses the whole grid of a position: 20 columns, 21 rows up
  assert.deepEqual(plain(extent.get(items[0]).map(v => Math.round(v / step))), [0, -20, 19, 0], 'grid extent at the first item');
  assert.deepEqual(plain(extent.get(items[405])), [0, 0, 0, 0], 'a single item: no extent');
  assert.equal(extent.get(items[1]), undefined, 'only the first item of a position carries it');
});

test('pixelOffsetLngLat: pixel offsets as lng/lat in Web Mercator (512 px world)', () => {
  near(G.pixelOffsetLngLat([0, 0], [256, 0], 0)[0], 180, 'half the world at zoom 0', 1e-9);
  near(G.pixelOffsetLngLat([12.49, 41.9], [0, 0], 14)[1], 41.9, 'no offset: same latitude', 1e-9);
  const up = G.pixelOffsetLngLat([12.49, 41.9], [0, -1000], 14), down = G.pixelOffsetLngLat([12.49, 41.9], [0, 1000], 14);
  assert.ok(up[1] > 41.9 && down[1] < 41.9, 'y down on screen is south');
  // 1000 px at zoom 14 ≈ 1000 · 360 / (512 · 2^14) · cos(lat) degrees of latitude
  near(up[1] - 41.9, 1000 * 360 / (512 * 2 ** 14) * Math.cos(41.9 * Math.PI / 180), 'mercator scale', 2e-4);
});

test('FIXSIZE: one radius for every symbol, the normal radius / normalsizevalue (flat)', () => {
  const f = flags('CHART', 'SYMBOL', 'FIXSIZE', 'CATEGORICAL');
  const st = { scale: 0.1, normalsizevalue: 1 }, opts = { objectscaling: 'fixed' };
  assert.equal(G.valueRadius(5, 10, st, opts, f, 1), G.valueRadius(5e6, 10, st, opts, f, 1), 'independent of the value');
  near(G.valueRadius(5e6, 10, st, opts, f, 1), 1.5, 'normal radius 15 · scale 0.1');
  const plot = flags('CHART', 'SYMBOL', 'PLOT', 'FIXSIZE', 'GRIDSIZE');
  assert.notEqual(G.valueRadius(5, 10, st, opts, plot, 1), G.valueRadius(5e6, 10, st, opts, plot, 1), 'PLOT/GRIDSIZE size their markers themselves');
});

test('polygon data is handed to deck.gl as the same object until its inputs change (pan speed)', () => {
  const rt = { features: [{ id: 1 }] };
  const fc = G.LayerRuntime.prototype._featureCollection;
  const a = fc.call(rt);
  assert.equal(fc.call(rt), a, 'same features: same FeatureCollection');
  rt.features = [{ id: 2 }];
  assert.notEqual(fc.call(rt), a, 'new features: new FeatureCollection');
  const cached = G.LayerRuntime.prototype._cachedPolygonData;
  let builds = 0;
  const build = () => ({ n: ++builds });
  const src = [];
  const d1 = cached.call(rt, '_slot', [src, 'style'], build);
  assert.equal(cached.call(rt, '_slot', [src, 'style'], build), d1, 'equal key: no rebuild');
  assert.notEqual(cached.call(rt, '_slot', [src, 'other'], build), d1, 'changed key entry: rebuilt');
  assert.notEqual(cached.call(rt, '_slot', [[], 'other'], build).n, 2, 'new source array: rebuilt');
  assert.equal(builds, 3);
});

test('symbolsFlagCompat: flat matches flags as substrings, so SYMBOLS is a SYMBOL chart; only "label" symbols make it a LABEL chart (PNRR region sums)', () => {
  const set = (...f) => new Set(f);
  const label = G.symbolsFlagCompat(set('CHART', 'SYMBOLS', 'TEXTONLY'), { symbols: ['label'] });
  assert.ok(label.has('LABEL') && !label.has('SYMBOL'), 'symbols: ["label"] → the LABEL chart');
  const circle = G.symbolsFlagCompat(set('CHART', 'SYMBOLS'), { symbols: ['circle', 'square'] });
  assert.ok(circle.has('SYMBOL') && !circle.has('LABEL'), 'other symbols → SYMBOL');
  assert.ok(G.symbolsFlagCompat(set('CHART', 'SYMBOLS'), {}).has('SYMBOL'), 'no symbols given → SYMBOL');
  const plain = set('CHART', 'SYMBOL');
  assert.equal(G.symbolsFlagCompat(plain, { symbols: ['label'] }), plain, 'SYMBOL / LABEL themes are untouched');
  const input = set('CHART', 'SYMBOLS');
  G.symbolsFlagCompat(input, { symbols: ['label'] });
  assert.ok(!input.has('LABEL'), 'the spec flags are not mutated');
});

// CHOROPLETH join: the data side's key is made as flat makes it
// (lookupdigits / lookuptoupper / lookuptonumber), the geometry id as is —
// the same rule as the chart join above
test('choropleth: the lookup key is padded to lookupdigits, plain and AGGREGATE CATEGORICAL', () => {
  const rts = [featureRt('L', 'PRO_COM', [poly({ PRO_COM: '001001' }, square), poly({ PRO_COM: '001002' }, square)])];
  const rows = { rows: [{ k: '1001', v: 7 }, { k: 1002, v: 9 }] };
  const spec = (type, style, value) => ({ name: 'L', flags: flags(...type.split('|')), binding: { lookup: 'k', value }, style });
  const joined = fc => fc.features.map(f => f.properties.v);
  assert.deepEqual(plain(joined(G.joinChoroplethFeatures(spec('CHOROPLETH', { lookupdigits: '6' }, 'v'), rows, rts))), [7, 9], '"1001" → "001001"');
  assert.deepEqual(plain(joined(G.joinChoroplethFeatures(spec('CHOROPLETH', {}, 'v'), rows, rts))), [null, null], 'without lookupdigits: no match (no row → empty properties)');
  assert.deepEqual(plain(joined(G.joinChoroplethFeatures(spec('CHOROPLETH|CATEGORICAL|AGGREGATE', { lookupdigits: '6' }, 'v'), rows, rts))), [7, 9], 'the AGGREGATE CATEGORICAL branch too');
  assert.equal(G.joinChoroplethFeatures(spec('CHOROPLETH', { lookuptoupper: 'true' }, 'v'),
    { rows: [{ k: 'ab', v: 1 }] }, [featureRt('L', 'id', [poly({ id: 'AB' }, square)])]).features[0].properties.v, 1, 'lookuptoupper');
});

// RELOCATE only moves an aggregated item — every value (counts, record
// counts, total) is the same with and without it, for every combiner
test('aggregation: RELOCATE never changes a value — SUM, CATEGORICAL, MEAN, MAX, MIN, COUNT', () => {
  const feats = [pt({ c: 'a', v: 5 }, 9, 45), pt({ c: 'a', v: 7 }, 9.0001, 45), pt({ c: 'b', v: 3 }, 9.0002, 45.0001), pt({ c: 'a', v: 11 }, 9.0003, 45.0001)];
  const values = type => {
    const binding = type.includes('CATEGORICAL') ? { value: 'c', size: 'v' } : { value: 'v' };
    const rt = new G.LayerRuntime(G.normalizeTheme({ layer: 'x', binding, style: { type, gridwidth: '60px' } }), { type: 'FeatureCollection', features: feats }, {});
    rt._ensureClusterIndices(12);
    const r = rt._computeAggregatedItems([-180, -90, 180, 90], 12);
    return plain({ individual: r.individual.length, groups: r.groups.map(g => ({ counts: g.properties.counts, recordCounts: g.properties.recordCounts, total: g.properties.total })) });
  };
  for (const t of ['SUM', 'CATEGORICAL|SUM', 'MEAN', 'MAX', 'MIN', 'COUNT']) {
    const type = 'CHART|BUBBLE|AGGREGATE|' + t;
    assert.deepEqual(values(type), values(type + '|RELOCATE'), t);
  }
  const sum = values('CHART|BUBBLE|AGGREGATE|SUM').groups[0];
  assert.equal(sum.counts[0], 26, 'counts holds the summed value, not the record count');
  assert.equal(sum.recordCounts[0], 4, 'the record count');
});

// a record without a point position (GeoJSON geometry null, RFC 7946) has
// no chart, but stays in the data; it used to throw on every redraw
test('chart: a record with geometry null is not drawn and does not break the theme — every chart type', () => {
  const feats = [pt({ c: 'a', v: 2 }, 9, 45), { type: 'Feature', properties: { c: 'b', v: 3 }, geometry: null }];
  for (const type of ['CHART|BUBBLE|CATEGORICAL', 'CHART|BUBBLE|CATEGORICAL|AGGREGATE', 'CHART|BUBBLE|QUANTILE',
    'CHART|BUBBLE|AGGREGATE|SUM', 'CHART|SEQUENCE|AGGREGATE', 'CHART|PIE|AGGREGATE']) {
    const value = /CATEGORICAL/.test(type) ? 'c' : /SEQUENCE|PIE/.test(type) ? 'v|v' : 'v';
    const rt = new G.LayerRuntime(G.normalizeTheme({ layer: 'x', binding: { value }, style: { type } }), { type: 'FeatureCollection', features: feats }, {});
    if (rt.flags.has('AGGREGATE')) rt._ensureClusterIndices(10);
    const r = rt._computeAggregatedItems([-180, -90, 180, 90], 10);
    assert.equal(r.individual.length + r.groups.length, 1, `${type}: the located record only`);
    assert.equal(rt.features.length, 2, `${type}: the unlocated record stays in the data`);
  }
});

// a meters cell is converted at the data's latitude — also when it comes
// from flat's aggregationscale alias, or from a gridwidth set at runtime
test('aggregation: a meters cell under aggregationscale or a runtime gridwidth uses the data latitude, not the equator', () => {
  const feats = [pt({ v: 1 }, 9.1, 45.4), pt({ v: 2 }, 9.2, 45.6)];
  const mk = style => new G.LayerRuntime(G.normalizeTheme({ layer: 'x', binding: { value: 'v' }, style: Object.assign({ type: 'CHART|BUBBLE|AGGREGATE|SUM' }, style) }), { type: 'FeatureCollection', features: feats }, {});
  const radius = rt => { rt._ensureClusterIndices(12); return rt._clusterRadiusPx; };
  const ref = radius(mk({ aggregation: ['1:1', '1000'] }));
  near(radius(mk({ aggregationscale: ['1:1', '1000'] })), ref, 'aggregationscale = aggregation');
  const rt = mk({ gridwidthpx: '40' });
  radius(rt);
  rt.setStyle({ gridwidthpx: null, gridwidth: '1000' });
  near(radius(rt), ref, 'gridwidth set by setStyle');
});

// the zoom-keyed aggregate stats follow the cells: a new grid width at
// the same zoom must not keep the old cells' breaks / sizeMax
test('aggregation: a runtime gridwidth change recomputes the aggregate stats at the same zoom', () => {
  const feats = Array.from({ length: 20 }, (_, i) => pt({ v: i + 1 }, 9 + i * 0.01, 45));
  const rt = new G.LayerRuntime(G.normalizeTheme({ layer: 'x', binding: { value: 'v' }, style: { type: 'CHART|BUBBLE|AGGREGATE|SUM|EQUIDISTANT', gridwidthpx: 5, colorscheme: ['3', '#f00', '#0f0', '#00f'] } }),
    { type: 'FeatureCollection', features: feats }, {});
  rt._ensureClusterIndices(10);
  assert.equal(rt._ensureAggregateStats(10).sizeMax, 20, 'one record per cell');
  rt.setStyle({ gridwidthpx: 500 });
  rt._ensureClusterIndices(10);
  const { groups, individual } = rt._computeAggregatedItems([-180, -85, 180, 85], 10);
  const biggest = Math.max(...groups.map(g => g.properties.total), ...individual.map(d => d.properties.value));
  assert.ok(biggest > 20);
  assert.equal(rt._ensureAggregateStats(10).sizeMax, biggest, 'the new cells\' largest sum');
});

// RELOCATE with MAX / MIN: the cell IS the record holding the max (min) —
// it is placed there (as its title), not at the mean of the records
test('aggregation: RELOCATE|MAX / MIN places the item at the record holding the max / min', () => {
  const feats = [pt({ v: 1 }, 9, 45), pt({ v: 5 }, 9.0001, 45), pt({ v: 2 }, 9.001, 45)];
  const lngOf = type => {
    const rt = new G.LayerRuntime(G.normalizeTheme({ layer: 'x', binding: { value: 'v' }, style: { type, gridwidth: '200px' } }), { type: 'FeatureCollection', features: feats }, {});
    rt._ensureClusterIndices(12);
    const g = rt._computeAggregatedItems([-180, -90, 180, 90], 12).groups;
    assert.equal(g.length, 1, type + ': one cell');
    return g[0].geometry.coordinates[0];
  };
  near(lngOf('CHART|BUBBLE|AGGREGATE|MAX|RELOCATE'), 9.0001, 'MAX: at the v=5 record', 1e-7);
  near(lngOf('CHART|BUBBLE|AGGREGATE|MIN|RELOCATE'), 9, 'MIN: at the v=1 record', 1e-7);
  near(lngOf('CHART|BUBBLE|AGGREGATE|SUM|RELOCATE'), (9 + 9.0001 + 9.001) / 3, 'SUM: at the mean', 1e-6);
});

test('alignmargin: flat keeps 5 units between the position and a left/right chart; alignmargin 0 makes the edge touch it', () => {
  const rt = style => Object.assign(Object.create(G.LayerRuntime.prototype), {
    style, flags: flags('CHART', 'BUBBLE', 'CATEGORICAL'), mapOptions: { objectscaling: 'fixed' } });
  const off = (style, r = 20) => Array.from(rt(style)._chartAlignFn(10, () => r)({}));
  assert.deepEqual(off({ align: 'left', scale: 1 }), [25, 0], 'default: flat r + 5 units (the chart is right of the position)');
  assert.deepEqual(off({ align: 'right', scale: 1 }), [-25, 0]);
  assert.deepEqual(off({ align: 'left', scale: 1, alignmargin: 0 }), [20, 0], 'margin 0: the left border touches the position');
  assert.deepEqual(off({ align: 'right', scale: 1, alignmargin: 0 }), [-20, 0], 'margin 0: the right border touches the position');
  assert.deepEqual(off({ align: 'left', scale: 2, alignmargin: 3 }), [26, 0], 'margin in units: 20 + 3 · unit 2');
});
