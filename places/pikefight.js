// A hooked pike, on a short line: it bolts for the reeds, and thrashes at the top. And a hooked mullet, which bolts for the moorings (harbour.js). No three.js.
import { clamp, smooth, wrap } from '../js/strait.js'; import { WIND, STEADY, effort, heeding, loosen, needle, pushing, sideways, slips, strips, spent, squeeze, steadied, swayed, tires, throwing, wears, widened } from '../js/reel.js';
import { swum } from '../js/swimming.js'; import * as BROADS from './broads.js';

export const PIKE = { limit: 24, clutch: 13, slip: .4, stiff: 9, react: .6, net: 2.6, tired: .16, reeds: 4 };       // lb, metres and seconds
// how it holds off you. lasts: about how long the fight in it does, in seconds: a base, more for each lb, and the most. from: it wants at least this much water between you while it is fresh, and more for each lb.
// slow, quick: how fast it can come in, m/s, for each metre it is outside the distance its strength keeps, and at the least while you wind. bolt: one hooked closer than that tears off first, for this long at the most
export const HOLD = { lasts: [21, 3.65, 122], from: [7, .1, 10], bend: .45, slow: .05, quick: .8, bolt: 3.5 };
// at: the water it is in: YOU, TIP, depth, push, shore, the last being how much room there is before the reeds or ropes; snags: the same, for only what it can get stuck in, where that is not everything, and frees: how long it takes to, in seconds; inside: how far in it can go (reeds let it in, a hull does not). brisk: what share of a pike's time the fight lasts, and its rests, pulling no less. fish.heft: the pike it fights like, in lb, for a fish that pulls harder than its weight
export class PikeFight {
  constructor(fish, rand, at = BROADS) {
    this.water = at; this.heft = fish.heft || fish.w;
    Object.assign(this, { fish, rand, t: 0, tension: 4, stamina: 1, lean: 0, mood: '', left: 0, result: null, events: [], giving: false, strain: 0, slack: 0, inReeds: 0, side: 0, heed: 0, effort: .55, steady: .4, push: 0, loose: 0, vx: 0, vz: 0, wrong: 0 });
    this.pull = 4.4 * this.heft ** .5; this.hookedAt = this.line = this.dist; this.far = Math.max(this.dist, Math.min(HOLD.from[2], HOLD.from[0] + this.heft * HOLD.from[1])); this.brisk = at.brisk || 1; this.lasts = this.brisk * Math.min(HOLD.lasts[2], HOLD.lasts[0] + this.heft * HOLD.lasts[1]); this.pick('run');
    if (this.dist < this.far - 1.5) { this.bolt = HOLD.bolt; this.left = HOLD.bolt; this.straight = true; this.leant = -7; this.want = Math.atan2(fish.z - this.from.z, fish.x - this.from.x) + (rand() - .5) * .5; }
  }
  get from() { const { YOU, TIP } = this.water; return { x: YOU.x, z: YOU.z + TIP }; }
  get dist() { return Math.hypot(this.fish.x - this.from.x, this.fish.z - this.from.z); }
  get canNet() { return !this.result && this.dist < PIKE.net && this.stamina < PIKE.tired; }
  // how far off its strength keeps it: all the way out while it is fresh, and within reach only once it is worn out
  get keeps() { return PIKE.net * .9 + (this.far - PIKE.net * .9) * clamp((this.stamina - PIKE.tired) / (1 - PIKE.tired)) ** HOLD.bend; }
  // 0..1 for the needle, and where its green ends, as in reeffight.js: winding while it runs or thrashes squeezes it at once
  get used() { return Math.max(this.wrong / this.patience, this.strain / .9); }
  get gauge() { return needle(this.tension / PIKE.limit, this.loose, this.used, this.effort); }
  get safe() { return widened(squeeze(this.used), this.heed, this.steady); }
  get patience() { return clamp(1.68 - this.heft * .022, 1, 2.3) * (this.grip || 1) * (this.mood === 'thrash' ? .75 : 1); }
  say(type, o = {}) { this.events.push({ type, w: this.fish.w, x: this.fish.x, z: this.fish.z, ...o }); }
  pick(mood) {
    const f = this.fish, r = this.rand, { shore } = this.water, away = Math.atan2(f.z - this.from.z, f.x - this.from.x); this.mood = mood; this.since = 0; this.way = 0;
    if (mood === 'thrash') { this.left = 1.5 + r() * .8; this.say('jump'); return; } if (mood === 'sulk') { this.left = (1.2 + r() * 1.8) * Math.sqrt(this.brisk); this.want = away + (r() - .5) * 2; if (r() < .5) this.say('shake'); return; }
    this.left = 1.2 + r() * 1.3 + Math.min(1, this.heft * .03);
    // it knows where home is: the nearest reeds that are away from you or to the side. It never charges at you
    let best = away, most = 99; for (let i = -4; i <= 4; i++) { const a = away + i * .35, s = shore(f.x + Math.cos(a) * 6, f.z + Math.sin(a) * 6); if (s < most) { most = s; best = a; } } this.want = best + (r() - .5) * .5; { const off = wrap(this.want - away); this.straight = !sideways(this); if (this.straight) this.want = away; else if (Math.abs(off) < .7) this.want = away + (off < 0 ? -.7 : .7); } if (this.t > .3) this.say('run');
  }
  // the way to the most open water
  open() { const f = this.fish, { shore } = this.water; let best = 0, most = -99; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, s = shore(f.x + Math.cos(a) * 3, f.z + Math.sin(a) * 3); if (s > most) { most = s; best = a; } } return best; }
  update(dt, wind = 0) { for (let n = Math.ceil(dt / .02), i = 0; i < n && !this.result; i++) this.step(dt / n, clamp(wind, 0, 2)); }
  step(dt, wind) {
    const f = this.fish, r = this.rand, P = PIKE, p = this.from, { YOU, depth, push, shore } = this.water, { x: x0, y: y0, z: z0 } = f; this.t += dt; this.since += dt; this.effort = effort(this.effort, wind, STEADY.pike, dt); this.push = pushing(this.effort); this.loose = loosen(this.loose, this.effort, dt); this.steady = steadied(this.steady, this.effort, dt);
    if ((this.left -= dt) < 0) this.pick(this.mood !== 'sulk' ? 'sulk' : this.stamina < .1 ? 'sulk' : r() < .27 ? 'thrash' : 'run');
    let ux = f.x - p.x, uz = f.z - p.z; const d = Math.hypot(ux, uz) || .01; ux /= d; uz /= d; const load = Math.max(0, (d - this.line) * P.stiff), bolt = this.bolt > 0 && d < this.far - .5, clutch = bolt ? 5 : P.clutch; this.bolt = bolt ? this.bolt - dt : 0;
    this.tension += (load - this.tension) * Math.min(1, dt * 14); this.giving = load > clutch; if (this.giving) this.line += (load - clutch) * P.slip * dt; this.line = clamp(this.line - wind * dt, .5, d + .5);
    if (this.mood !== 'run') this.way = 0; else if (!this.straight) { const s = Math.sin(wrap(this.want - Math.atan2(uz, ux))); if (!this.way) this.way = Math.sign(s); else if (s * this.way < .32) this.straight = true; }       // turned, it goes straight: it never wants a lean the other way too
    if (this.mood === 'run' && this.straight) { this.want = Math.atan2(uz, ux); if (!bolt && shore(f.x, f.z) < 2.2) { this.pick('sulk'); this.want = this.open(); } }       // it can't be turned, so it gives up short of the reeds
    const go = (this.mood === 'run' ? .35 + .75 * this.stamina : this.mood === 'thrash' ? .3 : .1 + .18 * this.stamina) * this.pull * (bolt ? 1.6 : 1 + clamp((this.keeps - d) * .15, 0, .5) * smooth(.6, 3, shore(f.x, f.z))), rel = wrap(this.want - Math.atan2(uz, ux)); this.side = this.mood === 'run' ? Math.sin(rel) : 0;
    const tight = clamp(this.tension / 5), across = this.lean * tight * 7, drag = 5.5 + this.heft * .12;          // lean 1 is to your right
    let ax = (Math.cos(this.want) * go - ux * this.tension - uz * across) / drag, az = (Math.sin(this.want) * go - uz * this.tension + ux * across) / drag;
    const cap = Math.min(1, 3.2 / (Math.hypot(ax, az) || 1)), k = Math.min(1, dt * 5); this.vx += (ax * cap - this.vx) * k; this.vz += (az * cap - this.vz) * k; f.x += this.vx * dt; f.z += this.vz * dt;
    const takes = this.takes = this.gentle || bolt || d < P.net + 1.5 || d > this.far + 5 || shore(f.x, f.z) < 2.5 ? 0 : strips('pike', this.heft, this.mood === 'run', this.stamina, this.heed); if (takes) { this.giving = true; this.line = Math.max(this.line, d - P.clutch / P.stiff); }
    { const d1 = this.dist || .01, over = d - this.keeps, tired = this.stamina <= P.tired, least = tired ? .45 : over > .5 ? .12 + .33 * (1 - this.stamina) : HOLD.slow, most = tired ? 9 : Math.max(HOLD.slow, over * HOLD.quick);
      const to = takes && wind >= WIND ? d + takes * dt : Math.max(d - most * dt, wind < WIND || bolt ? d1 : Math.min(d1, Math.max(P.net * .8, d - Math.min(1.2, wind) * least * dt))); if (to !== d1) { f.x = p.x + (f.x - p.x) * to / d1; f.z = p.z + (f.z - p.z) * to / d1; } }       // wound, it only comes in, but for that first bolt, and when a big one runs hard
    [f.x, f.z] = push(f.x, f.z, this.water.inside ?? -1.2); f.z = Math.max(f.z, YOU.z - 1.2);
    f.speed = Math.hypot(this.vx, this.vz); const face = this.stamina < .15 ? Math.atan2(-uz, -ux) : this.want; f.turn = wrap(face - f.h); f.h = wrap(f.h + clamp(f.turn, -4 * dt, 4 * dt)); f.y += ((this.mood === 'thrash' ? .02 : clamp(.35 + this.stamina * .9, .1, Math.max(.15, depth(f.x, f.z) - .1))) - f.y) * Math.min(1, dt * 3); swum(f, x0, y0, z0, dt);
    // leaning the way it is not going turns it, and tires it
    const against = this.mood === 'run' ? clamp(this.turned() * tight) : 0; this.led = against; this.heed = heeding(this.heed, this.mood === 'run' && !this.straight && Math.abs(this.right) > .3 ? -Math.sign(this.right) : 0, this.lean, this.since, dt); this.stamina = swayed(this.stamina, this.heed, dt); { const k = throwing(this.heed, smooth(6, 34, this.heft), dt); if (k && r() < k / (this.grip || 1)) return this.finish('threw'); } this.want -= Math.sign(this.side || 1) * against * dt * 1.5;
    this.stamina = Math.max(0, this.stamina - dt * tires(this.steady) * (1 - P.tired) / this.lasts * (.1 + .67 * Math.min(1.3, this.tension / 10)) * (1 + .5 * against));
    if (this.t > this.lasts * .7) this.stamina = spent(this.stamina, d, P.net, wind, dt);       // but not one that took at your feet and has only just begun
    const warned = this.since > P.react; this.strain = this.tension > P.limit * .82 ? this.strain + dt : Math.max(0, this.strain - dt); if (this.strain > .9) return this.finish('snapped');
    this.wrong = this.push && (this.mood === 'thrash' || this.mood === 'run' && this.tension > P.clutch * .8) && warned ? this.wrong + dt * this.push * wears(this.heed) : Math.max(0, this.wrong - dt * 2); if (this.wrong > this.patience) return this.finish('threw');
    if (slips(this, dt, this.grip || 1)) return this.finish('slack');
    const deep = (this.water.snags || shore)(f.x, f.z) < (this.water.inside ?? 0) + .05; if (deep && !this.inReeds) this.say('reeds'); this.inReeds = deep ? this.inReeds + dt * (against > .3 ? .5 : 1) : Math.max(0, this.inReeds - dt); if (this.inReeds > (this.water.frees || P.reeds)) return this.finish('reeds');
  }
  // how well you are leaning against its run: 1 full against, -1 with it. Right on the screen is -x
  turned() { const f = this.fish, p = this.from, d = this.dist || 1, rx = -(f.z - p.z) / d, rz = (f.x - p.x) / d, right = Math.cos(this.want) * rx + Math.sin(this.want) * rz; this.right = right; return -this.lean * Math.sign(right) * smooth(.15, .5, Math.abs(right)); }
  finish(why) { this.result = why; this.tension = 0; this.giving = false; this.say('over', { why }); }
  net() { if (!this.canNet) return false; this.finish('netted'); return true; }
}
