// What the browser tests share: a server, a browser, and pages that run the whole game without drawing it, which is nearly all of what they used to wait for.
//   const { page, close, root } = await browser();  const { p, bad } = await page({ width, height, draw, touch });  await start(p, 'index.html?q=0')
// draw: true draws as usual until start() is done, so that a shader that won't compile is still caught. bad: errors on the page, to be empty at the end
import { createRequire } from 'node:module'; import { serve, ARGS } from '../tools/shot.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const still = on => { window.still = on; const G = WebGL2RenderingContext.prototype; for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const was = G[k]; G[k] = function (...a) { if (!window.still) was.apply(this, a); }; } };
export async function browser() {
  const s = await serve(), b = await chromium.launch({ args: ARGS }), root = `http://localhost:${s.address().port}/`;
  return {
    b, root, close: async () => { await b.close(); s.close(); },
    async page({ width = 240, height = 420, draw = false, touch = false, workers = 'block' } = {}) {       // workers: 'allow' for the copy kept for playing with no signal, which would otherwise get between a test and p.route()
      const c = await b.newContext({ serviceWorkers: workers, viewport: { width, height }, hasTouch: touch, isMobile: touch }), p = await c.newPage(), bad = [];
      p.on('pageerror', e => bad.push(e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning' && !/GPU stall|GL Driver|registration blocked by Playwright/i.test(m.text())) bad.push(m.text().slice(0, 300)); });
      await p.addInitScript(still, !draw); return { p, bad };
    },
  };
}
export const ready = async p => { await p.waitForFunction('window.ready', null, { timeout: 70000 }); await p.evaluate('window.blind = window.still = true'); };
export const start = async (p, url) => { await p.goto(url); await ready(p); };
// the card before you fish fits every phone, either way up, with nothing to scroll
export async function fits(p, name) {
  const was = p.viewportSize(), bad = [];
  for (const [width, height] of [[393, 760], [393, 660], [375, 553], [320, 568], [844, 390], [667, 331]]) {
    await p.setViewportSize({ width, height }); const over = () => p.evaluate(`Math.max(0, ...[...document.querySelectorAll('.tips, .tips *')].map(e => /auto|scroll/.test(getComputedStyle(e).overflowY) ? e.scrollHeight - e.clientHeight : 0))`);
    let n; for (let i = 0; i < 20 && (n = await over()) > 1; i++) await p.waitForTimeout(100);       // the page is told of its new size a moment later
    if (n > 1) bad.push(`${width}x${height} by ${n}`);
  }
  await p.setViewportSize(was); if (bad.length) throw Error(`${name}: the card needs scrolling at ${bad.join(', ')}`);
}
