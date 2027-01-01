// Live check, in headless Chromium, that the Smart Data Loader never proposes an area map for a GeoJSON of points,
// neither by its own rules nor when the AI asks for one, and that polygons keep their outline. Needs network (basemap,
// libraries); the data is made here. Run: node loader_points.mjs
import assert from 'node:assert/strict';
import { serve, launch, reporter } from './live.mjs';

const { server, port } = serve();
const browser = await launch();
const { check, done } = reporter();
const collection = geometry => JSON.stringify({ type: 'FeatureCollection', features: Array.from({ length: 60 }, (_, i) => ({
  type: 'Feature', properties: { OBJECTID: 500 + i, nome: 'Incrocio ' + i, incidenti: i % 7, feriti: (i * 3) % 11 },
  geometry: geometry(12.4 + (i % 10) / 50, 44 + Math.floor(i / 10) / 50) })) });
const FILES = {
  points: collection((x, y) => ({ type: 'Point', coordinates: [x, y] })),
  polygons: collection((x, y) => ({ type: 'Polygon', coordinates: [[[x, y], [x + .015, y], [x + .015, y + .015], [x, y + .015], [x, y]]] })),
};
const open = async file => {
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('https://data.test/**', r => r.fulfill({ body: FILES[file], contentType: 'application/geo+json', headers: { 'Access-Control-Allow-Origin': '*' } }));
  await page.goto(`http://localhost:${port}/app/ixmaps-loader_70.html`);
  await page.waitForFunction(() => window.STATE && STATE.mapReady, null, { timeout: 60000 });
  await page.evaluate(() => {
    document.getElementById('ai-provider').value = 'none';
    document.getElementById('url-input').value = 'https://data.test/a.geojson';
    loadData('geojson');
  });
  await page.waitForFunction(() => STATE.suggestion && STATE.hasDrawnMap, null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  return { page, errors };
};
const state = page => page.evaluate(() => ({ viz: STATE.suggestion.vizType, geo: STATE.suggestion.geoField, value: STATE.suggestion.valueField,
  select: document.getElementById('viz-type').value, drawn: STATE.hasDrawnMap }));
const suggest = async (page, vizType, valueField) => {
  await page.evaluate(([vizType, valueField]) => applySuggestion({ vizType, geoField: 'geometry', valueField, titleField: 'nome', colorScheme: '#ffffcc,#800026', reason: '' }, 'mistral', true), [vizType, valueField]);
  await page.waitForTimeout(1500);
  return state(page);
};
try {
  await Promise.all([
    (async () => {
      const { page, errors } = await open('points');
      // the loader's own rules, whatever the start view already showed
      const own = await page.evaluate(() => { const s = heuristicSuggestion(STATE.fields, STATE.fileType); return { viz: s.vizType, geo: s.geoField, value: s.valueField }; });
      check('points, own rules: a point map placed by the geometry', () => { assert.ok(['bubble', 'bivariate', 'dot', 'categorical'].includes(own.viz), own.viz); assert.equal(own.geo, 'geometry'); });
      check('points, own rules: the value is not the record id', () => assert.notEqual(own.value, 'OBJECTID'));
      for (const [asked, field, viz, value] of [['choropleth', 'incidenti', 'bubble', 'incidenti'], ['feature', '__NONE__', 'dot', '$item$'], ['feature_categorical', 'feriti', 'dot', 'feriti']]) {
        const s = await suggest(page, asked, field);
        check(`points, AI asks for ${asked}: ${viz}`, () => assert.deepEqual([s.viz, s.select, s.value, s.drawn], [viz, viz, value, true]));
      }
      check('points: no page errors', () => assert.deepEqual(errors, []));
    })(),
    (async () => {
      const { page, errors } = await open('polygons');
      const own = await page.evaluate(() => heuristicSuggestion(STATE.fields, STATE.fileType).vizType);
      check('polygons, own rules: plain outline', () => assert.equal(own, 'feature'));
      const s = await suggest(page, 'choropleth', 'incidenti');
      check('polygons, AI asks for choropleth: kept', () => assert.deepEqual([s.viz, s.value], ['choropleth', 'incidenti']));
      check('polygons: no page errors', () => assert.deepEqual(errors, []));
    })(),
  ]);
} finally {
  await browser.close(); server.close();
}
done();
