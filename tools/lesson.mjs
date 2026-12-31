// node tools/lesson.mjs outdir w h [mobile] : plays the tutorial on the real page through its real controls, with a picture of each step
import { createRequire } from 'node:module'; import { serve, ARGS } from './shot.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), [dir = process.env.OUT || "/tmp", w = 390, h = 760, mobile] = process.argv.slice(2);
// STILL=1: no pictures, and nothing drawn, for tests/run.mjs
const STILL = !!process.env.STILL, s = await serve(), b = await chromium.launch({ args: ARGS }), c = await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: !!mobile, isMobile: !!mobile }), p = await c.newPage(); let bad = 0;
p.on('pageerror', e => { bad++; console.log('PAGE ERROR', e.message); });
const kill = setTimeout(() => { console.log('took too long'); process.exit(1); }, 170000), seen = [];
if (STILL) await p.addInitScript(() => { for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) WebGL2RenderingContext.prototype[k] = () => {}; });
try {
  await p.goto(`http://localhost:${s.address().port}/index.html?debug&q=0`); await p.waitForFunction('window.ready', null, { timeout: 60000 });
  await p.evaluate(`hold = true; T = 100; draw = () => { if (${STILL}) return; scenery.update(.016, T); renderer.render(scene, camera); }; run = n => { for (let i = 0; i < n; i++) game.update(1/30, T += 1/30); };`);
  const ways = () => p.locator('.title button:visible').count(); if (await ways() !== 2) throw Error(`a new player sees ${await ways()} buttons, not 2`);       // the lesson, and the way past it
  await p.locator('.past').click(); if (await p.locator('.title .play').count() !== 3 || await p.locator('.past').count()) throw Error('no main menu');
  await p.getByRole('button', { name: /learn to fish/i }).click(); if (mobile) await p.locator('[data-hand=left]').click(); await p.waitForTimeout(900); await p.evaluate('run(20)');
  // a phone is asked which hand holds it, and the winder keeps to that corner
  if (mobile) { const at = await p.evaluate(`[JSON.parse(localStorage['menai-settings']).hand, document.querySelector('.pad').getBoundingClientRect().left]`); if (at[0] !== 'left' || !(at[1] < 40)) throw Error('held in the left hand, but the winder is not there: ' + at); }
  const mid = async q => { const r = await p.locator(q).boundingBox(); if (!r) throw Error(`no ${q} on the screen in ${seen.at(-1)}, ${await p.evaluate('game.lesson.step + " " + game.mode')}`); return [r.x + r.width / 2, r.y + r.height / 2]; }, step = () => p.evaluate('game.lesson.step');
  for (let i = 0; i < 400; i++) {
    const st = await step(); if (!st) break;
    if (seen.at(-1) !== st) { seen.push(st); await p.waitForTimeout(450); await p.evaluate(`run(${st === 'catch' ? 60 : 4}); draw()`); if (!STILL) await p.screenshot({ path: `${dir}/lesson-${w}-${seen.length}-${st}.png` }); }
    if (st === 'aim') { const e = await p.evaluate('(() => { const m = game.lesson.mark, a = view.me, r = view.screen(m.x, 0, m.z); return [r[0] - innerWidth / 2, Math.hypot(m.x - a.x, m.z - a.z)]; })()');
      const [x, y] = await mid(i % 2 && i > 1 ? '.go-up' : e[0] > 0 ? '.go-right' : '.go-left'); await p.mouse.move(x, y); await p.mouse.down(); await p.evaluate('run(4)'); await p.mouse.up(); await p.evaluate('run(12)'); }
    else if (st === 'cast') { const [x, y] = await mid('.pad'); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x, y + 50, { steps: 5 }); await p.mouse.move(x, y - 70, { steps: 4 }); await p.mouse.up(); await p.evaluate('run(60)'); }
    else if (st === 'fight' && await p.evaluate('game.mode') === 'land') await p.evaluate('run(10)');       // in the net already: nothing to wind
    else if (st === 'wind' || st === 'fight') { const [x, y] = await mid('.reel'); await p.mouse.move(x, y); await p.mouse.down(); await p.waitForTimeout(700); console.log(st, 'wind', await p.evaluate('input.wind.toFixed(2)')); await p.evaluate(`(() => { const now = game.lesson.step; for (let i = 0; i < 600 && game.lesson.step === now && document.getElementById('ui').dataset.fight !== 'stop'; i++) run(1); })()`); await p.mouse.up(); await p.evaluate('run(20)'); }
    else if (st === 'depth') { if (await p.evaluate('document.getElementById("ui").dataset.depth') === 'deep') { const [x, y] = await mid('.reel'); await p.mouse.move(x, y); await p.mouse.down(); await p.waitForTimeout(500); await p.evaluate('run(20)'); await p.mouse.up(); } await p.evaluate('run(20)'); }
    else if (st === 'twitch' || st === 'strike') { await p.evaluate('run(25)'); if (await step() !== st || st === 'twitch' && await p.evaluate('game.mode') !== 'retrieve') continue;       // it may have moved on meanwhile
      const [x, y] = await mid(st === 'twitch' ? (i % 2 ? '.twitch.to-left' : '.twitch.to-right') : '.strike.round'); await p.mouse.click(x, y); await p.evaluate('run(30)'); }
    else if (st === 'catch') { await p.getByRole('button', { name: /put it back/i }).click(); await p.evaluate('run(110)'); }
    else if (st === 'done' && await p.locator('.panel.name').count()) { seen.push('name'); await p.waitForTimeout(450); await p.evaluate('draw()'); if (!STILL) await p.screenshot({ path: `${dir}/lesson-${w}-name.png` }); await p.locator('.panel.name .how').click(); }      // asked once, after the first fish
    else if (st === 'done') await p.locator('.teach .main').click();
  }
  console.log('lesson', seen.join(' > ')); if (seen.at(-1) !== 'done' || !seen.includes('name')) bad++;
} finally { clearTimeout(kill); await b.close(); s.close(); }
process.exit(bad ? 1 : 0);
