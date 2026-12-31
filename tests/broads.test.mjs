// node tests/broads.test.mjs : the rules of the Norfolk Broads (places/broads.js). Somebody new does all right; somebody good does better; the day's chances are as on the Menai Strait. SHOW=1 prints the figures
import assert from 'node:assert/strict';
import { Broads, EIGHT, depth as depthB, goodDepth, goodSpots, YOU as B, TIP, CASTS, SWIM, lies, setSwim, shore } from '../places/broads.js';
import { mulberry } from '../js/strait.js'; import { BEATS } from '../places/pikelegends.js';
const N = +process.env.N || 60, DT = .05, mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1), show = process.env.SHOW, say = (...a) => show && console.log(a.map(x => JSON.stringify(x, (k, v) => typeof v === 'number' ? +v.toFixed(2) : v)).join(' '));
function broads(seed, good, opts) {
  const g = new Broads(seed, opts); let r = seed * 77 + 5; const rnd = () => ((r = (r * 48271) % 2147483647) / 2147483647); let next = 0, way = 1, sees = 0; const log = [];
  for (let i = 0; i < 20000 && !g.over; i++) {
    let wind = 0, twitch = 0, lean = 0;
    for (const e of g.events.splice(0)) { log.push(e.type); if (e.type === 'hit' && e.w >= 10) (g.big ||= []).push(+!g.eightDone); }
    if (g.ready) { const all = lies().filter(l => { for (let k = .1; k < .97; k += .06) if (shore(l.x * k, B.z + (l.z - B.z) * k) < .2 && k > .12) return false; return true; }), l = all[Math.floor(rnd() * all.length)], d = Math.hypot(l.x, l.z - B.z); g.cast(Math.atan2(-l.x, l.z - B.z) + (rnd() - .5) * (good ? .03 : .15), d + (rnd() - .5) * (good ? 1 : 4), good ? .85 + .15 * rnd() : .3 + .6 * rnd()); next = .5; }
    else if (g.fight) { const F = g.fight; if (F.result) { (g.took ||= []).push(F.t); (g.why ||= []).push(F.result); g.finish(); continue; } if (F.canNet) F.net(); else { if (F.at !== F.mood) { F.at = F.mood; F.re = good ? .3 + .2 * rnd() : .6 + 1.1 * rnd(); } F.turned(); lean = F.mood === 'run' && good && F.since > .35 ? -Math.sign(F.right) : F.mood === 'run' && F.since > .9 ? -Math.sign(F.right) * .6 : 0; wind = F.mood === 'run' || F.mood === 'thrash' ? (F.since < F.re ? 1 : .36) : F.tension > 15 ? .36 : 1; } }
    else if (g.bite) { if (g.bite.t > (good ? .35 : .55) + rnd() * .4) g.strike(); }
    else if (g.eight) { const e = g.eight, at = good ? (e.best[0] + e.best[1]) / 2 + (rnd() - .5) * .16 : .85 + (rnd() - .5) * 1.1; if (!sees) sees = at; if (!e.side || e.run > sees) { twitch = e.side ? -e.side : 1; sees = 0; if (!good && rnd() < .1) twitch = -twitch; } }
    else { { const l = g.lure, a = l?.advice; wind = good ? a === 'faster' ? .95 : a === 'slower' ? .4 : l && l.y > depthB(l.x, l.z) * .42 ? .75 : .5 : a === 'faster' ? .85 : a === 'slower' ? .5 : .6; } next -= DT; if (next < 0) { way = -way; twitch = good || rnd() < .6 ? way : 1; next = good ? .85 : .6 + rnd() * 1.6; } }
    g.update(DT, { wind, twitch, lean });
  }
  assert(g.over, 'the casts run out'); g.log = log; return g;
}
const bn = [], bg = []; for (let i = 0; i < N; i++) { bn.push(broads(i + 1, 0)); bg.push(broads(i + 1, 1)); }
const how = (l, k) => mean(l.map(g => g.log.filter(t => t === k).length)), bs = l => ({ fish: mean(l.map(g => g.caught.length)), best: mean(l.map(g => Math.max(0, ...g.caught))), none: l.filter(g => !g.caught.length).length / l.length, big: l.filter(g => g.caught.some(w => w > 20)).length / l.length, follow: how(l, 'follow'), eight: how(l, 'eight'), hit: how(l, 'hit'), hooked: how(l, 'hooked'), took: mean(l.flatMap(g => g.took || [])), lost: l.flatMap(g => g.why || []).filter(w => w !== 'netted').join(' ').slice(0, 200) });
say('broads new', bs(bn)); say('broads good', bs(bg));
assert(shore(B.x, B.z) > 0 && EIGHT.from > 1 && TIP > 0 && CASTS); assert(bs(bn).fish >= .5 && bs(bg).fish > 1.1 * bs(bn).fish); assert(bs(bg).best > bs(bn).best * 1.4); assert(bs(bg).eight > .4 && bs(bn).eight > .4, 'some follow to your feet'); { let out = 0, big = 0; for (const g of [...bn, ...bg]) for (const c of g.big || []) { big++; out += c; } assert(out / big > .4 && out / big < .8, `big ones that take before your feet: ${out} of ${big}`); }

{ const { PIKES, legendsOf } = await import('../places/pikelegends.js'), met = new Set(), got = l => l.filter(g => g.named.length).length / l.length; assert.equal(PIKES.length, 8);
  for (let i = 1; i < 400; i++) { const g = new Broads(i), n = g.fish.filter(f => f.name); assert.deepEqual(n.map(f => f.name), legendsOf(i).map(p => p.name)); assert.equal(new Set(n.map(f => f.name)).size, 3); for (const f of n) { met.add(f.name); assert.equal(f.lie.at, PIKES.find(p => p.name === f.name).haunt); } } assert.equal(met.size, 8, 'they all turn up');
  say('legends landed, new then good', [got(bn), got(bg)]); assert(got(bg) > .3 && got(bg) > 2 * got(bn), 'the good land one with a name'); }

{ const g = new Broads(5), dry = () => { for (const f of g.fish) f.wary = 999; }; dry(); g.cast(0, 26); const at = () => [g.lure.y, ...goodDepth(depthB(g.lure.x, g.lure.z), g.time)]; for (let i = 0; i < 160 && g.lure.advice !== 'faster'; i++) { dry(); g.update(DT, {}); } assert.equal(g.lure.advice, 'faster', 'left alone it sinks'); const y = g.lure.y;
  for (let i = 0; i < 60; i++) { dry(); g.update(DT, { wind: 1.1 }); } assert(g.lure.y < y - .2, 'wound fast it comes up'); for (let i = 0; i < 90 && g.lure && g.lure.advice !== 'slower'; i++) { dry(); g.update(DT, { wind: 1.4 }); } assert.equal(g.lure?.advice, 'slower'); assert(at()[1] < at()[2] && g.interest >= 0 && g.interest <= .6); }
// swept when the screen says so, half a second or so after, a big one at your feet takes; left alone it does not
{ const feet = sweeps => { let took = 0; for (let s = 1; s <= 24; s++) { const g = new Broads(s), f = g.fish.find(f => !f.name && f.w >= 10); g.lure = { x: 0, z: B.z + 2, h: 0, y: .4 }; f.state = 'follow'; f.keen = .4; g.eight = { fish: f, t: 0, side: 0, turns: 0, phase: 0, run: 0, good: BEATS.steady.good, best: BEATS.steady.best }; const late = .35 + (s % 8) * .05;
    for (let i = 0; i < 400 && g.eight; i++) { const e = g.eight; g.update(.05, { twitch: !sweeps ? 0 : !e.side ? +(e.t > .8) : e.run > e.best[0] - EIGHT.lead + late ? -e.side : 0 }); } took += !!g.bite; } return took / 24; }; assert(feet(true) > .8, `sweeping when told: ${feet(true)}`); assert.equal(feet(false), 0); }
// the pike too are as on the Menai Strait: a fish hooked in one, two and three casts on about 90, 50 and 25 days in 100
{ const { sureOf } = await import('../js/daily.js'), dn = [], dg = [], date = i => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10), bites = g => g.made.filter(c => c.bit).length, hooks = g => g.made.filter(c => c.end === 'caught' || c.end === 'lost').length, any = (l, n) => l.filter(g => hooks(g) >= n).length / l.length; for (let i = 0; i < N * 2; i++) { const o = { casts: 3, near: 3.6, day: date(i) }; dn.push(broads(i + 1, 0, o)); dg.push(broads(i + 1, 1, o)); }
  say('daily pike new', [1, 2, 3].map(n => any(dn, n)), bs(dn)); say('daily pike good', [1, 2, 3].map(n => any(dg, n)), bs(dg)); assert(dn.every(g => g.casts <= 3)); for (const [n, at] of [[1, .9], [2, .5], [3, .24]]) assert(Math.abs(any(dn, n) - at) < .09, `${n}: ${any(dn, n)} days`); assert(any(dg, 2) > .6 && any(dg, 3) > .35 && bs(dg).best > 1.4 * bs(dn).best, 'neat casting pays');
  let i = 0; while (sureOf(date(i), .6, 'broads') < 3) i++; const g = new Broads(8, { casts: 3, near: 3.6, day: date(i) }); for (let k = 0; k < 9000 && !g.over; k++) { if (g.ready) g.cast(0, 20, .9); g.update(DT, { wind: 1.4 }); } assert.equal(bites(g), 3, 'three owed, three had, wound in flat out'); }
// the other swims: the same spot to stand on, somewhere for every one with a name, and no easier or harder than the staging
{ const { PIKES } = await import('../places/pikelegends.js'), near = l => Math.hypot(l.x - B.x, l.z - B.z) < 37 && Math.hypot(l.x - B.x, l.z - B.z) > 7 && Math.abs(Math.atan2(l.x - B.x, l.z - B.z)) < 1.05, home = bs(bn), first = JSON.stringify(lies()), water = JSON.stringify(new Broads(3).fish), M = +process.env.M || 60;
  assert.equal(SWIM, 'staging'); setSwim('nowhere'); assert.equal(SWIM, 'staging');
  for (const id of ['dyke', 'boathouse']) {
    setSwim(id); assert.equal(SWIM, id); assert(shore(B.x, B.z) > 1.5 && shore(B.x, B.z - 6) < 0 && shore(B.x, B.z + 6) > 3, `${id}: the bank is behind you`); for (const l of lies()) assert(shore(l.x, l.z) > .2, `${id}: a fish on the bank, by the ${l.at}`);
    for (const at of ['reeds', 'posts', 'island', 'lilies']) assert(lies().filter(l => l.at === at && near(l)).length >= 3, `${id}: ${at} in reach`);
    for (let i = 1; i < 300; i++) { const g = new Broads(i, { ease: i % 2 }), n = g.fish.filter(f => f.name), s = goodSpots(g); assert.equal(n.length, 3); for (const f of n) assert(f.lie.at === PIKES.find(p => p.name === f.name).haunt && near(f), `${id}: ${f.name} in reach`); assert(s.length > 1 && s.length < 4 && s.every(o => shore(o.x, o.z) > .8), `${id}: places to aim for`); }
    { const g = new Broads(4); let d = 8; while (shore(-Math.sin(1.2) * d, B.z + Math.cos(1.2) * d) > -2) d++; g.cast(1.2, d); assert(!g.lure && g.casts === 1 && g.events.some(e => e.type === 'reeds'), `${id}: into the reeds`); }
    const l = []; for (let i = 0; i < M; i++) l.push(broads(i + 1, 0)); const b = bs(l); say(id, b); assert(Math.abs(b.hooked / home.hooked - 1) < .25 && Math.abs(b.fish / home.fish - 1) < .3, `${id}: ${b.hooked} hooked and ${b.fish} landed, against ${home.hooked} and ${home.fish}`);
  } setSwim(); assert.equal(JSON.stringify(lies()), first); assert.equal(JSON.stringify(new Broads(3).fish), water, 'the staging as it was'); }
console.log('ok broads');
