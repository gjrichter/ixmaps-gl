// Live check, in headless Chromium, of the Smart Data Loader's yearly curves (app/SPEC-series.md): a point file with one
// column per year is proposed as curves, each cell holds the right sums, and the panel, the chat, the generated code and
// a simulated AI answer all work. Needs network (basemap, libraries); the data is made here. Run: node loader_series.mjs
import assert from 'node:assert/strict';
import { serve, launch, reporter } from './live.mjs';

const { server, port } = serve();
const browser = await launch();
const { check, done } = reporter();
const YEARS = [2010, 2011, 2012, 2013, 2014, 2015];
// three places 0.1 degrees apart, 20 records each on almost the same spot, so a cell holds one whole place
const PLACES = [[12.4, 44], [12.5, 44], [12.6, 44]];
const RECORDS = PLACES.flatMap(([lon, lat], p) => Array.from({ length: 20 }, (_, i) => ({
  lon: lon + (i % 5) * 1e-5, lat: lat + (i % 4) * 1e-5, nome: `Incrocio ${p}-${i}`,
  ...Object.fromEntries(YEARS.flatMap((y, k) => [[`F${y}_incidenti`, (p + 1) * 10 + ((i + k * 3) % 7)], [`F${y}_feriti`, (i + k) % 4]])) })));
const sums = (place, name) => YEARS.map(y => RECORDS.filter(r => r.nome.startsWith(`Incrocio ${place}-`)).reduce((s, r) => s + r[`F${y}_${name}`], 0));
const columns = Object.keys(RECORDS[0]);
const geojson = (geometry, records = RECORDS) => JSON.stringify({ type: 'FeatureCollection', features: records.map(({ lon, lat, ...properties }) => ({ type: 'Feature', properties, geometry: geometry(lon, lat) })) });
const FILES = {
  'points.geojson': geojson((x, y) => ({ type: 'Point', coordinates: [x, y] })),
  'points.csv': [columns.join(','), ...RECORDS.map(r => columns.map(c => r[c]).join(','))].join('\n'),
  'polygons.geojson': geojson((x, y) => ({ type: 'Polygon', coordinates: [[[x, y], [x + .01, y], [x + .01, y + .01], [x, y]]] })),
  'plain.csv': 'nome,lat,lon,valore\n' + RECORDS.map(r => `${r.nome},${r.lat},${r.lon},${r.F2010_feriti}`).join('\n'),
};
const load = async (page, file) => {
  await page.evaluate(file => { STATE.hasDrawnMap = false; document.getElementById('url-input').value = 'https://data.test/' + file; loadData(file.split('.')[1]); }, file);
  await page.waitForFunction(() => STATE.suggestion && STATE.hasDrawnMap, null, { timeout: 30000 });
  await page.waitForTimeout(2500);
};
const open = async file => {
  const page = await browser.newPage({ viewport: { width: 1300, height: 800 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('https://data.test/**', r => { const f = r.request().url().split('/').pop(); return r.fulfill({ body: FILES[f], contentType: f.endsWith('csv') ? 'text/csv' : 'application/geo+json', headers: { 'Access-Control-Allow-Origin': '*' } }); });
  await page.goto(`http://localhost:${port}/app/ixmaps-loader_70.html`);
  await page.waitForFunction(() => window.STATE && STATE.mapReady, null, { timeout: 60000 });
  await page.evaluate(() => { document.getElementById('ai-provider').value = 'none'; });
  await load(page, file);
  return { page, errors };
};
const drawn = page => page.evaluate(() => {
  const layer = codeDefsFromRecorded(STATE.codeLayers)[0];
  return { viz: document.getElementById('viz-type').value, value: layer.binding.value, type: layer.type.split('|'), style: layer.style, title: layer.title,
    note: document.getElementById('series-note').style.display !== 'none' && document.getElementById('series-note-text').textContent };
});
// the numbers of the tooltip's table (not its axis labels) at a place: the mouse goes over its cell until a curve answers
const cellValues = async (page, [lon, lat]) => {
  const at = await page.evaluate(async ([lon, lat]) => { const m = (await STATE.myMap).map, p = m.project([lon, lat]), b = m.getCanvas().getBoundingClientRect(); return [p.x + b.left, p.y + b.top]; }, [lon, lat]);
  for (const dy of [0, -20, 20, -40, 40, -60, 60]) for (const dx of [0, 25, -25, 50, -50]) {
    await page.mouse.move(at[0] + dx, at[1] + dy);
    await page.waitForTimeout(120);
    const text = await page.evaluate(() => { const e = [...document.querySelectorAll('div')].filter(d => /(somma|media) della cella/.test(d.innerText) && /\t20\d\d\t/.test(d.innerText)).pop(); return e ? e.innerText : ''; });
    if (text) return { text, values: YEARS.map(y => { const m = new RegExp(`\\t${y}\\t([\\d.,]+)`).exec(text); return m && Number(m[1].replace(/,(?=\d{3}\b)/g, '')); }) };
  }
  return { text: '', values: [] };
};
const zoomIn = async page => { await page.evaluate(async () => { (await STATE.myMap).map.jumpTo({ center: [12.5, 44], zoom: 10.6 }); }); await page.waitForTimeout(2500); };
const code = page => page.evaluate(() => generateMapCode());

try {
  await Promise.all([
    (async () => {
      const { page, errors } = await open('points.geojson');
      const first = await drawn(page);
      check('points with yearly columns: curves of the largest series', () => { assert.equal(first.viz, 'curves'); assert.equal(first.value, YEARS.map(y => `F${y}_incidenti`).join('|')); });
      check('the panel names the series', () => assert.equal(first.note, '2 serie storiche, 2010–2015: incidenti, feriti'));
      check('default: sum, scale per cell, 100 px cells', () => { assert.ok(first.type.includes('SUM')); assert.deepEqual([first.style.maxvalue, first.style.minvalue, first.style.gridwidthpx], ['auto', 0, 100]); });
      await zoomIn(page);
      for (const p of [0, 2]) {
        const cell = await cellValues(page, PLACES[p]);
        check(`cell of place ${p}: the sums of its records`, () => assert.deepEqual(cell.values, sums(p, 'incidenti'), cell.text));
      }
      const click = async name => { await page.evaluate(n => document.querySelector(`#curve-looks [data-look=${n}]`).click(), name); await page.waitForTimeout(2500); return drawn(page); };
      const smooth = await click('smooth');
      check('button "Media mobile": SMOOTH', () => assert.ok(smooth.type.includes('SMOOTH')));
      const real = await cellValues(page, PLACES[0]);
      check('smoothed curves: the tooltip table keeps the real sums', () => assert.deepEqual(real.values, sums(0, 'incidenti'), real.text));
      await click('fade'); const spline = await click('spline');
      const fade = await page.evaluate(() => document.querySelector('#curve-looks [data-look=fade]').disabled);
      check('rounded line: SPLINE, and the fade is off and disabled', () => { assert.ok(spline.type.includes('SPLINE') && !spline.type.includes('FADE')); assert.equal(fade, true); });
      for (const n of ['smooth', 'spline', 'fade']) await click(n);
      await page.evaluate(() => { const s = document.getElementById('series-scale'); s.value = 'common'; s.dispatchEvent(new Event('change')); setSeriesMethod('MEAN'); });
      await page.waitForTimeout(3000);
      const changed = await drawn(page);
      check('common scale and mean', () => { assert.ok(!('maxvalue' in changed.style)); assert.ok(changed.type.includes('MEAN') && !changed.type.includes('SUM')); });
      const mean = await cellValues(page, PLACES[1]);
      check('mean: the cell value is the mean of its records', () => sums(1, 'incidenti').forEach((v, i) => assert.ok(Math.abs(mean.values[i] - v / 20) < 0.06, `${mean.values[i]} for ${v / 20}\n${mean.text}`)));
      const html = await code(page);
      check('generated code holds the curves', () => { assert.match(html, /CHART\|SYMBOL\|PLOT/); assert.match(html, /F2010_incidenti\|F2011_incidenti/); });
      const cells = await page.evaluate(async () => {
        const g = document.getElementById('grid-width'), v = document.getElementById('viz-type'), out = [];
        const set = x => { v.value = x; onVizChange(); out.push(x + ' ' + g.value); };
        g.value = '140'; set('hexbin'); g.value = '20'; set('curves'); set('hexbin'); set('curves'); return out;
      });
      check('the curves and the symbols keep their own cell size', () => assert.deepEqual(cells, ['hexbin 10', 'curves 140', 'hexbin 20', 'curves 140']));
      check('GeoJSON: no page errors', () => assert.deepEqual(errors, []));
      await load(page, 'plain.csv');
      const plain = await page.evaluate(() => ({ viz: document.getElementById('viz-type').value, note: document.getElementById('series-note').style.display, off: document.querySelector('#viz-type option[value=curves]').disabled, grid: document.getElementById('grid-width').value }));
      check('a file without years afterwards: no curves, no note, the symbols\' cell size', () => { assert.notEqual(plain.viz, 'curves'); assert.deepEqual([plain.note, plain.off, plain.grid], ['none', true, '20']); });
    })(),
    (async () => {
      const { page, errors } = await open('points.csv');
      const first = await drawn(page);
      check('CSV: curves of the largest series', () => { assert.equal(first.viz, 'curves'); assert.match(first.value, /^F2010_incidenti/); });
      const say = async text => { await page.evaluate(t => { document.getElementById('chat-panel-input').value = t; ixmapsChatSend(); }, text); await page.waitForTimeout(2500); return drawn(page); };
      await page.evaluate(() => openLoaderChat()); await page.waitForFunction(() => window.ixmapsChatIsOpen && ixmapsChatIsOpen());
      const chat = await say('mostra i feriti per anno');
      check('chat "mostra i feriti per anno"', () => { assert.equal(chat.viz, 'curves'); assert.match(chat.value, /^F2010_feriti/); });
      const grid = await say('griglia 150px');
      check('chat "griglia 150px" keeps the curves', () => assert.deepEqual([grid.viz, grid.style.gridwidthpx], ['curves', 150]));
      const words = [await say('aggiungi smooth'), await say(`togli l'area`), await say('metti la freccia')].pop();
      check('chat: smooth on, area off, arrow on', () => { assert.ok(words.type.includes('SMOOTH') && words.type.includes('LASTARROW') && !words.type.includes('AREA')); });
      const ai = await page.evaluate(async () => { applySuggestion({ vizType: 'curves', geoField: 'geometry', valueField: 'F2012_incidenti', titleField: 'nome', colorScheme: '#0066cc', reason: 'x' }, 'mistral'); await new Promise(r => setTimeout(r, 2500)); return codeDefsFromRecorded(STATE.codeLayers)[0]; });
      check('AI names a series by one of its columns; lat and lon stay the position', () => { assert.match(ai.binding.value, /^F2010_incidenti/); assert.equal(ai.binding.position, 'lat|lon'); });
      check('CSV: no page errors', () => assert.deepEqual(errors, []));
    })(),
    (async () => {
      const { page, errors } = await open('polygons.geojson');
      const viz = await page.evaluate(() => [document.getElementById('viz-type').value, STATE.series.length]);
      check('polygons with yearly columns: unchanged', () => assert.deepEqual(viz, ['feature', 0]));
      check('polygons: no page errors', () => assert.deepEqual(errors, []));
    })(),
  ]);
} finally {
  await browser.close(); server.close();
}
done();
