// The loader's yearly series (app/ixmaps-loader-series.js): which columns are a series, their names, and the theme.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../../app/ixmaps-loader-series.js';

const { detectSeries, findSeries, describe, curvesTheme, findLook, lookUsable, DEFAULT_LOOK } = globalThis.IXSeries;
const rows = (names, value = (r, c) => r + c) => Array.from({ length: 10 }, (_, r) => Object.fromEntries(names.map((n, c) => [n, value(r, c)])));
const detect = (names, value, types = {}) => detectSeries(names.map(name => ({ name, type: types[name] || 'num' })), rows(names, value));

test('columns that differ only in the year are one series, in year order, the largest first', () => {
  const s = detect(['F2006_morti', 'F2004_morti', 'F2005_morti', 'F2004_incidenti', 'F2005_incidenti', 'F2006_incidenti', 'Totale_morti']);
  assert.deepEqual(s.map(x => x.label), ['incidenti', 'morti']);
  assert.deepEqual(s[1].columns, ['F2004_morti', 'F2005_morti', 'F2006_morti']);
  assert.deepEqual(s[1].years, [2004, 2005, 2006]);
});

test('years as bare column names, prefixes and suffixes', () => {
  assert.equal(detect(['2013', '2014', '2015'])[0].label, 'valori');
  assert.equal(detect(['pop_2011', 'pop_2012', 'pop_2013'])[0].label, 'pop');
  assert.equal(detect(['Residenti 2011', 'Residenti 2012', 'Residenti 2013'])[0].label, 'Residenti');
});

test('not a series: two years only, codes with a year inside, two years in a name, text, position and code columns', () => {
  assert.deepEqual(detect(['pop_2011', 'pop_2012']), []);
  assert.deepEqual(detect(['c20041', 'c20051', 'c20061']), []);
  assert.deepEqual(detect(['id12004', 'id12005', 'id12006']), []);
  assert.deepEqual(detect(['var_2001_2011', 'var_2002_2012', 'var_2003_2013']), []);
  assert.deepEqual(detect(['h1200', 'h1300', 'h1400']), []);
  assert.deepEqual(detect(['nota_2011', 'nota_2012', 'nota_2013'], () => 'testo'), []);
  assert.deepEqual(detect(['cod_2011', 'cod_2012', 'cod_2013'], undefined, { cod_2011: 'code', cod_2012: 'code', cod_2013: 'code' }), []);
});

test('empty cells are neither numbers nor text; a column with no value at all is left out', () => {
  assert.equal(detect(['a_2011', 'a_2012', 'a_2013'], r => (r % 2 ? '' : '4')).length, 1);
  assert.deepEqual(detect(['a_2011', 'a_2012', 'a_2013'], (r, c) => (c ? r : null)), []);
});

test('missing years are named at the series\' own step', () => {
  const gap = detect(['a_2011', 'a_2012', 'a_2014']);
  assert.deepEqual(gap[0].missing, [2013]);
  assert.match(describe(gap), /manca il 2013/);
  assert.deepEqual(detect(['a_1991', 'a_2001', 'a_2011'])[0].missing, []);
  assert.match(describe(detect(['a_1991', 'a_2020', 'a_2021'])), /anni non consecutivi/);
});

test('series with the same short name are told apart by their pattern', () => {
  assert.deepEqual(detect(['F_2011_x', 'F_2012_x', 'F_2013_x', 'M_2011_x', 'M_2012_x', 'M_2013_x'].map(n => n.replace('_x', '_eta'))).map(s => s.label).sort(), ['F_…_eta', 'M_…_eta']);
});

test('rates are averaged, counts summed', () => {
  assert.equal(detect(['tasso_2011', 'tasso_2012', 'tasso_2013'])[0].mean, true);
  assert.equal(detect(['mediatori_2011', 'mediatori_2012', 'mediatori_2013'])[0].mean, false);
});

test('a series is found by a column, or by its name in a sentence as a whole word', () => {
  const s = detect(['F2004_morti', 'F2005_morti', 'F2006_morti', 'F2004_feriti', 'F2005_feriti', 'F2006_feriti']);
  assert.equal(findSeries(s, 'F2005_morti').label, 'morti');
  assert.equal(findSeries(s, 'mostra i Feriti, grazie').label, 'feriti');
  assert.equal(findSeries(s, 'immortali'), null);
  assert.equal(findSeries(s, ''), null);
});

test('look: each choice is its engine flag; a fade needs a straight line with an area', () => {
  const [s] = detect(['a_2011', 'a_2012', 'a_2013']);
  const of = look => { const t = curvesTheme(s, { method: 'SUM', scale: 'cell', gridPx: 100, color: '#123456', opacity: 0.2, look }); return { flags: t.type.split('|'), style: t.style }; };
  const has = (look, ...names) => names.map(n => of(look).flags.includes(n));
  assert.deepEqual(has(undefined, 'LINES', 'AREA', 'LASTPOP', 'SMOOTH', 'SPLINE', 'FADE', 'LASTARROW'), [true, true, true, false, false, false, false]);
  assert.deepEqual(has({ smooth: true, spline: true, area: false }, 'SMOOTH', 'SPLINE', 'AREA'), [true, true, false]);
  assert.deepEqual(has({ arrow: true }, 'LASTARROW', 'LASTPOP'), [true, false]);
  assert.deepEqual([{ fade: true }, { fade: true, spline: true }, { fade: true, area: false }].map(l => of(l).flags.includes('FADE')), [true, false, false]);
  assert.equal(lookUsable({ ...DEFAULT_LOOK, spline: true }, 'fade'), false);
  assert.deepEqual([of({}).style.symbols, of({ dots: true }).style.symbols], [['none'], ['circle']]);
  assert.deepEqual(['smooth', 'Sfumatura', 'area', 'legenda', ''].map(findLook), ['smooth', 'fade', 'area', null, null]);
});

test('theme: scale per cell or common, sum or mean, zero base only without negative values', () => {
  const [s] = detect(['a_2011', 'a_2012', 'a_2013']), o = { method: 'SUM', scale: 'cell', gridPx: 100, color: '#123456', opacity: 0.2 };
  const cell = curvesTheme(s, o), common = curvesTheme(s, { ...o, scale: 'common', method: 'MEAN' });
  assert.equal(cell.value, 'a_2011|a_2012|a_2013');
  assert.deepEqual([cell.style.minvalue, cell.style.maxvalue], [0, 'auto']);
  assert.ok(!('maxvalue' in common.style));
  assert.ok(cell.type.split('|').includes('SUM') && common.type.split('|').includes('MEAN') && !common.type.split('|').includes('SUM'));
  assert.ok(!('minvalue' in curvesTheme(detect(['a_2011', 'a_2012', 'a_2013'], r => r - 5)[0], o).style));
});
