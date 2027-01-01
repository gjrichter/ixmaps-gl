// Live check, in headless Chromium, that polygons stay where the map projects them when the map's container changes
// size without a window resize (a page growing next to the map). deck.gl's framebuffer used to keep the old height,
// and every deck-drawn polygon and line slid by the difference. Needs network. Run: node resize.mjs
import assert from 'node:assert/strict';
import { serve, launch, reporter } from './live.mjs';

const { server, port } = serve();
const browser = await launch();
const { check, done } = reporter();
try {
  // a map that is resized before deck.gl has drawn anything (a side panel opening with the first data): the canvas must
  // follow its box, or the basemap fills only a part of it and every symbol is squeezed
  await Promise.all([1, 2].map(async deviceScaleFactor => {
    const page = await browser.newPage({ viewport: { width: 1000, height: 900 }, deviceScaleFactor });
    await page.goto(`http://localhost:${port}/test/resize/empty.html`);
    await page.waitForFunction(() => window.ixmaps && ixmaps.map('map_div').getMapLibre && ixmaps.map('map_div').getMapLibre(), null, { timeout: 60000 });
    await page.waitForTimeout(2500);
    for (const [w, h] of [[600, 500], [700, 420]]) {
      const size = await page.evaluate(async ([w, h]) => {
        const s = document.getElementById('map_div').style; s.width = w + 'px'; s.height = h + 'px';
        await new Promise(r => setTimeout(r, 1200));
        const c = ixmaps.map('map_div').getMapLibre().getCanvas();
        return [c.width, c.height];
      }, [w, h]);
      check(`x${deviceScaleFactor} empty map to ${w} x ${h}: the canvas has the size of its box`, () =>
        assert.deepEqual(size, [w * deviceScaleFactor, h * deviceScaleFactor]));
    }
    await page.close();
  }));
  for (const deviceScaleFactor of [1, 2]) {
    const page = await browser.newPage({ viewport: { width: 1000, height: 900 }, deviceScaleFactor });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(`http://localhost:${port}/test/resize/page.html`);
    await page.waitForFunction(() => window.ixmaps && ixmaps.map('map_div').getMapLibre && ixmaps.map('map_div').getMapLibre(), null, { timeout: 60000 });
    await page.waitForTimeout(3000);
    // drawn corner of the red box minus the projected one, in CSS pixels
    const offset = async () => {
      const png = await page.locator('#map_div').screenshot();
      return page.evaluate(async ([b64, dpr]) => {
        const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
        const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
        const g = c.getContext('2d'); g.drawImage(img, 0, 0);
        const d = g.getImageData(0, 0, c.width, c.height).data;
        let x0 = Infinity, y0 = Infinity;
        for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
          const o = (y * c.width + x) * 4;
          if (d[o] > 240 && d[o + 1] < 20 && d[o + 2] < 20) { if (x < x0) x0 = x; if (y < y0) y0 = y; }
        }
        const p = ixmaps.map('map_div').getMapLibre().project(window.NW);
        return { dx: x0 / dpr - p.x, dy: y0 / dpr - p.y };
      }, [png.toString('base64'), deviceScaleFactor]);
    };
    const aligned = async label => {
      const o = await offset();
      check(`x${deviceScaleFactor} ${label}: polygon where the map projects it`, () =>
        assert.ok(Math.abs(o.dx) <= 1.5 && Math.abs(o.dy) <= 1.5, `off by ${o.dx.toFixed(1)}, ${o.dy.toFixed(1)} px`));
    };
    await aligned('at load');
    for (const [w, h, label] of [[700, 540, 'taller'], [700, 420, 'shorter'], [820, 420, 'wider'], [640, 560.5, 'both, fractional height']]) {
      await page.evaluate(([w, h]) => { const s = document.getElementById('map_div').style; s.width = w + 'px'; s.height = h + 'px'; }, [w, h]);
      await page.waitForTimeout(700);
      await aligned(label);
    }
    check(`x${deviceScaleFactor} no page errors`, () => assert.deepEqual(errors, []));
    await page.close();
  }
} finally {
  await browser.close(); server.close();
}
done();
