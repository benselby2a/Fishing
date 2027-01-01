// The Norfolk Broads: pike, on a big lure from a staging among the reeds. The rules only, no three.js. Metres; the water is y = 0, +x east, +z ahead.
// The game: put it along the reeds, work it left and right, and see what comes behind it. Some of the big ones take out in the water; the rest only at your feet, on the turn of a figure of eight. Three of those have names (pikelegends.js).
import { easier, favours, powerOf, suits } from './ratings.js'; import { come, did, easeOf, showing, warm } from './heed.js';
import { AVERAGE, owed } from '../js/daily.js';
import { REACH } from '../js/cast.js';
import { clamp, lerp, mulberry, smooth, wrap } from '../js/strait.js';
import { PikeFight } from './pikefight.js';
import { BEATS } from './pikelegends.js'; import { whoIs } from '../js/about.js';
import { BANK, MID, WATERS, outline, staging } from './broadswims.js';

// which swim it is (js/swims.js), set before anything is made: its water, island, posts and lilies (broadswims.js), and where fish lie
export let SWIM = 'staging', WATER = WATERS.staging, { water: bank, isle: ISLE, posts: POSTS, weed: WEED } = WATER;
let LIES = null; export function setSwim(id = 'staging') { if (!WATERS[id]) id = 'staging'; SWIM = id; WATER = WATERS[id]; ({ water: bank, isle: ISLE, posts: POSTS, weed: WEED } = WATER); LIES = WATER.lies ||= liesOf(); }
// + in open water, 0 at the edge of the reeds
export function shore(x, z) { const i = Math.atan2(z - ISLE.z, x - ISLE.x), k = ISLE.r / 5.5; return Math.min(bank(x, z), Math.hypot(x - ISLE.x, z - ISLE.z) - ISLE.r - .7 * k * Math.sin(3 * i) - .4 * k * Math.sin(5 * i + 1)); }
export { BANK };
export const YOU = { x: 0, z: BANK + 4.6, yaw: Math.PI }, EYE = 1.62, DECK = .42, TIP = 2.3;
export const depth = (x, z) => { const s = shore(x, z); return s < 0 ? Math.max(0, .35 + s * .3) : .35 + 1.75 * smooth(0, 9, s) + .3 * smooth(8, 30, s); };
export const TIMES = ['dawn', 'midday', 'evening'], CASTS = 6;
export const push = (x, z, gap = .3) => { const s = shore(x, z); if (s >= gap) return [x, z]; const e = .05, gx = shore(x + e, z) - s, gz = shore(x, z + e) - s, g = Math.hypot(gx, gz) || 1; return [x + gx / g * (gap - s), z + gz / g * (gap - s)]; };
export const weightText = w => { const oz = Math.round(w * 16); return `${Math.floor(oz / 16)} lb ${oz % 16} oz`; };
export const lengthOf = w => .435 * Math.cbrt(w * .4536) ;        // metres: a 20 lb pike is about 0.9

// hold: the winding speed that keeps it level. Slower and it sinks, faster and it comes up
export const LURE = { speed: [.35, 1.4], beat: [.45, 1.5], sink: .24, hold: .8, notice: 13, slow: 3.4, plain: .6, warm: .34 };
// the other lures, where they differ from the glide bait. A free trip can use any of them; the challenge is always the first
export const LURES = { surface: {}, shad: { plain: .74, twitched: .84, hold: .7, speed: [.3, 1.2] }, metal: { sink: .32, hold: .95, speed: [.5, 1.7], plain: .64, twitched: .94 } };
// beat: seconds between twitches, the other way each time. Any others, up to slow apart, do some good; and plain is what winding steadily is worth with none at all, which is enough for the small ones
// how far down pike look for it over a bed that deep: higher in low light. And whether there are lilies, for the chart
export const goodDepth = (bed, time) => (time === 'midday' ? [bed * .42, bed * .76] : [bed * .24, bed * .60]);
export const cover = (x, z) => ({ kind: 'weed', d: Math.min(...WEED.map(w => Math.hypot(x - w.x, z - w.z) - w.r)) });
// the figure of eight. How long there should be between turns is in BEATS, in pikelegends.js: steady, but for some of the fish with names
// lead: how long before the best moment the player is told which way, since it takes a thumb about half a second
export const BOLD = .55;        // how many of the big ones that follow would take out in the water. More of those with names, to their favourite lure. The rest want a figure of eight
export const EIGHT = { from: 2.7, stall: 2.1, most: 9, lead: .4 };
export const wants = w => clamp(.52 + .024 * w, .55, 1.12);          // how keen before it takes: the big ones need more than a straight wind will ever give

function liesOf() {
  const r = mulberry(40), out = [], reeds = (x, z) => { const [px, pz] = push(x, z, .7 + r() * .7); if (Math.hypot(px - YOU.x, pz - YOU.z) < 38 && Math.hypot(px, pz - YOU.z) > 7) out.push({ x: px, z: pz, q: .7, at: 'reeds' }); };
  if (WATER.gap) { for (const [x, z] of outline(bank, WATER.gap)) if (!WATER.clear.some(c => Math.hypot(x - c[0], z - c[1]) < c[2])) reeds(x, z); } else for (let i = 0; i < 64; i++) { const a = (i / 64) * 6.283, d = staging(a); reeds(Math.sin(a) * d, MID.z - Math.cos(a) * d); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, [x, z] = push(ISLE.x + Math.cos(a) * ISLE.r, ISLE.z + Math.sin(a) * ISLE.r, .8); out.push({ x, z, q: 1.3, at: 'island' }); }
  for (const [x, z] of [POSTS[0], POSTS[2], POSTS[3]]) out.push({ x: x + .7, z, q: 1.4, at: 'posts' }); for (const w of WEED) for (const a of [0, 2.1, 4.2]) out.push({ x: w.x + Math.cos(a) * w.r, z: w.z + Math.sin(a) * w.r, q: 1, at: 'lilies' }); return out;
}
setSwim();
export const lies = () => LIES;
const within = l => { const d = Math.hypot(l.x - YOU.x, l.z - YOU.z); return d > 7 && d < 37 && Math.abs(Math.atan2(-(l.x - YOU.x), l.z - YOU.z)) < 1.05; };
// up to three places to aim for, to mark on the water, well apart and clear of the reeds: where pike like to lie, and rather more likely where one is. As in js/tips.js, they don't say which
export function goodSpots(g) {
  const at = LIES.map(l => { const d = Math.hypot(l.x - YOU.x, l.z - YOU.z), a = Math.abs(Math.atan2(-(l.x - YOU.x), l.z - YOU.z)); return { l, d, ok: d > 7 && d < g.reach - 1 && a < 1.05, q: l.q + (g.fish.some(f => f.state === 'hold' && f.lie === l && !f.wary) ? .5 : 0) - a * .2 }; }).filter(o => o.ok).sort((a, b) => b.q - a.q), out = [];
  for (const { l, d } of at) { if (out.length > 2) break; const r = .95 + d * .042, [x, z] = push(l.x, l.z, r * .85); if (out.every(o => Math.hypot(o.x - x, o.z - z) > 6 + r)) out.push({ x, z, r }); }
  return out;
}

export class Broads {
  constructor(seed = 1, { time = 'dawn', sky = null, weather = null, casts = CASTS, near = null, day = null, lure = null, made = [], ease = 0 } = {}) {
    this.ease = day ? 0 : ease; this.topIn = 5; this.most = casts; this.fixed = near; this.time = time; this.sky = sky; this.use(lure || 'surface'); this.day = day; this.made = made.map(c => ({ ...c })); this.sure = false;       // near: from how far off a pike will come to a lure
    const r = this.rand = mulberry(seed); Object.assign(this, { time, t: 0, casts: made.length, events: [], caught: [], named: [], landed: [], lure: null, eight: null, bite: null, fight: null, over: false });
    this.fish = [24 + r() * 9, 17 + r() * 5, 13 + r() * 3, 11 + r() * 2, 9, 7.5, 6.5, 5.5, 4.5, 3.8, 3.2].map((w, id) => ({ id, w: w * (.94 + r() * .12), state: 'hold', name: '', keen: 0, wary: 0, h: r() * 6.28, speed: 0, turn: 0, y: .8 }));
    const free = [...LIES]; for (const f of this.fish) { const i = Math.floor(r() * free.length), l = free.splice(i, 1)[0]; Object.assign(f, { x: l.x, z: l.z, lie: l }); }
    // the three biggest are ones with names, each somewhere that it likes and that you can reach
    whoIs('broads', { swim: SWIM, time, sky: weather || sky, seed, day }).forEach((p, i) => { const own = mulberry((seed ^ p.face * 7919) >>> 0), f = this.fish[i], to = LIES.filter(l => l.at === p.haunt && within(l) && !this.fish.some(o => o.name && o.lie === l)), l = to[Math.floor(own() * to.length)], o = this.fish.find(o => o.lie === l);
      if (o && o !== f) Object.assign(o, { x: f.lie.x, z: f.lie.z, lie: f.lie });          // whatever was there is turned out
      Object.assign(f, { w: p.w + (own() - .5) * .7, name: p.name, face: p.face, tone: p.tone, stout: p.stout, beat: p.beat, fave: p.fave, x: l.x, z: l.z, lie: l }); });
    const had = made.map(c => c.name).filter(Boolean); this.fish = this.fish.filter(f => !had.includes(f.name));      // made: casts already used up today, and the ones with names caught on them
    if (!day && ease) this.invite();
  }
  // for somebody new: a small one lies at the first good place, and is in no mood to be careful
  invite() { const s = goodSpots(this)[0], f = s && this.fish.filter(f => !f.name).sort((a, b) => a.w - b.w)[0], l = s && LIES.filter(l => !this.fish.some(o => o !== f && o.lie === l)).sort((a, b) => Math.hypot(a.x - s.x, a.z - s.z) - Math.hypot(b.x - s.x, b.z - s.z))[0]; if (l) Object.assign(f, { x: l.x, z: l.z, lie: l, rash: true }); }
  wants(f) { return Math.max(.3, wants(f.w) - easier(f, this.lureId) - .14 * easeOf(this.ease, f.w) - (f.rash ? .15 : 0)); }
  // now and then one swirls after something small, where you could cast to it
  show(dt) { if ((this.topIn -= dt) > 0) return; const r = this.rand; this.topIn = showing(r, this.time !== 'midday'); const all = this.fish.filter(f => f.state === 'hold' && !f.wary && within(f)), f = all[Math.floor(r() * all.length)]; if (f) this.say('top', { x: f.x, z: f.z, fish: f }); }
  // how the last cast went, as in js/daily.js
  mark(end, f) { const c = this.made.at(-1); if (c) { c.end = end; if (f) { c.oz = Math.round(f.w * 16); c.name = f.name || ''; } } }
  use(id) { this.lureId = id; this.reach = REACH.broads[id] ?? 38; this.k = { ...LURE, ...LURES[id] }; this.power = powerOf('broads', id); this.near = this.fixed ?? this.k.notice * this.power.draw * suits('broads', id, this.time, this.sky) * (WATER.near || 1); }
  say(type, o = {}) { this.events.push({ type, ...o }); }
  get follower() { return this.fish.filter(f => f.state === 'follow').sort((a, b) => b.keen - a.keen)[0]; }
  get ready() { return !this.over && !this.lure && !this.fight && !this.bite; }
  // 0..1 for the bar: how near the one following is to taking, or how well you are doing at tempting one
  get interest() {
    if (this.bite) return 1;
    const l = this.lure, f = this.eight?.fish || this.follower; if (f) return clamp(f.keen / this.wants(f)); if (!l) return 0;
    const near = Math.min(...this.fish.map(f => f.state === 'hold' && !f.wary ? Math.hypot(f.x - l.x, f.z - l.z) : 99)); return Math.min(.6, .30 * l.action + .22 * (1 - smooth(2, this.near, near)) + .18 * l.pleased);
  }
  // the word of advice, as on the Menai. Doing what it says makes them keener
  advise(l, dt, wind) {
    l.pace += (wind - l.pace) * Math.min(1, dt * 2); l.pleased = Math.max(0, l.pleased - dt / 5); const bed = depth(l.x, l.z), [a, z] = goodDepth(bed, this.time), [lo, hi] = this.k.speed;
    const now = l.t < 1 ? 'good' : l.pace < lo * .75 || l.y > z + .12 ? 'faster' : l.pace > hi || l.y < a - .12 ? 'slower' : this.t - l.last > this.k.beat[1] ? (l.way > 0 ? 'left' : 'right') : 'good';
    if (now !== l.next) { l.next = now; l.held = 0; } l.held += dt; l.told += dt; if (l.next === l.advice || l.held < .3) return;
    if (l.advice !== 'good' && l.next === 'good' && did(l) && l.told > .4 && l.t - l.heeded > 3) { l.heeded = l.t; l.pleased = 1; const f = this.follower; if (f) f.keen = Math.min(this.most_(f), f.keen + .1); } l.advice = l.next; l.told = 0; l.was = l.pace;
  }
  // the keenest one can be before it is at your feet
  // bold: this time it will take out in the water, if the lure is worked well, once it has followed some of the way: from a fifth of the way home for the soonest, to two thirds
  most_(f) { const at = clamp(.98 - f.w * .033, .34, .9), l = this.lure; if (!f.bold || !l) return at; const home = 1 - Math.hypot(l.x - YOU.x, l.z - YOU.z) / l.from; return lerp(at, 1.2, smooth(f.bold - .2, f.bold + .1, home)); }
  // neat: how good the cast was, 0..1. On a daily challenge (day) it may be owed a bite, by the Menai Strait's own rule (js/daily.js)
  cast(bearing, d, neat = AVERAGE) {
    if (!this.ready || this.casts >= this.most) return false; const a = bearing; let x = YOU.x - Math.sin(a) * d, z = YOU.z + Math.cos(a) * d;
    const deep = shore(x, z); this.casts++; this.made.push({ neat: LIES.some(l => Math.hypot(l.x - x, l.z - z) < 2) ? Math.min(1, neat + .1) : neat * .75, end: 'none', ft: Math.round(d * 3.281), oz: 0, name: '' }); this.sure = !!this.day && owed(this.day, this.made, this.most - this.casts, 'broads'); if (deep < -.6) { this.say('reeds', { x, z }); this.end(); return true; } [x, z] = push(x, z, .15);
    this.lure = { cast: this.made.at(-1).neat, from: Math.hypot(x - YOU.x, z - YOU.z) || 1, x, z, y: .1, h: 0, speed: 0, action: 0, way: 0, last: this.t, pull: 0, pace: .5, advice: 'good', next: 'good', held: 0, told: 0, heeded: -9, pleased: 0, neat: 1 - smooth(.4, 4, shore(x, z)) , t: 0 }; this.beats = [];
    for (const f of this.fish) if (f.state === 'hold' && Math.hypot(f.x - x, f.z - z) < 1) this.flee(f, 20);
    this.say('splash', { x, z }); return true;
  }
  flee(f, wary = 25) { const r = this.rand; f.state = 'hold'; f.keen = 0; f.wary = wary; const near = LIES.filter(l => !this.fish.some(o => o.lie === l) && Math.hypot(l.x - f.x, l.z - f.z) < 16); f.lie = near[Math.floor(r() * near.length)] || f.lie; }
  end() { this.lure = this.eight = null; for (const f of this.fish) if (f.state === 'follow') this.flee(f, 10); if (this.casts >= this.most && !this.bite && !this.fight) this.over = true; }
  swim(f, x, z, y, want, dt, quick = 3) {
    const d = Math.hypot(x - f.x, z - f.z), to = Math.atan2(z - f.z, x - f.x); f.turn = d > .08 ? wrap(to - f.h) : 0; f.h = wrap(f.h + clamp(f.turn, -quick * dt, quick * dt)); f.speed += (Math.min(want, d * 2.2) - f.speed) * Math.min(1, dt * 4);
    f.x += Math.cos(f.h) * f.speed * dt; f.z += Math.sin(f.h) * f.speed * dt; [f.x, f.z] = push(f.x, f.z, -.2); f.y += (clamp(y, .12, Math.max(.2, depth(f.x, f.z) - .15)) - f.y) * Math.min(1, dt * 1.6);
  }
  // wind 0..1.5 metres a second; twitch: -1 or 1 on the frame the rod is pulled that way
  update(dt, { wind = 0, twitch = 0, lean = 0 } = {}) {
    dt = Math.min(dt, .1); if (!(dt > 0) || this.over) return; this.t += dt;
    for (const f of this.fish) { f.wary = Math.max(0, f.wary - dt); if (f.state === 'hold') this.swim(f, f.lie.x, f.lie.z, .9, f.wary > 5 ? 3 : .5, dt); }
    if (this.fight) { const F = this.fight; F.lean = lean || twitch * .8; F.update(dt, wind); this.events.push(...F.events.splice(0)); return; }
    if (this.bite) { const b = this.bite, f = b.fish; b.t += dt; if (b.t > b.window) { this.bite = null; this.mark('missed'); this.say('spat', { w: f.w, name: f.name }); this.flee(f, 60); if (this.eightDone) this.end(); } return; }
    if (this.eight) return this.turning(dt, twitch); if (!this.follower) this.show(dt); if (this.lure) this.working(dt, wind, twitch);
  }
  working(dt, wind, twitch) {
    const l = this.lure, dx = YOU.x - l.x, dz = YOU.z + TIP - .3 - l.z, d = Math.hypot(dx, dz) || .01; l.t += dt;
    if (twitch) { const gap = this.t - l.last, good = twitch !== l.way && gap > this.k.beat[0] && gap < this.k.beat[1]; this.beats.push([this.t, good ? 1 : gap > this.k.beat[0] && gap < this.k.slow ? .6 : .35]); l.way = twitch; l.last = this.t; l.pull = 1; this.say('twitch', { way: twitch, good }); }
    l.pull = Math.max(0, l.pull - dt * 1.7); const go = wind + l.pull * .75, side = l.way * l.pull * .95;          // each pull sends it gliding off to that side
    l.x += (dx / d * go - dz / d * -side) * dt; l.z += (dz / d * go + dx / d * -side) * dt; if (shore(l.x, l.z) < .1) [l.x, l.z] = push(l.x, l.z, .1); l.speed = go; l.h = Math.atan2(dz / d * go + dx / d * -side, dx / d * go + dz / d * side);
    const bed = depth(l.x, l.z) - .1; l.y = clamp(l.y + Math.max(-.32, this.k.sink * (1 - (wind + l.pull * .15) / this.k.hold)) * dt, .05, Math.max(.1, bed)); const [a, z] = goodDepth(bed + .1, this.time), fit = 1 - .4 * smooth(0, .55, Math.max(a - l.y, l.y - z)); this.advise(l, dt, wind);
    this.beats = this.beats.filter(b => this.t - b[0] < 3.6); const rhythm = clamp(this.beats.reduce((a, b) => a + b[1], 0) / 2.6), [lo, hi] = this.k.speed, pace = go < lo ? smooth(0, lo, go) : 1 - .7 * smooth(hi, hi * 1.7, go);
    l.action += (clamp(this.k.plain * pace + ((this.k.twitched || 1.04) - this.k.plain) * rhythm) * fit - l.action) * Math.min(1, dt * 1.6);
    for (const f of this.fish) this.tempt(f, dt);
    if (this.sure && !this.bite) this.owe(dt, d); if (this.bite) return;
    if (d < EIGHT.from) { const f = this.follower; if (f && f.keen > .2) { this.eight = { fish: f, t: 0, side: 0, turns: 0, phase: 0, run: 0, ...BEATS[f.beat || 'steady'] }; f.keen = Math.max(f.keen, .3); this.say('eight', { w: f.w, name: f.name, beat: f.beat }); } else { this.say('home'); this.end(); } }
  }
  // sure: this cast is owed a bite, however it is wound. An ordinary pike, the best of them after a very neat cast, comes after the lure on its way home and takes it before it is at your feet. Those with names come of their own accord or not at all
  owe(dt, d) {
    const l = this.lure, gap = f => Math.hypot(f.x - l.x, f.z - l.z); l.far ??= d; if (d > l.far * .7 && d > EIGHT.from + 4) return; let f = this.follower; if (f?.name) return;
    if (!f) { f = this.fish.filter(f => !f.name && f.state === 'hold').sort((a, b) => !a.wary !== !b.wary ? (a.wary ? 1 : -1) : this.made.at(-1).neat > .9 ? b.w - a.w : gap(a) - gap(b))[0]; if (!f) return; if (gap(f) > 5) { [f.x, f.z] = push(l.x - Math.cos(l.h) * 3, l.z - Math.sin(l.h) * 3, .2); f.y = l.y + .4; } f.wary = 0; f.state = 'follow'; f.keen = .3; this.say('follow', { w: f.w, name: f.name, x: f.x, z: f.z }); }
    // keener and keener as it nears you, so that the bar is full by the time it takes
    const end = EIGHT.from + 1, start = Math.max(l.far * .7, EIGHT.from + 4); f.keen = Math.max(.3, f.keen + dt * .12, this.wants(f) * clamp(1 - (d - end) / (start - end))); if (d < end) this.take(f);
  }
  tempt(f, dt) {
    const l = this.lure, r = this.rand, d = Math.hypot(f.x - l.x, f.z - l.z);
    if (f.state === 'hold') { if (f.wary || d > this.near || this.follower) return; const rate = 1.25 * favours(f, this.lureId) * come(l) * (1 + .8 * easeOf(this.ease, f.w)) * (l.cast > .97 && l.t < 10 ? 1.4 : .85 + .3 * l.cast) * (.08 + l.action ** 2) * (1 + .4 * l.neat) * (this.time === 'midday' ? .8 : 1) / (1 + (d / (this.near * .45)) ** 4); if (r() < 1 - Math.exp(-rate * dt)) { f.state = 'follow'; f.keen = .15 + r() * .1; f.bold = r() < BOLD * favours(f, this.lureId) && .3 + r() * .4; this.say('follow', { w: f.w, name: f.name, x: f.x, z: f.z }); } return; }
    const away = .5 + 1.1 * (1 - f.keen); this.swim(f, l.x - Math.cos(l.h) * away, l.z - Math.sin(l.h) * away, l.y + .1, d > 2.5 ? 2.6 : 1.7, dt, 4);
    f.keen = Math.min(this.most_(f), f.keen + (l.action > this.k.warm ? (l.action - this.k.warm + .02) * .24 * warm(l) : (l.action - this.k.warm) * .42) * dt);
    if (f.keen <= 0 || d > 11) { this.say('left', { w: f.w, name: f.name, why: l.advice }); this.flee(f, 14); } else if (f.keen >= this.wants(f) && d < 2) this.take(f);
  }
  take(f) { const slow = this.sure ? .3 : 0; this.sure = false; if (this.made.length) this.made.at(-1).bit = true; f.state = 'bite'; f.speed = 3; const l = this.lure; this.bite = { fish: f, t: 0, window: (1.15 + slow - Math.min(.3, f.w * .009)) * this.power.window + .8 * easeOf(this.ease, f.w) }; this.eightDone = !!this.eight; this.eight = null; f.x = l.x; f.z = l.z; f.y = .25; this.say('hit', { w: f.w, x: l.x, z: l.z }); }
  // at your feet: sweep it round, one side and then the other, never letting it stop. It takes as the lure swings wide
  turning(dt, twitch) {
    const e = this.eight, f = e.fish, l = this.lure; e.t += dt; e.run += dt; const pace = clamp(1.1 - e.run * .35, .1, 1); e.phase += dt * 3.3 * pace * (e.side ? 1 : .7);
    const a = e.phase, cx = YOU.x, cz = YOU.z + TIP - .3; l.x = cx - Math.sin(a) * .95; l.z = cz + Math.sin(a * 2) * .42; l.h = Math.atan2(Math.cos(a * 2) * .84, -Math.cos(a) * .95); l.y = .35; l.speed = pace * 2;
    const back = .7; this.swim(f, l.x - Math.cos(l.h) * back, l.z - Math.sin(l.h) * back, .5, 2.4, dt, 5);
    if (twitch) {
      const g = e.run, right = !e.side || twitch !== e.side, inside = (b) => g >= b[0] && g <= b[1]; let k, how;
      if (!e.side) { k = .04; how = 'start'; } else if (!right) { k = -.16; how = 'wrong'; } else if (inside(e.best)) { k = f.name ? .12 : .18; how = 'best'; } else if (inside(e.good)) { k = .09; how = 'good'; } else { k = g < e.good[0] ? -.17 : -.02; how = g < e.good[0] ? 'early' : 'late'; }
      if (right) { e.side = twitch; e.run = 0; e.turns++; } f.keen = Math.min(1.25, f.keen + k); this.say('turn', { how, keen: f.keen });
      if (k > .05 && f.keen >= this.wants(f)) return this.take(f);
    }
    // the small ones can't help themselves: they need no sweeping
    if (!f.name && f.w < 10) { f.keen += dt * .3; if (e.t > .6 && f.keen >= this.wants(f)) return this.take(f); } else if (e.run > EIGHT.stall) f.keen -= dt * .4;
    if (f.keen <= .12 || e.turns > EIGHT.most) { this.say('sank', { w: f.w }); this.flee(f, 40); this.end(); }
  }
  strike() {
    if (this.bite) { const f = this.bite.fish; this.bite = null; if (this.power.slip > 0 && this.rand() < this.power.slip * (1 - easeOf(this.ease, f.w))) { this.mark('missed'); this.say('spat', { w: f.w, name: f.name }); this.flee(f, 60); if (this.eightDone) this.end(); return 'slipped'; } this.lure = null; f.state = 'hooked'; this.fight = new PikeFight(f, this.rand); this.fight.grip = this.power.grip * (1 + .6 * easeOf(this.ease, f.w)); this.say('hooked', { w: f.w, name: f.name }); return 'hooked'; }
    if (this.lure && this.follower) { const f = this.follower; f.keen -= .25; if (f.keen < .1) { this.flee(f, 30); if (this.eight) this.end(); } return 'early'; } return 'nothing';
  }
  // the fight is over: the fish goes back, and swims off
  finish() { const F = this.fight; if (!F?.result) return null; this.fight = null; const f = F.fish; this.mark(F.result === 'netted' ? 'caught' : F.result === 'snapped' ? 'snapped' : 'lost', F.result === 'netted' ? f : null); if (F.result === 'netted') { this.landed.push({ kind: 'pike', w: f.w, name: f.name || '', fish: f, t: F.t, from: F.hookedAt }); this.caught.push(f.w); if (f.name) this.named.push(f.name); } this.flee(f, 200); this.end(); return { result: F.result, w: f.w, name: f.name }; }
}
