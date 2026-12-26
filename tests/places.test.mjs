// node tests/places.test.mjs : the rules of the places that are not in the game yet. Somebody new does all right; somebody good does a lot better
import assert from 'node:assert/strict';
import { Broads, EIGHT, depth as depthB, goodDepth, goodSpots, YOU as B, TIP, CASTS, lies, shore } from '../places/broads.js';
import { mulberry } from '../js/strait.js';
import { Reef, TIP as TIP_ } from '../places/reef.js';
import { Falmouth, TUNA } from '../places/falmouth.js';
const N = +process.env.N || 60, DT = .05, mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1), show = process.env.SHOW, say = (...a) => show && console.log(a.map(x => JSON.stringify(x, (k, v) => typeof v === 'number' ? +v.toFixed(2) : v)).join(' '));

// ---- Broads
function broads(seed, good, opts) {
  const g = new Broads(seed, opts); let r = seed * 77 + 5; const rnd = () => ((r = (r * 48271) % 2147483647) / 2147483647); let next = 0, way = 1, sees = 0; const log = [];
  for (let i = 0; i < 20000 && !g.over; i++) {
    let wind = 0, twitch = 0, lean = 0;
    for (const e of g.events.splice(0)) log.push(e.type); 
    if (g.ready) { const all = lies().filter(l => { for (let k = .1; k < .97; k += .06) if (shore(l.x * k, B.z + (l.z - B.z) * k) < .2 && k > .12) return false; return true; }), l = all[Math.floor(rnd() * all.length)], d = Math.hypot(l.x, l.z - B.z); g.cast(Math.atan2(-l.x, l.z - B.z) + (rnd() - .5) * (good ? .03 : .15), d + (rnd() - .5) * (good ? 1 : 4), good ? .85 + .15 * rnd() : .3 + .6 * rnd()); next = .5; }
    else if (g.fight) { const F = g.fight; if (F.result) { (g.took ||= []).push(F.t); (g.why ||= []).push(F.result); g.finish(); continue; } if (F.canNet) F.net(); else { if (F.at !== F.mood) { F.at = F.mood; F.re = good ? .3 + .2 * rnd() : .6 + 1.1 * rnd(); } F.turned(); lean = F.mood === 'run' && good && F.since > .35 ? -Math.sign(F.right) : F.mood === 'run' && F.since > .9 ? -Math.sign(F.right) * .6 : 0; wind = F.mood === 'run' || F.mood === 'thrash' ? (F.since < F.re ? 1 : 0) : F.tension > 15 ? 0 : 1; } }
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
assert(shore(B.x, B.z) > 0 && EIGHT.from > 1 && TIP > 0 && CASTS); assert(bs(bn).fish >= .5 && bs(bg).fish > 1.1 * bs(bn).fish); assert(bs(bg).best > bs(bn).best * 1.4); assert(bs(bg).eight > .9, 'they follow to your feet');

{ const { PIKES, legendsOf } = await import('../places/pikelegends.js'), met = new Set(), got = l => l.filter(g => g.named.length).length / l.length; assert.equal(PIKES.length, 8);
  for (let i = 1; i < 400; i++) { const g = new Broads(i), n = g.fish.filter(f => f.name); assert.deepEqual(n.map(f => f.name), legendsOf(i).map(p => p.name)); assert.equal(new Set(n.map(f => f.name)).size, 3); for (const f of n) { met.add(f.name); assert.equal(f.lie.at, PIKES.find(p => p.name === f.name).haunt); } } assert.equal(met.size, 8, 'they all turn up');
  say('legends landed, new then good', [got(bn), got(bg)]); assert(got(bg) > .3 && got(bg) > 2 * got(bn), 'the good land one with a name'); }

{ const g = new Broads(5), dry = () => { for (const f of g.fish) f.wary = 999; }; dry(); g.cast(0, 26); const at = () => [g.lure.y, ...goodDepth(depthB(g.lure.x, g.lure.z), g.time)]; for (let i = 0; i < 160 && g.lure.advice !== 'faster'; i++) { dry(); g.update(DT, {}); } assert.equal(g.lure.advice, 'faster', 'left alone it sinks'); const y = g.lure.y;
  for (let i = 0; i < 60; i++) { dry(); g.update(DT, { wind: 1.1 }); } assert(g.lure.y < y - .2, 'wound fast it comes up'); for (let i = 0; i < 90 && g.lure && g.lure.advice !== 'slower'; i++) { dry(); g.update(DT, { wind: 1.4 }); } assert.equal(g.lure?.advice, 'slower'); assert(at()[1] < at()[2] && g.interest >= 0 && g.interest <= .6); }

// (at Guernsey the true figure is .70, measured over 260 trips; the bar allows for forty being a small sample)
// somebody who takes no notice of anything: winds at one pace, never twitches, and in a fight winds until the gauge is well up, then rests. They must have bites, and land most of them. (Once they had none at all, and every line snapped)
{ const lazy = (G, i, aim, wind, sink) => { const g = new G(i * 13, {}), rnd = mulberry(i), o = { bites: 0, got: 0, casts: 0 }; let wait = 0, seen = 0, stop = 0;
    for (let k = 0; k < 20000 && !g.over; k++) { let w = 0; for (const e of g.events.splice(0)) o.bites += e.type === 'hit'; const F = g.fight;
      if (g.ready) { if ((wait += DT) > 3) { wait = 0; o.casts++; aim(g, rnd); } } else if (F) { if (F.result) { o.got += F.result === 'netted'; g.finish(); continue; } if (F.canNet) F.net(); else { seen = F.gauge > .8 && !stop ? seen + DT : 0; if (seen > .55) stop = 1.2; stop = Math.max(0, stop - DT); w = stop ? 0 : 1.1; } } else if (g.bite) { if (g.bite.t > .75) g.strike(); } else w = g.lure.t < sink && !g.lure.stuck ? 0 : g.lure.stuck ? 1.45 : wind; g.update(DT, { wind: w }); } return o; };
  const pick = (l, r) => l[Math.floor(r() * l.length)];
  for (const [name, G, aim, wind, sink, most] of [['pike', Broads, (g, r) => { const s = pick(goodSpots(g), r); g.cast(Math.atan2(B.x - s.x, s.z - B.z), Math.hypot(s.x - B.x, s.z - B.z)); }, .7, 0, 4], ['pike, cast anywhere', Broads, (g, r) => g.cast((r() - .5) * 1.1, 10 + r() * 16), .7, 0, 6.5], ['reef', Reef, (g, r) => { const u = g.you, s = pick(g.spots(), r); g.cast(Math.atan2(s.x - u.x, u.z - s.z), s.d); }, 1, 6, 3.4], ['reef, cast anywhere', Reef, (g, r) => g.cast((r() - .5) * 1.1, 11 + r() * 15), 1, 5, 6.5]]) {
    const l = Array.from({ length: 40 }, (_, i) => lazy(G, i + 1, aim, wind, sink)), sum = k => l.reduce((a, o) => a + o[k], 0); say('lazy ' + name, [sum('casts') / sum('bites'), sum('got') / sum('bites')]); assert(sum('casts') / sum('bites') < most, `${name}: a bite every ${sum('casts') / sum('bites')} casts`); assert(sum('got') / sum('bites') > (G === Broads ? .45 : .58), `${name}: lands ${sum('got') / sum('bites')}`); } }

// a bite missed far out is not the end of the cast: the lure is still there to wind in, as on the Menai Strait
for (const G of [Broads, Reef]) { const g = new G(4), s = G === Reef ? g.spots()[0] : null, u = g.you; s ? g.cast(Math.atan2(s.x - u.x, u.z - s.z), s.d) : g.cast(0, 22); for (let i = 0; i < 40; i++) g.update(DT); g.take(g.fish.find(f => !f.name)); for (let i = 0; i < 60 && g.bite; i++) g.update(DT); assert(!g.bite && g.lure && !g.ready, `${G.name}: still fishing`);
  let t = 0; while (g.lure && !g.bite && !g.eight && t < 90) { g.update(DT, { wind: 1 }); t += DT; } assert(t > 5 && t < 90, `${G.name}: ${t} s`); if (G === Reef && !g.bite) assert(g.ready, 'and then another cast'); }

// ---- St Martin's Point, on lures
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
{ const u = new Reef(4), s = u.spots(); assert(s.length > 0); for (let i = 0; i < 12000; i++) u.update(DT); assert(u.spots().length > 0, 'the drift never runs out of reefs'); assert.equal(new Reef(9).fish[5].w, new Reef(9).fish[5].w);
  // a pollack wants an even pace
  const tempt = (kind, o) => { const g = new Reef(4), q = g.spots()[0], v = g.you, f = g.fish.find(f => f.kind === kind); for (const x of g.fish) x.wary = 999; g.cast(Math.atan2(q.x - v.x, v.z - q.z), q.d); for (let i = 0; i < 70; i++) g.update(DT); f.wary = 0; f.state = 'follow'; f.keen = .3; f.x = g.lure.x; f.z = g.lure.z - 1; f.y = g.lure.y; for (let i = 0; i < 60 && g.lure && !g.bite && f.state === 'follow'; i++) g.update(DT, o(i)); return g.bite ? 9 : f.keen; };
  const even = tempt('pollack', () => ({ wind: 1.1 })), jerky = tempt('pollack', i => ({ wind: i % 16 < 8 ? 1.6 : .4 })); say('tempt', [even, jerky]);
  assert(even > .35 && jerky < even - .1, 'a pollack shies from changes');
  // no two casts have the same bed under them
  const beds = Array.from({ length: 40 }, (_, i) => { const g = new Reef(i + 1), s = g.spots()[0], u = g.you; return Array.from({ length: 12 }, (_, k) => g.depth(u.x + (s.x - u.x) * k / 11, u.z - TIP_ + (s.z - u.z + TIP_) * k / 11)); }), unlike = []; for (let i = 1; i < 40; i++) unlike.push(mean(beds[i].map((y, k) => Math.abs(y - beds[i - 1][k])))); say('beds differ by, m', mean(unlike)); assert(mean(unlike) > 1.2); assert(beds.flat().every(y => y > 1.5));
  // left on the bottom it catches, and a twitch frees it
  const g = new Reef(4), q = g.spots()[0], v = g.you; for (const f of g.fish) f.wary = 999; g.cast(Math.atan2(q.x - v.x, v.z - q.z), q.d); for (let i = 0; i < 260; i++) g.update(DT); assert.equal(g.lure.advice, 'stuck'); g.update(DT, { twitch: 1 }); assert(!g.lure.stuck); }

// ---- Falmouth
function tuna(seed, good) {
  const g = new Falmouth(seed); let up = true, call = 0;
  for (let i = 0; i < 24000 && !g.result; i++) {
    g.events.length = 0; if (g.state === 'look') { const b = g.birds; g.update(DT, { helm: b ? Math.max(-1, Math.min(1, b.a * 2.5)) : 0 }); continue; }
    const F = g.fight; g.found ??= g.t; if (F.canLead) { F.lead(); g.update(DT); continue; }
    const o = { drag: F.drag };
    if (good) { o.drag = F.mood === 'run' ? F.surge > 1.12 ? 30 : 42 : F.mood === 'circle' ? 44 : 40; if (F.mood === 'toward') o.wind = true; else if (F.mood === 'run') o.lift = false; else { if (F.rod > .95 || F.you < .18) up = false; if (F.rod < .05 && F.you > .3) up = true; if (F.mood === 'circle' && F.round > .5) up = false; o.lift = up; o.wind = !up; } o.chase = F.out > 330; }
    else { o.drag = 30; if (F.mood === 'toward') o.wind = i % 40 > 8; else { if (F.rod > .95) up = false; if (F.rod < .05) up = true; o.lift = up; o.wind = !up; } o.chase = F.out > 420; }
    g.update(DT, o);
  }
  assert(g.result); g.took = g.fight.t; return g;
}
const tn = [], tg = []; for (let i = 0; i < N; i++) { tn.push(tuna(i + 1, 0)); tg.push(tuna(i + 1, 1)); }
const ts = l => { const got = l.filter(g => g.result === 'released'), why = {}; l.forEach(g => { why[g.result] = (why[g.result] || 0) + 1; }); return { got: got.length / l.length, w: mean(got.map(g => g.fight.w)), took: mean(got.map(g => g.took)), found: mean(l.map(g => g.found)), why }; };
say('tuna new', ts(tn)); say('tuna good', ts(tg));
assert(ts(tn).got > .3 && ts(tg).got > .7, 'most are beaten by somebody good'); assert(ts(tg).took > 90 && ts(tg).took < 330 && ts(tg).took < ts(tn).took); assert(ts(tg).found < 75 && TUNA.limit);
// ---- the daily challenge, moving between them
const { challengeOf, dayAfter, placeOf, practiceOf, PLACES, FROM } = await import('../js/challenge.js'), { pointsOf, pointsText, scenarioOf } = await import('../js/scenarios.js');
{ const n = {}; let day = FROM, was = 'menai'; assert.equal(placeOf(day), 'reef', 'Guernsey first'); assert.equal(placeOf('2026-12-27'), 'broads'); assert.equal(placeOf('2026-12-28'), 'menai'); assert.equal(placeOf('2026-12-25'), 'menai'); assert.equal(placeOf('2026-07-01'), 'menai');
  for (let i = 0; i < 600; i++, day = dayAfter(day)) { const c = challengeOf(day); assert.deepEqual(c, challengeOf(day)); assert.notEqual(c.place, was, day); was = c.place; n[was] = (n[was] || 0) + 1; assert(c.time && c.weather && c.day === day); } for (const p of PLACES) assert(n[p] === 200, `${p}: ${n[p]}`); assert(!n.falmouth, 'not until it is finished'); }
{ const p = practiceOf(FROM), c = challengeOf(FROM); assert.deepEqual([p.place, p.time, p.weather], [c.place, c.time, c.weather]); assert(p.seed !== c.seed && p.practice); }
assert(pointsOf('falmouth', 90) > pointsOf('falmouth', 100) && pointsOf('falmouth', 0) === 0); assert.equal(pointsText('falmouth', pointsOf('falmouth', 125)).replaceAll('\u00a0', ' '), '2 min 5 s'); assert.equal(pointsText('broads', pointsOf('broads', 5.5)).replaceAll('\u00a0', ' '), '5 lb 8 oz');
// the pike too are as on the Menai Strait: a fish hooked in one, two and three casts on about 90, 50 and 25 days in 100
{ const { sureOf } = await import('../js/daily.js'), dn = [], dg = [], date = i => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10), bites = g => g.made.filter(c => c.bit).length, hooks = g => g.made.filter(c => c.end === 'caught' || c.end === 'lost').length, any = (l, n) => l.filter(g => hooks(g) >= n).length / l.length; for (let i = 0; i < N * 2; i++) { const o = { casts: 3, near: 6.5, day: date(i) }; dn.push(broads(i + 1, 0, o)); dg.push(broads(i + 1, 1, o)); }
  say('daily pike new', [1, 2, 3].map(n => any(dn, n)), bs(dn)); say('daily pike good', [1, 2, 3].map(n => any(dg, n)), bs(dg)); assert(dn.every(g => g.casts <= 3)); for (const [n, at] of [[1, .9], [2, .5], [3, .24]]) assert(Math.abs(any(dn, n) - at) < .09, `${n}: ${any(dn, n)} days`); assert(any(dg, 2) > .6 && any(dg, 3) > .35 && bs(dg).best > 1.4 * bs(dn).best, 'neat casting pays');
  let i = 0; while (sureOf(date(i), .6, 'broads') < 3) i++; const g = new Broads(8, { casts: 3, near: 6.5, day: date(i) }); for (let k = 0; k < 9000 && !g.over; k++) { if (g.ready) g.cast(0, 20, .9); g.update(DT, { wind: 1.4 }); } assert.equal(bites(g), 3, 'three owed, three had, wound in flat out'); }
{ const a = new Falmouth(7, { fish: 400 }), b = new Falmouth(7, { fish: 400 }); a.rand(); a.hookup(a.pods[0]); b.hookup(b.pods[1]); for (let i = 0; i < 400; i++) { a.fight.update(DT, { wind: true }); b.fight.update(DT, { wind: true }); } assert.equal(a.fight.w, 400); assert.equal(a.fight.out, b.fight.out, 'the same fish for everybody'); }
// ---- the bars on the lure lists away from the Menai Strait are true: nine in all, the challenge's lure the place's own, and each bar worth something in the rules
{ const { RATINGS, powerOf } = await import('../places/ratings.js'), { Reef, LURES: ofReef } = await import('../places/reef.js'), { Broads, LURES: ofBroads } = await import('../places/broads.js'), { WORDS } = await import('../places/words.js');
  for (const [place, Rules, own] of [['reef', Reef, ofReef], ['broads', Broads, ofBroads]]) { const ids = Object.keys(RATINGS[place]); assert.deepEqual(ids, Object.keys(own)); assert.deepEqual(ids, WORDS[place].lures.map(l => l.id)); assert.deepEqual(powerOf(place, ids[0]), { draw: 1, window: 1, slip: 0, grip: 1 });
    const g = new Rules(3, {}), at = ids.map(id => { g.use(id); return { ...RATINGS[place][id], near: g.near, ...g.power, stars: RATINGS[place][id].draw }; }); for (const id of ids) assert.equal(Object.values(RATINGS[place][id]).reduce((a, b) => a + b), 9);
    for (const a of at) for (const b of at) { if (a.stars > b.stars) assert(a.near > b.near); if (a.set > b.set) assert(a.slip < b.slip && a.window > b.window); if (a.keep > b.keep) assert(a.grip > b.grip); } } }
console.log('ok places');
