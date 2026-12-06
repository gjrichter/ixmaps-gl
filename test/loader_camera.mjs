// Live check, in headless Chromium, that the loader (app/ixmaps-loader_70.html) carries the live map's tilt and
// rotation into the code it generates ("Pagina (HTML)") and its view JSON, and that an untilted map generates the
// old [lat, lng], zoom form. Needs network (MapLibre / deck.gl from unpkg). Run: node loader_camera.mjs [--engine ../x.js]
import assert from 'node:assert/strict';
import { serve, launch, reporter } from './live.mjs';

const { server, port } = serve();
const browser = await launch();
const { check, done } = reporter();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(`http://localhost:${port}/app/ixmaps-loader_70.html`);
  await page.waitForFunction(() => window.STATE && STATE.mapReady && STATE.glApi && STATE.glApi.map.loaded(), null, { timeout: 90000 });
  // a recorded layer is what generateMapCode() needs (the loader records it while it draws a map)
  await page.evaluate(() => { STATE.codeLayers = [{ name: 'layer1', calls: [{ method: 'data', args: [{ url: 'https://example.org/a.csv', type: 'csv' }] }] }]; STATE.dataUrl = 'https://example.org/a.csv'; });
  const code = () => page.evaluate(() => generateMapCode());
  const viewLine = html => (html.match(/map\.view\([^\n]*\)/) || [''])[0];

  let html = await code();
  check('untilted map: the old map.view([lat, lng], zoom) form', () => assert.match(viewLine(html), /^map\.view\(\[[-\d.]+,[-\d.]+\], [-\d.]+\)$/));
  await page.evaluate(() => STATE.glApi.map.jumpTo({ pitch: 45, bearing: 30 }));
  html = await code();
  check('tilted and rotated: map.view({ center, zoom, pitch, bearing })', () => assert.match(viewLine(html), /^map\.view\(\{ center: \{ lat: [-\d.]+, lng: [-\d.]+ \}, zoom: [-\d.]+, pitch: 45, bearing: 30 \}\)$/));
  await page.evaluate(() => STATE.glApi.map.jumpTo({ pitch: 0, bearing: -120 }));
  html = await code();
  check('rotated only: only the bearing is written', () => { const l = viewLine(html); assert.match(l, /bearing: -120 \}\)$/); assert.ok(!/pitch/.test(l)); });
  const mapJson = await page.evaluate(() => JSON.parse(mapText()).view);
  check('the view JSON carries the bearing', () => assert.equal(mapJson.bearing, -120));

  // the generated page opens at the camera it was generated at
  await page.evaluate(() => STATE.glApi.map.jumpTo({ pitch: 40, bearing: 25 }));
  html = await code();
  const live = await page.evaluate(() => ({ pitch: STATE.glApi.map.getPitch(), bearing: STATE.glApi.map.getBearing() }));
  const gen = await browser.newPage({ viewport: { width: 900, height: 600 } });
  gen.on('pageerror', e => errors.push(e.message));
  const local = html.replace(/<script src="[^"]*ixmaps-gl[^"]*"><\/script>/, `<script src="http://localhost:${port}/ixmaps-gl.js"></script>`)
    .replace(/map => \{\n  map\.layer[\s\S]*?\n\}\);\n<\/script>/, 'map => {});\n</script>'); // no data fetch from example.org
  await gen.setContent(local);
  // the camera is set when the map is built; the basemap tiles need not have loaded
  await gen.waitForFunction(() => window.ixmaps && ixmaps.map && ixmaps.map().getMapLibre && ixmaps.map().getMapLibre(), null, { timeout: 90000 });
  await gen.waitForTimeout(1500);
  const back = await gen.evaluate(() => ({ pitch: ixmaps.map().getMapLibre().getPitch(), bearing: ixmaps.map().getMapLibre().getBearing() }));
  check('the generated page opens tilted and rotated as the live map was', () => { assert.equal(back.pitch, live.pitch); assert.ok(Math.abs(back.bearing - live.bearing) < 0.1); });
  await gen.close();

  check('no page errors', () => assert.deepEqual(errors, []));
} finally {
  await browser.close();
  server.close();
}
done();
