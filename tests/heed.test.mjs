// Away from the Menai Strait: following the tips wins more bites than ignoring them, somebody new gets help on a free trip and never in a challenge, and fish show where you could cast to them.
import assert from 'node:assert/strict';
import { mulberry } from '../js/strait.js';
import { Broads, YOU, goodSpots, setSwim } from '../places/broads.js';
import { Reef } from '../places/reef.js';
const DT = .05;
// trips of three casts; heed: does what the tips say, .6 s late. Gives how many bites there were in all, and how often a fish showed
function trips(make, spots, from, N, heed, pace, fast, slow) {
  let bites = 0, tops = 0;
  for (let n = 0; n < N; n++) {
    const g = make(n + 1), r = mulberry(n * 7 + 3); let was = null, tip = 'good', since = 0, last = 0, wait = 0;
    for (let i = 0; i < 7000 && !g.over; i++) {
      let wind = 0, twitch = 0; for (const e of g.events.splice(0)) if (e.type === 'top') { tops++; assert.ok(e.fish && Math.hypot(e.x - from(g).x, e.z - from(g).z) < 38); }
      if (g.ready) { if ((wait += DT) > 3) { wait = 0; const u = from(g), s = spots(g), q = s[Math.floor(r() * s.length)] || { x: u.x, z: u.z + (g instanceof Reef ? -20 : 20) }, dx = q.x - u.x + (r() - .5) * 4, dz = q.z - u.z + (r() - .5) * 4; g.cast(g instanceof Reef ? Math.atan2(dx, -dz) : Math.atan2(-dx, dz), Math.hypot(dx, dz), .3 + .6 * r()); } }
      else if (g.bite) { if (g.bite !== was) { was = g.bite; bites++; } }
      else if (g.eight) { if (g.eight.run > .8 || !g.eight.side) twitch = g.eight.side ? -g.eight.side : 1; }
      else if (g.lure) {
        const l = g.lure; wind = pace; if (l.advice === tip) since = 0; else if ((since += DT) > .6) { tip = l.advice; since = 0; }
        if (tip === 'sink') wind = .15; if (l.advice === 'stuck' && g.t - last > 1) { twitch = -(l.way || 1); last = g.t; }
        else if (heed) { wind = { faster: fast, slower: slow, sink: .15 }[tip] ?? pace; if ((tip === 'left' || tip === 'right') && g.t - last > .8) { twitch = tip === 'left' ? -1 : 1; last = g.t; } }
      }
      g.update(DT, { wind, twitch });
    }
  }
  return { bites, tops };
}
const reef = (heed, pace) => trips(s => new Reef(s, { casts: 3 }), g => g.spots(), g => g.you, 60, heed, pace, 1.4, .75), broads = (heed, pace, ease = 0) => trips(s => new Broads(s, { casts: 3, ease }), goodSpots, () => YOU, 40, heed, pace, 1.05, .5);
const R = reef(true, 1).bites, r = reef(false, 1).bites, B = broads(true, .8), b = broads(false, .8).bites; console.log(`bites, following the tips and not: Guernsey ${R} ${r}, Norfolk ${B.bites} ${b}`);
assert.ok(R > r * 1.2, 'the tips count at Guernsey'); assert.ok(B.bites > b * 1.15, 'and in Norfolk'); assert.ok(B.tops > 10, 'fish show');
for (const id of ['dyke', 'boathouse']) { setSwim(id); const B = broads(true, .8), b = broads(false, .8).bites; console.log(`${id} ${B.bites} ${b}`); assert.ok(B.bites > b * 1.15, `the tips count at the ${id}`); assert.ok(B.tops > 10, 'fish show'); } setSwim();
for (const P of [Reef, Broads]) { assert.equal(new P(1, { day: '2026-12-28', ease: 1 }).ease, 0, 'a challenge is the same for everybody'); const g = new P(1, { ease: 1 }), f = g.fish.find(f => f.rash); assert.ok(f && !f.name && g.wants(f) < new P(1).wants({ ...f, rash: false })); assert.ok(!new P(1).fish.some(f => f.rash)); }
