// St Martin's Point, Guernsey: pollack on a soft sandeel, from a boat at anchor among the reefs off the lighthouse. The rules only, no three.js.
// Metres; the water is y = 0, +x east, +z south, out to sea. You face the lighthouse, so -z is ahead and +x to your right.
// The game: cast just past a reef, let the sandeel sink, then wind it up over the rocks. What follows has its own idea of a good time: pollack want one steady
// pace and turn away if it changes, bass want a twitch now and then.
import { easier, favours, powerOf, suits } from './ratings.js'; import { come, did, easeOf, showing, warm } from './heed.js';
import { AVERAGE, owed } from '../js/daily.js';
import { REACH } from '../js/cast.js';
import { clamp, mulberry, smooth, wrap } from '../js/strait.js';
import { BED, MID, OFF, ROCKS, SWIM, clearOf, rockOff, shore } from './martins.js';
import { ReefFight } from './reeffight.js';
import { PACES } from './reeflegends.js'; import { whoIs } from '../js/about.js';
export { DECK, EYE, TIMES, YOU, setSwim } from './martins.js';

export const CASTS = 6, TIP = 2.2, HOME = 3;          // HOME: how near the lure comes before it is lifted out
// where you stand, from the middle of the boat, in the world
export const STAND = { x: -.35, z: -.79 };
export const LURE = { sink: 1.6, hold: .95, rise: .8, speed: [.65, 1.55], steady: .36, beat: [.8, 2.6], notice: 8, named: 2.4, rate: .036, up: .3, high: .8, warm: .09, cool: .1 };       // hold: the winding speed that keeps it level
// the other lures, where they differ from the sandeel. A free trip can use any of them; the challenge is always the first
export const LURES = { soft: {}, shad: { sink: 1.25, hold: .72, speed: [.5, 1.2] }, metal: { sink: 2.3, hold: 1.15, speed: [.9, 1.8] } };
const GAP = 1.4;         // how close to a rock that shows they lie, m
// SLIP: how often a strike doesn't go home, and BIG: how much heavier the very best ordinary one is, so that Guernsey is no easier than the Menai Strait (tools/compare.mjs)
export const SLIP = .1, BIG = 9;
export const wants = f => f.name ? 1.02 : clamp(.56 + .034 * f.w, .64, .96);
export const weightText = w => { const oz = Math.round(w * 16); return `${Math.floor(oz / 16)} lb ${oz % 16} oz`; };
export const lengthOf = f => .345 * Math.cbrt(f.w);

export class Reef {
  constructor(seed = 1, { time = 'dawn', sky = null, weather = null, casts = CASTS, near = null, day = null, lure = null, made = [], ease = 0 } = {}) {
    this.fixed = near; this.ease = day ? 0 : ease; this.topIn = 5; this.time = time; this.sky = sky; this.use(lure || 'soft'); const r = this.rand = mulberry(seed); Object.assign(this, { time, most: casts, day, sure: false, made: made.map(c => ({ ...c })), t: 0, casts: made.length, events: [], caught: [], named: [], landed: [], lure: null, bite: null, fight: null, over: false }); const along = r() - .5, B = BED, of = ([a, b]) => a + r() * b; this.boat = { x: MID, z: OFF };
    // reefs all along in front of you, each with fish of its own: pollack low down beside it, bass over the top of the shallow ones
    this.reefs = []; this.fish = []; for (let i = -3; i <= 3; i++) this.reefs.push({ x: i ? MID + (i + along * .4 + (r() - .5) * .45) * B.along : MID + 3.5 + along * 4, z: OFF - 11.5 - 11 * ((i & 1) ? .1 + .35 * r() : .55 + .45 * r()), r: of(B.r), up: of(B.up), flat: of(B.flat), spur: { a: r() * 6.28, d: of(B.spur), r: 1.6 + r() * 2.4, up: r() * 4.5 } }); this.bed = [r() * 6.28, r() * 6.28, .7 + r() * 1.3]; 
    // and one at the foot of each rock that shows, on whichever side of it today: always a good place
    const mid = this.reefs[3]; ROCKS.forEach(([x, z, q], i) => { const u = this.you, d = q * 1.12 + 2.4, back = Math.atan2(u.z - z, u.x - x), side = r() < .5 ? -1 : 1, turn = .35 + .5 * r(), by = k => [x + Math.cos(back + k * turn) * d, z + Math.sin(back + k * turn) * d], far = ([X, Z]) => Math.abs(Math.atan2(X - u.x, u.z - Z)) > .9, [sx, sz] = far(by(side)) ? by(-side) : by(side), D = Math.hypot(u.x - sx, u.z - sz), X = sx + (u.x - sx) / D * 2.6, Z = sz + (u.z - sz) / D * 2.6; this.reefs = this.reefs.filter(o => o === mid || Math.hypot(o.x - X, o.z - Z) > 7.5); this.reefs.push({ x: X, z: Z, rock: i + 1, r: 3.4 + r() * 1.4, up: 2 + r() * 3, flat: .1 + r() * .5, spur: { a: r() * 6.28, d: 3.5 + r() * 3, r: 1.6 + r() * 2, up: r() * 3.5 } }); });
    for (const { x, z, spur: s } of this.reefs) { s.x = x + Math.cos(s.a) * s.d; s.z = z + Math.sin(s.a) * s.d; }
    for (const reef of this.reefs) for (let n = 3 + (r() < .4), i = 0; i < n; i++) {
      const a = r() * 6.28, d = reef.r * .8 * (.5 + r() * .5), big = r();
      this.fish.push({ id: this.fish.length, kind: 'pollack', w: 2.2 + 3.4 * r() + BIG * big ** 9, reef, dx: Math.cos(a) * d, dz: Math.sin(a) * d, x: reef.x + Math.cos(a) * d, z: reef.z + Math.sin(a) * d, y: 0, h: a, speed: 0, turn: 0, state: 'hold', keen: 0, wary: 0 });
    }
    // the three with names, each on one of the three reefs most nearly in front of you
    const own = mulberry(seed ^ 0x2f1b), next = [...this.reefs].sort((a, b) => Math.abs(a.x - MID) - Math.abs(b.x - MID)).slice(0, 3);
    whoIs('reef', { swim: SWIM, time, sky: weather || sky, seed, day }).forEach((p, i) => { const q = next.splice(Math.floor(own() * next.length), 1)[0], f = this.fish.find(f => f.reef === q), a = own() * 6.28, d = q.r * (p.haunt === 'top' ? .25 : .8); Object.assign(f, { kind: p.kind, w: p.w + (own() - .5) * .7, name: p.name, haunt: p.haunt, likes: p.likes, fave: p.fave, face: p.face, tone: p.tone, stout: p.stout, dx: Math.cos(a) * d, dz: Math.sin(a) * d }); f.x = q.x + f.dx; f.z = q.z + f.dz; });
    const had = made.map(c => c.name).filter(Boolean); this.fish = this.fish.filter(f => !had.includes(f.name));      // made: casts already used up today, and the ones with names caught on them
    for (const f of this.fish) { [f.x, f.z] = clearOf(f.x, f.z, GAP); f.y = this.lies(f); }
    if (!day && ease) this.invite();
  }
  // for somebody new: a small one waits where the first good place is, and is in no mood to be careful
  invite() { const q = this.spots()[0]?.reef, f = this.fish.filter(f => f.reef === q && !f.name).sort((a, b) => a.w - b.w)[0]; if (f) { f.w = Math.min(f.w, 4.5); f.rash = true; } }
  wants(f) { return Math.max(.3, wants(f) - easier(f, this.lureId) - .14 * easeOf(this.ease, f.w) - (f.rash ? .2 : 0)); }
  // now and then one shows at the top, where you could cast to it
  show(dt) {
    if ((this.topIn -= dt) > 0) return; const u = this.you, r = this.rand; this.topIn = showing(r, this.time !== 'midday');
    const all = this.fish.filter(f => { const dx = f.x - u.x, dz = u.z - f.z, d = Math.hypot(dx, dz); return f.state === 'hold' && !f.wary && d > 11 && d < 32 && Math.abs(Math.atan2(dx, dz)) < .9; }), f = all[Math.floor(r() * all.length)]; if (f) this.say('top', { x: f.x, z: f.z, fish: f });
  }
  // how the last cast went, as in js/daily.js
  mark(end, f) { const c = this.made.at(-1); if (c) { c.end = end; if (f) { c.oz = Math.round(f.w * 16); c.name = f.name || ''; } } }
  use(id) { this.lureId = id; this.reach = REACH.reef[id] ?? 38; this.k = { ...LURE, ...LURES[id] }; this.power = powerOf('reef', id); this.near = this.fixed ?? this.k.notice * this.power.draw * suits('reef', id, this.time, this.sky); }
  say(type, o = {}) { this.events.push({ type, ...o }); }
  get you() { return { x: this.boat.x + STAND.x, z: this.boat.z + STAND.z }; }
  // metres of water: a floor of thirteen or so that rolls, and the reefs standing up from it, pinnacles and tables, each with a spur of its own
  depth(x, z) { const d = shore(x, z); if (d <= 0) return 0; const B = BED; let y = 4.6 * smooth(0, 5, d) + B.floor * (1 - Math.exp(-d / 14)) + B.roll * smooth(4, 14, d) * (this.bed[2] * Math.sin(x * .052 + this.bed[0]) + 1.1 * Math.sin(z * .23 + x * .09 + this.bed[1])) + .3 * Math.sin(x * .5 + z * .3), up = 0; if (B.step) { const q = z * .105 + x * .031 + this.bed[1] + .25 * Math.sin(x * .19), f = q - Math.floor(q); y += B.step * (.5 - smooth(.3, .5, f) + smooth(.86, 1, f)); } for (const q of this.reefs) { if (Math.abs(q.x - x) > 13) continue; const s = q.spur; up = Math.max(up, q.up * (1 - smooth(q.flat, 1.3, Math.sqrt((q.x - x) ** 2 + (q.z - z) ** 2) / q.r)), s.up * (1 - smooth(.1, 1.2, Math.sqrt((s.x - x) ** 2 + (s.z - z) ** 2) / s.r))); } y += (up > .3 ? .25 * Math.sin(x * 2.1) * Math.sin(z * 1.7) : 0) - up; const off = rockOff(x, z).d; return off < B.foot ? Math.max(0, y * smooth(-.2, B.foot, off)) : y; }
  // the best depths over a bed that deep: just clear of the rocks, and higher in low light
  band(bed) { const up = this.time === 'midday' ? 0 : .5; return [Math.max(.6, bed - 3.6 - up), Math.max(1.6, bed - .9 - up)]; }
  lies(f) { const bed = this.depth(f.x, f.z); return Math.max(.8, bed - 1.3); }
  get follower() { return this.fish.filter(f => f.state === 'follow').sort((a, b) => b.keen - a.keen)[0]; }
  get ready() { return !this.over && !this.lure && !this.fight && !this.bite; }
  get interest() {
    if (this.bite) return 1;
    const l = this.lure, f = this.follower; if (f) return clamp(f.keen / this.wants(f)); if (!l) return 0;
    const near = Math.min(...this.fish.map(f => f.state === 'hold' && !f.wary ? Math.hypot(f.x - l.x, f.z - l.z, f.y - l.y) : 99)); return Math.min(.6, .32 * l.action + .24 * (1 - smooth(2, this.near, near)) + .18 * l.pleased);
  }
  // up to three places to aim for: at the foot of the rocks, or a little past the reefs within reach, so that the sandeel comes back over them
  spots(most = this.reach - 1) {
    const u = this.you; return this.reefs.map(q => { const dx = q.x - u.x, dz = q.z - u.z, d = Math.hypot(dx, dz), k = (d + 2.6) / d; return { x: u.x + dx * k, z: u.z + dz * k, r: 2.3, d: d + 2.6, a: Math.abs(Math.atan2(dx, -dz)), reef: q }; }).filter(s => s.d > 11 && s.d < most && s.a < .95).sort((a, b) => !!b.reef.rock - !!a.reef.rock || a.a - b.a).slice(0, 3);
  }
  // a: to your right is +. neat: how good the cast was, 0..1. On a daily challenge (day) it may be owed a bite, by the Menai Strait's own rule (js/daily.js)
  cast(a, d, neat = AVERAGE) {
    if (!this.ready || this.casts >= this.most) return false; const u = this.you, [x, z] = clearOf(u.x + Math.sin(a) * d, u.z - Math.cos(a) * d, .8); this.casts++; this.made.push({ neat: this.spots().some(s => Math.hypot(s.x - x, s.z - z) < s.r) ? Math.min(1, neat + .1) : neat * .75, end: 'none', ft: Math.round(d * 3.281), oz: 0, name: '' }); this.sure = !!this.day && owed(this.day, this.made, this.most - this.casts, 'reef');
    this.lure = { neat: this.made.at(-1).neat, x, z, y: .1, h: 0, speed: 0, action: 0, pace: 0, even: 1, t: 0, last: -9, pull: 0, way: 0, stuck: 0, rub: 0, sunk: false, advice: 'sink', next: 'sink', held: 0, told: 0, heeded: -9, pleased: 0, calm: 0, whim: '' }; this.say('splash', { x, z }); return true;
  }
  leave(f, wary = 12) { f.state = 'hold'; f.keen = 0; f.wary = wary; }
  end() { this.lure = null; for (const f of this.fish) if (f.state === 'follow') this.leave(f); if (this.casts >= this.most && !this.bite && !this.fight) this.over = true; }
  // bed: how deep it is there, if that is known
  swim(f, x, z, y, want, dt, quick = 3, bed) {
    const d = Math.hypot(x - f.x, z - f.z), to = Math.atan2(z - f.z, x - f.x); f.turn = d > .1 ? wrap(to - f.h) : 0; f.h = wrap(f.h + clamp(f.turn, -quick * dt, quick * dt)); f.speed += (Math.min(want, d * 2) - f.speed) * Math.min(1, dt * 4);
    f.x += Math.cos(f.h) * f.speed * dt; f.z += Math.sin(f.h) * f.speed * dt; [f.x, f.z] = clearOf(f.x, f.z, f.state === 'hold' ? GAP : .4, { x, z }, f.speed * dt); f.y += clamp((y - f.y) * 1.8, -2.2, 2.2) * dt; f.y = clamp(f.y, .3, Math.max(.4, (bed ?? this.depth(f.x, f.z)) - .3));
  }
  // wind: metres a second; twitch: -1 or 1 on the frame the rod is pulled that way; lean: 1 to your right
  update(dt, { wind = 0, twitch = 0, lean = 0 } = {}) {
    dt = Math.min(dt, .1); if (!(dt > 0) || this.over) return; this.t += dt; this.steps = (this.steps || 0) + 1;
    for (const f of this.fish) { f.wary = Math.max(0, f.wary - dt); if (f.state === 'hold' && Math.abs(f.x - MID) < 45) { if (!f.bed || (this.steps + f.id) % 6 === 0) f.bed = this.depth(f.x, f.z); const a = this.t * .12 + f.id; this.swim(f, f.reef.x + f.dx + Math.cos(a), f.reef.z + f.dz + Math.sin(a), Math.max(.8, f.bed - 1.3), f.wary > 8 ? 2.4 : .5, dt, 3, f.bed); } }
    if (this.fight) { const F = this.fight; F.lean = lean; F.update(dt, wind); this.events.push(...F.events.splice(0)); return; }
    if (this.bite) { const q = this.bite; q.t += dt; if (q.t > q.window) { this.bite = null; this.mark('missed'); this.say('spat', { name: q.fish.name }); this.leave(q.fish, 60); } return; }
    if (!this.follower) this.show(dt); if (this.lure) this.working(dt, wind, twitch);
  }
  working(dt, wind, twitch) {
    const l = this.lure, u = this.you, dx = u.x - l.x, dz = u.z - TIP - l.z, d = Math.hypot(dx, dz) || .01, bed = this.depth(l.x, l.z); l.t += dt; l.pull = Math.max(0, l.pull - dt * 1.8);
    if (twitch) { const gap = this.t - l.last; l.pull = 1; l.way = twitch; l.last = this.t; l.even = Math.min(l.even, .35); const good = gap > this.k.beat[0]; this.say('twitch', { way: twitch, good }); }
    // the bottom: rest it on the rocks and it catches. Fast winding or a twitch frees it
    if (l.stuck) { if (twitch || wind > 1.1) { l.free = (l.free || 0) + (twitch ? .5 : dt); if (l.free > .45) { l.stuck = l.free = 0; l.y = Math.max(.3, bed - .7); this.say('free'); } } l.action *= Math.exp(-dt * 2); l.speed = 0; this.advise(l, dt, wind, bed); this.tempting(dt, wind, bed); return; }
    const go = wind + l.pull * .5, side = l.way * l.pull * .5; l.x += (dx / d * go - dz / d * side) * dt; l.z += (dz / d * go + dx / d * side) * dt; [l.x, l.z] = clearOf(l.x, l.z, .4, u, go * dt); l.speed = go; l.h = Math.atan2(dz, dx);
    l.y = Math.max(.05, l.y + Math.max(-this.k.rise, this.k.sink * (1 - (wind + l.pull * .2) / this.k.hold)) * dt); const floor = Math.max(.1, this.depth(l.x, l.z) - .12); if (l.y >= floor) { l.y = floor; l.rub += dt * (wind > 1.1 ? .2 : 1); if (l.rub > 1.3) { l.stuck = 1; l.rub = 0; this.say('stuck', { x: l.x, z: l.z }); } } else l.rub = Math.max(0, l.rub - dt);
    const [a, z] = this.band(bed), out = Math.max(a - l.y, l.y - z, 0); if (l.y > a - .2) l.sunk = true;
    // how even the winding is: any change of pace shows, once it is under way
    l.pace += (wind - l.pace) * Math.min(1, dt * 2.2); const jerk = Math.abs(wind - l.pace); l.even = clamp(l.even + (jerk > this.k.steady && l.pace > .5 ? -1.3 : .55) * dt); const [lo, hi] = this.k.speed, pace = l.pace < lo ? smooth(.1, lo, l.pace) : 1 - .8 * smooth(hi, hi * 1.5, l.pace), fit = 1 - .6 * smooth(0, 5, out);
    l.action += ((l.sunk || l.y > 2.5 ? clamp(.55 * pace + .3 * l.even * pace + .2 * l.pull) : this.k.high * pace) * fit - l.action) * Math.min(1, dt * 1.8); this.advise(l, dt, wind, bed); this.tempting(dt, wind, bed); { const f = this.follower; if (f && !this.bite && f.w < 6.5 && f.keen > .3 && d < HOME + 3) f.keen = Math.max(f.keen, Math.min(f.keen + dt * 1.2, this.wants(f) * clamp(1.05 - (d - HOME) / 3))); } if (this.sure && !this.bite) this.owe(dt, d); if (this.lure && !this.bite && d < HOME) { const f = this.follower; if (f && f.w < 6.5 && f.keen > .3) return this.take(f); if (f) this.say('left', { kind: f.kind, w: f.w, name: f.name, why: 'boat' }); else this.say('home'); this.end(); }
  }
  // the word of advice: what whatever is following wants, or what brings something to follow. They tire of a lure that never changes: every few seconds they want it to lift, or to drop, whichever
  // keeps it in the green. Doing what it says makes them keener, and not doing it bores them (heed.js)
  advise(l, dt, wind, bed) {
    l.pleased = Math.max(0, l.pleased - dt / 5); const [a, z] = this.band(bed), f = this.follower, [lo, hi] = this.k.speed;
    const like = f?.likes && PACES[f.likes], mid = (hi - lo);
    if (l.advice === 'good' && !like && l.sunk) { if ((l.calm += dt) > 3.2 + 2.4 * this.rand()) { l.calm = 0; l.whim = l.y < (a + z) / 2 ? 'slower' : 'faster'; } } if (l.whim && (like || (l.whim === 'slower' ? l.pace < lo + .34 * mid || l.y > z : l.pace > lo + .54 * mid || l.y < a))) l.whim = '';
    const now = l.stuck ? 'stuck' : !l.sunk ? 'sink' : l.y > z + .2 || l.pace < lo * .8 ? 'faster' : like && l.pace < like[0] ? 'faster' : like && l.pace > like[1] || !f && l.y < a - .3 || l.pace > hi ? 'slower' : l.whim ? l.whim : f && l.even < .55 ? 'steady' : 'good';
    if (now !== l.next) { l.next = now; l.held = 0; } l.held += dt; l.told += dt; if (l.next === l.advice || l.held < (now === 'stuck' ? 0 : .25)) return;
    if (l.advice !== 'good' && l.advice !== 'stuck' && now === 'good' && did(l) && l.told > .4 && l.t - l.heeded > 3) { l.heeded = l.t; l.pleased = 1; l.even = Math.max(l.even, .8); if (f) f.keen += .1; } l.advice = now; l.told = 0; l.was = l.pace;
  }
  // sure: this cast is owed a bite, however it is wound. An ordinary fish, the best of them after a very neat cast, comes after the lure on its way home and takes it at the latest near the boat
  owe(dt, d) {
    const l = this.lure, plain = f => f.w < 6.5; l.far ??= d; if (!l.sunk || l.stuck || d > l.far * .7 && d > HOME + 6) return; let f = this.follower;
    if (!f) { const all = this.fish.filter(f => plain(f) && f.state === 'hold' && !f.wary && Math.abs(f.x - l.x) < 30), gap = f => Math.hypot(f.x - l.x, f.z - l.z); f = all.sort((a, b) => this.made.at(-1).neat > .9 ? b.w - a.w : gap(a) - gap(b))[0]; if (!f) return; if (gap(f) > 5) { f.x = l.x - Math.cos(l.h) * 4; f.z = l.z - Math.sin(l.h) * 4; f.y = l.y + 1; } f.state = 'follow'; f.keen = .3; this.say('follow', { kind: f.kind, w: f.w }); }
    // keener and keener as it nears you, so that the bar is full by the time it takes
    const end = HOME + 2.2, start = Math.max(l.far * .7, HOME + 6); f.keen = Math.max(.3, f.keen + dt * .3, Math.min(f.keen + dt * 1.2, this.wants(f) * clamp(1 - (d - end) / (start - end)))); if (d < end && f.keen >= this.wants(f) || d < HOME + .2) { f.x = l.x; f.z = l.z; this.take(f); }
  }
  tempting(dt, wind, bed) {
    const l = this.lure, r = this.rand, [a, z] = this.band(bed);
    let led = this.follower;
    for (const f of this.fish) {
      if (f.state === 'hold') { if (f.wary || led || Math.abs(f.x - l.x) > this.near) continue; const d = Math.hypot(f.x - l.x, f.z - l.z, (f.y - l.y) * this.k.up); if (d > this.near) continue; const rate = this.k.rate * favours(f, this.lureId) * come(l) * (1 + .8 * easeOf(this.ease, f.w)) * (l.neat > .97 && l.t < 14 ? 1.4 : .85 + .3 * l.neat) * (.02 + l.action ** 2) * (f.name ? this.k.named * smooth(.6, .85, l.action) : f.w > 7 ? 5 * smooth(.6, .9, l.action) : 1) / (1 + (d / (this.near * .55)) ** 4); if (r() < 1 - Math.exp(-rate * dt)) { led = f; f.state = 'follow'; f.keen = .16 + r() * .1; l.even = Math.max(l.even, .8); this.say('follow', { kind: f.kind, w: f.w, name: f.name, likes: f.likes }); } continue; }
      if (f.state !== 'follow') continue; const back = .5 + 1.2 * (1 - f.keen), d = Math.hypot(f.x - l.x, f.z - l.z); this.swim(f, l.x - Math.cos(l.h) * back, l.z - Math.sin(l.h) * back, l.y + .15, d > 2.4 ? 3 : 2.2, dt, 4); f.with = (f.with || 0) + dt;
      const moving = l.pace > this.k.speed[0] * .7, low = l.y > 1.2; let up;
      up = !moving ? -this.k.cool : l.even > .45 ? this.k.warm * l.even * (l.pace < this.k.speed[1] * 1.1 ? 1 : .4) : -this.k.cool;
      if (f.likes && up > 0) { const [p, q] = PACES[f.likes]; up = l.pace < p * .95 || l.pace > q * 1.05 ? -.05 : up * .55; }       // those with names have a pace of their own
      if (up > 0) up *= warm(l);
      f.keen += up * (low || up < 0 ? 1 : .55) * dt; if (f.keen <= .06 || d > 10) { this.say('left', { kind: f.kind, w: f.w, name: f.name, why: moving ? 'steady' : 'faster' }); this.leave(f); } else if (f.keen >= this.wants(f) && d < 2.2) return this.take(f);
    }
  }
  take(f) { const l = this.lure, slow = this.sure ? .3 : 0; this.sure = false; if (this.made.length) this.made.at(-1).bit = true; f.state = 'bite'; f.with = 0; f.x = l.x; f.z = l.z; f.y = l.y; this.bite = { fish: f, t: 0, window: (1.2 + slow - Math.min(.3, f.w * .02)) * this.power.window + .8 * easeOf(this.ease, f.w) }; for (const o of this.fish) if (o.state === 'follow') this.leave(o); this.say('hit', { kind: f.kind, x: l.x, z: l.z }); }
  strike() {
    if (this.bite) { const f = this.bite.fish; this.bite = null; if (this.rand() < (SLIP + this.power.slip) * (1 - easeOf(this.ease, f.w))) { this.mark('missed'); this.say('spat', { name: f.name, slipped: true }); this.leave(f, 60); return 'slipped'; } this.lure = null; f.state = 'hooked'; this.fight = new ReefFight(f, this); this.fight.grip = this.power.grip * (1 + .6 * easeOf(this.ease, f.w)); this.say('hooked', { kind: f.kind, w: f.w, name: f.name }); return 'hooked'; }
    if (this.lure && this.follower) { const f = this.follower; f.keen -= .25; if (f.keen < .1) this.leave(f, 30); return 'early'; } return 'nothing';
  }
  finish() { const F = this.fight; if (!F?.result) return null; this.fight = null; const f = F.fish; this.mark(F.result === 'netted' ? 'caught' : F.result === 'snapped' ? 'snapped' : 'lost', F.result === 'netted' ? f : null); if (F.result === 'netted') { this.landed.push({ kind: f.kind, w: f.w, name: f.name || '', fish: f, t: F.t, from: F.hookedAt }); this.caught.push({ kind: f.kind, w: f.w, name: f.name }); if (f.name) this.named.push(f.name); } this.leave(f, 200); this.end(); return { result: F.result, w: f.w, kind: f.kind }; }
}
