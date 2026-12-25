// St Martin's Point, Guernsey: mackerel on feathers from a boat off the lighthouse, against the clock. The rules only, no three.js. Metres; the water is y = 0,
// +x east, +z south, out to sea. Nothing is cast: the string of six hooks goes straight down beside the boat. Let it run to the fish, stop it there, and lift and drop it.
// Leave it to fill all the hooks, but not for ever: they shake off. Wind it up, gently over the rail. The shoals drift by under the boat; when one has gone, the skipper finds another.
import { clamp, mulberry, smooth } from '../js/strait.js';

export const DECK = .85, YOU = { x: .79, z: -.35, yaw: -Math.PI / 2 }, EYE = 1.62;           // aboard, in the boat's own frame: at the rail, facing out over the side
export const ISLET = { x: 18, z: 9, r: 7 };          // the rock the lighthouse stands on
export const edge = x => .45 * Math.sin(x * .6 + 1) + .25 * Math.sin(x * 1.3) + (x < -4 ? (x + 4) * .5 : 0) - (x > 6 ? (x - 6) * .25 : 0);
export const shore = (x, z) => Math.min(z - edge(x), Math.hypot((x - ISLET.x) / 1.15, z - ISLET.z) - ISLET.r);       // + in the water
export const depth = (x, z) => { const d = shore(x, z); return d <= 0 ? 0 : 4.6 * smooth(0, 5, d) + 17 * (1 - Math.exp(-d / 45)) + .5 * Math.sin(x * .13) * Math.sin(z * .11 + 1); };
export const TIMES = ['dawn', 'midday', 'evening'], HOOKS = 6, LONG = 180, OFF = 62, MID = 13;        // where the boat lies: OFF south of the point, and MID along it, abreast of the lighthouse
export const GAP = .5, SINK = 2.2, WIND = 3.8;
export const RULES = { reach: 2.3, take: .05, still: .12, frenzy: .15, slackAfter: 3, slack: .16, rip: .05, rail: .45, bonus: 6 };

// the lifts have a beat: the feathers flutter back down, and the next lift is best just as they get there. The more fish on, the slower they fall. Each one in time
// after another makes the shoal keener, up to most in a row. best and good: how far out still counts, in seconds; jig: how likely each empty hook is to be hit on a lift
export const BEAT = { first: 1.0, each: .13, best: .13, good: .3, most: 5, jig: .04, more: .13 };

export class Mackerel {
  constructor(seed = 1) {
    this.rand = mulberry(seed); this.t = 0; this.left = LONG; this.over = false; this.events = []; this.bag = []; this.strings = 0; this.full = 0; this.best = 0; this.boat = { x: MID, z: OFF }; this.going = null;
    this.shoals = [0, 1, 2].map(i => this.shoal({}, i)); this.rig = null; this.busy = 0; this.lifted = -9;
  }
  say(type, o = {}) { this.events.push({ type, ...o }); }
  // a shoal goes along the coast, past the boat; the first is just coming under it. up: it has driven the fry to the top, and the birds have found it
  shoal(s, i, late) {
    const r = this.rand, way = r() < .5 ? -1 : 1, x = late ? -way * (62 + r() * 12) : i ? (i === 1 ? -1 : 1) * (32 + r() * 18) : -way * 7;
    return Object.assign(s, { x: MID + x, z: OFF + (r() - .5) * 13, r: 9 + r() * 4.5, y: 3 + r() * 9, way, speed: .3 + r() * .32, thick: .7 + r() * .5, up: 0, next: 9 + r() * 24, heavy: .8 + r() * .7 });
  }
  get weight() { return this.bag.reduce((a, w) => a + w, 0); }
  get on() { return this.rig ? this.rig.fish.filter(Boolean) : []; }
  get load() { return this.on.reduce((a, w) => a + w, 0); }
  get ready() { return !this.over && !this.rig && !this.going && this.busy <= 0; }
  away(s) { return Math.hypot(s.x - this.boat.x, s.z - this.boat.z); }
  drop() { if (!this.ready || !this.left) return false; this.rig = { y: .3, run: true, dip: 0, row: 0, fish: Array(HOOKS).fill(0), slack: 0, speed: 0, shake: 0, wet: false }; this.strings++; this.say('splash'); return true; }
  // where the skipper would go next: to the birds, or whatever is thick and near
  get next() { return [...this.shoals].filter(s => this.away(s) > s.r * .75).sort((a, b) => this.worth(b) - this.worth(a))[0] || null; }
  worth(s) { return s.thick * (s.up ? 1.8 : 1) - this.away(s) / 90; }
  move() {
    const s = this.ready && this.left && this.next; if (!s) return false; const d = this.away(s), time = clamp(d / 11, 2.2, 6);
    this.going = { t: 0, time, x0: this.boat.x, z0: this.boat.z, x: s.x + s.way * (s.speed * time + s.r * .35), z: s.z }; this.say('move'); return true;
  }
  weigh(s) { const r = this.rand; return clamp((.55 + .75 * r() ** 1.6 + (r() < .05 ? 1.1 * r() : 0)) * s.heavy, .3, 3.6); }
  // the shoal a hook is in, and how thick the fish are there
  among(y) { let best = null, much = 0; for (const s of this.shoals) { const k = (1 - smooth(.6, 1, this.away(s) / s.r)) * (1 - smooth(.5, 1, Math.abs(y - (s.up ? 1 : s.y)) / RULES.reach)) * s.thick * (s.up ? 1.6 : 1); if (k > much) { much = k; best = s; } } return [best, much]; }
  // how deep the weight has to be for the hooks to hang among a shoal
  band(s) { const mid = (s.up ? 1 : s.y) + GAP * 3.5; return [Math.max(.6, mid - 1.3), mid + 1.3]; }
  // how near the feathers are to the fish under the boat: k 0..1, and which way those lie
  get sounding() { const y = (this.rig ? this.rig.y + this.rig.dip : 0) - GAP * 3.5; let out = { k: 0, way: '', s: null };
    for (const s of this.shoals) { const flat = this.away(s); if (flat > s.r) continue; const dy = (s.up ? 1 : s.y) - y, k = clamp(1.15 - Math.abs(dy) / 5) * (1 - .6 * smooth(.6, 1, flat / s.r)); if (k > out.k || !out.s) out = { k, s, way: Math.abs(dy) < 1.4 ? 'here' : dy > 0 ? 'deeper' : 'higher' }; } return out; }
  // seconds from one lift to the next, and how far through that the feathers are: 1 is the moment to lift
  get beat() { return BEAT.first + BEAT.each * this.on.length; }
  get phase() { return this.rig && !this.rig.run && this.rig.row ? (this.t - this.lifted) / this.beat : null; }
  timing(g) {
    const off = this.t - this.lifted - this.beat, how = !g.row || off > this.beat ? 'start' : Math.abs(off) < BEAT.best ? 'best' : Math.abs(off) < BEAT.good ? 'good' : off < 0 ? 'early' : 'late';
    g.row = how === 'best' ? Math.min(BEAT.most, g.row + 1) : how === 'good' ? g.row : how === 'early' ? .5 : 1; return how;
  }
  hook(i, s) { const g = this.rig; g.fish[i] = this.weigh(s); g.shake = 1; this.say('on', { n: this.on.length, w: g.fish[i] }); }
  // wind 0..1; lift: true on the frame the rod is swept up; drop: let out more line. It runs until you lift, wind, or it finds the bottom
  update(dt, { wind = 0, lift = false, drop = false } = {}) {
    dt = Math.min(dt, .1); if (!(dt > 0) || this.over) return; const r = this.rand, B = this.boat; this.t += dt;
    if (this.left > 0 && (this.left -= dt) <= 0) { this.left = 0; this.say('time'); }
    for (const s of this.shoals) {
      s.x += s.way * s.speed * dt; s.next -= dt; if (s.next < 0) { s.up = s.up ? 0 : 1; s.next = s.up ? 11 + r() * 13 : 16 + r() * 26; if (s.up) this.say('birds', { x: s.x, z: s.z }); }
      if ((s.x - MID) * s.way > 78) this.shoal(s, 0, true);
    }
    if (this.going) { const m = this.going, k = smooth(0, 1, (m.t += dt) / m.time); B.x = m.x0 + (m.x - m.x0) * k; B.z = m.z0 + (m.z - m.z0) * k; if (m.t >= m.time) { this.going = null; this.say('there'); } }
    if (this.busy > 0) this.busy -= dt;
    const g = this.rig; if (!g) { if (!this.left && this.busy <= 0 && !this.going) this.over = true; return; }
    const n = this.on.length, bed = depth(B.x, B.z) - .1, turning = wind > .1, pace = turning ? clamp(wind) * WIND / (1 + this.load * .05) : 0;
    if (drop) { g.run = true; g.dip = 0; g.row = 0; } if ((lift || turning) && g.run) { g.run = false; this.say('stop'); }
    if (lift) {
      const how = this.timing(g), jig = how === 'best' || how === 'good' ? BEAT.jig + BEAT.more * (g.row - 1) * (how === 'best' ? 1 : .5) : 0; this.lifted = this.t; g.y -= .95 - g.dip; g.dip = .95; g.slack = 0; let hit = 0;
      for (let i = 0; i < HOOKS; i++) { const deep = g.y + .95 - GAP * (i + 1); if (g.fish[i] || deep < .3) continue; const [s, k] = this.among(deep); if (s && r() < jig * k) { this.hook(i, s); hit++; } }
      this.say('lift', { how, row: g.row, hit });
    } if (turning) { g.dip = 0; g.row = 0; }
    const back = g.dip > 0 ? Math.min(g.dip, .95 / this.beat * dt) : 0; g.dip -= back; g.y += back + (g.run ? SINK * dt : 0) - pace * dt; if (g.y >= bed) { g.y = bed; g.run = false; g.dip = 0; } g.y = Math.max(g.y, .2); g.down = g.y > bed - .05; g.speed = pace; if (g.y > 3) g.wet = true;
    // sink and draw: they hit as it flutters back down
    const since = this.t - this.lifted, alive = g.run ? .5 : since < this.beat * 1.2 ? .4 + .35 * g.row : turning ? .35 : g.down ? .04 : RULES.still;
    for (let i = 0; i < HOOKS; i++) {
      if (g.fish[i]) continue; const deep = g.y - GAP * (i + 1); if (deep < .3) continue; const [s, k] = this.among(deep); if (!s) continue;
      if (r() < 1 - Math.exp(-RULES.take * k * alive * (1 + RULES.frenzy * n) * dt)) this.hook(i, s);
    }
    g.shake = Math.max(0, g.shake - dt * .8);
    // a slack line lets them off; so does hauling a heavy string flat out, and hurrying it over the rail
    g.slack = turning || since < 1.4 ? 0 : g.slack + dt; g.near = g.wet && g.y < 2.6;
    const risk = (g.slack > RULES.slackAfter ? RULES.slack : 0) + (wind > .85 && n >= 4 ? RULES.rip : 0) + (g.near && wind > .75 ? RULES.rail : 0);
    if (n && r() < risk * dt * Math.sqrt(n)) { const on = g.fish.map((w, i) => w ? i : -1).filter(i => i >= 0), i = on[Math.floor(r() * on.length)]; const w = g.fish[i]; g.fish[i] = 0; this.say('off', { w, why: g.near ? 'rail' : g.slack ? 'slack' : 'rip' }); }
    if (turning && g.y <= .35) this.landed();
  }
  landed() {
    const list = this.on; this.bag.push(...list); this.best = Math.max(this.best, ...list, 0); this.rig = null; this.busy = .5 + .3 * list.length;
    const full = list.length === HOOKS; if (full) { this.full++; if (this.left) this.left += RULES.bonus; } this.say('landed', { list, full });
  }
}
