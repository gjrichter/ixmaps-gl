// Live check, in headless Chromium, that USER charts are drawn in the same frame as the map while the camera moves.
// The chart pane used to draw one animation frame after MapLibre, so the charts trailed the map in every pan and
// zoom. Both panes: canvas (default) and SVG. Needs network. Run: node userchart_pan.mjs [--engine ../x.js]
import assert from 'node:assert/strict';
import { serve, launch, reporter } from './live.mjs';

const { server, port } = serve();
const browser = await launch();
const { check, done } = reporter();
try {
  for (const pane of ['canvas', 'svg']) {
    const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    // the canvas pane: the centre of the last bitmap drawn
    await page.addInitScript(() => {
      const draw = CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage = function (...a) {
        if (this.canvas.className === 'ix-chart-canvas' && a.length === 9) window.__drawn = [a[5] + a[7] / 2, a[6] + a[8] / 2];
        return draw.apply(this, a);
      };
    });
    await page.goto(`http://localhost:${port}/test/userchart_pan/page.html${pane === 'svg' ? '?svg' : ''}`);
    await page.waitForFunction(svg => svg ? document.querySelector('.ix-user-charts > g:not(:empty) > [transform]') : window.__drawn, pane === 'svg', { timeout: 30000 });
    await page.waitForTimeout(1500);
    // after every animation frame: the chart's distance from where the map now projects its position
    await page.evaluate(svg => {
      const map = ixmaps.map('map_div').getMapLibre();
      const at = () => {
        if (!svg) return window.__drawn;
        const m = document.querySelector('.ix-user-charts > g:not(:empty) > [transform]').getAttribute('transform').match(/translate\(([-\d.e]+)[ ,]+([-\d.e]+)\)/);
        return [+m[1], +m[2]];
      };
      const p0 = map.project(window.AT), d0 = at(), rest = [d0[0] - p0.x, d0[1] - p0.y];
      let last = p0;
      window.__rest = Math.hypot(...rest); window.__lag = [];
      const after = new MessageChannel();
      after.port1.onmessage = () => {
        const p = map.project(window.AT), d = at();
        if (p.x !== last.x || p.y !== last.y) window.__lag.push(Math.hypot(d[0] - p.x - rest[0], d[1] - p.y - rest[1]));
        last = p;
      };
      (function frame() { requestAnimationFrame(() => { after.port2.postMessage(0); frame(); }); })();
    }, pane === 'svg');
    const follows = async (label, move) => {
      await page.evaluate(() => { window.__lag = []; });
      await move();
      await page.waitForTimeout(700);
      const lag = await page.evaluate(() => window.__lag);
      check(`${pane} ${label}: the chart is where the map projects it in every frame`, () => {
        assert.ok(lag.length >= 5, `only ${lag.length} moving frames seen`);
        assert.ok(Math.max(...lag) < 0.5, `trails by up to ${Math.max(...lag).toFixed(1)} px, ${lag.filter(x => x >= 0.5).length} of ${lag.length} frames`);
      });
    };
    const rest = await page.evaluate(() => window.__rest);
    check(`${pane} at rest: on its position`, () => assert.ok(rest < 1, `off by ${rest.toFixed(1)} px`));
    await follows('drag', async () => {
      await page.mouse.move(400, 200); await page.mouse.down();
      for (let i = 1; i <= 30; i++) { await page.mouse.move(400 + i * 6, 200 + i * 3); await page.waitForTimeout(16); }
      await page.mouse.up();
    });
    await follows('animated zoom', () => page.evaluate(() => new Promise(r => {
      const map = ixmaps.map('map_div').getMapLibre();
      map.once('moveend', r); map.easeTo({ center: [9.0, 45.5], zoom: 8.8, duration: 600 });
    })));
    await follows('jumps', () => page.evaluate(async () => {
      const map = ixmaps.map('map_div').getMapLibre();
      for (let i = 0; i < 8; i++) { map.jumpTo({ center: [9.0 + i * 0.03, 45.5] }); await new Promise(r => setTimeout(r, 60)); }
    }));
    check(`${pane} no page errors`, () => assert.deepEqual(errors, []));
    await page.close();
  }
} finally {
  await browser.close(); server.close();
}
done();
