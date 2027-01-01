// node tests/page.test.mjs : the real page with the real loop and real keys: start, aim, cast, wind, change lure
import assert from 'node:assert'; import { browser, fits, start } from './browser.mjs';
const { page, close, root } = await browser(), { p, bad } = await page({ width: 320, height: 240, draw: true });
p.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
const until = (js, what, ms = 25000) => p.waitForFunction(js, null, { timeout: ms }).catch(() => assert.fail(what));
try {
  await p.route('**/*.workers.dev/**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{"day":[],"all":[{"name":"Sian","oz":148,"lure":"soft","spot":"bridge"}]}' }));
  await p.addInitScript(() => { localStorage.setItem('menai-bass', '{"tutored":true}'); const gone = Date.now() - Date.parse('2026-12-25T15:00Z'), now = Date.now; Date.now = () => now() - gone; });      // a day the challenge is at the Menai Strait
  await start(p, root + 'index.html?debug&q=0');        // one real frame has been drawn: no need to go on drawing
  await until('!!document.querySelector(".toast.in")', 'shows who is winning');
  // the museum's pictures all come without scrolling to them, one that failed twice included
  let failed = 0; await p.route('**/pics/tall-paul.webp*', r => failed++ < 2 ? r.abort() : r.continue()); let hung = 0; await p.route('**/pics/hagrid.webp*', r => hung++ ? r.continue() : null);      // and one asked for that never answers
  await p.locator('[data-go=log]').click(); await p.locator('[data-museum]').click(); await until('(l => l.length === 7 && l.every(i => i.naturalWidth === 880))([...document.querySelectorAll(".exhibit img")])', 'shows every legend');
  for (const [r, n] of [['broads', 8], ['reef', 7]]) { await p.locator(`[data-region=${r}]`).click(); await until(`(l => l.length === ${n} && l.every(i => i.naturalWidth === 880))([...document.querySelectorAll('.exhibit img')])`, 'shows the legends of ' + r); }
  assert(failed > 2 && hung > 1); bad.splice(0, bad.length, ...bad.filter(m => !/ERR_FAILED/.test(m))); await p.locator('.panel.museum [data-close]').click();
  await p.getByRole('button', { name: /go fishing/i }).click();
  assert.deepEqual(await p.locator('[data-loc]').evaluateAll(l => l.map(b => b.dataset.loc)), ['menai', 'broads', 'lymington', 'reef'], 'Falmouth is not finished'); await p.locator('[data-loc=broads]').click(); assert.deepEqual(await p.locator('[data-place]').evaluateAll(l => l.map(b => [b.dataset.place, b.getAttribute('aria-pressed')])), [['staging', 'true'], ['dyke', 'false'], ['boathouse', 'false']], 'the swims of the Broads'); assert.equal(await p.locator('.trip .for-lure, [data-tie]').count(), 0, 'the lure is picked on the next card'); await p.locator('[data-loc=menai]').click(); await p.locator('[data-place=bridge]').click(); await p.locator('[data-time=dawn]').click(); await p.locator('[data-sky=mist]').click(); await p.locator('[data-time=midday]').click(); assert.deepEqual([await p.locator('[data-sky=mist]').isDisabled(), await p.locator('[data-sky=fair]').getAttribute('aria-pressed'), await p.locator('[data-sky=any]').count()], [true, 'true', 0], 'no mist at midday, and a sky is always picked'); await p.locator('[data-time=dawn]').click(); await p.locator('[data-sky=rain]').click(); await p.locator('[data-start]').click(); await until('game.mode === "aim"', 'reaches aim'); assert.equal(await p.evaluate('game.water.sky'), 'rain', 'the weather that was chosen'); await p.waitForSelector('.panel.tips'); assert.match(await p.locator('.tips').innerText(), /Favourite lure:/); await fits(p, 'menai'); await p.locator('[data-tie=soft]').click(); assert.deepEqual(await p.evaluate(`[...document.querySelectorAll('[data-tie]')].map(b => b.dataset.tie + b.getAttribute('aria-pressed'))`), ['shadfalse', 'surfacefalse', 'minnowfalse', 'metalfalse', 'softtrue'], 'picked on the card, which stays up'); await p.locator('.tips [data-close]').click(); await p.waitForTimeout(700);
  const yaw = () => p.evaluate('view.cam.yaw'), y0 = await yaw(); await p.keyboard.down('ArrowLeft'); await until(`view.cam.yaw > ${y0 + .01}`, 'left arrow turns left'); await p.keyboard.up('ArrowLeft');
  await p.keyboard.press('l'); await p.locator('[data-id="metal"]').click(); await p.waitForTimeout(300);
  assert(await p.evaluate('view.me.x > 30'), 'at the swim that was chosen'); await p.keyboard.press('p'); assert.equal(await p.locator('.panel').count(), 0, 'no changing swim once fishing'); await p.waitForTimeout(500);
  await p.keyboard.down('Space'); await p.waitForTimeout(700); await p.keyboard.up('Space'); await until('["cast","retrieve"].includes(game.mode)', 'casts');
  await until('game.mode === "retrieve"', 'lands'); assert.equal(await p.evaluate('game.water.lure.id'), 'metal');
  const far = 'Math.hypot(game.water.lure.x - view.me.x, game.water.lure.z - view.me.z)', d0 = await p.evaluate(far);
  await p.keyboard.down('r'); await until(`game.mode !== 'retrieve' || ${far} < ${d0} - 1`, 'winds in'); await p.keyboard.up('r');
  assert.deepEqual(bad, []);
  // a phone takes back the memory the sky was painted in: it is painted again
  // the rod never dips into the rock, however near the lure or low the hands
  const low = await p.evaluate(`(async () => { const { heightAt } = await import('./js/drape.js'), m = view.me; let least = 9; window.hold = true;
    for (const [d, bend, lift] of [[3, .06, 0], [3.5, .9, 0], [8, .3, -1]]) for (const a of [-.9, 0, .6]) { const yaw = m.yaw + a, lure = { x: m.x - Math.sin(yaw) * d, y: -.4, z: m.z - Math.cos(yaw) * d, h: 0, speed: 0 };
      for (let i = 0; i < 80; i++) view.update(.05, i * .05, { mode: 'fight', follow: lure, lure, zoom: 0, swing: 0, bend, lean: 0, lift, crank: 0, slack: 0 }, null); for (const q of view.tackle.rings) least = Math.min(least, q.y - heightAt(q.x, q.z)); }
    window.hold = false; return least; })()`); assert(low > .03, `the rod goes ${(-low).toFixed(2)} m into the rock`);
  await p.evaluate('window.still = false; scenery.repaint()');          // this looks at what has been painted, so draw again
  assert.equal(await p.evaluate('scenery.lost'), false); await p.evaluate(`(async () => { const e = renderer.getContext().getExtension('WEBGL_lose_context'); e.loseContext(); await new Promise(r => setTimeout(r, 200)); e.restoreContext(); })()`);
  await until('!renderer.getContext().isContextLost() && !scenery.lost', 'paints the sky again');
  assert.deepEqual(bad.filter(m => !/delete: object does not belong to this context/.test(m)), []); console.log('page: ok');        // what is left of the lost sky is let go of
} finally { await close(); }
