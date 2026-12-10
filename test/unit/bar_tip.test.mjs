// CHART|BAR tooltip: {{theme.item.chart}} is the item's bars enlarged as an SVG (flat's tooltip chart), not the values table.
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
const { normalizeTheme, LayerRuntime } = win.__ixmapsGlInternals;
const measure = (text, font) => text.length * font * 0.5;
const COLORS = ['#a78bfa', '#38bdf8', '#fb7185', '#fbbf24'];

// a bar runtime as _buildBarLayers leaves it: the type string and the layout options it drew with
function barRuntime(type, style = {}, lo = {}) {
  const def = normalizeTheme({ layer: 'x', binding: { position: 'p', value: 'a|b|c|d|e|f|g|h' },
    style: Object.assign({ type, colorscheme: COLORS, gridx: 4, xaxis: ['1975', '2012'] }, style) });
  const rt = new LayerRuntime(def, { type: 'FeatureCollection', features: [] }, {});
  rt._barTip = { t: type, lo: Object.assign({ themeMin: 0, themeMax: 1000000, maxSize: 1000000, rangeScale: 3, gridX: 4, nColors: 4,
    xaxis: ['1975', '2012'], measure }, lo) };
  return rt;
}
const STACKED = 'CHART|BAR|STACKED|SIZE|AGGREGATE|FIXSIZE|SUM|SIMPLELEGEND|XAXIS';
const VALUES = [10, 5, 3, 2, 20, 8, 4, 3];   // 2 columns (years) of 4 sectors
const nRects = html => (html.match(/<polygon /g) || []).length;

test('bar tooltip: before the first drawing there is no chart (the table stays)', () => {
  const rt = barRuntime(STACKED);
  rt._barTip = null;
  assert.equal(rt._barTipChartHtml({ counts: VALUES }), '');
});

test('bar tooltip: a stacked, gridx chart is one column per x, a bar per part in its color, the x texts under it', () => {
  const rt = barRuntime(STACKED);
  const html = rt._renderItemChartHtml({ counts: VALUES, raw: {} });
  assert.match(html, /^<svg class="ix-tip-chart" width="\d+" height="\d+" viewBox="/, 'the SVG chart, not the table');
  assert.equal(nRects(html), 8, 'a bar per value');
  for (const c of ['167,139,250', '56,189,248', '251,113,133', '251,191,36']) assert.ok(html.includes(`fill="rgb(${c})"`), `the part color ${c}`);
  assert.match(html, /<text [^>]*text-anchor="end"[^>]*>1975<\/text>/);
  assert.match(html, /<text [^>]*>2012<\/text>/);
  assert.ok(!/<table/.test(html), 'without style.tooltiptable "true" the chart stands alone, as flat');
});

test('bar tooltip: the item\'s own range — the tallest stack fills the chart whatever the theme\'s maximum', () => {
  const rt = barRuntime(STACKED, {}, { themeMax: 1e9 });
  const html = rt._barTipChartHtml({ counts: VALUES });
  const [, , vw, vh] = /viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/.exec(html).slice(1).map(Number);
  assert.ok(vh > 0.5 * vw * 0.4 && vh > 20, `a chart of readable height (not shrunk to the theme's 1e9 range): ${vw} × ${vh}`);
});

test('bar tooltip: style.tooltiptable "true" adds the values table below the chart', () => {
  const rt = barRuntime(STACKED, { tooltiptable: 'true' });
  const html = rt._renderItemChartHtml({ counts: VALUES, raw: {} });
  assert.match(html, /^<svg class="ix-tip-chart"/);
  assert.ok(html.indexOf('</svg>') < html.lastIndexOf('<'), 'something after the chart');
});

test('bar tooltip: plain bars (no STACKED) are one bar per value; a record\'s parts work like an aggregate\'s counts', () => {
  const rt = barRuntime('CHART|BAR|VALUES|AXIS', { gridx: undefined, xaxis: undefined, label: ['a', 'b', 'c'] }, { gridX: undefined, xaxis: undefined, labels: ['a', 'b', 'c'] });
  const html = rt._barTipChartHtml({ parts: [3, 1, 2], raw: {} });
  assert.equal(nRects(html), 3);
  assert.match(html, /<text [^>]*>b<\/text>/, 'the part labels as axis texts');
  assert.ok(!/>3<\/text>/.test(html), 'no value texts on the bars (they are in the table)');
});

test('bar tooltip: POINTER / ARROW charts and empty items fall back to the table', () => {
  assert.equal(barRuntime('CHART|BAR|POINTER|VALUES')._barTipChartHtml({ parts: [3, 1] }), '');
  assert.equal(barRuntime(STACKED)._barTipChartHtml({ counts: [0, 0, 0, 0] }), '', 'all zero: nothing to draw');
  assert.equal(barRuntime(STACKED)._barTipChartHtml({ cat: 1, raw: {} }), '', 'no values');
});

test('bar tooltip: every bar has its own hover text (data-tip) — its value, then its part\'s label (with gridx its column\'s x text)', () => {
  const rt = barRuntime(STACKED, { label: ['Industry', 'Transport', 'Residential', 'Energy'], xaxis: ['1975', '2012'] },
    { labels: ['Industry', 'Transport', 'Residential', 'Energy'], xaxis: ['1975', '2012'] });
  const html = rt._barTipChartHtml({ counts: VALUES });
  const tips = [...html.matchAll(/<g class="ix-tip-bar" data-tip="([^"]*)"><polygon /g)].map(m => m[1]);
  assert.equal(tips.length, 8, 'one per bar');
  assert.ok(tips.includes('10.00 · Industry 1975'), tips.join(' | '));
  assert.ok(tips.includes('3.00 · Energy 2012'), tips.join(' | '));
  assert.match(html, /<polygon [^>]*class="ix-tip-part">/, 'a class the hover highlight styles');
  assert.match(html, /\.ix-tip-bar:hover \.ix-tip-part\{stroke:#fff/);
  assert.ok(!/<text class="ix-tip-val"/.test(html), 'the label is the page\'s floating one, not in the chart');
});
