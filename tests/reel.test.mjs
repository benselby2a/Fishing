// Winding always brings a hooked fish in, whatever it is; it goes out only when you stop. And the green is squeezed to half its width, and to a quarter only at the very last
import assert from 'node:assert';
import { Fight } from '../js/fight.js'; import { SPOTS, mulberry } from '../js/strait.js'; import { FULL, HALF, HOT, LEAST, THIN, holds, squeeze, swayed } from '../js/reel.js';
import { Reef } from '../places/reef.js'; import { ReefFight } from '../places/reeffight.js'; import { PikeFight } from '../places/pikefight.js';
const make = {
  bass(w, seed) { const s = SPOTS[seed % 3], from = { x: s.x - Math.sin(s.yaw) * 2, z: s.z - Math.cos(s.yaw) * 2 }; return new Fight({ w, x: from.x - Math.sin(s.yaw) * 14, z: from.z - Math.cos(s.yaw) * 14, y: 1, h: 0 }, from, mulberry(seed), .3); },
  pollack(w, seed) { const g = new Reef(seed); return new ReefFight({ ...g.fish[5], w, x: g.you.x + 2, z: g.you.z - 16, y: 6, h: 0 }, g); },
  pike: (w, seed) => new PikeFight({ w, x: 1, z: 16, y: .8, h: 0 }, mulberry(seed)),
};
for (const [kind, of] of Object.entries(make)) { let ran = 0, top = 0, least = 1;
  for (const w of [3, 10, 18]) for (let seed = 1; seed < 9; seed++) for (const wind of [0, 1.1]) { const F = of(w, seed); let last = F.dist;
    for (let t = 0; t < 25 && !F.result && F.dist > 4; t += .05) { F.update(.05, wind); if (F.result) break; if (wind) assert(F.dist <= last + .005, `${w} lb ${kind} went out ${(F.dist - last).toFixed(3)} m while wound`); else ran = Math.max(ran, F.dist - last); last = F.dist; const green = F.green ?? F.safe; least = Math.min(least, green); if (F.used < .7) assert(green >= (F.heed < 0 ? THIN : HALF) - 1e-9, `${kind}: green ${green} too soon`); if (wind) top = Math.max(top, F.gauge - green - HOT); } }
  assert(ran > .02, `a ${kind} left alone goes out`); assert(least >= LEAST - 1e-9 && least < FULL, `${kind}: the green comes down to ${least}`); assert(top > 0, `${kind}: wound for ever, the needle gets into the red`); }
// at your feet with fight left in it, a pike or a pollack does not hang about: wound, it is ready for the net in a few seconds
for (const [kind, of] of Object.entries(make).slice(1)) for (const w of [4, 18]) for (let seed = 1; seed < 7; seed++) { const F = of(w, seed), f = F.fish, k = 2.4 / F.dist; f.x = F.from.x + (f.x - F.from.x) * k; f.z = F.from.z + (f.z - F.from.z) * k; if (F.from.y !== undefined) f.y = F.from.y + (f.y - F.from.y) * k; F.line = 2; F.stamina = .6; F.t = 37;
  let t = 0; for (; t < 5 && !F.result && !(F.canNet ?? F.canLand); t += .05) F.update(.05, F.mood === 'thrash' && F.since > .5 ? .2 : .9); assert(t < 5, `${w} lb ${kind} still at your feet after ${t.toFixed(1)} s of winding, strength ${F.stamina.toFixed(2)}`); }
// a pike's strength keeps it out in the water: a big one takes about a minute and a quarter, a small one half that, and next to none of it is within ten feet
for (const [w, least, most] of [[5, 28, 50], [18, 62, 95]]) for (const far of [3, 9, 13]) { const T = [], C = []; for (let seed = 1; seed < 16; seed++) { const F = make.pike(w, seed), p = F.from; F.fish.x = p.x; F.fish.z = p.z + far; const G = new PikeFight(F.fish, mulberry(seed)); let close = 0;
  for (let i = 0; i < 3000 && !G.result; i++) { if (G.canNet) { G.net(); break; } const go = G.mood !== 'sulk' && G.since > .7; G.turned(); G.lean = go ? -Math.sign(G.right) : 0; G.update(.05, go || G.tension > 15 ? 0 : 1); if (G.t > 5 && G.dist < 3.05) close += .05; } if (G.result === 'netted') { T.push(G.t); C.push(close); } }
  const mid = l => l.sort((a, b) => a - b)[l.length >> 1]; assert(T.length > 8, `${w} lb pike from ${far} m: ${T.length} of 15 netted`); assert(mid(T) > least && mid(T) < most, `${w} lb pike from ${far} m: ${mid(T).toFixed(0)} s`); assert(mid(C) < 4, `${w} lb pike from ${far} m: ${mid(C).toFixed(1)} s at your feet`); }
// neither ever charges at you: left to itself a pike only goes out or across, and a pollack on a long line stays out in front of the boat
for (let seed = 1; seed < 30; seed++) { const P = make.pike(12, seed), Q = make.pollack(8, seed); let last = P.dist; for (let t = 0; t < 30 && !P.result; t += .05) { P.update(.05, 0); assert(last - P.dist < .09, `a pike came in ${(last - P.dist).toFixed(2)} m at once, unwound`); last = P.dist; }
  for (let t = 0; t < 30 && !Q.result; t += .05) { Q.update(.05, t % 4 < 2 ? .9 : 0); if (Q.dist > 4) assert(Q.out > Q.dist * .72, `a pollack ${Q.out.toFixed(1)} m out on ${Q.dist.toFixed(1)} m of line`); } }
// a lean is wanted once in ten seconds at the most, and never both ways in one run. Leaning widens the green, wound in, and ignoring it narrows it; it wears the line less too
for (const [kind, of] of Object.entries(make)) { const width = [[], [], []]; for (let seed = 1; seed < 13; seed++) for (const how of [1, 0]) { const F = of(9, seed); let at = -99, was = 0, n = 0; for (let t = 0; t < 45 && !F.result; t += .05) {
    F.turned?.(); const side = kind === 'bass' ? (F.mood === 'run' && Math.abs(F.side) > (was ? .2 : .4) ? F.side : 0) : kind === 'pike' ? (F.mood === 'run' && Math.abs(F.right) > .3 ? F.right : 0) : F.side && F.mood !== 'rest' ? F.right : 0, need = -Math.sign(side);
    if (need && !was) { assert(F.t - at > 9.9 || at < 0, `a ${kind} wants a lean after ${(F.t - at).toFixed(1)} s`); at = F.t; n++; } if (need && was) assert.equal(need, was, `${kind}: both ways in one run`); was = need; F.lean = how * need;
    F.update(.05, t % 3 < 1 ? .9 : 0); if (need && (how ? F.t - at > .5 && !F.warn : F.since > 2.2) && F.used < .1) width[how].push(F.green ?? F.safe); } assert(n, `${kind}: some leans`); }
  const mean = l => l.reduce((a, b) => a + b, 0) / l.length; assert(mean(width[1]) > mean(width[0]) * 1.8, `${kind}: leaning, green ${mean(width[1])}, ignoring ${mean(width[0])}`); }
assert(squeeze(0) === FULL && squeeze(.74) >= HALF && squeeze(1) === LEAST);
// and turned it loses strength and comes in faster, where ignored it gets some back
assert(swayed(.6, 1, 2) < .54 && swayed(.6, -1, 2) > .61 && swayed(.6, 0, 2) === .6 && 10 - holds(10, 1, .8, 1, 0, 1) > 2 * (10 - holds(10, 1, .8, 1, 0, 0)));
console.log('ok');
