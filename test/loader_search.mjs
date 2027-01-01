// The loader's data search in headless Chromium. Default: recorded catalogue replies and a stub AI, checks the dialog,
// the entry points and loading a result. --live: ten real searches (stub AI plans, ranking by words) whose first
// result is loaded and must be drawn. Run: node loader_search.mjs [--live] [--engine ../x.js]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { serve, launch, reporter } from './live.mjs';

const live = process.argv.includes('--live');
const { server, port } = serve();
const browser = await launch();
const { check, done } = reporter();
const url = `http://localhost:${port}/app/ixmaps-loader_70.html`;

async function open(ai) {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 800 } });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  await page.route(/api\.(mistral|openai|anthropic)\./, r => r.abort());       // no test may reach an AI provider
  await page.goto(url);
  await page.waitForFunction(() => window.STATE && STATE.mapReady, null, { timeout: 60000 });
  if (ai) await page.evaluate(replies => {
    document.getElementById('ai-provider').value = 'mistral';
    document.getElementById('ai-key-input').value = 'stub';
    window.AI_CALLS = [];
    window.callAIText = async (prompt, system) => {
      AI_CALLS.push(prompt);
      const reply = system.startsWith('You plan') ? replies.plan : replies.picks;
      if (!reply) throw new Error('stub: nessuna scelta');
      return JSON.stringify(reply);
    };
  }, ai);
  return page;
}
const finished = page => page.waitForFunction(() => document.getElementById('search-go')?.textContent === 'Cerca' && document.getElementById('search-status').textContent, null, { timeout: 100000 });
const noAI = page => page.evaluate(() => { document.getElementById('ai-provider').value = 'none'; });
const loaded = page => page.waitForFunction(() => STATE.rawData && STATE.rawData.length && (STATE.hasDrawnMap || STATE.noPosition), null, { timeout: 60000 });

if (!live) {
  const csv = 'nome,lat,lon,visitatori\n' + Array.from({ length: 30 }, (_, i) => `Museo ${i},${45 + i / 50},${9 + i / 50},${i * 10}`).join('\n');
  const recorded = async page => {
    await page.route(/dati\.gov\.it\/opendata\/api/, r => r.fulfill({ body: fs.readFileSync(new URL('./loader_search/dati.gov.it.json', import.meta.url)), contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' } }));
    await page.route(/humdata|europa\.eu|data\.gouv|socrata/, r => r.abort());
    const files = JSON.parse(fs.readFileSync(new URL('./loader_search/dati.gov.it.json', import.meta.url))).result.results.flatMap(d => d.resources.map(f => f.url));
    await page.route(u => files.includes(u.href) || files.includes(decodeURI(u.href)), r => r.fulfill({ body: csv, contentType: 'text/csv', headers: { 'Access-Control-Allow-Origin': '*' } }));
  };
  const plan = { country: 'it', searches: [{ catalog: 'dati.gov.it', query: 'musei' }, { catalog: 'HDX', query: 'museums' }] };

  const withAI = async () => {
    const page = await open({ plan, picks: { picks: [{ n: 1, file: 1, why: '<img src=x onerror="window.PWNED=1">musei' }] } });
    await recorded(page);
    await page.fill('#start-search-input', 'musei in Italia');
    await page.click('#start-search button');
    await finished(page);
    const card = await page.locator('.search-card').first().innerText();
    const status = await page.locator('#search-status').innerText();
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
    const calls = await page.evaluate(() => AI_CALLS.length);
    const pwned = await page.evaluate(() => window.PWNED);
    await noAI(page);
    await page.locator('.search-card button').first().click();
    await loaded(page);
    const state = await page.evaluate(() => ({ n: STATE.rawData.length, drawn: STATE.hasDrawnMap, type: STATE.fileType, open: document.getElementById('search-modal').classList.contains('active') }));
    check('start field: AI plan and choice give a tested card', () => { assert.match(card, /con coordinate/); assert.match(card, /30 record/); assert.equal(calls, 2); });
    check('a catalogue that is down is named', () => assert.match(status, /Non hanno risposto: HDX/));
    check('AI text enters the page as text', () => { assert.equal(pwned, undefined); assert.match(card, /<img src=x/); });
    check('"Carica" loads the file and draws the map', () => assert.deepEqual(state, { n: 30, drawn: true, type: 'csv', open: false }));
    check('no page errors (AI)', () => assert.deepEqual(page.errors, []));
  };
  const withoutAI = async () => {
    const page = await open();
    await recorded(page);
    const bar = () => page.isVisible('#url-input');
    const atStart = await bar();
    await page.evaluate(() => hide('empty-state'));   // the top bar's URL field shows once the start screen is gone
    const afterStart = await bar();
    check('the top bar has no URL field on the start screen, and has it afterwards', () => assert.deepEqual([atStart, afterStart], [false, true]));
    await page.fill('#url-input', 'cerca musei');
    await page.press('#url-input', 'Enter');
    await finished(page);
    const cards = await page.locator('.search-card').count();
    const note = await page.locator('#search-note').innerText();
    check('words in the URL field search, also without an AI key', () => { assert.equal(cards, 3); assert.match(note, /Senza chiave AI/); });
    const rule = await page.evaluate(() => ['incidenti stradali', 'https://a.it/x y.csv', 'data/my file.csv', 'my file.csv', 'file.csv', 'musei'].map(isSearchText));
    check('addresses and file names are never searched', () => assert.deepEqual(rule, [true, false, false, false, false, false]));
    await page.keyboard.press('Escape');
    const hidden = await page.evaluate(() => !document.getElementById('search-modal').classList.contains('active'));
    check('Escape closes the dialog', () => assert.ok(hidden));
    await page.click('#ai-config-btn');
    await page.waitForSelector('#chat-panel-input');
    await page.fill('#chat-panel-input', 'cerca dati sui musei');
    await page.press('#chat-panel-input', 'Enter');
    await page.waitForFunction(() => document.getElementById('search-modal').classList.contains('active'));
    const question = await page.inputValue('#search-question');
    check('chat: "cerca dati ..." opens the search before any data is loaded', () => assert.equal(question, 'sui musei'));
    check('no page errors (no AI)', () => assert.deepEqual(page.errors, []));
  };
  const local = async () => {
    const page = await open();
    await page.route('https://x.test/plain.csv', r => r.fulfill({ body: csv, contentType: 'text/csv', headers: { 'Access-Control-Allow-Origin': '*' } }));
    await page.fill('#start-search-input', 'https://x.test/plain.csv');
    await page.press('#start-search-input', 'Enter');
    await loaded(page);
    const n = await page.evaluate(() => STATE.rawData.length);
    check('a normal URL still loads', () => assert.equal(n, 30));
    const point = i => ({ type: 'Feature', properties: { a: i }, geometry: i === 1 ? null : { type: 'Point', coordinates: [9 + i / 10, 45] } });
    await page.route('https://x.test/gaps.geojson', r => r.fulfill({ body: JSON.stringify({ type: 'FeatureCollection', features: [0, 1, 2, 3].map(point) }), contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' } }));
    await page.evaluate(() => { STATE.rawData = null; loadSampleUrl('https://x.test/gaps.geojson', 'geojson'); });
    await loaded(page).catch(() => {});
    const gaps = await page.evaluate(() => [STATE.rawData && STATE.rawData.length, STATE.hasDrawnMap, STATE.geomType]);
    check('a GeoJSON with a record without geometry is drawn', () => assert.deepEqual(gaps, [4, true, 'point']));
  };
  await Promise.all([withAI(), withoutAI(), local()]);
} else {
  const s = (catalog, ...q) => q.map(query => ({ catalog, query }));
  const it = (a, b, en) => ({ country: 'it', searches: [...s('dati.gov.it', a, b), ...s('data.europa.eu', en, a)] });
  const cases = [
    ['incidenti stradali a Palermo', it('incidenti stradali palermo', 'incidenti stradali', 'road accidents palermo')],
    ['musei in Toscana', it('musei toscana', 'musei', 'museums tuscany')],
    ['colonnine di ricarica elettrica a Milano', it('colonnine ricarica milano', 'colonnine ricarica', 'charging stations milan')],
    ['farmacie in Italia', it('farmacie', 'farmacie elenco', 'pharmacies')],
    ['alberi monumentali', it('alberi monumentali', 'alberi', 'monumental trees')],
    ['scuole a Torino', it('scuole torino', 'scuole', 'schools turin')],
    ['stazioni di ricarica in Francia', { country: 'fr', searches: [...s('data.gouv.fr', 'bornes recharge', 'irve'), ...s('data.europa.eu', 'charging stations')] }],
    // HDX refuses headless browsers (HTTP 403), so here it must be reported as not answering; try it in a normal browser
    ['strutture sanitarie in Etiopia', { searches: s('HDX', 'ethiopia health facilities', 'health facilities') }],
    ['crimini a Chicago', { searches: s('Socrata', 'chicago crimes', 'crimes') }],
    ['fermate autobus a Roma', it('fermate roma', 'fermate autobus', 'bus stops rome')],
  ];
  let next = 0;
  const worker = async () => {
    while (next < cases.length) {
      const [question, plan] = cases[next++];
      let page, line = '';
      try {
        page = await open({ plan });
        const t = Date.now();
        await page.evaluate(q => openDataSearch(q), question);
        await finished(page);
        line = `${((Date.now() - t) / 1000).toFixed(0)} s, ${await page.locator('#search-status').innerText()}\n` +
          (await page.locator('.search-card').evaluateAll(l => l.map(c => '        ' + c.innerText.replace(/\s*\n\s*/g, ' | ').slice(0, 230)))).join('\n');
        const cards = await page.locator('.search-card button').count();
        let state = null;
        if (cards) {
          await noAI(page);
          await page.locator('.search-card button').first().click();
          await loaded(page).catch(() => {});
          state = await page.evaluate(() => ({ records: STATE.rawData?.length || 0, drawn: !!STATE.hasDrawnMap, table: !!STATE.noPosition, status: document.getElementById('toast').textContent }));
        }
        check(`${question}: ${line}\n        -> ${JSON.stringify(state)}`, () => { if (state) assert.ok(state.records && (state.drawn || state.table), 'the first result did not load'); });
      } catch (e) { check(`${question}: ${line}`, () => { throw e; }); }
      await page?.context().close();
    }
  };
  await Promise.all([worker(), worker(), worker(), worker(), worker()]);
}
await browser.close();
server.close();
done();
