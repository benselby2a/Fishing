// node tests/run.mjs placessky-reef : away from the Menai Strait too, the sky is there when you come back to the game (js/revive.js)
import assert from 'node:assert/strict'; import { browser, start } from './browser.mjs';
const { page, close, root } = await browser(), all = ['reef', 'broads', 'lymington'], only = process.argv[2]; assert(!only || all.includes(only), 'no such place: ' + only);
try {
  // a phone takes back the memory the sky was painted in while you are elsewhere, saying so or not: it is painted again as you come back, even behind a panel
  await Promise.all(all.filter(n => !only || n === only).map(async place => { const { p, bad } = await page({ height: 200, draw: true }); await start(p, `${root}places/index.html?place=${place}&q=0`); const back = why => p.waitForFunction('!renderer.getContext().isContextLost() && !stage.lost', null, { timeout: 40000 }).catch(() => assert.fail(`${place}: the sky is not painted again, ${why}`));
    await p.evaluate('window.still = false');        // this looks at what has been painted, so draw again
    assert.equal(await p.evaluate(`(() => { let t; scene.traverse(o => { t ||= o.material?.uniforms?.tSky?.value; }); renderer.setRenderTarget(t.renderTarget); renderer.clear(); renderer.setRenderTarget(null); return stage.lost; })()`), true, 'the sky is gone'); await p.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); await back('thrown away quietly');
    await p.evaluate(`(async () => { const e = renderer.getContext().getExtension('WEBGL_lose_context'); e.loseContext(); await new Promise(r => setTimeout(r, 200)); e.restoreContext(); })()`); await back('the canvas lost'); assert.deepEqual(bad.filter(m => !/delete: object does not belong|context lost/i.test(m)), [], place); await p.close(); }));
  // rain and snow fall round you, though at Guernsey you are carried along on the boat
  if (!only || only === 'reef') { const { p } = await page({}); await start(p, `${root}places/index.html?place=reef&q=0`); for (const w of ['rain', 'snow']) { const d = await p.evaluate(`(() => { stage.setTime('midday', '${w}', .5); stage.update(.05, 40); const at = camera.getWorldPosition(new THREE.Vector3()); let d = 1e9; scene.traverse(o => { const U = o.material?.uniforms, u = U?.[{ rain: 'uAhead', snow: 'uMid2' }['${w}']]; if (u && o.visible) d = u.value.distanceTo(at); }); return d; })()`); assert(d < 6, `${w} falls ${d} m away`); } }
  console.log('ok places sky');
} finally { await close(); }
