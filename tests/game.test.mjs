// node tests/game.test.mjs : plays whole turns with the drawing, interface and sound faked
import assert from 'node:assert';
Date.now = () => Date.parse('2026-12-25T15:00Z');       // a day the challenge is at the Menai Strait
const later = [];
globalThis.document = { createElement: () => ({}), body: { append() {} } };
globalThis.setTimeout = f => { later.push(f); return 0; };
Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true });
const { createGame } = await import('../js/game.js');
const noop = () => {}, calls = [], bag = () => { const m = {}; return { on: (n, f) => { m[n] = f; }, fire: (n, a) => m[n]?.(a) }; };
const me = { x: 0, z: 0, yaw: 0 };
const view = { surface: (f, broke) => broke(f.x, f.z, true), me, tip: { x: 0, y: 3, z: 0 }, rod: { x: 0, y: 2, z: 0 }, stand(s) { Object.assign(me, { x: s.x, z: s.z, yaw: s.yaw }); }, setLure: noop, screen: () => [0, 0], kick: noop, putOnMat: f => calls.push('mat'), clearMat: noop, forget: noop, update: noop,
  from: () => ({ x: me.x - Math.sin(me.yaw) * 2.4, z: me.z - Math.cos(me.yaw) * 2.4 }) };
let shown, result; const input = { ...bag(), aim: { x: 0, y: 0 }, wind: 0, crank: 0, lean: 0, tilt: 0, power: null, setMode: noop, askMotion: noop };
const ui = { ...bag(), menu: { show: o => { shown = o; }, hide() {}, result: o => { result = o; }, fresh() {}, place() {}, redraw() {}, askName() {}, scores() {} }, showCatch: c => calls.push(c) };
for (const k of ['coach', 'teach', 'teachLine', 'teachTwitch', 'teachAim', 'lean', 'here', 'throwTo', 'message', 'setMode', 'tension', 'interest', 'power', 'ringLabel', 'setLure', 'showLures', 'showTips', 'showSpots', 'showLog', 'setSound', 'closePanel', 'casts', 'snag', 'far', 'fishOut', 'showPause', 'level']) ui[k] = noop;
let hushed = null; const sound = { start: noop, setTime: noop, play: noop, reel: noop, drag: noop, mute: noop, hush: h => { hushed = h; } }, scenery = { setTime: noop, ripple: noop, splash: noop };
const g = createGame({ view, input, ui, sound, scenery, camera: {} });
let t = 0; const step = () => { g.update(1 / 30, t += 1 / 30); while (later.length) later.shift()(); };
step(); assert.equal(g.mode, 'title'); ui.fire('panel', true); assert.equal(hushed, false, 'the main menu keeps its sound'); ui.fire('panel', false); assert.equal(shown.tutored, false); ui.fire('start', { mode: 'teach' }); step(); assert.equal(g.mode, 'aim'); ui.fire('panel', true); assert.equal(hushed, true, 'silent while paused'); ui.fire('panel', false); assert.equal(hushed, false);
// the first cast is the tutorial: do as it says, clumsily
let deep = false; ui.teachDepth = w => { deep = w === 'deep'; }; let early = 0, near = false; const steps = []; assert(g.lesson.on); input.fire('flick', { power: .9 }); assert.equal(g.mode, 'aim', 'no casting before you have aimed');
for (let i = 0; i < 30 * 240 && g.lesson.on; i++) {
  const st = g.lesson.step; if (steps.at(-1) !== st) steps.push(st);
  if (st === 'cast' && g.mode === 'cast') { const f = g.water.fish.find(f => f.w < 4); Object.assign(f, { x: g.lesson.mark.x + 1.6, z: g.lesson.mark.z + 1, state: 'hold', wary: 0 }); near = true; }       // one lying right where the lure lands
  if (st === 'wind' || st === 'depth') { early += !!g.water.bite; }
  input.wind = st === 'depth' && deep ? 1.5 : 0; input.aim = { x: 0, y: 0 };
  if (st === 'aim' && i > 30) { const m = g.lesson.mark, x = m.x - me.x, z = m.z - me.z; g.aim({ yaw: Math.atan2(-x, -z) + .03, dist: Math.hypot(x, z) }); }
  if (st === 'cast' && g.mode === 'aim') input.fire('flick', { power: .95 });
  if (st === 'wind' || st === 'fight') input.wind = 2.5;
  if (st === 'twitch' && i % 50 === 0) input.fire('twitch');
  if (st === 'strike' && g.water.bite?.t > 6) input.fire('strike');
  if (st === 'catch' && g.mode === 'catch') ui.fire('release');
  if (st === 'done') ui.fire('skip');
  step();
}
assert.deepEqual(steps, ['aim', 'cast', 'wind', 'depth', 'twitch', 'strike', 'fight', 'catch', 'done']); assert(near && !early, 'nothing bites before you have done every step'); assert(g.log.tutored && g.log.count === 1); g.log.count = 0; calls.length = 0;
const seen = new Set(); let caught = 0, lost = 0;
for (let i = 0; i < 30 * 60 * 40 && caught < 4; i++) {
  const m = g.mode, w = g.water; seen.add(m); input.wind = input.lean = 0;
  if (m === 'aim' && i % 40 === 0) { const l = w.lies.filter(l => Math.hypot(l.x - me.x, l.z - me.z) < 26)[i % 5] || { x: 5, z: 15 };
    g.aim({ yaw: Math.atan2(-(l.x - me.x), -(l.z - me.z)), dist: Math.hypot(l.x - me.x, l.z - me.z) + 2 }); input.fire('flick', { power: .5 }); }
  if (m === 'retrieve') { input.wind = 1.3; if (w.lure?.caught) input.fire('twitch', w.lure.side); }
  if (m === 'strike' && w.bite.t > .4) input.fire('strike');
  if (m === 'fight') { const f = w.fight; input.wind = f.mood === 'thrash' || f.tension > 6 ? .6 : 2; input.lean = f.snagged || f.side > .4 ? -1 : f.side < -.4 ? 1 : 0; }
  if (m === 'catch') { caught++; ui.fire('release'); assert.equal(g.mode, 'release'); }
  if (m === 'lost') lost++;
  step();
}
assert(caught >= 4, `caught ${caught}`); for (const m of ['aim', 'cast', 'retrieve', 'strike', 'fight', 'land']) assert(seen.has(m), m);
const card = calls.find(c => c.weight); assert(card.length > .2 && card.title); assert.equal(g.log.count, 4); assert(g.log.last[0].weight);
// the daily challenge: three casts, then the result, then no more until tomorrow
ui.fire('leave'); if (g.mode === 'release') { for (let i = 0; i < 120; i++) step(); ui.fire('leave'); } step(); assert.equal(g.mode, 'title'); assert.equal(shown.today.left, 3);
ui.fire('start', { mode: 'daily' }); step(); assert.equal(g.mode, 'aim'); assert.equal(g.daily.left, 3); let casts = 0;
const { swimOf } = await import('../js/daily.js'), used = new Set(), own = g.log.lure, set = swimOf(g.daily.day).lure; { const other = own === 'metal' ? 'soft' : 'metal'; ui.fire('lure', other === set ? 'minnow' : other); g.aim({ dist: 8 }); }      // no changing it
for (let i = 0; i < 30 * 60 * 20 && !result; i++) {
  if (g.mode === 'aim' && i % 20 === 0) { g.aim({ dist: 8 }); input.fire('flick', { power: .5 }); casts++; } if (g.water?.lure && g.mode === 'retrieve') used.add(g.water.lure.id);
  input.wind = g.mode === 'retrieve' ? 2.5 : 0; if (g.mode === 'retrieve' && g.water.lure?.caught) input.fire('twitch', g.water.lure.side); if (g.mode === 'catch') ui.fire('release'); step();
}
assert(result && casts === 3, `${casts} casts`); { const { sureOf, LUCK } = await import('../js/daily.js'), bites = result.casts.filter(c => c.bit).length, neat = result.casts.reduce((a, c) => a + c.neat / 3, 0);
  assert(bites >= sureOf(shown.swim.day, neat), `only ${bites} bites, wound in flat out`); const days = Array.from({ length: 1000 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10)), sure = (n, neat) => days.filter(d => sureOf(d, neat) >= n).length;
  for (const [n, at] of LUCK.menai.map(([at], i) => [i + 1, at * 1000])) { assert(Math.abs(sure(n) - at) < 45, `${sure(n)} days in 1000 sure of ${n}`); assert(sure(n, .95) > sure(n) + 50 && sure(n, .3) < sure(n) - 40, 'neat casting pays'); } }
assert.deepEqual([...used], [set]); assert.equal(g.log.lure, own, 'your own lure is kept'); assert.equal(result.casts.length, 3); assert(result.casts.every(c => c.ft > 5 && ['none', 'missed', 'lost', 'snapped', 'caught'].includes(c.end) && (c.end === 'caught') === c.oz > 0)); assert.equal(g.mode, 'title'); assert.equal(shown.today.left, 0); assert.equal(g.daily, null);
// starting it again: the day's score goes, the all-time one stays
{ const best = g.log.best, all = JSON.stringify(g.log.places); g.log.daily.best = 9; ui.fire('again'); step(); assert.equal(g.mode, 'aim'); assert.deepEqual([g.daily.left, g.daily.best, g.daily.casts.length], [3, 0, 0]); assert.equal(g.log.best, best); assert.equal(JSON.stringify(g.log.places), all); ui.fire('again'); step(); assert.equal(g.mode, 'aim', 'only once the casts are used up'); }
console.log(`game: ok (4 fish in ${(t / 60).toFixed(1)} minutes)`);
// the line lies over a rock in its way, touches nothing it should not, and is left alone when the way is clear
{
  const { drape } = await import('../js/drape.js'), N = 49, ts = Array.from({ length: N }, (_, i) => i / (N - 1)), a = { x: 0, y: 1.6, z: 0 }, b = { x: 0, y: -.1, z: 20 }, ys = ts.map(t => a.y + (b.y - a.y) * t), out = new Float32Array(N);
  assert.equal(drape(a, b, ts, ys, out, () => -9), false); assert(out.every(v => v === 0));
  const rock = (x, z) => z > 11 && z < 14 ? 1.2 : -9; assert.equal(drape(a, b, ts, ys, out, rock), true);
  const at = z => { const k = z / 20 * (N - 1), i = Math.floor(k); return (ys[i] + out[i]) * (1 - k + i) + (ys[i + 1] + out[i + 1]) * (k - i); };
  for (let z = 11.1; z < 13.9; z += .05) assert(at(z) > 1.2, `cuts the rock at ${z}`); assert(out[0] === 0 && out[N - 1] === 0); assert(at(12.5) < 1.45);
}
