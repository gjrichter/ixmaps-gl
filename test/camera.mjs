// Live check, in headless Chromium, of the camera API on a Mercator and an Equal Earth plane map: view() with
// pitch / bearing (build time and live), setCamera (partial, array center, eased with duration, pitch above the
// default maxPitch), the getCamera -> setCamera round trip, the camera in getProjectString / loadProject, the save
// page of the tools add-on (.view({...}) reproduces the camera) and the camerahash option (written on moveend,
// read at load and on hashchange, other hash parts kept, off by default, runtime switch).
// Needs network (MapLibre / deck.gl from unpkg). Run: node camera.mjs [--engine ../x.js]
import assert from 'node:assert/strict';
import { serve, launch, reporter } from './live.mjs';

const { server, port } = serve();
const browser = await launch();
const { check, done } = reporter();
const near = (a, b, e = 0.02) => assert.ok(Math.abs(a - b) <= e, `${a} is not within ${e} of ${b}`);
const nearCam = (c, w, eCenter = 1e-3) => {
  if (w.center) { near(c.center.lat, w.center.lat, eCenter); near(c.center.lng, w.center.lng, eCenter); }
  if (w.zoom != null) near(c.zoom, w.zoom, 0.05);
  if (w.pitch != null) assert.equal(c.pitch, w.pitch);
  if (w.bearing != null) assert.equal(c.bearing, w.bearing);
};
try {
  for (const proj of ['', 'equalearth']) {
    const tag = proj || 'mercator';
    const errors = [];
    const open = async (query = '', hash = '') => {
      const page = await browser.newPage({ viewport: { width: 900, height: 600 } });
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(`http://localhost:${port}/test/camera/page.html?${[proj && 'proj=' + proj, query].filter(Boolean).join('&')}${hash}`);
      await page.evaluate(() => window.__ready);
      await page.waitForTimeout(300);
      return page;
    };
    const cam = p => p.evaluate(() => ixmaps.map().getCamera());
    const hashOf = p => p.evaluate(() => location.hash);
    const run = async (p, f, a) => { const r = await p.evaluate(f, a); await p.waitForTimeout(400); return r; };

    // ---- view(), setCamera, round trip, eased move
    const page = await open();
    let c = await cam(page);
    check(`${tag}: build-time view() carries pitch and bearing`, () => nearCam(c, { zoom: 5, pitch: 40, bearing: 20, ...(proj ? {} : { center: { lat: 45, lng: 9 } }) }));
    const z0 = c.zoom;
    await run(page, () => ixmaps.map().setCamera({ pitch: 70 }));
    c = await cam(page);
    check(`${tag}: setCamera({pitch: 70}) goes above the default maxPitch, the other channels stay`, () => nearCam(c, { zoom: z0, pitch: 70, bearing: 20 }));
    await run(page, () => ixmaps.map().setCamera({ center: [46, 10], zoom: 6, bearing: -100, pitch: 10 }));
    c = await cam(page);
    check(`${tag}: setCamera with an [lat, lng] center and every channel`, () => nearCam(c, { center: { lat: 46, lng: 10 }, zoom: 6, pitch: 10, bearing: -100 }));
    await run(page, () => { const m = ixmaps.map(); m.setCamera(m.getCamera()); });
    const again = await cam(page);
    check(`${tag}: getCamera -> setCamera leaves the camera unchanged`, () => assert.deepEqual(again, c));
    const moving = await page.evaluate(() => { ixmaps.map().setCamera({ bearing: 90 }, { duration: 500 }); return ixmaps.map().getMapLibre().isMoving(); });
    await page.waitForTimeout(900);
    c = await cam(page);
    check(`${tag}: setCamera with duration is one eased move (isMoving, ends on the target)`, () => { assert.equal(moving, true); assert.equal(c.bearing, 90); });
    await run(page, () => ixmaps.map().view({ center: { lat: 44, lng: 11 }, zoom: 7, pitch: 25, bearing: 5 }));
    c = await cam(page);
    check(`${tag}: live view({center, zoom, pitch, bearing})`, () => nearCam(c, { center: proj ? undefined : { lat: 44, lng: 11 }, zoom: 7, pitch: 25, bearing: 5 }));
    await run(page, () => ixmaps.map().view([43, 12], 8));
    c = await cam(page);
    check(`${tag}: view([lat, lng], zoom) is unchanged and keeps the tilt`, () => nearCam(c, { zoom: 8, pitch: 25 }));

    // ---- project string
    await run(page, () => ixmaps.map().setCamera({ center: [44.5, 10.5], zoom: 6.5, pitch: 33, bearing: -40 }));
    const ps = JSON.parse(await page.evaluate(() => ixmaps.getProjectString()));
    const camA = await cam(page);
    check(`${tag}: getProjectString writes pitch and bearing`, () => { assert.equal(ps.map.pitch, 33); assert.equal(ps.map.bearing, -40); });
    await run(page, () => ixmaps.map().setCamera({ center: [40, 5], zoom: 4, pitch: 0, bearing: 0 }));
    await run(page, p => ixmaps.map().loadProject(p, 'maponly'), ps);
    const camB = await cam(page);
    check(`${tag}: loadProject restores the camera`, () => assert.deepEqual(camB, camA));
    await run(page, p => { p.map.pitch = '12'; p.map.bearing = '7'; return ixmaps.map().loadProject(p, 'maponly'); }, ps);
    c = await cam(page);
    check(`${tag}: a project's pitch / bearing as strings are read`, () => nearCam(c, { pitch: 12, bearing: 7 }));
    await run(page, p => ixmaps.map().loadProject(p, 'maponly keepview'), ps);
    const kept = await cam(page);
    check(`${tag}: keepview leaves the camera alone`, () => assert.deepEqual(kept, c));
    await run(page, () => ixmaps.map().setCamera({ pitch: 0, bearing: 0 }));
    const ps0 = JSON.parse(await page.evaluate(() => ixmaps.getProjectString()));
    check(`${tag}: an untilted map's project string has no pitch / bearing`, () => { assert.ok(!('pitch' in ps0.map)); assert.ok(!('bearing' in ps0.map)); });

    // ---- the save page of the tools add-on
    await page.addScriptTag({ url: `http://localhost:${port}/ixmaps-gl-tools.js` });
    const want = { center: { lat: 44.5, lng: 10.5 }, zoom: 5.5, pitch: 35, bearing: -50 };
    const html = await page.evaluate(async c => {
      const api = await window.__map;
      api.setCamera(c);
      ixmaps.themeTools.attach(api);
      return ixmaps.themeTools.mapHtml('camera test');
    }, want);
    const viewCall = (html.match(/\.view\([^\n]*\)/) || [''])[0];
    check(`${tag}: the save page takes the camera in .view({...}), not a jumpTo`, () => { assert.match(viewCall, /pitch: 35/); assert.match(viewCall, /bearing: -50/); assert.ok(!/jumpTo/.test(html)); });
    const savedCam = await cam(page);
    const saved = await browser.newPage({ viewport: { width: 900, height: 600 } });
    saved.on('pageerror', e => errors.push(e.message));
    await saved.setContent(html.replace(/<script src="[^"]*ixmaps-gl[^"]*"><\/script>/, `<script src="http://localhost:${port}/ixmaps-gl.js"></script>`));
    await saved.waitForFunction(() => window.ixmaps && ixmaps.map && ixmaps.map().getMapLibre && ixmaps.map().getMapLibre() && ixmaps.map().getMapLibre().loaded(), null, { timeout: 90000 });
    await saved.waitForTimeout(500);
    const savedBack = await cam(saved);
    check(`${tag}: the saved page opens at the camera it was saved at`, () => nearCam(savedBack, { ...savedCam, center: savedCam.center }, 1e-4));
    await saved.close();
    await page.close();

    // ---- camerahash
    let p = await open('hash=1');
    let h = await hashOf(p);
    check(`${tag}: camerahash writes the camera at start`, () => assert.match(h, /^#cam=[-\d.]+,[-\d.]+,[\d.]+,40,20$/));
    await run(p, () => ixmaps.map().setCamera({ center: [44.5, 10.5], zoom: 6.5, pitch: 30, bearing: -40 }));
    h = await hashOf(p);
    c = await cam(p);
    check(`${tag}: the hash follows setCamera`, () => assert.equal(h, '#cam=' + [c.center.lat, c.center.lng, c.zoom, c.pitch, c.bearing].join(',')));
    await p.evaluate(() => { location.hash = '#cam=43,12,7,20,15'; });
    await p.waitForTimeout(600);
    c = await cam(p);
    check(`${tag}: a hashchange moves the map`, () => nearCam(c, { center: { lat: 43, lng: 12 }, zoom: 7, pitch: 20, bearing: 15 }));
    await p.close();
    p = await open('hash=1', '#cam=41,13,6,25,-30');
    c = await cam(p);
    check(`${tag}: the hash at load wins over view()`, () => nearCam(c, { center: { lat: 41, lng: 13 }, zoom: 6, pitch: 25, bearing: -30 }));
    await p.close();
    p = await open('hash=1', '#cam=42,12,5');
    c = await cam(p);
    check(`${tag}: a hash without pitch / bearing is untilted (not the page's view())`, () => nearCam(c, { center: { lat: 42, lng: 12 }, pitch: 0, bearing: 0 }));
    await p.close();
    p = await open('hash=1&key=view', '#a=1&view=41,13,6&b=2');
    await run(p, () => ixmaps.map().setCamera({ zoom: 7 }));
    h = await hashOf(p);
    check(`${tag}: other hash parts are kept, the key can be chosen`, () => assert.match(h, /^#a=1&view=[-\d.]+,[-\d.]+,7&b=2$/));
    await p.close();
    p = await open('', '#x=1');
    await run(p, () => ixmaps.map().setCamera({ zoom: 7 }));
    h = await hashOf(p);
    check(`${tag}: camerahash is off by default`, () => assert.equal(h, '#x=1'));
    await run(p, () => { ixmaps.map().options({ camerahash: true }); ixmaps.map().setCamera({ zoom: 8 }); });
    h = await hashOf(p);
    check(`${tag}: options({camerahash: true}) switches it on at runtime`, () => assert.match(h, /^#x=1&cam=[-\d.]+,[-\d.]+,8/));
    await run(p, () => ixmaps.map().options({ camerahash: false }));
    const h1 = await hashOf(p);
    await run(p, () => ixmaps.map().setCamera({ zoom: 9 }));
    h = await hashOf(p);
    check(`${tag}: options({camerahash: false}) switches it off again`, () => assert.equal(h, h1));
    await p.close();
    p = await open('hash=1', '#cam=abc,1');
    c = await cam(p);
    check(`${tag}: an invalid hash is ignored`, () => nearCam(c, { zoom: 5, pitch: 40, bearing: 20 }));
    await p.close();
    check(`${tag}: no page errors`, () => assert.deepEqual(errors, []));
  }
} finally {
  await browser.close();
  server.close();
}
done();
