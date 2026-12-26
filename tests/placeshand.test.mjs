// node tests/placeshand.test.mjs : fishes the Broads by hand: the aiming arrows, the cast pad, the reel, the pause card and the help
import assert from 'node:assert/strict'; import { createRequire } from 'node:module'; import { serve, ARGS } from '../tools/shot.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), s = await serve(), b = await chromium.launch({ args: ARGS });
try {
  // by hand: the arrows, a flick of the pad, and a thumb going round the reel, as in the main game
  const h = await b.newPage({ viewport: { width: 360, height: 560 } }), bad = []; h.on('pageerror', e => bad.push(e.message)); await h.addInitScript(() => localStorage.setItem('menai-settings', '{"graphics":"low"}'));
  await h.goto(`http://localhost:${s.address().port}/places/index.html?place=broads&q=0`); await h.waitForFunction('window.ready', null, { timeout: 90000 }); await h.evaluate('window.blind = true'); await h.locator('.go').click();
  const mid = async q => { const r = await h.locator(q).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2, r.width]; }, state = 'document.querySelector("#ui").dataset.mode', until = f => h.waitForFunction(f, null, { timeout: 25000 }); await until(`${state} === 'aim'`); assert.match(await h.innerText('.ring'), /^52 ft/);
  { const [x, y] = await mid('.go-up'); await h.mouse.move(x, y); await h.mouse.down(); await until('!/^52 ft/.test(document.querySelector(".ring").textContent)'); await h.mouse.up(); }
  { const [x, y] = await mid('.pad'); await h.mouse.move(x, y); await h.mouse.down(); await h.mouse.move(x, y + 50, { steps: 4 }); await h.mouse.move(x, y - 50, { steps: 5 }); await h.mouse.up(); } if (await h.evaluate('game.rules.casts') === 0) { await h.keyboard.down('Space'); await h.waitForTimeout(400); await h.keyboard.up('Space'); } await until(`${state} === 'retrieve'`);
  { const [x, y, w] = await mid('.reel'), was = await h.evaluate('game.rules.lure.z'); await h.mouse.move(x + w * .3, y); await h.mouse.down(); for (let i = 1; i <= 60; i++) await h.mouse.move(x + Math.cos(i * .4) * w * .3, y + Math.sin(i * .4) * w * .3); await h.mouse.up(); await until(`!game.rules.lure || game.rules.lure.z < ${was} - .8`); }
  await h.locator('.icon.home').click(); assert.match(await h.innerText('.panel'), /Paused|menu/i); await h.locator('.panel .main').click(); await h.locator('[data-help]').click(); assert.match(await h.innerText('.box'), /green circle/);
  // with a thumb still on the reel, another finger's tap makes no click of its own: the button answers all the same, and once
  assert.equal(await h.evaluate(`(() => { const b = document.querySelector('.box .go'); b.scrollIntoView(); const r = b.getBoundingClientRect(), o = { bubbles: true, pointerId: 77, isPrimary: false, pointerType: 'touch', clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }; let n = 0; b.addEventListener('click', () => n++); b.dispatchEvent(new PointerEvent('pointerdown', o)); b.dispatchEvent(new PointerEvent('pointerup', o)); return n + ' ' + document.querySelector('.over').hidden; })()`), '1 true'); assert.deepEqual(bad, []);
  console.log('ok places by hand');
} finally { await b.close(); s.close(); }
