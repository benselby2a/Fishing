// node tests/reef.test.mjs : the rules of St Martin's Point, Guernsey (places/reef.js), as broads.test.mjs
import assert from 'node:assert/strict';
import { mulberry } from '../js/strait.js';
import { Reef, TIP as TIP_ } from '../places/reef.js';
const N = +process.env.N || 60, DT = .05, mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1), show = process.env.SHOW, say = (...a) => show && console.log(a.map(x => JSON.stringify(x, (k, v) => typeof v === 'number' ? +v.toFixed(2) : v)).join(' '));
function reef(seed, good, opts) {
  const g = new Reef(seed, { time: ['dawn', 'midday', 'evening'][seed % 3], ...opts }); let r = seed * 77 + 5, wait = 0, seen = '', since = 0, wob = 0; const rnd = () => ((r = (r * 48271) % 2147483647) / 2147483647); g.why = [];
  for (let i = 0; i < 20000 && !g.over; i++) {
    let wind = 0, twitch = 0, lean = 0; g.events.length = 0;
    if (g.ready) { if ((wait += DT) > (good ? 2.5 : 5)) { const s = g.spots(), o = s[Math.floor(rnd() * s.length)], u = g.you; if (o) { wait = 0; g.cast(Math.atan2(o.x - u.x, u.z - o.z) + (rnd() - .5) * (good ? .04 : .16), o.d + (rnd() - .5) * (good ? 1.5 : 6), good ? .85 + .15 * rnd() : .3 + .6 * rnd()); } } }
    else if (g.fight) { const F = g.fight; if (F.result) { g.why.push(F.result); g.finish(); continue; } if (F.canNet) F.net(); else { if (F.at !== F.mood) { F.at = F.mood; F.re = good ? .3 + .2 * rnd() : .6 + 1.1 * rnd(); } const run = F.mood !== 'rest' && F.since > F.re; lean = run && F.side ? -Math.sign(F.right) * (good ? 1 : .6) : 0; wind = run || F.tension > 14 ? 0 : good ? 1.25 : 1.05; } }
    else if (g.bite) { if (g.bite.t > (good ? .35 : .55) + rnd() * .4) g.strike(); }
    else { const l = g.lure; if (l.advice !== seen) { if ((since += DT) > (good ? .25 : .7)) { seen = l.advice; since = 0; } } else since = 0; if (i % 14 === 0) wob = (rnd() - .5) * (good ? .15 : .7); wind = { sink: 0, faster: 1.3, slower: .75, stuck: 1.45 }[seen] ?? 1.05; if (wind) wind = Math.max(0, wind + wob); if (seen === 'twitch' && g.t - l.last > (good ? 1 : .5) && rnd() < (good ? .3 : .06) || !good && rnd() < .004) twitch = 1; }
    g.update(DT, { wind, twitch, lean });
  }
  assert(g.over, 'the casts run out'); assert(g.caught.every(f => f.w > 2 && f.w < 25)); return g;
}
{ const { REEF_LEGENDS, reefLegendsOf, PACES } = await import('../places/reeflegends.js'), met = new Set(); assert.equal(REEF_LEGENDS.length, 7);
  for (let i = 1; i < 300; i++) { const g = new Reef(i), n = g.fish.filter(f => f.name); assert.deepEqual(n.map(f => f.name).sort(), reefLegendsOf(i).map(p => p.name).sort()); assert.equal(new Set(n.map(f => f.reef)).size, 3); for (const f of n) { met.add(f.name); assert(f.y > .5 && f.y < g.depth(f.x, f.z)); } } assert.equal(met.size, 7, 'they all turn up');
  const got = good => { let n = 0; for (let i = 0; i < N; i++) n += reef(i + 1, good).named.length > 0; return n / N; }, a = got(0), b = got(1); say('reef legends landed, new then good', [a, b]); assert(b > a && b > .12, 'the good land one with a name');
  const keen = pace => { const g = new Reef(4), q = g.spots()[0], v = g.you, f = g.fish.find(f => f.kind === 'pollack' && !f.name); for (const x of g.fish) x.wary = 999; f.likes = 'slow'; f.w = 15; g.cast(Math.atan2(q.x - v.x, v.z - q.z), q.d); for (let i = 0; i < 70; i++) g.update(DT); Object.assign(f, { wary: 0, state: 'follow', keen: .3, x: g.lure.x, z: g.lure.z - 1, y: g.lure.y }); for (let i = 0; i < 60; i++) g.update(DT, { wind: pace }); return f.keen; }; assert(keen(.85) > keen(1.4) + .1, 'each has a pace of its own'); assert(PACES.slow); }
// the same chances as on the Menai Strait: a fish hooked in one, two and three of a day's three casts on about 90, 50 and 25 days in 100 for somebody average; otherwise one every three or four casts, and every two or three for the skilled
{ const { sureOf } = await import('../js/daily.js'), rn = [], rg = [], on = [], og = [], M = N * 2, date = i => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10); for (let i = 0; i < M; i++) { const o = { casts: 3, near: 6, day: date(i) }; rn.push(reef(i + 1, 0, o)); rg.push(reef(i + 1, 1, o)); if (i < N) { on.push(reef(i + 1, 0)); og.push(reef(i + 1, 1)); } }
  const bites = g => g.made.filter(c => c.bit).length, hooks = g => g.made.filter(c => c.end === 'caught' || c.end === 'lost').length, any = (l, n) => l.filter(g => hooks(g) >= n).length / l.length, every = l => 6 * l.length / l.reduce((a, g) => a + bites(g), 0), lb = l => mean(l.map(g => g.caught.reduce((a, f) => a + f.w, 0))), rs = l => ({ one: any(l, 1), two: any(l, 2), three: any(l, 3), fish: mean(l.map(g => g.caught.length)), lb: lb(l) });
  say('daily reef new', rs(rn)); say('daily reef good', rs(rg)); say('reef, casts a bite, new then good', [every(on), every(og)]); /* this one is slow to strike, so misses more than the average of tools/compare.mjs */ for (const [n, at] of [[1, .9], [2, .45], [3, .19]]) assert(Math.abs(any(rn, n) - at) < .09, `${n}: ${any(rn, n)} days`); assert(any(rg, 2) > .6 && any(rg, 3) > .35 && lb(rg) > 1.4 * lb(rn), 'neat casting pays'); assert(every(on) > 1.5 && every(on) < 3.5 && every(og) > 1.3 && every(og) <= every(on));
  assert(rn.concat(rg).every(g => g.caught.every(f => f.kind === 'pollack'))); for (const g of rn) assert(bites(g) >= Math.min(3, sureOf(g.day, Math.min(...g.made.map(c => c.neat)), 'reef')) || g.why.length, 'what is owed comes');
  { const all = rn.concat(rg).flatMap(g => g.caught); assert(all.filter(f => f.w > 11 && !f.name).length < .06 * all.length, 'big ones are rare, as on the Menai Strait'); }
  // though it is wound in flat out
  let i = 0; while (sureOf(date(i), .6, 'reef') < 3) i++; const g = new Reef(8, { casts: 3, near: 6, day: date(i) }); for (let k = 0; k < 9000 && !g.over; k++) { if (g.ready) { const s = g.spots()[0], u = g.you; if (s) g.cast(Math.atan2(s.x - u.x, u.z - s.z), s.d, .9); } g.update(DT, { wind: g.lure?.sunk ? 1.6 : 0 }); } assert.equal(bites(g), 3, 'three owed, three had'); }
{ const u = new Reef(4), s = u.spots(); assert(s.length > 0); for (let i = 0; i < 12000; i++) u.update(DT); assert.deepEqual([u.boat.x, u.boat.z], [new Reef(4).boat.x, new Reef(4).boat.z], 'the boat stays put'); for (let i = 1; i < 400; i++) assert(new Reef(i).spots(31).length > 2, `seed ${i}: places to choose from`);
  const { STRAYS } = await import('../places/martinsland.js'), { ROCKS, rockOff } = await import('../places/martins.js');
  // the rocks: a good place in deep water at the foot of each, and nothing swims or is wound through them
  for (let i = 1; i < 200; i++) { const g = new Reef(i), s = g.spots(31).filter(s => s.reef.rock); assert.equal(s.length, 2); for (const p of s) { const { d } = rockOff(p.x, p.z); assert(d > 1.5 && d < 3.5 && g.depth(p.x, p.z) > 3, `seed ${i}: ${d} m off, ${g.depth(p.x, p.z)} m deep`); } }
  for (const [x, z] of ROCKS) for (const by of [-.05, 0, .06]) { const g = new Reef(4), v = g.you, d = Math.hypot(x - v.x, z - v.z); for (const f of g.fish) f.wary = 999; g.cast(Math.atan2(x - v.x, v.z - z) + by, d + 4.5); let t = 0; while (g.lure && t++ < 1200) { g.update(DT, { wind: 1.3 }); if (g.lure) assert(rockOff(g.lure.x, g.lure.z).d > .3); for (const f of g.fish) assert(rockOff(f.x, f.z).d > .3); } assert(!g.lure, 'it comes home from behind a rock'); }
 
  for (const [x, z, r] of STRAYS.filter(s => !ROCKS.includes(s))) assert(Math.hypot(x - u.you.x, z - u.you.z) - r * 1.25 > 32 * 1.05, `the rock at ${x}, ${z} is out of reach of a cast`); assert.equal(new Reef(9).fish[5].w, new Reef(9).fish[5].w);
  // a pollack wants an even pace
  const tempt = (kind, o) => { const g = new Reef(4), q = g.spots()[0], v = g.you, f = g.fish.find(f => f.kind === kind); for (const x of g.fish) x.wary = 999; g.cast(Math.atan2(q.x - v.x, v.z - q.z), q.d); for (let i = 0; i < 70; i++) g.update(DT); f.wary = 0; f.state = 'follow'; f.keen = .3; f.x = g.lure.x; f.z = g.lure.z - 1; f.y = g.lure.y; for (let i = 0; i < 60 && g.lure && !g.bite && f.state === 'follow'; i++) g.update(DT, o(i)); return g.bite ? 9 : f.keen; };
  const even = tempt('pollack', () => ({ wind: 1.1 })), jerky = tempt('pollack', i => ({ wind: i % 16 < 8 ? 1.6 : .4 })); say('tempt', [even, jerky]);
  assert(even > .35 && jerky < even - .1, 'a pollack shies from changes');
  // no two casts have the same bed under them
  const beds = Array.from({ length: 40 }, (_, i) => { const g = new Reef(i + 1), s = g.spots()[0], u = g.you; return Array.from({ length: 12 }, (_, k) => g.depth(u.x + (s.x - u.x) * k / 11, u.z - TIP_ + (s.z - u.z + TIP_) * k / 11)); }), unlike = []; for (let i = 1; i < 40; i++) unlike.push(mean(beds[i].map((y, k) => Math.abs(y - beds[i - 1][k])))); say('beds differ by, m', mean(unlike)); assert(mean(unlike) > 1.2); assert(beds.flat().every(y => y > 1.5));
  // left on the bottom it catches, and a twitch frees it
  const g = new Reef(4), q = g.spots()[0], v = g.you; for (const f of g.fish) f.wary = 999; g.cast(Math.atan2(q.x - v.x, v.z - q.z), q.d); for (let i = 0; i < 260; i++) g.update(DT); assert.equal(g.lure.advice, 'stuck'); g.update(DT, { twitch: 1 }); assert(!g.lure.stuck); }

console.log('ok reef');
