// node tools/compare.mjs [days] [careless|average|skilled] [Menai|Guernsey] : the same three anglers play the three cast challenge on the Menai Strait and at Guernsey, a year of days, to see that neither is easier
import { Water } from '../js/bass.js';
import { SPOTS, TIP, mulberry, cover, landing } from '../js/strait.js';
import { ANGLER, dayOf, hash, owed, swimOf } from '../js/daily.js';
import { Reef } from '../places/reef.js';
const DAYS = +process.argv[2] || 365, DT = .05, mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
// re: seconds to notice what a fish does; [least, spread]. aim: how far out the cast is, m. heed: seconds to follow a tip, or 0 for never
const WHO = { careless: { re: [.9, 1.2], neat: [.2, .6], aim: 6, heed: 0, wind: 1, lean: 0, strike: [.6, .6] }, average: { re: [.6, 1.1], neat: [.3, .6], aim: 4, heed: .7, wind: 1.05, lean: .6, strike: [.55, .4] }, skilled: { re: [.3, .2], neat: [.85, .15], aim: 1.2, heed: .25, wind: 1.25, lean: 1, strike: [.35, .4] } };
const some = ([a, b], r) => a + b * r();
// one step of playing a fish: seen late, by the arrows and the gauge. over: the gauge is in the red
function play(F, A, r, side, tight) {
  if (F.at !== F.mood) { F.at = F.mood; F.re = some(A.re, r); F.age = 0; } F.age += DT; const saw = F.age > F.re && F.mood !== 'rest';
  F.red = tight ? (F.red || 0) + DT : 0; if (F.red > A.re[0] * .6) F.stop = .9; F.stop = Math.max(0, (F.stop || 0) - DT);
  return { lean: saw && side ? -Math.sign(side) * A.lean : 0, wind: saw && A.heed || F.stop ? 0 : A.wind };
}
const blank = () => ({ casts: 0, hits: 0, hooked: 0, landed: 0, time: [], best: 0, all: 0, w: [], hookedW: [], fights: [], wound: 0, reeled: [], named: 0, why: {} });
function menai(day, A, r) {
  const s = swimOf(day), at = SPOTS.find(o => o.id === s.spot), from = { x: at.x - Math.sin(at.yaw) * TIP, z: at.z - Math.cos(at.yaw) * TIP }, o = blank(), casts = [];
  const W = new Water(mulberry(s.seed + 3), s.time, { ...ANGLER, meet: s.named, x: at.x, z: at.z }); W.sky = s.weather; for (let i = 0; i < 60; i++) W.update(.1, { from });
  const goals = W.lies.filter(l => { const d = Math.hypot(l.x - from.x, l.z - from.z); return d > 7 && d < 30; });
  while (o.casts < 3) {
    let x, z; do { const l = goals[Math.floor(r() * goals.length)]; x = l.x + (r() - .5) * A.aim; z = l.z + (r() - .5) * A.aim; } while (landing(x, z)); for (let t = 0; t < 4; t += DT) W.update(DT, { from });
    let neat = some(A.neat, r); neat = cover(x, z).d < 2.2 ? Math.min(1, neat + .1) : neat * .75; W.cast(x, z, s.lure, neat); o.casts++; const c = { neat, end: 'none' }; casts.push(c); W.sure = owed(day, casts, 3 - o.casts);
    let tip = '', since = 0, bite = null, re = 0, pause = 0, last = 0;
    for (let t = 0; W.lure && !W.home && t < 120; t += DT) {
      const l = W.lure; if (l.advice !== tip) { if ((since += DT) > A.heed) { tip = l.advice; since = 0; if (tip === 'pause' && A.heed) pause = .9; } } else since = 0; pause = Math.max(0, pause - DT);
      let wind = !A.heed ? .9 : tip === 'faster' ? 1.05 : tip === 'slower' ? .55 : .8, twitch = 0; if (pause) wind = 0; if (l.caught) { wind = 0; if (t - last > .8) { twitch = l.side || 1; last = t; } } else if (A.heed && tip === 'twitch' && t - last > 1) { twitch = 1; last = t; }
      W.update(DT, { from, wind, twitch }); o.wound += wind * DT; if (W.bite) { if (bite !== W.bite) { bite = W.bite; o.hits++; c.bit = true; re = some(A.strike, r); } if ((re -= DT) < 0 && W.strike() !== 'hooked') bite = null; }
    }
    W.events.length = 0; const F = W.fight; if (!F) { W.lift(); continue; } o.hooked++; o.hookedW.push(F.fish.w); let t = 0, m = 0; for (; !F.result && !F.canLand && t < 300; t += DT) { const p = play(F, A, r, Math.abs(F.side) > .2 ? F.side : 0, F.over > .3); F.lean = p.lean; W.update(DT, { from, wind: p.wind }); m += p.wind * DT; } o.reeled.push(m);
    o.time.push(t); const f = F.fish; c.end = F.result ? 'lost' : 'caught'; o.why[F.result || 'landed'] = (o.why[F.result || 'landed'] || 0) + 1; o.fights.push([f.w, !F.result, t]); if (!F.result) { W.land(); o.landed++; o.w.push(f.w); o.named += !!f.name; } W.release(f);
  }
  return o;
}
function guernsey(day, A, r) {
  const g = new Reef(hash('reef ' + day), { time: swimOf(day).time, casts: 3, near: process.argv[5] ? null : 6, day, lure: process.argv[5] }), o = blank(); let wait = 0, tip = 'sink', since = 0, last = 0, bite = null, re = 0;
  for (let i = 0; i < 20000 && !g.over; i++) {
    let wind = 0, twitch = 0, lean = 0; g.events.length = 0; const F = g.fight;
    if (g.ready) { if ((wait += DT) > 4) { const l = g.spots(), s = l[Math.floor(r() * l.length)], u = g.you; if (s) { wait = 0; o.casts++; const x = s.x + (r() - .5) * A.aim, z = s.z + (r() - .5) * A.aim; g.cast(Math.atan2(x - u.x, u.z - z), Math.hypot(x - u.x, z - u.z), some(A.neat, r)); tip = 'sink'; } } }
    else if (F) { if (F.result) { const net = F.result === 'netted'; o.why[net ? 'landed' : F.result] = (o.why[net ? 'landed' : F.result] || 0) + 1; o.reeled.push(F.m); o.time.push(F.t); o.fights.push([F.fish.w, net, F.t]); if (net) { o.landed++; o.w.push(F.fish.w); o.named += !!F.fish.name; } g.finish(); continue; } if (!F.seen) { F.seen = 1; o.hooked++; o.hookedW.push(F.fish.w); } if (F.canNet) F.net(); else ({ lean, wind } = play(F, A, r, F.side ? F.right : 0, F.gauge > F.safe + .1)); }
    else if (g.bite) { if (bite !== g.bite) { bite = g.bite; o.hits++; re = some(A.strike, r); } if ((re -= DT) < 0) g.strike(); }
    else if (g.lure) { const l = g.lure; if (l.advice !== tip) { if ((since += DT) > A.heed) { tip = l.advice; since = 0; } } else since = 0;
      wind = !A.heed ? (l.t < 5 ? 0 : 1) : { sink: 0, faster: 1.3, slower: .75, stuck: 1.45 }[tip] ?? 1; if (l.stuck) wind = 1.45; if (tip === 'twitch' && A.heed && g.t - last > 1) { twitch = 1; last = g.t; } }
    if (g.fight) g.fight.m = (g.fight.m || 0) + wind * DT / 1.35; else o.wound += wind * DT; g.update(DT, { wind, twitch, lean });
  }
  return o;
}
const pct = n => (n * 100).toFixed(0).padStart(3) + '%';
for (const [name, A] of Object.entries(WHO).filter(([n]) => !process.argv[3] || n === process.argv[3])) for (const [place, go] of [['Menai', menai], ['Guernsey', guernsey]].filter(([p]) => !process.argv[4] || p === process.argv[4])) {
  const l = Array.from({ length: DAYS }, (_, i) => go(dayOf(Date.UTC(2027, 0, 1 + i)), A, mulberry(i * 7 + 1))), sum = k => l.reduce((a, o) => a + o[k], 0), any = (k, n) => pct(l.filter(o => o[k] >= n).length / DAYS), why = {}; for (const o of l) for (const k in o.why) why[k] = (why[k] || 0) + o.why[k];
  console.log(name.padEnd(9), place.padEnd(9), 'bites 1/2/3:', any('hits', 1), any('hits', 2), any('hits', 3), ' hooks 1/2/3:', any('hooked', 1), any('hooked', 2), any('hooked', 3), ' hooked', pct(sum('hooked') / sum('hits')), ' landed', pct(sum('landed') / sum('hooked')), ' a fish/2:', any('landed', 1), any('landed', 2), ' fight', mean(l.flatMap(o => o.time)).toFixed(0) + ' s', ' wound: a cast', (sum('wound') / sum('casts')).toFixed(0) + ' m, a fight', mean(l.flatMap(o => o.reeled)).toFixed(0) + ' m', ' hooked lb', mean(l.flatMap(o => o.hookedW)).toFixed(1), ' best lb', mean(l.map(o => Math.max(0, ...o.w))).toFixed(1), ' named days', pct(l.filter(o => o.named).length / DAYS),JSON.stringify(why), '\n   landed by weight:', [[0, 4], [4, 7], [7, 11], [11, 99]].map(([a, b]) => { const f = l.flatMap(o => o.fights).filter(([w]) => w >= a && w < b); return `${a}-${b} lb ${pct(mean(f.map(x => +x[1])))} of ${f.length}, ${mean(f.map(x => x[2])).toFixed(0)} s`; }).join('  '));
}
