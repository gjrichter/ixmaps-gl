// Live check, in headless Chromium, that resizing USER charts does not draw them again: a chart's markup is
// drawn at size = radius / px-per-unit, and the scale is in both, so changeThemeStyle "scale" (the size slider)
// only changes the pane's px-per-unit. Counts the calls of the page's own chart function — a deterministic
// number (the snapshot harness compares output and cannot see work done; keying the chart cache on the scale
// made every resize redraw every chart, ~1.8 s on 8000 charts, and still passed it).
// Needs network. Run: node userchart_resize.mjs [--engine ../x.js]
import assert from 'node:assert/strict';
import { serve, launch, reporter } from './live.mjs';

const { server, port } = serve();
const browser = await launch();
const { check, done } = reporter();
try {
  const page = await browser.newPage({ viewport: { width: 900, height: 650 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(`http://localhost:${port}/test/userchart_resize/page.html`);
  await page.waitForFunction(() => window.ixmaps && ixmaps.getThemeObj && ixmaps.getThemeObj('users') && window.calls > 0, null, { timeout: 90000 });
  await page.waitForTimeout(4000);
  // the number of chart-function calls one change makes, once the map has settled
  const callsOf = async fn => {
    await page.evaluate(() => { window.calls = 0; });
    await page.evaluate(fn);
    await page.waitForTimeout(2500);
    return page.evaluate(() => window.calls);
  };
  const drawn = await page.evaluate(() => window.calls);
  check('the USER charts are drawn by the page\'s function (the check can see calls)', () => assert.equal(drawn >= 6, true, `${drawn} calls`));
  const s1 = await callsOf(() => ixmaps.changeThemeStyle('users', 'scale:1.5', 'set'));
  check('scale 1 → 1.5: no chart is drawn again', () => assert.equal(s1, 0));
  const s2 = await callsOf(() => ixmaps.map('uc').changeThemeStyle('users', 'scale:0.7', 'set'));
  check('scale 1.5 → 0.7 (through the map handle): no chart is drawn again', () => assert.equal(s2, 0));
  const s3 = await callsOf(() => ixmaps.changeThemeStyle('users', 'scale:0.7', 'set'));
  check('the same scale set again: no chart is drawn again', () => assert.equal(s3, 0));
  // the guard must not hide a real change: a style the chart reads still redraws every chart
  const t1 = await callsOf(() => ixmaps.changeThemeStyle('users', 'textscale:2', 'set'));
  check('textscale change: every chart is drawn again', () => assert.equal(t1, 6));
  check('no page errors', () => assert.deepEqual(errors, []));
} finally {
  await browser.close(); server.close();
}
done();
