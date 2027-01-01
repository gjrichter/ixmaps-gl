// {{theme.item.chart}} of a DOMINANT choropleth: the winning field is marked, and many fields make a compact chart.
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
const { normalizeTheme, LayerRuntime, computeDominantStats } = win.__ixmapsGlInternals;

// n fields f0, f1 …; the first item is the one whose tooltip is drawn. The last one is all zeros: a field wins only
// above its own minimum
function tip(type, items, style = {}) {
  const fields = items[0].map((_, i) => 'f' + i);
  const features = items.map(vs => ({ type: 'Feature', geometry: null, properties: Object.fromEntries(vs.map((v, i) => ['f' + i, v])) }));
  const def = normalizeTheme({ layer: 'x', binding: { lookup: 'id', value: fields.join('|') },
    style: Object.assign({ type, colorscheme: fields.map((_, i) => `rgb(${i + 1},0,0)`), values: fields.map((_, i) => 'L' + i) }, style) });
  const rt = new LayerRuntime(def, { type: 'FeatureCollection', features }, {});
  if (!rt._dominantMins) Object.assign(rt, computeDominantStats(features, rt.binding, rt.style, rt.flags));
  return rt._renderItemChartHtml({ raw: features[0].properties });
}
const MANY = [[1, 2, 9, 4, 3, 2, 1, 2], [1, 2, 9, 4, 3, 2, 0.2, 2], [0, 0, 0, 0, 0, 0, 0, 0]];
const outlined = html => [...html.matchAll(/fill="rgb\((\d+),0,0\)" stroke=/g)].map(m => +m[1] - 1);

test('dominant tooltip: many fields make one narrow chart with the winner named, outlined and labelled', () => {
  const html = tip('CHOROPLETH|DOMINANT', MANY);
  assert.ok(+html.match(/<svg width="(\d+)"/)[1] <= 240);
  assert.deepEqual(outlined(html), [2]);
  assert.match(html, /L2: <b>9<\/b>/);
  assert.match(html, /font-weight="bold">L2</);
  assert.equal((html.match(/data-tip="/g) || []).length, 8);   // every value stays readable on its bar
  assert.ok(!html.includes('<line'), 'no means: the winner is the highest bar');
});

test('dominant tooltip: with PERCENTOFMEAN the winner is the field most above its mean, and the means are drawn', () => {
  const html = tip('CHOROPLETH|DOMINANT|PERCENTOFMEAN', MANY);
  assert.deepEqual(outlined(html), [6]);
  assert.equal((html.match(/<line/g) || []).length, 8);
  assert.match(html, /L6: <b>1<\/b> .*⌀ 0\.4/);
});

test('dominant tooltip: few fields keep a text per bar, the winner in bold; HORZ the same; labels are escaped', () => {
  const few = tip('CHOROPLETH|DOMINANT', [[1, 5, 2], [0, 0, 0]]);
  assert.ok(!few.includes('<svg'));
  assert.match(few, /font-weight:bold;white-space:nowrap">5</);
  assert.equal((few.match(/font-weight:bold/g) || []).length, 2);
  const horz = tip('CHOROPLETH|DOMINANT|HORZ', MANY);
  assert.equal((horz.match(/<tr style="font-weight:bold;">/g) || []).length, 1);
  assert.ok(!tip('CHOROPLETH|DOMINANT', MANY, { values: ['a', 'b', '<i>"', 'd', 'e', 'f', 'g', 'h'] }).includes('<i>'));
});

test('a COMPOSECOLOR tooltip is the same compact chart without a winner: nothing outlined, pale or in bold', () => {
  const html = tip('CHOROPLETH|COMPOSECOLOR', MANY);
  assert.ok(html.startsWith('<svg'));
  assert.equal((html.match(/data-tip="/g) || []).length, 8);
  assert.deepEqual(outlined(html), []);
  assert.ok(!/fill-opacity="0\.55"|bold|<path/.test(html));
  assert.match(html, />L0<.*>L7</);
  assert.ok(!tip('CHOROPLETH|COMPOSECOLOR', [[1, 5, 2], [0, 0, 0]]).includes('<svg'), 'few fields keep a text per bar');
});
