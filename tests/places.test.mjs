// node tests/places.test.mjs : what goes for every place away from the Menai Strait, Falmouth, and the daily challenge moving between them. (broads.test.mjs and reef.test.mjs have those two)
import assert from 'node:assert/strict';
import { Broads, EIGHT, depth as depthB, goodDepth, goodSpots, YOU as B, TIP, CASTS, lies, shore } from '../places/broads.js';
import { Harbour, LURES as ofHarbour } from '../places/harbour.js';
import { mulberry } from '../js/strait.js';
import { Reef, TIP as TIP_ } from '../places/reef.js';
import { Falmouth, TUNA } from '../places/falmouth.js';
const N = +process.env.N || 60, DT = .05, mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1), show = process.env.SHOW, say = (...a) => show && console.log(a.map(x => JSON.stringify(x, (k, v) => typeof v === 'number' ? +v.toFixed(2) : v)).join(' '));

// (at Guernsey the true figure is .70, measured over 260 trips; the bar allows for forty being a small sample)
// somebody who takes no notice of anything: winds at one pace, never twitches, and in a fight winds until the gauge is well up, then rests. They must have bites, and land most of them. (Once they had none at all, and every line snapped)
{ const lazy = (G, i, aim, wind, sink) => { const g = new G(i * 13, { weather: ['fair', 'mist', 'snow', 'still', 'rain', 'grey', 'windy'][i % 7] }), rnd = mulberry(i), o = { bites: 0, got: 0, casts: 0 }; let wait = 0, seen = 0, stop = 0;
    for (let k = 0; k < 20000 && !g.over; k++) { let w = 0; for (const e of g.events.splice(0)) o.bites += e.type === 'hit'; const F = g.fight;
      if (g.ready) { if ((wait += DT) > 3) { wait = 0; o.casts++; aim(g, rnd); } } else if (F) { if (F.result) { o.got += F.result === 'netted'; g.finish(); continue; } if (F.canNet) F.net(); else { seen = F.gauge > (F.safe ?? .7) + .1 && !stop ? seen + DT : 0; if (seen > .55) stop = 1.2; stop = Math.max(0, stop - DT); w = stop ? .45 : 1.1; } } else if (g.bite) { if (g.bite.t > .75) g.strike(); } else w = g.lure.t < sink && !g.lure.stuck ? 0 : g.lure.stuck ? 1.45 : wind; g.update(DT, { wind: w }); } return o; };
  const pick = (l, r) => l[Math.floor(r() * l.length)];
  for (const [name, G, aim, wind, sink, most] of [['pike', Broads, (g, r) => { const s = pick(goodSpots(g), r); g.cast(Math.atan2(B.x - s.x, s.z - B.z), Math.hypot(s.x - B.x, s.z - B.z)); }, .7, 0, 4], ['pike, cast anywhere', Broads, (g, r) => g.cast((r() - .5) * 1.1, 10 + r() * 16), .7, 0, 6.5], ['reef', Reef, (g, r) => { const u = g.you, s = pick(g.spots(), r); g.cast(Math.atan2(s.x - u.x, u.z - s.z), s.d); }, 1, 6, 3.4], ['reef, cast anywhere', Reef, (g, r) => g.cast((r() - .5) * 1.1, 11 + r() * 15), 1, 5, 6.5]]) {
    const l = Array.from({ length: G === Broads ? 300 : 100 }, (_, i) => lazy(G, i + 1, aim, wind, sink)), sum = k => l.reduce((a, o) => a + o[k], 0); say('lazy ' + name, [sum('casts') / sum('bites'), sum('got') / sum('bites')]); assert(sum('casts') / sum('bites') < most, `${name}: a bite every ${sum('casts') / sum('bites')} casts`); assert(sum('got') / sum('bites') > (G === Broads ? .45 : .58), `${name}: lands ${sum('got') / sum('bites')}`); } }

// a bite missed far out is not the end of the cast: the lure is still there to wind in, as on the Menai Strait
for (const G of [Broads, Reef]) { const g = new G(4), s = G === Reef ? g.spots()[0] : null, u = g.you; s ? g.cast(Math.atan2(s.x - u.x, u.z - s.z), s.d) : g.cast(0, 22); for (let i = 0; i < 40; i++) g.update(DT); g.take(g.fish.find(f => !f.name)); for (let i = 0; i < 60 && g.bite; i++) g.update(DT); assert(!g.bite && g.lure && !g.ready, `${G.name}: still fishing`);
  let t = 0; while (g.lure && !g.bite && !g.eight && t < 90) { g.update(DT, { wind: 1 }); t += DT; } assert(t > 5 && t < 90, `${G.name}: ${t} s`); if (G === Reef && !g.bite) assert(g.ready, 'and then another cast'); }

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
  for (let i = 0; i < 600; i++, day = dayAfter(day)) { const c = challengeOf(day); assert.deepEqual(c, challengeOf(day)); assert.notEqual(c.place, was, day); was = c.place; n[was] = (n[was] || 0) + 1; assert(c.time && c.weather && c.day === day); } for (const p of PLACES) assert(Math.abs(n[p] - 600 / PLACES.length) <= 2, `${p}: ${n[p]}`); assert.deepEqual(['28', '29', '30', '31'].map(d => placeOf('2026-12-' + d)), ['menai','broads','menai','reef'], 'days gone by stay where they were'); assert.equal(placeOf('2027-01-01'), 'lymington', 'Lymington joins'); assert(!n.falmouth, 'not until it is finished'); }
// the weather comes round: every kind at least once in any fortnight, never the same two days running, and words for each. Days before 2027 keep the weather they had
{ const { SKIES } = await import('../js/daily.js'), { T: words } = await import('../js/text.js'), { GAME } = await import('../js/gametext.js'), { WORDS } = await import('../places/words.js'), { WEATHERS } = await import('../js/weather.js'), days = []; for (let i = 0, d = '2027-01-01'; i < 400; i++, d = dayAfter(d)) days.push(challengeOf(d));
  days.forEach((c, i) => { assert(SKIES[c.time].includes(c.weather), c.day); if (i) assert.notEqual(c.weather, days[i - 1].weather, c.day); if (i > 13) assert.equal(new Set(days.slice(i - 14, i).map(o => o.weather)).size, SKIES.dawn.length, c.day); });
  for (const [t, l] of Object.entries(SKIES)) { for (const w of l) assert(words.menu.skies[t][w] && GAME.weather[w] && WORDS.sky[w], `${t} ${w}`); assert.deepEqual([...l].sort(), WEATHERS.filter(w => w.times.includes(t)).map(w => w.id).sort()); }
  const was = { '2026-12-24': 'evening still', '2026-12-26': 'dawn mist', '2026-12-27': 'evening still', '2026-12-29': 'midday fair', '2026-12-31': 'evening fair' }; for (const [d, w] of Object.entries(was)) { const c = challengeOf(d); assert.equal(`${c.time} ${c.weather}`, w, d); } }
// the swims take turns too, visit by visit, from the date alone; days gone by were at each place's first
{ const { SWIMS, swimsAt } = await import('../js/swims.js'), { TOURS, menaiOf } = await import('../js/challenge.js'), { swimOf } = await import('../js/daily.js'), last = {}, n = {}; for (const d of ['26', '27', '29', '31'].map(d => '2026-12-' + d)) assert.equal(challengeOf(d).spot, SWIMS[placeOf(d)][0].id, d); for (const d of ['2026-12-28', '2026-12-30', '2026-07-01']) assert.deepEqual(menaiOf(d), swimOf(d), 'the Menai as it was');
  assert.equal(challengeOf('2027-01-01').spot, 'quay'); for (let i = 0, d = TOURS[1].from; i < 720; i++, d = dayAfter(d)) { const { place, spot } = challengeOf(d); assert.notEqual(spot, last[place], `${d}: ${spot} again`); last[place] = spot; n[spot] = (n[spot] || 0) + 1; if (place === 'menai') assert.equal(menaiOf(d).spot, spot, 'the game and the menu agree'); }
  for (const p of PLACES) for (const s of swimsAt(p)) assert(Math.abs(n[s.id] - 180 / swimsAt(p).length) <= 1, `${s.id}: ${n[s.id]}`); }
{ const p = practiceOf(FROM), c = challengeOf(FROM); assert.deepEqual([p.place, p.spot, p.time, p.weather], [c.place, c.spot, c.time, c.weather]); assert(p.seed !== c.seed && p.practice); }
assert(pointsOf('falmouth', 90) > pointsOf('falmouth', 100) && pointsOf('falmouth', 0) === 0); assert.equal(pointsText('falmouth', pointsOf('falmouth', 125)).replaceAll('\u00a0', ' '), '2 min 5 s'); assert.equal(pointsText('broads', pointsOf('broads', 5.5)).replaceAll('\u00a0', ' '), '5 lb 8 oz');
{ const a = new Falmouth(7, { fish: 400 }), b = new Falmouth(7, { fish: 400 }); a.rand(); a.hookup(a.pods[0]); b.hookup(b.pods[1]); for (let i = 0; i < 400; i++) { a.fight.update(DT, { wind: true }); b.fight.update(DT, { wind: true }); } assert.equal(a.fight.w, 400); assert.equal(a.fight.out, b.fight.out, 'the same fish for everybody'); }
// ---- the bars on the lure lists away from the Menai Strait are true: nine in all, the challenge's lure the place's own, and each bar worth something in the rules
{ const { RATINGS, powerOf } = await import('../places/ratings.js'), { Reef, LURES: ofReef } = await import('../places/reef.js'), { Broads, LURES: ofBroads } = await import('../places/broads.js'), { WORDS } = await import('../places/words.js');
  for (const [place, Rules, own] of [['reef', Reef, ofReef], ['broads', Broads, ofBroads], ['lymington', Harbour, ofHarbour]]) { const ids = Object.keys(RATINGS[place]); assert.deepEqual(ids, Object.keys(own)); assert.deepEqual(ids, WORDS[place].lures.map(l => l.id)); assert.deepEqual(powerOf(place, ids[0]), { draw: 1, window: 1, slip: 0, grip: 1 });
    const g = new Rules(3, {}), at = ids.map(id => { g.use(id); return { ...RATINGS[place][id], near: g.near, ...g.power, stars: RATINGS[place][id].draw }; }); for (const id of ids) assert.equal(Object.values(RATINGS[place][id]).reduce((a, b) => a + b), 9);
    for (const a of at) for (const b of at) { if (a.stars > b.stars) assert(a.near > b.near); if (a.set > b.set) assert(a.slip < b.slip && a.window > b.window); if (a.keep > b.keep) assert(a.grip > b.grip); } } }
// the lure the start card recommends is the one that draws best in that light and weather, each has its day, and a challenge, which is given no sky, is untouched by any of it
{ const { RATINGS, favours, powerOf, suits } = await import('../places/ratings.js'), { Reef } = await import('../places/reef.js'), { Broads } = await import('../places/broads.js'), { SKIES } = await import('../js/daily.js'), { tipsFor } = await import('../places/locals.js'), { WORDS } = await import('../places/words.js'), { FAVOUR } = await import('../js/bass.js');
  const LEGENDS = { reef: (await import('../places/reeflegends.js')).REEF_LEGENDS, broads: (await import('../places/pikelegends.js')).PIKES, lymington: (await import('../places/mulletlegends.js')).MULLETS };
  for (const [place, Rules] of [['reef', Reef], ['broads', Broads], ['lymington', Harbour]]) { const ids = Object.keys(RATINGS[place]), was = new Set(), plain = (time, id) => { const g = new Rules(3, { time }); g.use(id); return g.near; };
    // each lure has light and weather that suit it best, for any fish
    for (const [time, l] of Object.entries(SKIES)) for (const sky of l) { const g = new Rules(3, { time, sky }), worth = id => powerOf(place, id).draw * suits(place, id, time, sky), hot = ids.reduce((a, b) => (worth(b) > worth(a) ? b : a)), near = id => { g.use(id); return g.near; }; was.add(hot); for (const id of ids) { if (id !== hot) assert(near(hot) > near(id), `${place} ${time} ${sky}: ${id} beats ${hot}`); assert.equal(plain(time, id), plain('dawn', id)); } }
    assert.equal(was.size, ids.length, place + ': each has its day');
    // and each is the favourite of somebody, who is in the water with it
    assert.deepEqual([...new Set(LEGENDS[place].map(p => p.fave))].sort(), [...ids].sort(), place); const g = new Rules(3, { time: 'dawn', sky: 'windy' }), named = g.fish.filter(f => f.name); for (const f of named) assert.equal(f.fave, LEGENDS[place].find(p => p.name === f.name).fave);
    assert.equal(favours(named[0], named[0].fave), FAVOUR); assert.equal(favours(named[0], 'other'), 1); assert.equal(favours({ w: 4 }, ids[0]), 1, 'only those with names');
    // the card offers all of them before a free trip, without pressing any, and tells who likes what; not in a challenge, or while fishing
    const of = id => WORDS[place].lures.find(l => l.id === id); for (const id of ids) { const a = tipsFor(place, g, { time: 'dawn', sky: 'windy', lure: of(id) }); assert.equal(a.lure.id, id); assert.deepEqual(a.lures.map(l => l.id), ids); assert(a.lures.every(l => l.draw && l.how)); assert.deepEqual(a.fish.map(f => f.fave), named.map(f => of(f.fave).name)); }
    const c = tipsFor(place, g, { time: 'dawn', sky: 'windy', lure: of(ids[1]), today: { place }, left: 3 }); assert.deepEqual([c.lure.id, c.lures, c.fish[0].fave], [ids[1], false, false]); assert.equal(tipsFor(place, g, { time: 'dawn', sky: 'windy', lure: of(ids[1]), again: true }).lures, false); } }
console.log('ok places');
