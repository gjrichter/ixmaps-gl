// setThemeTimeFrame (flat's time slider) and the YouTube click-to-play
// tooltip placeholder.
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
const P = G.LayerRuntime.prototype;

const feats = ['2021-01-06T10:00:00', '2021-01-06T11:30:00', '2021-01-06T13:00:00', 'junk']
  .map((t, i) => ({ type: 'Feature', properties: { id: i, t } }));
const mk = () => ({
  features: feats, binding: { time: 't' }, facetFilters: new Map(), _runtimeFilterExpr: '', _timeFrame: null,
  flags: new Set(), _usesAggregationIndex: () => false,
  setTimeFrame: P.setTimeFrame, _timePredicate: P._timePredicate, _filterByTime: P._filterByTime,
  _rebuildActiveFeatures: P._rebuildActiveFeatures,
});
const ms = s => new Date(s).getTime();
// the engine runs in its own vm context: copy its arrays into one of ours, deepEqual also compares prototypes
const ids = rt => Array.from(rt._activeFeatures || rt.features, f => f.properties.id);
const inFrame = rt => Array.from(rt._filterByTime(rt.features));

test('setTimeFrame: keeps the records with timefield in [min, max)', () => {
  const rt = mk();
  rt.setTimeFrame(ms('2021-01-06T11:00:00'), ms('2021-01-06T13:00:00'));
  assert.deepEqual(ids(rt), [1], 'max is exclusive; an unparsable time is dropped');
  rt.setTimeFrame(ms('2021-01-06T11:00:00'), null);
  assert.deepEqual(ids(rt), [1, 2], 'open-ended max');
});

test('setTimeFrame: a frame starting at/before the earliest record shows every item (flat, slider at start)', () => {
  const rt = mk();
  rt.setTimeFrame(ms('2021-01-06T10:00:00'), ms('2021-01-06T10:30:00'));
  assert.equal(rt._timeFrame, null);
  assert.equal(rt._activeFeatures, null, 'no filter: all features');
  rt.setTimeFrame(ms('2021-01-06T10:00:01'), ms('2021-01-06T10:30:00'));
  assert.deepEqual(ids(rt), [], 'just after the start: the filter applies');
});

test('setTimeFrame(null, null) clears the frame; a runtime without timefield is not filtered', () => {
  const rt = mk();
  rt.setTimeFrame(ms('2021-01-06T12:00:00'), ms('2021-01-06T14:00:00'));
  assert.deepEqual(ids(rt), [2]);
  rt.setTimeFrame(null, null);
  assert.equal(rt._activeFeatures, null);
  const none = mk(); none.binding = {};
  none.setTimeFrame(1, 2);
  assert.equal(none._activeFeatures, null, 'no time binding: nothing filtered');
});

// _filterByTime parses the record times once per features array
const rows = (...times) => times.map((t, i) => ({ type: 'Feature', properties: { id: i, t } }));

test('_filterByTime: keeps what _timePredicate keeps, for strings, numbers, repeated and missing times', () => {
  const rt = mk();
  const day = '2021-01-06T11:30:00';
  rt.features = rows(day, ms(day), day, null, undefined, '', 'junk', '2021-01-06T13:00:00', ms('2021-01-06T09:00:00'));
  rt.features.push({ type: 'Feature', properties: null });
  for (const [min, max] of [[ms(day), ms(day) + 1], [NaN, ms(day)], [ms(day), NaN], [-1, 1], [ms(day) + 1, ms(day)]]) {
    rt._timeFrame = { min, max };
    const keep = rt._timePredicate();
    assert.deepEqual(inFrame(rt), rt.features.filter(f => keep(f.properties)), `frame ${min}..${max}`);
  }
  rt._timeFrame = { min: ms(day), max: ms(day) + 1 };
  assert.deepEqual(inFrame(rt).map(f => f.properties.id), [0, 1, 2]);
});

test('_filterByTime: the same records are parsed once, whatever the number of steps', () => {
  const rt = mk();
  let reads = 0;
  rt.features = [{ type: 'Feature', properties: { id: 0, get t() { reads++; return '2021-01-06T11:30:00'; } } }];
  for (const h of ['10', '11', '12']) { rt._timeFrame = { min: ms(`2021-01-06T${h}:00:00`), max: NaN }; rt._filterByTime(rt.features); }
  assert.equal(reads, 1);
});

test('_filterByTime: new data or another time field is read afresh', () => {
  const rt = mk();
  rt._timeFrame = { min: ms('2021-01-06T11:00:00'), max: ms('2021-01-06T12:00:00') };
  assert.deepEqual(inFrame(rt).map(f => f.properties.id), [1]);
  rt.features = rows('2021-01-06T11:10:00', '2021-01-06T18:00:00', '2021-01-06T18:00:00', '2021-01-06T18:00:00');
  assert.deepEqual(inFrame(rt).map(f => f.properties.id), [0], 'refreshed data of the same length');
  rt.features.forEach(f => { f.properties.t2 = f.properties.id === 3 ? '2021-01-06T11:20:00' : null; });
  rt.binding = { time: 't2' };
  assert.deepEqual(inFrame(rt).map(f => f.properties.id), [3], 'time field changed');
});

test('setTimeFrame: combines with the runtime WHERE filter, also when that filter changes between steps', () => {
  const rt = mk();
  rt._runtimeFilterExpr = 'WHERE "id" = "1"';
  rt.setTimeFrame(ms('2021-01-06T11:00:00'), null);
  assert.deepEqual(ids(rt), [1]);
  rt._runtimeFilterExpr = 'WHERE "id" = "2"';
  rt._rebuildActiveFeatures();
  assert.deepEqual(ids(rt), [2]);
});

test('youtubeClickToPlay: a YouTube embed iframe becomes a thumbnail placeholder; other HTML is untouched', () => {
  const html = '<div><iframe width="240" height="180" frameborder="0" src="https://www.youtube.com/embed/S8WK2TgruMo?rel=0&amp;showinfo=0"></iframe></div>';
  const out = G.youtubeClickToPlay(html);
  assert.ok(!/<iframe/i.test(out), 'no iframe is loaded until the click');
  assert.match(out, /data-yt="S8WK2TgruMo" data-w="240" data-h="180"/);
  assert.match(out, /i\.ytimg\.com\/vi\/S8WK2TgruMo\/hqdefault\.jpg/);
  const other = '<iframe src="https://example.com/x"></iframe> youtube';
  assert.equal(G.youtubeClickToPlay(other), other);
  assert.equal(G.youtubeClickToPlay(null), null);
});
