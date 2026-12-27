// node tests/placessky.test.mjs : away from the Menai Strait too, the sky is there when you come back to the game (js/revive.js)
import assert from 'node:assert/strict'; import { browser, start } from './browser.mjs';
const { page, close, root } = await browser();
try {
  // a phone takes back the memory the sky was painted in while you are elsewhere, saying so or not: it is painted again as you come back, even behind a panel
  await Promise.all(['reef', 'broads'].map(async place => { const { p, bad } = await page({ height: 200, draw: true }); await start(p, `${root}places/index.html?place=${place}&q=0`); const back = why => p.waitForFunction('!renderer.getContext().isContextLost() && !stage.lost', null, { timeout: 15000 }).catch(() => assert.fail(`${place}: the sky is not painted again, ${why}`));
    await p.evaluate('window.still = false');        // this looks at what has been painted, so draw again
    assert.equal(await p.evaluate(`(() => { let t; scene.traverse(o => { t ||= o.material?.uniforms?.tSky?.value; }); renderer.setRenderTarget(t.renderTarget); renderer.clear(); renderer.setRenderTarget(null); return stage.lost; })()`), true, 'the sky is gone'); await p.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); await back('thrown away quietly');
    await p.evaluate(`(async () => { const e = renderer.getContext().getExtension('WEBGL_lose_context'); e.loseContext(); await new Promise(r => setTimeout(r, 200)); e.restoreContext(); })()`); await back('the canvas lost'); assert.deepEqual(bad.filter(m => !/delete: object does not belong|context lost/i.test(m)), [], place); await p.close(); }));
  console.log('ok places sky');
} finally { await close(); }
