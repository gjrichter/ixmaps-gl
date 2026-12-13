// CHART|USER|AGGREGATE over several value fields (.binding({values: "a|b|c"})): flat accumulates every
// field of a cell's records into the item's nValuesA and hands them to the chart function; each record
// therefore carries its field values as `series` (_userAggregateSeriesOf), which the grid aggregation
// combines per field. Only the reading of a record's series is pure enough to test here.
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
const { LayerRuntime } = win.__ixmapsGlInternals;
const plain = v => JSON.parse(JSON.stringify(v));

const seriesFn = (flags, value) => LayerRuntime.prototype._userAggregateSeriesOf.call({ flags: new Set(flags), binding: { value } });

test('user series: each value field of a record, in the binding\'s order, numbers read like flat reads them', () => {
  const f = seriesFn(['USER', 'AGGREGATE'], 'a|b|!c');
  assert.equal(typeof f, 'function');
  assert.deepEqual(plain(f({ a: 1, b: '2', c: 3 })), [1, 2, 3], 'a "!" prefix names the same field');
  assert.deepEqual(plain(f({ a: '1.234,5', b: 'x', c: null })), [1234.5, 0, 0], 'European numbers; no number counts as 0');
  assert.deepEqual(plain(f({})), [0, 0, 0], 'a missing field is 0');
});

test('user series: only a USER + AGGREGATE theme with at least two value fields has a series', () => {
  assert.equal(seriesFn(['USER'], 'a|b'), null, 'no AGGREGATE: nothing to combine');
  assert.equal(seriesFn(['AGGREGATE'], 'a|b'), null, 'not a USER chart');
  assert.equal(seriesFn(['USER', 'AGGREGATE'], 'a'), null, 'one field: the cell total is the whole story');
  assert.equal(seriesFn(['USER', 'AGGREGATE'], ''), null);
});
