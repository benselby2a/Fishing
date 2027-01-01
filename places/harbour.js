// Lymington harbour: grey mullet, on small spinners, from the end of a pontoon. The rules only, no three.js. Metres; the water is y = 0, +z is the way you look and +x is to your left.
// The game: there is a shoal to be seen, always on the move, and it frightens easily. Cast softly past it and wind through it. Too hard a cast scatters it. A few of the best keep to places of their own. Hooked, they go for the moorings.
import { GOOD } from '../js/gametext.js';
import { AVERAGE, owed } from '../js/daily.js';
import { REACH } from '../js/cast.js';
import { clamp, lerp, mulberry, smooth, wrap } from '../js/strait.js';
import { come, did, easeOf, showing, warm } from './heed.js'; import { easier, favours, powerOf, suits } from './ratings.js';
import { BOATS, MOUTHS, PONTOONS, SWIM, TIP, YOU, depth as deep, local, onMap, shore as bank, turned } from './lymington.js';
import { WAYS } from './mulletlegends.js'; import { whoIs } from '../js/about.js';
import { PikeFight } from './pikefight.js'; import { along, state, wash } from './ferry.js';
export { YOU, TIP };

export const CASTS = 6, LONG = 38;
// speed: metres of line a second that suit it; beat: seconds between twitches; hold: the winding speed that keeps it level. plain: what winding steadily is worth with no twitches at all
export const LURE = { speed: [.35, 1.3], beat: [1.0, 4.5], slow: 7, sink: .22, hold: .78, notice: 12, plain: .74, twitched: 1.02, warm: .34 };
export const LURES = { spinner: {}, gold: { sink: .26, hold: .92, speed: [.45, 1.6] }, jig: { sink: .18, hold: .6, speed: [.25, 1.05], plain: .62, twitched: 1.04 } };
export const goodDepth = (bed, time) => (time === 'midday' ? [bed * .34, bed * .70] : [bed * .16, bed * .54]);        // they cruise high up, and lower in bright light
export const wants = w => clamp(.50 + .072 * w, .55, 1.10), HEFT = 3, BRISK = .42;       // how keen before it takes. HEFT: a mullet fights like a pike this many times its weight. BRISK: for this share of the time such a pike would
export const cover = () => ({ kind: '', d: 99 });

// where the ones that keep to themselves are to be found, and where the shoals go: they swim from one stop to another, for ever
// draw: how far off they notice a lure, against the others, so that no swim is much the easiest
const SWIMS = {
  quay: { draw: 1.3, stops: [[[-11.6, 17.4], [-9.4, 20], [-7.9, 22.8], [-8.4, 25.2]], [[16.6, 18.4], [16.4, 21.2], [14, 25.4], [12.9, 28.6]]], lies: { dark: [[26.5, 18.5], [26.4, 23.4]], lights: [[22, 26.6], [20.6, 27.4]], boats: [[14.6, 30], [18.4, 27.8]], yachts: [[-12.6, 20.2], [-13.4, 17.6]], sergeant: [[-11.2, 21.4], [-12.6, 19]], shallows: [[11.9, 33.4], [17.5, 26.5]] } },
  outlet: { stops: [[[-3, 13.7], [-4.8, 15.1], [-6.4, 16.6]], [[-11.8, 17.6], [-14.3, 18.8], [-16.3, 20.2], [-18.6, 21.7]]], lies: { dark: [[-3.6, 12.8], [-13.4, 16]], lights: [[-16.4, 18], [-21.6, 22]], shallows: [[11.5, 10.6], [15.5, 12.5]] } },
  bath: { draw: .8, stops: [[[-7.2, 13.2], [-7.4, 15.2], [-8.4, 17.4], [-9.8, 18.6]], [[-5.6, 22.6], [-5.3, 25], [-6.8, 27.4], [-8.4, 29.6]]], lies: { dark: [[-8.5, 13.6], [-7.4, 19]], boats: [[-19.5, 26], [-20.4, 28]], yachts: [[-13.4, 21.2], [-15.4, 23.6]], lights: [[-7.6, 27.4], [-9.6, 31.4]] } },
};
// at the Outlet, the platform by the nearer opening and the boom round it: metres outside them
const works = (x, z) => { const [e, n] = onMap(x, z), a = e - MOUTHS[1][0], b = n - MOUTHS[1][1], s = Math.abs(a * .75 + b * .66 + 1.5) - 3.9, d = Math.abs(a * .66 - b * .75 - 2.2) - 3; return Math.hypot(Math.max(0, s), Math.max(0, d)) + Math.min(0, Math.max(s, d)); };
// room to swim: metres from the nearest bank, pontoon or moored boat, less than nothing inside one. Worked out once for each swim, on a grid, as the fish ask all the time
const STEP = .5, X0 = -48, Z0 = -8, NX = 193, NZ = 113, grids = {};
function gridOf(id) {
  if (grids[id]) return grids[id]; const g = new Float32Array(NX * NZ), D = new Float32Array(NX * NZ), hulls = BOATS.filter(b => Math.hypot(b[0], b[1]) < 62), decks = PONTOONS.flatMap(l => l.slice(1).map((b, i) => [...l[i], b[0] - l[i][0], b[1] - l[i][1]]));
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = X0 + i * STEP, z = Z0 + j * STEP; let d = id === 'outlet' ? Math.min(bank(x, z) - 1.3, works(x, z)) : bank(x, z); for (const [bx, bz, long, way] of hulls) { const s = Math.sin(way), c = Math.cos(way), a = (x - bx) * s + (z - bz) * c, o = (x - bx) * c - (z - bz) * s, e = Math.max(0, Math.abs(a) - long * .36); d = Math.min(d, Math.hypot(e, o) - long * .165 - .35); } for (const [ax, az, u, v] of decks) { const k = clamp(((x - ax) * u + (z - az) * v) / (u * u + v * v || 1)); d = Math.min(d, Math.hypot(ax + u * k - x, az + v * k - z) - 1.45); } g[j * NX + i] = d; D[j * NX + i] = deep(x, z); }
  return (grids[id] = [g, D]);
}
const read = (which, x, z) => { const g = gridOf(SWIM)[which], a = clamp((x - X0) / STEP, 0, NX - 1.001), b = clamp((z - Z0) / STEP, 0, NZ - 1.001), i = Math.floor(a), j = Math.floor(b), k = j * NX + i; return lerp(lerp(g[k], g[k + 1], a - i), lerp(g[k + NX], g[k + NX + 1], a - i), b - j); };
export const shore = (x, z) => read(0, x, z), depth = (x, z) => read(1, x, z);
export const INSIDE = .75;       // how near anything solid the middle of a hooked fish can get, its nose being a third of a metre on: closer, and the line would cut through its edge
export const push = (x, z, gap = .3) => { const s = shore(x, z); if (s >= gap) return [x, z]; const e = .3, gx = shore(x + e, z) - shore(x - e, z), gz = shore(x, z + e) - shore(x, z - e), g = Math.hypot(gx, gz) || 1; return [x + gx / g * (gap - s), z + gz / g * (gap - s)]; };
// the river, where it comes in at the Outlet: metres a second. It carries the lure with it
export function current(x, z) { if (SWIM !== 'outlet') return [0, 0]; const [ox, oz] = turned(.66, -.75); let u = 0, v = 0; for (const p of MOUTHS) { const [mx, mz] = local(...p), dx = x - mx, dz = z - mz, a = dx * ox + dz * oz, b = dx * oz - dz * ox, k = a < -1 ? 0 : .34 * Math.exp(-((b / (3 + a * .22)) ** 2)) * clamp(1.05 - a / 32); u += ox * k; v += oz * k; } return [u, v]; }

const out = o => Math.hypot(o.x - YOU.x, o.z - YOU.z), within = o => { const d = out(o); return d > 7 && d < 37 && Math.abs(Math.atan2(-(o.x - YOU.x), o.z - YOU.z)) < 1.08; };
export const lies = () => Object.entries(SWIMS[SWIM].lies).flatMap(([at, l]) => l.map(([x, z]) => ({ x, z, at })));

export class Harbour {
  constructor(seed = 1, { time = 'dawn', sky = null, weather = null, casts = CASTS, near = null, day = null, lure = null, made = [], ease = 0 } = {}) {
    this.ease = day ? 0 : ease; this.topIn = 4; this.most = casts; this.fixed = near; this.time = time; this.sky = sky; this.use(lure || 'spinner'); this.day = day; this.made = made.map(c => ({ ...c })); this.sure = false;
    const r = this.rand = mulberry(seed); Object.assign(this, { time, t: 0, sea: 0, wash: 0, casts: made.length, events: [], caught: [], named: [], landed: [], lure: null, bite: null, fight: null, over: false });
    this.shoals = SWIMS[SWIM].stops.map((stops, id) => { const n = Math.floor(r() * stops.length), [x, z] = stops[n]; return { id, stops, n, x, z, h: r() * 6.28, wait: r() * 6 }; });
    const add = (w, shoal, slot, o = {}) => this.fish.push({ id: this.fish.length, w, heft: w * HEFT, shoal, slot, state: 'hold', name: '', keen: 0, wary: 0, h: r() * 6.28, speed: 0, turn: 0, y: .5, x: shoal?.x ?? o.lie.x, z: shoal?.z ?? o.lie.z, ...o }); this.fish = [];
    // two shoals, side by side and nose to tail, and the three with names, some of them in the first shoal
    const [a, b] = this.shoals, spread = (i, n) => { const q = i / n * 6.283 + r() * .7, k = .45 + .75 * r(); return [Math.cos(q) * 1.45 * k, Math.sin(q) * .95 * k]; };
    [5.4, 4.5, 3.9, 3.3, 2.8, 2.3].forEach((w, i) => add(w * (.94 + r() * .12), a, spread(i, 6))); [4.1, 3.0, 2.4].forEach((w, i) => add(w * (.94 + r() * .12), b, spread(i, 3)));
    const free = lies(); { const i = Math.floor(r() * free.length); add(4.8 * (.94 + r() * .12), null, null, { lie: free.splice(i, 1)[0] }); }
    for (const p of whoIs('lymington', { swim: SWIM, time, sky: weather || sky, seed, day })) {
      const own = mulberry((seed ^ p.face * 7919) >>> 0), w = p.w + (own() - .5) * .3, look = { name: p.name, face: p.face, tone: p.tone, stout: p.stout, likes: p.likes, fave: p.fave, way: WAYS[p.likes] }, at = free.filter(l => l.at === p.haunt), lie = at[Math.floor(own() * at.length)];
      if (lie) add(w, null, null, { ...look, lie }); else if (SWIMS[SWIM].lies[p.haunt]) { const o = this.fish.find(f => f.lie?.at === p.haunt), l = o.lie, to = free.find(l => l.at !== p.haunt); if (to) Object.assign(o, { lie: to, x: to.x, z: to.z }); add(w, null, null, { ...look, lie: l }); } else add(w, a, p.haunt === 'head' ? [2.1, 0] : p.haunt === 'tail' ? [-2.2, .2] : [.3, .5], look);
    }
    for (const f of this.fish) if (f.shoal) { const [x, z] = this.slotOf(f); f.x = x; f.z = z; f.h = f.shoal.h; }
    const had = made.map(c => c.name).filter(Boolean); this.fish = this.fish.filter(f => !had.includes(f.name));
    if (!day && ease) { const f = this.fish.filter(f => !f.name && f.shoal === a).sort((a, b) => a.w - b.w)[0]; f.rash = true; }        // for somebody new: a small one in no mood to be careful
  }
  slotOf(f) { const s = f.shoal, c = Math.cos(s.h), n = Math.sin(s.h), [a, b] = f.slot; return push(s.x + c * a - n * b, s.z + n * a + c * b, .35); }
  wants(f) { return Math.max(.3, wants(f.w) + (f.way?.keen || 0) - easier(f, this.lureId) - .14 * easeOf(this.ease, f.w) - (f.rash ? .15 : 0)); }
  show(dt) { if ((this.topIn -= dt) > 0) return; const r = this.rand; this.topIn = showing(r, this.time !== 'midday') * .7; const all = this.fish.filter(f => f.state === 'hold' && !f.wary && within(f)), f = all[Math.floor(r() * all.length)]; if (f) this.say('top', { x: f.x, z: f.z, fish: f }); }
  // up to three places to aim for: just past each shoal, and by one of the places the solitary ones like. track() keeps the first two with the shoal as it moves
  spots() {
    const l = this.shoals.map(s => ({ shoal: s, x: 0, z: 0, r: 1 })); this.track(l);
    const at = lies().filter(o => within(o) && out(o) < this.reach - 1).map(o => ({ o, q: (this.fish.some(f => f.state === 'hold' && f.lie && Math.hypot(f.lie.x - o.x, f.lie.z - o.z) < .1) ? .6 : 0) - out(o) * .01 })).sort((a, b) => b.q - a.q)[0]; if (at) { const r = .95 + out(at.o) * .042, [x, z] = push(at.o.x, at.o.z, r * .7); l.push({ x, z, r }); } return l;
  }
  track(spots) { for (const o of spots) { const s = o.shoal; if (!s) continue; const d = out(s) || 1, far = Math.min(this.reach - 1, d + 2.6), k = far / d; [o.x, o.z] = push(YOU.x + (s.x - YOU.x) * k, YOU.z + (s.z - YOU.z) * k, .8); o.r = 1.25 + d * .042; } }
  mark(end, f) { const c = this.made.at(-1); if (c) { c.end = end; if (f) { c.oz = Math.round(f.w * 16); c.name = f.name || ''; } } }
  use(id) { this.reach = REACH.lymington[id] ?? LONG; this.lureId = id; this.k = { ...LURE, ...LURES[id] }; this.power = powerOf('lymington', id); this.near = this.fixed ?? this.k.notice * this.power.draw * suits('lymington', id, this.time, this.sky) * (SWIMS[SWIM].draw || 1); }
  say(type, o = {}) { this.events.push({ type, ...o }); }
  get follower() { return this.fish.filter(f => f.state === 'follow').sort((a, b) => b.keen - a.keen)[0]; }
  // the ferry, at Bath Road. Its wash scatters the shoals, though not the ones that keep to places of their own. When it has gone by, the mud it stirred up has them all feeding
  sail(dt) {
    if (SWIM !== 'bath') return; const was = state(this.sea), now = state(this.sea += dt); this.wash = wash(this.sea); if (now === was) return; const idle = !this.fight && !this.bite;
    if (now === 'wash') { const [x, z] = local(...along(0)); for (const s of this.shoals) this.scatter(s, x, z, 11); } else if (now && idle) this.say(now);
  }
  get feeding() { return SWIM === 'bath' && state(this.sea) === 'feeding'; }
  get ready() { return !this.over && !this.lure && !this.fight && !this.bite; }
  get interest() {
    if (this.bite) return 1; const l = this.lure, f = this.follower; if (f) return clamp(f.keen / this.wants(f)); if (!l) return 0;
    const near = Math.min(99, ...this.fish.map(f => f.state === 'hold' && !f.wary ? Math.hypot(f.x - l.x, f.z - l.z) : 99)); return Math.min(.6, .30 * l.action + .22 * (1 - smooth(2, this.near, near)) + .18 * l.pleased);
  }
  // the word of advice, as in broads.js
  advise(l, dt, wind) {
    l.pace += (wind - l.pace) * Math.min(1, dt * 2); l.pleased = Math.max(0, l.pleased - dt / 5); const bed = depth(l.x, l.z), [a, z] = goodDepth(bed, this.time), [lo, hi] = this.k.speed;
    const now = l.t < 1 ? 'good' : l.pace < lo * .75 || l.y > z + .12 ? 'faster' : l.pace > hi || l.y < a - .12 && l.t > 2.5 ? 'slower' : this.t - l.last > this.k.beat[1] ? (l.way > 0 ? 'left' : 'right') : 'good';
    if (now !== l.next) { l.next = now; l.held = 0; } l.held += dt; l.told += dt; if (l.next === l.advice || l.held < .3) return;
    if (l.advice !== 'good' && l.next === 'good' && did(l) && l.told > .4 && l.t - l.heeded > 3) { l.heeded = l.t; l.pleased = 1; const f = this.follower; if (f) f.keen = Math.min(this.most_(f), f.keen + .1); } l.advice = l.next; l.told = 0; l.was = l.pace;
  }
  // the keenest one can be yet: it follows some of the way first, the big ones furthest
  most_(f) { const at = clamp(.9 - f.w * .06, .34, .8), l = this.lure; if (!l) return at; const home = 1 - Math.hypot(l.x - YOU.x, l.z - YOU.z) / l.from; return lerp(at, 1.25, smooth(f.bold - .2, f.bold + .1, home)); }
  // force: how hard the cast was, 0..1, .5 being right. A heavy splash can be felt a long way off; even a soft one on top of them is too close
  splash(x, z, force) {
    const loud = clamp((force - .5 - GOOD) / .30), reach = .8 + 9 * loud; let hit = 0; for (const s of this.shoals) if (this.fish.some(f => f.shoal === s && f.state === 'hold' && !f.wary && Math.hypot(f.x - x, f.z - z) < reach)) { hit++; this.scatter(s, x, z, 11 + 9 * loud); }
    for (const f of this.fish) if (f.state === 'hold' && !f.wary && Math.hypot(f.x - x, f.z - z) < reach * (f.way?.reach || 1)) this.flee(f, 12 + 10 * loud, x, z); if (hit) this.say('scatter', { x, z, hard: loud > .1 });
  }
  scatter(s, x, z, wary) { for (const f of this.fish) if (f.shoal === s && f.state !== 'hooked') this.flee(f, wary, x, z); s.wait = 5; }
  cast(bearing, d, neat = AVERAGE, force = .5) {
    if (!this.ready || this.casts >= this.most) return false; const a = bearing; let x = YOU.x - Math.sin(a) * d, z = YOU.z + Math.cos(a) * d; const room = shore(x, z); this.casts++;
    const good = this.fish.some(f => f.state === 'hold' && !f.wary && Math.hypot(f.x - x, f.z - z) < 4); this.made.push({ neat: good ? Math.min(1, neat + .1) : neat * .75, end: 'none', ft: Math.round(d * 3.281), oz: 0, name: '' }); this.sure = !!this.day && owed(this.day, this.made, this.most - this.casts, 'lymington');
    if (room < -.5) { this.say('reeds', { x, z }); this.end(); return true; } [x, z] = push(x, z, .15); this.splash(x, z, force);
    this.lure = { cast: this.made.at(-1).neat, from: Math.hypot(x - YOU.x, z - YOU.z) || 1, x, z, y: .1, h: 0, speed: 0, action: 0, way: 0, last: this.t, pull: 0, pace: .5, advice: 'good', next: 'good', held: 0, told: 0, heeded: -9, pleased: 0, t: 0 }; this.beats = []; this.say('splash', { x, z }); return true;
  }
  flee(f, wary = 15, x = this.lure?.x ?? f.x, z = this.lure?.z ?? f.z) { const r = this.rand, a = Math.atan2(f.z - z, f.x - x) + (r() - .5) * 1.4, d = 4 + r() * 5; f.state = 'hold'; f.keen = 0; f.wary = wary; f.dart = push(f.x + Math.cos(a) * d, f.z + Math.sin(a) * d, .6); }
  end() { this.lure = null; for (const f of this.fish) if (f.state === 'follow') this.flee(f, 8); if (this.casts >= this.most && !this.bite && !this.fight) this.over = true; }
  swim(f, x, z, y, want, dt, quick = 3) {
    const d = Math.hypot(x - f.x, z - f.z), to = Math.atan2(z - f.z, x - f.x); f.turn = d > .08 ? wrap(to - f.h) : 0; f.h = wrap(f.h + clamp(f.turn, -quick * dt, quick * dt)); f.speed += (Math.min(want, d * 2.2) - f.speed) * Math.min(1, dt * 4);
    f.x += Math.cos(f.h) * f.speed * dt; f.z += Math.sin(f.h) * f.speed * dt; [f.x, f.z] = push(f.x, f.z, .1); f.y += (clamp(y, .12, Math.max(.2, depth(f.x, f.z) - .15)) - f.y) * Math.min(1, dt * 1.6);
  }
  roam(dt) {
    for (const s of this.shoals) { if ((s.wait -= dt) > 0) continue; const [x, z] = s.stops[s.n], d = Math.hypot(x - s.x, z - s.z); if (d < .3) { s.n = (s.n + 1) % s.stops.length; s.wait = 3 + this.rand() * 7; continue; } s.h = wrap(s.h + clamp(wrap(Math.atan2(z - s.z, x - s.x) - s.h), -.7 * dt, .7 * dt)); const go = Math.min(d, .38 * dt); s.x += (x - s.x) / d * go; s.z += (z - s.z) / d * go; }
    for (const f of this.fish) { f.wary = Math.max(0, f.wary - dt); if (f.state !== 'hold') continue; if (f.wary > 7) { this.swim(f, ...f.dart, 1, 3, dt, 5); continue; } const [x, z] = f.shoal ? this.slotOf(f) : [f.lie.x, f.lie.z]; this.swim(f, x + .16 * Math.sin(this.t * .7 + f.id * 2), z + .16 * Math.cos(this.t * .6 + f.id), .42 + .05 * (f.id % 4), f.wary ? 1.3 : .8, dt); if (f.speed < .12) f.h = wrap(f.h + clamp(wrap((f.shoal ? f.shoal.h : 1.5 + f.id) - f.h), -.8 * dt, .8 * dt)); }
  }
  update(dt, { wind = 0, twitch = 0, lean = 0 } = {}) {
    dt = Math.min(dt, .1); if (!(dt > 0)) return; this.sail(dt); if (this.over) return; this.t += dt; this.roam(dt);
    if (this.fight) { const F = this.fight; F.lean = lean || twitch * .8; F.update(dt, wind); this.events.push(...F.events.splice(0)); return; }
    if (this.bite) { const b = this.bite, f = b.fish; b.t += dt; if (b.t > b.window) { this.bite = null; this.lose(f); } return; }
    if (!this.follower) this.show(dt); if (this.lure) this.working(dt, wind, twitch);
  }
  lose(f) { this.mark('missed'); this.say('spat', { w: f.w, name: f.name }); this.flee(f, 60); }
  working(dt, wind, twitch) {
    const l = this.lure, dx = YOU.x - l.x, dz = YOU.z + TIP - .3 - l.z, d = Math.hypot(dx, dz) || .01, K = this.k; l.t += dt;
    if (twitch) { const gap = this.t - l.last, good = gap > K.beat[0] && gap < K.beat[1] + 1.5; this.beats.push([this.t, good ? 1 : gap > K.beat[0] && gap < K.slow ? .6 : .15]); l.way = twitch; l.last = this.t; l.pull = 1; this.say('twitch', { way: twitch, good }); }
    l.pull = Math.max(0, l.pull - dt * 2); const go = wind + l.pull * .5, side = l.way * l.pull * .6, [cu, cv] = current(l.x, l.z);
    l.x += (dx / d * go - dz / d * -side + cu) * dt; l.z += (dz / d * go + dx / d * -side + cv) * dt; if (bank(l.x, l.z) < .3) [l.x, l.z] = push(l.x, l.z, .1); l.speed = go; l.h = Math.atan2(dz / d * go + dx / d * -side, dx / d * go + dz / d * side);
    const bed = depth(l.x, l.z) - .1; l.y = clamp(l.y + Math.max(-.32, K.sink * (1 - (wind + l.pull * .15) / K.hold)) * dt, .05, Math.max(.1, bed)); const [a, z] = goodDepth(bed + .1, this.time), fit = 1 - .4 * smooth(0, .5, Math.max(a - l.y, l.y - z)); this.advise(l, dt, wind);
    this.beats = this.beats.filter(b => this.t - b[0] < 8); const rhythm = clamp(this.beats.reduce((a, b) => a + b[1], 0) / 2), [lo, hi] = K.speed, pace = go < lo ? smooth(0, lo, go) : 1 - .7 * smooth(hi, hi * 1.7, go);
    l.action += (clamp(K.plain * pace + (K.twitched - K.plain) * rhythm) * fit - l.action) * Math.min(1, dt * 1.6);
    for (const f of this.fish) this.tempt(f, dt); if (this.sure && !this.bite) this.owe(d, dt); if (this.bite) return; if (d < 2.4) { this.say('home'); this.end(); }
  }
  // this cast is owed a bite, however it is wound: as in broads.js
  owe(d, dt) {
    const l = this.lure, gap = f => Math.hypot(f.x - l.x, f.z - l.z); l.far ??= d; if (d > l.far * .7 && d > 6.5) return; let f = this.follower; if (f?.name) return;
    if (!f) { f = this.fish.filter(f => !f.name && f.state === 'hold').sort((a, b) => !a.wary !== !b.wary ? (a.wary ? 1 : -1) : this.made.at(-1).neat > .9 ? b.w - a.w : gap(a) - gap(b))[0]; if (!f) return; if (gap(f) > 5) { [f.x, f.z] = push(l.x - Math.cos(l.h) * 3, l.z - Math.sin(l.h) * 3, .2); f.y = l.y + .4; } f.wary = 0; f.state = 'follow'; f.keen = .3; f.bold = .2; this.say('follow', { w: f.w, name: f.name, x: f.x, z: f.z }); }
    const end = 3.7, start = Math.max(l.far * .7, 6.5); f.keen = Math.max(.3, f.keen + dt * .12, this.wants(f) * clamp(1 - (d - end) / (start - end))); if (d < end) this.take(f);
  }
  tempt(f, dt) {
    const l = this.lure, r = this.rand, d = Math.hypot(f.x - l.x, f.z - l.z);
    if (f.state === 'hold') {
      const near = this.near * (f.way?.shiny && this.lureId !== 'jig' ? f.way.shiny : 1); if (f.wary || d > near || this.follower) return; const rate = .028 * favours(f, this.lureId) * (f.name ? 1.5 : 1) * come(l) * (1 + .8 * easeOf(this.ease, f.w)) * (l.cast > .97 && l.t < 10 ? 1.4 : .85 + .3 * l.cast) * (.08 + l.action ** 2) * (this.time === 'midday' ? .8 : 1) * (this.feeding ? 1.7 : 1) / (1 + (d / (near * .45)) ** 4);
      if (r() < 1 - Math.exp(-rate * dt)) { f.state = 'follow'; f.keen = .15 + r() * .1; f.bold = .25 + r() * .45; this.say('follow', { w: f.w, name: f.name, x: f.x, z: f.z }); } return;
    }
    if (f.state !== 'follow') return; const away = .4 + 1 * (1 - f.keen); this.swim(f, l.x - Math.cos(l.h) * away, l.z - Math.sin(l.h) * away, l.y + .1, d > 2.5 ? 2.6 : 1.7, dt, 4);
    f.keen = Math.min(this.most_(f), f.keen + (l.action > this.k.warm ? (l.action - this.k.warm + .02) * .24 * warm(l) : (l.action - this.k.warm) * .42) * dt);
    if (f.keen <= 0 || d > 11) { this.say('left', { w: f.w, name: f.name, why: l.advice }); this.flee(f, 12); } else if (f.keen >= this.wants(f) && d < 2) this.take(f);
  }
  take(f) { const slow = this.sure ? .3 : 0; this.sure = false; if (this.made.length) this.made.at(-1).bit = true; f.state = 'bite'; f.speed = 2; const l = this.lure; this.bite = { fish: f, t: 0, window: (1.2 + slow - f.w * .025) * this.power.window + .8 * easeOf(this.ease, f.w) }; f.x = l.x; f.z = l.z; f.y = .25; this.say('hit', { w: f.w, x: l.x, z: l.z }); }
  strike() {
    if (this.bite) { const f = this.bite.fish; this.bite = null; if (this.power.slip > 0 && this.rand() < this.power.slip * (1 - easeOf(this.ease, f.w))) { this.lose(f); return 'slipped'; } this.lure = null; f.state = 'hooked'; for (const s of this.shoals) if (Math.hypot(s.x - f.x, s.z - f.z) < 6) this.scatter(s, f.x, f.z, 9); this.fight = new PikeFight(f, this.rand, { brisk: BRISK, YOU, TIP, depth, push, shore, inside: INSIDE, snags: SWIM === 'outlet' ? works : undefined, frees: 11 /* the bank is plain, and the boom smooth */ }); this.fight.grip = .96 * this.power.grip ** .1 * /* mullet have soft mouths already: the full difference would lose nearly every one */ (1 + .6 * easeOf(this.ease, f.w)); this.say('hooked', { w: f.w, name: f.name }); return 'hooked'; }
    if (this.lure && this.follower) { const f = this.follower; f.keen -= .25; if (f.keen < .1) this.flee(f, 30); return 'early'; } return 'nothing';
  }
  finish() { const F = this.fight; if (!F?.result) return null; this.fight = null; const f = F.fish, got = F.result === 'netted'; this.mark(got ? 'caught' : F.result === 'snapped' ? 'snapped' : 'lost', got ? f : null); if (got) { this.landed.push({ kind: 'mullet', w: f.w, name: f.name || '', fish: f, t: F.t, from: F.hookedAt }); this.caught.push(f.w); if (f.name) this.named.push(f.name); } this.flee(f, 200, YOU.x, YOU.z); this.end(); return { result: F.result, w: f.w, name: f.name }; }
}
