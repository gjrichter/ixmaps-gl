// Live check, in headless Chromium, of a legacy flat one-page on ixmaps-gl: ports/Piemonte/
// Piemonte_Rifiuti_2014_OnePage_rc2019 (embedMap + loadMap of an SVG map, themes.js, the page's own legend,
// theme_legend.js). Checks what the port needed from the engine and the tools add-on:
//  - ixmaps.themeObj and ixmaps.getThemeStyleString, which the legend's buttons read
//  - markThemeClass toggles, unmarkThemeClass() clears all
//  - changeThemeStyle(id, "type:…", "set"): a whole new type, the theme's data flags kept
//  - the legend's chart type menu (ixmaps.makeChartMenueHTML → ixmaps.openDialog, getChartTypeMenu): the tools
//    add-on loaded on the first click only, the dialog shown, one click area over each swatch, the svg cut to
//    the rows, a click sets the type, × closes, a second open loads nothing
//  - the config dialog's chart type button: a type picked and applied keeps the theme's data
//  - the SVG map's base layers (meta.svgmaplayer, the comuni a theme takes its geometry from) survive a
//    removal / rebuild of a theme of the same layer name
// Needs network (MapLibre / deck.gl from unpkg, the CSV from S3, the comuni TopoJSON from GitHub).
// Run: node legacy.mjs [--engine ../x.js]
import assert from 'node:assert/strict';
import { serve, launch, reporter } from './live.mjs';

const { server, port } = serve();
const browser = await launch();
const { check, done } = reporter();
const T = 'Comuni_2011';
try {
  const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const toolsRequests = [];
  page.on('request', r => { if (/ixmaps-gl-tools\.js/.test(r.url())) toolsRequests.push(r.url()); });
  await page.goto(`http://localhost:${port}/ports/Piemonte/Piemonte_Rifiuti_2014_OnePage_rc2019/index.html`);
  const ready = () => page.waitForFunction(id => { const o = window.ixmaps && ixmaps.getThemeObj && ixmaps.getThemeObj(id); return !!(o && Number.isFinite(o.nMax)); }, T, { timeout: 120000, polling: 500 });
  await ready();
  await page.waitForTimeout(2000);
  const obj = () => page.evaluate(id => { const o = ixmaps.getThemeObj(id); return o && { flags: o.szFlag, nMin: o.nMin, nMax: o.nMax, marked: o.markedClass }; }, T);
  const themeIds = () => page.evaluate(() => ixmaps.getThemes().map(t => t.szId));
  const svgLayersKept = ids => ids.includes('svgmap:Comuni_2011') && ids.includes('svgmap:Limite');
  const reset = async () => {
    await page.evaluate(() => ixmaps.newTheme('raccolta differenziata', theme_percentuale_RD, 'clear'));
    await page.waitForFunction(id => { const o = ixmaps.getThemeObj(id); return !!(o && /CHOROPLETH/.test(o.szFlag) && Number.isFinite(o.nMax)); }, T, { timeout: 60000, polling: 300 });
    await page.waitForTimeout(1500);
  };

  // ---- what the legend reads
  const start = await obj();
  check('the page starts with its choropleth', () => assert.match(start.flags, /CHOROPLETH/));
  const themeObjTitle = await page.evaluate(() => ixmaps.themeObj && ixmaps.themeObj.szTitle);
  check('ixmaps.themeObj is set when a theme is drawn', () => assert.equal(themeObjTitle, 'Raccolta differenziata'));
  const styleString = await page.evaluate(id => ixmaps.getThemeStyleString(null, id), T);
  check('ixmaps.getThemeStyleString gives the type and the colours', () => { assert.match(styleString, /^type:[^;]*CHOROPLETH/); assert.match(styleString, /colorscheme:/); });
  const ids0 = await themeIds();
  check('the SVG map gives its base layers (comuni, province)', () => assert.ok(svgLayersKept(ids0), ids0.join(',')));

  // ---- class marking
  await page.evaluate(id => ixmaps.markThemeClass(id, 0), T); await page.waitForTimeout(500);
  const m1 = (await obj()).marked;
  await page.evaluate(id => ixmaps.markThemeClass(id, 0), T); await page.waitForTimeout(500);
  const m2 = (await obj()).marked;
  check('markThemeClass marks a class, the same call again unmarks it', () => { assert.equal(m1, 0); assert.equal(m2, undefined); });
  await page.evaluate(id => { ixmaps.markThemeClass(id, 1); ixmaps.markThemeClass(id, 3); }, T); await page.waitForTimeout(500);
  const m3 = (await obj()).marked;
  await page.evaluate(id => ixmaps.unmarkThemeClass(id), T); await page.waitForTimeout(500);
  const m4 = (await obj()).marked;
  check('markedClass is the class marked last; unmarkThemeClass(id) clears them all', () => { assert.equal(m3, 3); assert.equal(m4, undefined); });

  // ---- a whole new type
  await page.evaluate(() => ixmaps.changeThemeStyle(null, 'type:CHART|PIE|3D|SIZE|HEIGHT|ZEROISVALUE|NEGATIVEISVALUE|QUANTILE|VALUES', 'set'));
  await page.waitForTimeout(6000);
  const pie = await obj();
  check('changeThemeStyle "type:…" "set" draws the new type with the theme\'s data', () => {
    assert.match(pie.flags, /^CHART\|PIE\|3D/); assert.ok(Number.isFinite(pie.nMax), 'values loaded');
  });
  const ids1 = await themeIds();
  check('a type change keeps the SVG map\'s base layers', () => assert.ok(svgLayersKept(ids1), ids1.join(',')));

  // ---- the legend's chart type menu
  await reset();
  check('the tools add-on is not loaded before it is needed', () => assert.equal(toolsRequests.length, 0));
  await page.click('a[id^=chartmenubutton]');
  await page.waitForFunction(() => document.querySelectorAll('#getchartmenutarget > g').length > 0 && document.querySelector('.ix-gl-dialog') && document.querySelector('.ix-gl-dialog').style.display !== 'none', null, { timeout: 20000, polling: 100 });
  await page.waitForTimeout(300);
  const menu = await page.evaluate(() => {
    const svg = document.querySelector('#menuDiv svg');
    const sw = [...document.querySelectorAll('#getchartmenutarget > g > rect:first-child')].map(r => r.getBoundingClientRect());
    const ar = [...document.querySelectorAll('#menuDiv a > div')].map(d => d.getBoundingClientRect());
    let worst = 0;
    sw.forEach((s, i) => { const a = ar[i]; if (a) worst = Math.max(worst, Math.abs(s.x + s.width / 2 - a.x - a.width / 2), Math.abs(s.y + s.height / 2 - a.y - a.height / 2)); });
    return { swatches: sw.length, links: ar.length, worst, height: Number(svg.getAttribute('height')), title: (document.querySelector('.ix-gl-dialog-title') || {}).textContent };
  });
  check('the first click loads the tools add-on once', () => assert.equal(toolsRequests.length, 1));
  check('the menu dialog shows with the theme\'s title', () => assert.equal(menu.title, 'Raccolta differenziata'));
  check('one-value theme: flat\'s 16 types, one click area each', () => { assert.equal(menu.swatches, 16); assert.equal(menu.links, 16); });
  check('each click area lies over its swatch', () => assert.ok(menu.worst <= 6, 'off by ' + menu.worst + ' px'));
  check('the swatch svg is cut to its rows (4 × 80 px a row)', () => assert.equal(menu.height, Math.ceil(16 / 4) * 80 + 4));
  await page.evaluate(() => { const a = [...document.querySelectorAll('#menuDiv a')].find(a => /type:CHART\|BUBBLE/.test(a.getAttribute('href'))); location.href = a.getAttribute('href'); });
  await page.waitForTimeout(6000);
  const bubble = await obj();
  check('a click on a swatch sets that type, the theme\'s data flags kept', () => {
    assert.match(bubble.flags, /^CHART\|BUBBLE/); assert.match(bubble.flags, /QUANTILE/); assert.ok(Number.isFinite(bubble.nMax));
  });
  await page.evaluate(() => [...document.querySelectorAll('.ix-gl-dialog span')].find(s => s.textContent === '×').click());
  const afterClose = await page.locator('.ix-gl-dialog').count();
  check('× closes the menu dialog', () => assert.equal(afterClose, 0));
  await page.click('a[id^=chartmenubutton]');
  await page.waitForTimeout(800);
  const reopened = await page.evaluate(() => document.querySelectorAll('#getchartmenutarget > g').length);
  check('opened again: the swatches at once, no new load', () => { assert.ok(reopened > 0); assert.equal(toolsRequests.length, 1); });
  await page.evaluate(() => [...document.querySelectorAll('.ix-gl-dialog span')].find(s => s.textContent === '×').click());

  // ---- the config dialog's chart type button
  await reset();
  // the tool bar (right-click on the map) knows the map; config for the theme
  const box = await page.evaluate(() => { const c = document.querySelector('.maplibregl-canvas'); const r = c.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2, { button: 'right' });
  await page.waitForSelector('.ixgt-menu');
  await page.keyboard.press('Escape');
  await page.evaluate(id => ixmaps.themeTools.config(id), T);
  await page.waitForSelector('.ixgt-tabs button');
  await page.evaluate(() => [...document.querySelectorAll('.ixgt-tabs button')].find(b => b.textContent === 'type').click());
  // the footer shows the form's type once the grammar registry (jsDelivr) is there
  await page.waitForFunction(() => !/loading/.test(document.querySelector('.ixgt-foot .ixgt-note').textContent), null, { timeout: 30000, polling: 200 });
  await page.click('.ixgt-typebtn');
  const cells = await page.evaluate(() => document.querySelectorAll('.ixgt-typemenu g[role=button]').length);
  check('config dialog: the chart type button shows the menu\'s swatches', () => assert.equal(cells, 16));
  await page.evaluate(() => { const c = [...document.querySelectorAll('.ixgt-typemenu g[role=button]')].find(g => /^pie 3d size height/.test(g.getAttribute('aria-label'))); c.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
  const formType = await page.evaluate(() => document.querySelector('.ixgt-foot .ixgt-note').textContent);
  const notYet = (await obj()).flags;
  check('a swatch sets the form\'s type, not yet the theme', () => { assert.match(formType, /^CHART\|PIE\|3D\|SIZE\|HEIGHT/); assert.match(notYet, /CHOROPLETH/); });
  await page.evaluate(() => [...document.querySelectorAll('.ixgt-btns button')].find(b => b.textContent === 'Apply').click());
  await page.waitForFunction(id => { const o = ixmaps.getThemeObj(id); return !!(o && /^CHART\|PIE/.test(o.szFlag)); }, T, { timeout: 30000, polling: 300 });
  await page.waitForTimeout(3000);
  const applied = await obj();
  const ids2 = await themeIds();
  check('Apply rebuilds the theme with the new type and its data (no NaN legend)', () => assert.ok(Number.isFinite(applied.nMin) && Number.isFinite(applied.nMax), JSON.stringify(applied)));
  check('the rebuild keeps the SVG map\'s base layers', () => assert.ok(svgLayersKept(ids2), ids2.join(',')));
  await page.evaluate(() => ixmaps.themeTools.close());

  // ---- the legend's delete button: ixmaps.removeTheme(<layer name>)
  await reset();
  await page.evaluate(id => ixmaps.removeTheme(id), T);
  await page.waitForTimeout(2000);
  const ids3 = await themeIds();
  check('removeTheme(layer name) removes the theme', () => assert.ok(!ids3.includes(T), ids3.join(',')));
  check('… not the SVG map\'s base layers of that name', () => assert.ok(svgLayersKept(ids3), ids3.join(',')));

  check('no page errors', () => assert.deepEqual(errors, []));
} finally {
  await browser.close();
  server.close();
}
done();
