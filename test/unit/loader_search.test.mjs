// The loader's data search (app/search/): plan and pick checking, position rules, the flow with a stub AI and probe.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { checkPicks, checkPlan, keywords, rankByWords, searchData } from '../../app/search/pipeline.js';
import { positionOf, probeFile } from '../../app/search/probe.js';
import { CATALOGS, searchCatalog } from '../../app/search/catalogs.js';

// the loader's own patterns, read from the page so that the two cannot drift apart
const html = fs.readFileSync(new URL('../../app/ixmaps-loader_70.html', import.meta.url), 'utf8');
const pattern = name => new RegExp(new RegExp(`var ${name} = /(.+)/i;`).exec(html)[1], 'i');
const rules = { lat: pattern('LAT_NAMES'), lon: pattern('LON_NAMES'), geo: pattern('GEO_NAMES') };
const recorded = id => JSON.parse(fs.readFileSync(new URL(`../loader_search/${id}.json`, import.meta.url), 'utf8'));

async function probeBody(body, format, init) {
  const real = globalThis.fetch;
  globalThis.fetch = async () => { if (body instanceof Error) throw body; return new Response(body, init); };
  try { return await probeFile({ url: 'https://x.test/f', format }, rules); } finally { globalThis.fetch = real; }
}

test('plan: unknown catalogues, empty and repeated queries are dropped, 8 searches at most', () => {
  const p = checkPlan({ country: 'IT', searches: [{ catalog: 'evil.example', query: 'a' }, { catalog: 'DATI.GOV.IT', query: ' musei ' },
    { catalog: 'dati.gov.it', query: 'Musei' }, { catalog: 'HDX', query: '' }, ...Array.from({ length: 12 }, (_, i) => ({ catalog: 'HDX', query: 'q' + i }))] });
  assert.equal(p.country, 'it');
  assert.equal(p.searches.length, 8);
  assert.deepEqual([p.searches[0].catalog.id, p.searches[0].query], ['dati.gov.it', 'musei']);
  assert.deepEqual(checkPlan(null), { country: null, searches: [] });
  assert.equal(checkPlan({ country: 'Italia' }).country, null);
});

test('picks: only numbers from the list count; a URL from the model is ignored', () => {
  const items = [{ resources: [{ url: 'a' }, { url: 'b' }] }, { resources: [{ url: 'c' }] }];
  const picks = checkPicks({ picks: [{ n: 9 }, { n: 0 }, { n: '1' }, { n: 1.5 }, { n: 1, file: 2, url: 'https://invented.test' }, { n: 1 }, { n: 2, file: 7 }] }, items);
  assert.deepEqual(picks.map(p => [items.indexOf(p.item), p.file?.url]), [[0, 'b'], [1, undefined]]);
  assert.deepEqual(checkPicks({}, items), []);
});

test('ranking by words: title before description, no match left out, accents ignored', () => {
  assert.deepEqual(keywords('Cerca dati sulle università di Roma'), ['sulle', 'universita', 'roma']);
  const item = (title, description) => ({ title, description, org: '', tags: [] });
  const items = [item('Bilancio', 'spese'), item('Elenco', 'università'), item('Università', '')];
  assert.deepEqual(rankByWords('universita', items).map(p => p.item.title), ['Università', 'Elenco']);
});

test('position: the loader\'s column names, degrees only', () => {
  assert.equal(positionOf([{ Latitudine: '38.1', LONGITUDINE: '13.3' }], rules), 'yes');
  assert.equal(positionOf([{ x: '1514321', y: '5034567' }], rules), 'projected');
  assert.equal(positionOf([{ lat: '', lon: '' }], rules), 'no');
  assert.equal(positionOf([{ comune: 'Palermo', n: '3' }], rules), 'no');
  assert.equal(positionOf([{ shape: '{"type":"Point","coordinates":[13.3,38.1]}' }], rules), 'yes');
  assert.equal(positionOf([{ geom: 'POINT (13.3 38.1)' }], rules), 'no'); // WKT text: not a form that is promised
});

test('file test: what is data and what is not', async () => {
  const csv = await probeBody('nome;lat;lon\nA;38,1;13,3\nB;38.2;13.4\n', 'CSV');
  assert.deepEqual([csv.ok, csv.type, csv.position, csv.records], [true, 'csv', 'yes', 2]);
  const geo = await probeBody('{"type":"FeatureCollection","features":[{"type":"Feature","properties":{},"geometry":{"type":"Point","coordinates":[13,38]}}]}', 'JSON');
  assert.deepEqual([geo.type, geo.position], ['geojson', 'yes']);  // the content decides, not the catalogue's label
  const metres = await probeBody('{"type":"FeatureCollection","features":[{"type":"Feature","geometry":{"type":"Point","coordinates":[1514321,5034567]}}]}', 'GEOJSON');
  assert.equal(metres.position, 'projected');
  for (const [body, format, init, reason] of [
    ['<!DOCTYPE html><html></html>', 'CSV', {}, 'è una pagina web, non dati'], ['PK\u0003\u0004', 'CSV', {}, 'è uno ZIP'], ['', 'CSV', {}, 'file vuoto'],
    ['a,b\n', 'CSV', {}, 'nessuna tabella leggibile'], ['{"type":"FeatureCollection","features":[]}', 'GEOJSON', {}, 'nessun record'],
    ['{"type":"Collection","stac_version":"1.0.0","links":[{"rel":"self","href":"x"}]}', 'JSON', {}, 'metadati, non dati'],
    ['gone', 'CSV', { status: 404 }, 'HTTP 404'], [new TypeError('Failed to fetch'), 'CSV', {}, 'non accessibile dal browser'],
  ]) assert.deepEqual(await probeBody(body, format, init), { ok: false, reason });
});

test('a GeoJSON feature larger than the tested head still counts', async () => {
  const ring = Array.from({ length: 40000 }, (_, i) => [13 + i / 1e6, 38]);
  const bytes = new TextEncoder().encode(JSON.stringify({ type: 'FeatureCollection', features: [{ type: 'Feature', geometry: { type: 'Polygon', coordinates: [ring] } }] }));
  let at = 0;                                                          // in 64 KB pieces, as a network delivers it
  const body = new ReadableStream({ pull(c) { if (at >= bytes.length) c.close(); else c.enqueue(bytes.slice(at, at += 65536)); } });
  const r = await probeBody(body, 'GEOJSON');
  assert.deepEqual([r.ok, r.position, r.records], [true, 'yes', undefined]);
});

for (const c of CATALOGS) {
  test(`recorded reply of ${c.id}: items with loadable files, titles and pages`, async () => {
    const items = await searchCatalog(c, 'x', { client: { json: async () => recorded(c.id) }, limit: 3 });
    assert.equal(items.length, 3);
    for (const i of items) {
      assert.ok(i.title && !i.title.includes('[object'), i.title);
      assert.match(i.url, /^https:\/\//);
      assert.ok(i.resources.every(r => /^https?:/.test(r.url) && !['ZIP', 'SHP', 'XLSX'].includes(r.format)));
    }
  });
}

// ── the flow ──
const client = (id, host = id) => ({ json: async url => { if (!url.includes(host)) throw new Error('down'); return recorded(id); } });
const plan = JSON.stringify({ searches: [{ catalog: 'dati.gov.it', query: 'musei' }, { catalog: 'HDX', query: 'museums' }] });
const good = { ok: true, type: 'csv', position: 'yes', records: 5 };

test('flow: AI plan, AI picks, one catalogue down', async () => {
  const seen = [];
  const out = await searchData('musei', { rules, client: client('dati.gov.it'),
    ask: async (prompt, system) => { seen.push(prompt); return system.startsWith('You plan') ? '```json\n' + plan + '\n```' : '{"picks":[{"n":2,"file":1,"why":"ok"}]}'; },
    probe: async () => good });
  assert.equal(seen.length, 2);
  assert.deepEqual(out.failed, ['HDX']);
  assert.equal(out.aiError, '');
  assert.equal(out.results.length, 1);
  assert.equal(out.results[0].file.url, out.results[0].item.resources[0].url);
  assert.equal(out.results[0].why, 'ok');
});

test('flow: nothing opens -> one more round, never more than 4 AI requests, reasons kept', async () => {
  let asked = 0;
  const out = await searchData('musei', { rules, client: client('dati.gov.it'),
    ask: async (p, system) => { asked++; return system.startsWith('You plan') ? plan : '{"picks":[{"n":1,"why":""}]}'; },
    probe: async () => ({ ok: false, reason: 'HTTP 404' }) });
  assert.equal(asked, 4);
  assert.equal(out.results.length, 0);
  assert.equal(out.rejected[0].test.reason, 'HTTP 404');
});

test('flow: the AI fails -> searched by words, and the error is reported', async () => {
  const out = await searchData('musei', { rules, client: client('dati.gov.it'), ask: async () => { throw new Error('HTTP 401'); }, probe: async () => good });
  assert.equal(out.aiError, 'HTTP 401');
  assert.equal(out.results.length, 3);
});

test('flow: the AI fails after the plan -> the planned terms rank, not only the question\'s language', async () => {
  const out = await searchData('strutture in Etiopia', { rules, client: client('HDX', 'humdata'),
    ask: async (p, system) => { if (system.startsWith('You plan')) return '{"searches":[{"catalog":"HDX","query":"ethiopia health"}]}'; throw new Error('HTTP 500'); },
    probe: async () => good });
  assert.equal(out.results[0].item.title, 'Ethiopia - Health Facilities');
});

test('flow: a file with a position is preferred over a table, in a dataset and between datasets', async () => {
  let n = 0;
  const out = await searchData('musei', { rules, client: client('dati.gov.it'), probe: async file => ({ ...good, position: n++ === 0 || file.format === 'CSV' ? 'no' : 'yes' }) });
  const positions = out.results.map(r => r.test.position);
  assert.ok(positions.includes('yes'));
  assert.deepEqual(positions, [...positions].sort().reverse());
});

test('flow: cancelled', async () => {
  const ctrl = new AbortController();
  await assert.rejects(searchData('musei', { rules, client: client('dati.gov.it'), signal: ctrl.signal, ask: async () => { ctrl.abort(); return plan; }, probe: async () => good }), { name: 'AbortError' });
});
