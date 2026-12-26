// node tests/places.test.mjs : the rules of the places that are not in the game yet. Somebody new does all right; somebody good does a lot better
import assert from 'node:assert/strict';
import { BIG, Mackerel, depth, HOOKS } from '../places/martins.js';
import { Broads, EIGHT, depth as depthB, goodDepth, YOU as B, TIP, CASTS, lies, shore } from '../places/broads.js';
import { Reef } from '../places/reef.js';
import { Falmouth, TUNA } from '../places/falmouth.js';
const N = +process.env.N || 60, DT = .05, mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1), show = process.env.SHOW, say = (...a) => show && console.log(a.map(x => JSON.stringify(x, (k, v) => typeof v === 'number' ? +v.toFixed(2) : v)).join(' '));

// ---- St Martin's Point: how good, 0..1
function mackerel(seed, good) {
  const g = new Mackerel(seed); let lift = 0, held = 0, wait = 0, react = 0, up_ = false; const pro = good > .5, any = i => (i * 53 % 100) / 100; g.saw = {};
  for (let i = 0; i < 9000 && !g.over; i++) {
    let wind = 0, up = false, drop = false, lean = 0; const s = g.sounding, q = g.rig;
    if (g.ready && g.left > 0) { if ((wait += DT) > (pro ? .7 : 2.5)) { wait = 0; held = 0; up_ = false; if (s.s) g.drop(); } }
    else if (q) {
      const n = g.on.length; held += DT; if (n >= (pro ? HOOKS : 2) || held > (pro ? 20 : 16) || !s.s && !q.run) up_ = true;
      if (q.big && !q.swing) { const D = q.big.dive, seen = D && D.t + BIG.warn > (pro ? .4 : 1.0 + 1.6 * any(seed + Math.round(q.big.power * 100))); wind = seen ? 0 : pro ? .75 : .9; lean = seen ? -D.side * (pro ? 1 : any(seed * 7) < .5 ? .6 : 0) : 0; if (g.lets) g.free(); }
      else if (q.swing) up = pro ? Math.abs(g.swinging - 1) < .1 : g.swinging > .55 + .6 * any(i + seed) && any(i) < .2;
      else if (q.bite) { if (!q.bite.at) q.bite.at = pro ? .75 : .45 + any(i + seed) * 1.1; up = q.bite.t > q.bite.at; }
      else if (up_) { const S = q.surge, seen = S && S.t > (pro ? .25 : .6); wind = seen ? pro ? .15 : .4 : .68; lean = seen ? -S.side * (pro ? 1 : .5) : 0; }
      else if (q.run) { if (s.way !== 'deeper' && (pro || s.way === 'higher')) up = true; }
      else if (pro && s.way === 'deeper' && s.k < .6) drop = true; else if (pro ? g.phase === null || g.phase > .9 + .15 * any(i) : (lift -= DT) < 0) { lift = .7 + 1.9 * any(i); up = true; } else if (s.way === 'higher') wind = .4;
    }
    g.update(DT, { wind, lift: up, drop, lean }); for (const e of g.events.splice(0)) { const k = e.type + (e.why || ''); g.saw[k] = (g.saw[k] || 0) + (e.n && e.type === 'off' ? e.n : 1); }
  }
  assert(g.over, 'the time runs out'); assert(g.bag.every(w => w > .2 && w < 15.1)); assert(g.bag.filter(w => w > 4).length <= 1, 'one pollack at most'); return g;
}
const cn = [], cg = []; for (let i = 0; i < N; i++) { cn.push(mackerel(i + 1, .2)); cg.push(mackerel(i + 1, 1)); }
const cs = l => [mean(l.map(g => g.bag.length)), mean(l.map(g => g.weight)), mean(l.map(g => g.strings)), mean(l.map(g => g.full)), l.filter(g => !g.bag.length).length / l.length]; say('mackerel new  fish, lb, casts, full, none', cs(cn)); say('mackerel good', cs(cg)); const saw = l => Object.fromEntries(['bite', 'missed', 'surge', 'offrip', 'offslack', 'offrail', 'clean'].map(k => [k, mean(l.map(g => g.saw[k] || 0))])); say(saw(cn)); say(saw(cg));
assert(depth(0, 40) > depth(0, 8) && depth(0, -3) === 0); assert(cs(cn)[0] >= 5 && cs(cn)[4] < .1, 'a beginner catches some'); assert(cs(cg)[0] > 1.8 * cs(cn)[0], 'and somebody good far more'); assert(cs(cg)[3] > .5, 'and fills the string');

const met = l => l.filter(g => g.pollack).length / l.length, beat = l => l.filter(g => g.pollack?.how === 'landed').length / Math.max(1, l.filter(g => g.pollack).length); say('pollack met, landed, new then good', [met(cn), beat(cn), met(cg), beat(cg)]); say(cg.concat(cn).map(g => g.pollack?.how));
assert(met(cn) > .8 && met(cg) > .9, 'the pollack turns up'); assert(beat(cg) > .75 && beat(cn) > .15 && beat(cn) < beat(cg) - .15, 'and can be beaten, more often by somebody good'); assert.equal(new Mackerel(9).due.w, new Mackerel(9).due.w);

{ const g = new Mackerel(3); for (let i = 0; i < 210 / DT && !g.over; i++) { if (g.ready) g.drop(); g.update(DT, { lift: i % 20 === 0 }); } assert(g.over, 'it ends though nobody winds up'); }

// ---- Broads
function broads(seed, good, opts) {
  const g = new Broads(seed, opts); let r = seed * 77 + 5; const rnd = () => ((r = (r * 48271) % 2147483647) / 2147483647); let next = 0, way = 1, sees = 0; const log = [];
  for (let i = 0; i < 20000 && !g.over; i++) {
    let wind = 0, twitch = 0, lean = 0;
    for (const e of g.events.splice(0)) log.push(e.type); 
    if (g.ready) { const all = lies().filter(l => { for (let k = .1; k < .97; k += .06) if (shore(l.x * k, B.z + (l.z - B.z) * k) < .2 && k > .12) return false; return true; }), l = all[Math.floor(rnd() * all.length)], d = Math.hypot(l.x, l.z - B.z); g.cast(Math.atan2(-l.x, l.z - B.z) + (rnd() - .5) * (good ? .03 : .15), d + (rnd() - .5) * (good ? 1 : 4)); next = .5; }
    else if (g.fight) { const F = g.fight; if (F.result) { (g.took ||= []).push(F.t); (g.why ||= []).push(F.result); g.finish(); continue; } if (F.canNet) F.net(); else { F.turned(); lean = F.mood === 'run' && good && F.since > .35 ? -Math.sign(F.right) : F.mood === 'run' && F.since > .9 ? -Math.sign(F.right) * .6 : 0; wind = F.mood === 'run' || F.mood === 'walk' ? (F.since < (good ? .3 : .6 + 1.5 * ((F.t * 7) % 1)) ? 1 : 0) : F.tension > 15 ? 0 : 1; } }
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
assert(shore(B.x, B.z) > 0 && EIGHT.from > 1 && TIP > 0 && CASTS); assert(bs(bn).fish >= .5 && bs(bg).fish > 1.3 * bs(bn).fish); assert(bs(bg).best > bs(bn).best * 1.4); assert(bs(bg).eight > .9, 'they follow to your feet');

{ const { PIKES, legendsOf } = await import('../places/pikelegends.js'), met = new Set(), got = l => l.filter(g => g.named.length).length / l.length; assert.equal(PIKES.length, 13);
  for (let i = 1; i < 400; i++) { const g = new Broads(i), n = g.fish.filter(f => f.name); assert.deepEqual(n.map(f => f.name), legendsOf(i).map(p => p.name)); assert.equal(new Set(n.map(f => f.name)).size, 3); for (const f of n) { met.add(f.name); assert.equal(f.lie.at, PIKES.find(p => p.name === f.name).haunt); } } assert.equal(met.size, 13, 'they all turn up');
  say('legends landed, new then good', [got(bn), got(bg)]); assert(got(bg) > .3 && got(bg) > 2 * got(bn), 'the good land one with a name'); }

{ const g = new Broads(5), dry = () => { for (const f of g.fish) f.wary = 999; }; dry(); g.cast(0, 26); const at = () => [g.lure.y, ...goodDepth(depthB(g.lure.x, g.lure.z), g.time)]; for (let i = 0; i < 160 && g.lure.advice !== 'faster'; i++) { dry(); g.update(DT, {}); } assert.equal(g.lure.advice, 'faster', 'left alone it sinks'); const y = g.lure.y;
  for (let i = 0; i < 60; i++) { dry(); g.update(DT, { wind: 1.1 }); } assert(g.lure.y < y - .2, 'wound fast it comes up'); for (let i = 0; i < 90 && g.lure && g.lure.advice !== 'slower'; i++) { dry(); g.update(DT, { wind: 1.4 }); } assert.equal(g.lure?.advice, 'slower'); assert(at()[1] < at()[2] && g.interest >= 0 && g.interest <= .6); }

// ---- St Martin's Point, on lures
function reef(seed, good, opts) {
  const g = new Reef(seed, { time: ['dawn', 'midday', 'evening'][seed % 3], ...opts }); let r = seed * 77 + 5, wait = 0, seen = '', since = 0, wob = 0; const rnd = () => ((r = (r * 48271) % 2147483647) / 2147483647); g.why = [];
  for (let i = 0; i < 20000 && !g.over; i++) {
    let wind = 0, twitch = 0, lean = 0; g.events.length = 0;
    if (g.ready) { if ((wait += DT) > (good ? 2.5 : 5)) { const s = g.spots(), o = s[Math.floor(rnd() * s.length)], u = g.you; if (o) { wait = 0; g.cast(Math.atan2(o.x - u.x, u.z - o.z) + (rnd() - .5) * (good ? .04 : .16), o.d + (rnd() - .5) * (good ? 1.5 : 6)); } } }
    else if (g.fight) { const F = g.fight; if (F.result) { g.why.push(F.result); g.finish(); continue; } if (F.canNet) F.net(); else { if (F.at !== F.mood) { F.at = F.mood; F.re = good ? .3 + .2 * rnd() : .6 + 1.1 * rnd(); } const run = F.mood !== 'rest' && F.since > F.re; lean = run && F.side ? -Math.sign(F.right) * (good ? 1 : .6) : 0; wind = run || F.tension > 14 ? 0 : good ? 1.25 : 1.05; } }
    else if (g.bite) { if (g.bite.t > (good ? .35 : .55) + rnd() * .4) g.strike(); }
    else { const l = g.lure; if (l.advice !== seen) { if ((since += DT) > (good ? .25 : .7)) { seen = l.advice; since = 0; } } else since = 0; if (i % 14 === 0) wob = (rnd() - .5) * (good ? .15 : .7); wind = { sink: 0, faster: 1.3, slower: .75, stuck: 1.45 }[seen] ?? 1.05; if (wind) wind = Math.max(0, wind + wob); if (seen === 'twitch' && g.t - l.last > (good ? 1 : .5) && rnd() < (good ? .3 : .06) || !good && rnd() < .004) twitch = 1; }
    g.update(DT, { wind, twitch, lean });
  }
  assert(g.over, 'the casts run out'); assert(g.caught.every(f => f.w > 2 && f.w < 19)); return g;
}
{ const day = { casts: 3, near: 7.5 }, rn = [], rg = []; for (let i = 0; i < N; i++) { rn.push(reef(i + 1, 0, day)); rg.push(reef(i + 1, 1, day)); } const lb = l => mean(l.map(g => g.caught.reduce((a, f) => a + f.w, 0))), any = (l, n) => l.filter(g => g.caught.length >= n).length / l.length, rs = l => ({ lb: lb(l), one: any(l, 1), two: any(l, 2), three: any(l, 3), why: l.flatMap(g => g.why).filter(w => w !== 'netted').join(' ').slice(0, 160) });
  say('daily reef new', rs(rn)); say('daily reef good', rs(rg)); assert(any(rn, 1) > .85 && any(rn, 3) < .4, 'most days bring somebody new a fish, few bring three'); assert(lb(rg) > 1.4 * lb(rn), 'and somebody good much more'); const kinds = new Set(rn.concat(rg).flatMap(g => g.caught.map(f => f.kind))); assert.equal(kinds.size, 2, 'both kinds'); }
{ const u = new Reef(4), s = u.spots(); assert(s.length > 0); for (let i = 0; i < 12000; i++) u.update(DT); assert(u.spots().length > 0, 'the drift never runs out of reefs'); assert.equal(new Reef(9).fish[5].w, new Reef(9).fish[5].w);
  // a pollack wants an even pace, a bass a twitch
  const tempt = (kind, o) => { const g = new Reef(4), q = g.spots()[0], v = g.you, f = g.fish.find(f => f.kind === kind); for (const x of g.fish) x.wary = 999; g.cast(Math.atan2(q.x - v.x, v.z - q.z), q.d); for (let i = 0; i < 70; i++) g.update(DT); f.wary = 0; f.state = 'follow'; f.keen = .3; f.x = g.lure.x; f.z = g.lure.z - 1; f.y = g.lure.y; for (let i = 0; i < 60 && g.lure && !g.bite && f.state === 'follow'; i++) g.update(DT, o(i)); return g.bite ? 9 : f.keen; };
  assert(tempt('pollack', () => ({ wind: 1.1 })) > .35); assert(tempt('pollack', i => ({ wind: i % 16 < 8 ? 1.6 : .4 })) < .3, 'it shies from changes'); assert(tempt('bass', i => ({ wind: 1.1, twitch: i % 26 === 5 ? 1 : 0 })) > .4 && tempt('bass', () => ({ wind: 1.1 })) < .3);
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
{ const n = {}; let day = FROM, was = 'menai'; assert.equal(placeOf(day), 'martins', 'Guernsey first, for mackerel'); assert.equal(placeOf('2026-12-27'), 'menai'); assert.equal(placeOf('2026-12-25'), 'menai'); assert.equal(placeOf('2026-07-01'), 'menai');
  for (let i = 0; i < 800; i++, day = dayAfter(day)) { const c = challengeOf(day); assert.deepEqual(c, challengeOf(day)); assert.notEqual(c.place, was, day); was = c.place; { const k = was === 'martins' ? 'reef' : was; n[k] = (n[k] || 0) + 1; } assert(c.time && c.weather && c.day === day); } for (const p of PLACES) assert(n[p] === 200, `${p}: ${n[p]}`); }
{ const p = practiceOf(FROM), c = challengeOf(FROM); assert.deepEqual([p.place, p.time, p.weather], [c.place, c.time, c.weather]); assert(p.seed !== c.seed && p.practice); }
assert(pointsOf('falmouth', 90) > pointsOf('falmouth', 100) && pointsOf('falmouth', 0) === 0); assert.equal(pointsText('falmouth', pointsOf('falmouth', 125)).replaceAll('\u00a0', ' '), '2 min 5 s'); assert.equal(pointsText('broads', pointsOf('broads', 5.5)).replaceAll('\u00a0', ' '), '5 lb 8 oz');
{ const dn = [], dg = []; for (let i = 0; i < N; i++) { dn.push(broads(i + 1, 0, { casts: 3, near: 10.5 })); dg.push(broads(i + 1, 1, { casts: 3, near: 10.5 })); } say('daily pike new', bs(dn)); say('daily pike good', bs(dg)); assert(dn.every(g => g.casts <= 3)); assert(bs(dn).none < .3 && bs(dg).none < .12, 'most days bring a pike'); }
{ const a = new Falmouth(7, { fish: 400 }), b = new Falmouth(7, { fish: 400 }); a.rand(); a.hookup(a.pods[0]); b.hookup(b.pods[1]); for (let i = 0; i < 400; i++) { a.fight.update(DT, { wind: true }); b.fight.update(DT, { wind: true }); } assert.equal(a.fight.w, 400); assert.equal(a.fight.out, b.fight.out, 'the same fish for everybody'); }
console.log('ok places');
