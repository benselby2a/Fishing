// node tests/placespage.test.mjs : plays each of the places away from the Menai Strait in a browser, by its buttons, through to the card at the end
import assert from 'node:assert/strict'; import { createRequire } from 'node:module'; import { serve, ARGS } from '../tools/shot.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), s = await serve(), b = await chromium.launch({ args: ARGS });
const PLAY = {
  martins: `let wound = false; const fish = secs => run(secs, [], (g, panel) => { if (g.over) return; const q = g.rig, s = g.sounding; panel.drive.wind = 0; if (!q) { wound = false; if (g.ready && s.s) panel.press('drop'); return; } if (g.on.length > 3 || !s.s) wound = true; if (q.swing || q.bite) { if (q.swing ? Math.abs(g.swinging - 1) < .1 : q.bite.t > .6) panel.press('lift'); } else if (wound) panel.drive.wind = 1.3; else if (q.run ? s.way !== 'deeper' : g.phase === null || g.phase > .95) panel.press('lift'); }); fish(260); return [game.over, game.rules.bag.length]`,
  // first a legend, netted: it is named, and remembered for the museum
  broads: `run(1); const f = game.rules.fish[0], says = []; const was = panel.say; panel.say = (...a) => { says.push(a.join(' ')); was(...a); }; run(.1, ['cast']); run(.9); game.rules.take(f); run(.1); run(.3, ['strike']); game.rules.fight.finish('netted'); run(.2); panel.say = was; if (!says.some(t => t.startsWith(f.name + ': ') && !/NaN/.test(t)) || JSON.parse(localStorage.getItem('menai-bass')).known[f.name] !== 1 || game.rules.fish[0].name !== f.name) throw new Error('the legend: ' + says); let n = 0, casts = 0; while (n++ < 700 && run(.5, game.rules.fight ? (game.rules.fight.canNet ? ['net'] : ['wind']) : game.rules.bite ? ['strike'] : game.rules.ready ? (n % 2 ? ['cast'] : []) : ['wind', n % 4 < 2 ? 'left' : 'right'])) casts = game.rules.casts; return [game.over, casts]`,
  falmouth: `run(1); game.rules.hookup(game.rules.pods[0]); let n = 0; while (n++ < 1500 && run(.5, game.rules.fight?.canLead ? ['lead'] : game.rules.fight?.mood === 'run' ? [] : [n % 6 < 3 ? 'lift' : 'wind'])); return [game.over, game.rules.fight.t]`,
};
try {
  await Promise.all(Object.entries(PLAY).map(async ([place, js]) => {
    const p = await b.newPage({ viewport: { width: 240, height: 200 } }), bad = []; p.on('pageerror', e => bad.push(e.message)); p.on('console', m => { if (m.type() === 'error') bad.push(m.text().slice(0, 300)); });
    await p.goto(`http://localhost:${s.address().port}/places/index.html?place=${place}&q=0`); await p.waitForFunction('window.ready', null, { timeout: 90000 }); await p.waitForSelector('.go'); assert.equal(await p.locator('.over li').count(), 3, 'three points on the card before you start'); await p.evaluate('begin(4)');
    const [over, did] = await p.evaluate(`(async () => { ${js} })()`); assert(over, `${place}: it never ended`); assert(did > 0, `${place}: nothing happened`); assert(await p.isVisible('.go'), `${place}: no card at the end`); assert.deepEqual(bad, [], place); await p.close();
  }));
  // an iPhone playing from the home screen, which says the page is 59 points shorter than the screen: no empty strip along the bottom
  const p = await b.newPage({ viewport: { width: 200, height: 341 } }); await p.addInitScript(() => { Object.defineProperty(screen, 'height', { value: 400 }); Object.defineProperty(screen, 'width', { value: 200 }); Object.defineProperty(navigator, 'standalone', { value: true }); });
  await p.goto(`http://localhost:${s.address().port}/places/index.html?place=martins&q=0`); await p.waitForFunction('window.ready', null, { timeout: 90000 }); assert.deepEqual(await p.evaluate('[...["#view", "#ui"].map(q => document.querySelector(q).getBoundingClientRect().bottom), getComputedStyle(document.querySelector("#view")).position, Math.round(camera.aspect * 400)]'), [400, 400, 'absolute', 200]);
  console.log('ok places page');
} finally { await b.close(); s.close(); }
