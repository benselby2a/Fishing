// St Martin's Point, Guernsey: mackerel on feathers off the rocks by the lighthouse, against the clock. The rules only, no three.js. Metres; the water is y = 0,
// +x east, +z south, out to sea. The game: cast to a shoal, let the string sink to its depth, then lift and drop it. Leave it there to fill all six hooks, but
// not for ever: they shake off. Then lift them gently over the rocks at your feet, or those knock them off.
import { clamp, lerp, mulberry, smooth } from '../js/strait.js';

export const DECK = 1.9, ISLET = { x: 18, z: 9, r: 7 };          // the slab you stand on; the rock the lighthouse stands on
export const edge = x => .45 * Math.sin(x * .6 + 1) + .25 * Math.sin(x * 1.3) + (x < -4 ? (x + 4) * .5 : 0) - (x > 6 ? (x - 6) * .25 : 0);
export const shore = (x, z) => Math.min(z - edge(x), Math.hypot((x - ISLET.x) / 1.15, z - ISLET.z) - ISLET.r);       // + in the water
export const depth = (x, z) => { const d = shore(x, z); return d <= 0 ? 0 : 4.6 * smooth(0, 5, d) + 8 * (1 - Math.exp(-d / 40)) + .3 * Math.sin(x * .13) * Math.sin(z * .11 + 1); };
export const YOU = { x: 0, z: edge(0) - 1.35, yaw: Math.PI }, EYE = 1.62, TIP = 2.4;
export const TIMES = ['dawn', 'midday', 'evening'], HOOKS = 6, LONG = 180, FAR = 98, NEAR = 24;
const GAP = .5, SINK = 1.35, WIND = 2.7;
export const RULES = { reach: 1.7, take: .48, still: .36, frenzy: .2, slackAfter: 3, slack: .16, rip: .05, rocks: .30, bonus: 8 };

export class Mackerel {
  constructor(seed = 1) {
    this.rand = mulberry(seed); this.t = 0; this.left = LONG; this.over = false; this.events = []; this.bag = []; this.strings = 0; this.full = 0; this.best = 0;
    this.shoals = [0, 1, 2].map(i => this.shoal({}, i)); this.rig = null; this.busy = 0; this.lifted = -9;
  }
  say(type, o = {}) { this.events.push({ type, ...o }); }
  // a shoal comes in from one side and passes the point. up: it has driven the fry to the top, and the birds have found it
  shoal(s, i, late) {
    const r = this.rand, way = r() < .5 ? -1 : 1; const z = 24 + r() * 62;
    return Object.assign(s, { x: late ? -way * (45 + r() * 15) : -35 + i * 32 + r() * 14, z, r: 10 + r() * 5, y: clamp(1.4 + r() * 5.5, 1.2, depth(0, z) - 1.5), way, speed: .35 + r() * .4, thick: .7 + r() * .5, up: 0, next: 6 + r() * 22, heavy: .8 + r() * .7 });
  }
  get weight() { return this.bag.reduce((a, w) => a + w, 0); }
  get on() { return this.rig ? this.rig.fish.filter(Boolean) : []; }
  get load() { return this.on.reduce((a, w) => a + w, 0); }
  get ready() { return !this.over && !this.rig && this.busy <= 0; }
  // bearing: radians to the right of straight out. power 0..1
  cast(bearing, power) {
    if (!this.ready) return false; const d = lerp(NEAR, FAR, clamp(power)), a = bearing + (this.rand() - .5) * .03;
    this.rig = { state: 'fly', t: 0, air: .9 + d / 55, d, a, far: d, y: 0, fish: Array(HOOKS).fill(0), slack: 0, speed: 0, shake: 0, seen: 0 }; this.place(); this.strings++; this.say('cast', { d }); return true;
  }
  place() { const g = this.rig; g.x = YOU.x - Math.sin(g.a) * g.d; g.z = YOU.z + Math.cos(g.a) * g.d; }       // seen from the rocks, right is west
  weigh(s) { const r = this.rand; return clamp((.55 + .75 * r() ** 1.6 + (r() < .05 ? 1.1 * r() : 0)) * s.heavy, .3, 3.6); }
  // the shoal a hook is in, and how thick the fish are there
  among(x, y, z) { let best = null, much = 0; for (const s of this.shoals) { const k = (1 - smooth(.55, 1, Math.hypot(x - s.x, z - s.z) / s.r)) * (1 - smooth(.5, 1, Math.abs(y - (s.up ? .9 : s.y)) / RULES.reach)) * s.thick * (s.up ? 1.6 : 1); if (k > much) { much = k; best = s; } } return [best, much]; }
  // how near the feathers are to a shoal, for the bar: 0..1, and which way it lies: up, down, or nowhere near
  get sounding() { const g = this.rig; if (!g || g.state !== 'work') return null; const y = g.y - GAP * 3.5; let out = { k: 0, way: '' };
    for (const s of this.shoals) { const flat = Math.hypot(g.x - s.x, g.z - s.z); if (flat > s.r * 1.1) continue; const dy = (s.up ? .9 : s.y) - y, k = clamp(1.15 - Math.abs(dy) / 4) * (1 - .5 * smooth(.5, 1.1, flat / s.r)); const mid = (s.up ? .9 : s.y) + GAP * 3.5; if (k > out.k) out = { k, best: [Math.max(.3, mid - 1.2), mid + 1.2], way: Math.abs(dy) < 1.5 ? 'here' : dy > 0 ? 'deeper' : 'higher' }; } return out; }
  // wind 0..1; lift: true on the frame the rod is swept up
  update(dt, { wind = 0, lift = false } = {}) {
    dt = Math.min(dt, .1); if (!(dt > 0) || this.over) return; const r = this.rand; this.t += dt;
    if (this.left > 0 && (this.left -= dt) <= 0) { this.left = 0; this.say('time'); }
    for (const s of this.shoals) {
      s.x += s.way * s.speed * dt; s.next -= dt; if (s.next < 0) { s.up = s.up ? 0 : 1; s.next = s.up ? 10 + r() * 14 : 14 + r() * 26; if (s.up) this.say('birds', { x: s.x, z: s.z }); }
      if (s.x * s.way > 62) this.shoal(s, 0, true);
    }
    if (this.busy > 0 && (this.busy -= dt) <= 0) this.say('ready');
    const g = this.rig; if (!g) { if (!this.left && this.busy <= 0) this.over = true; return; }
    g.t += dt; if (g.state === 'fly') { if (g.t >= g.air) { g.state = 'work'; g.t = 0; this.say('splash', { x: g.x, z: g.z }); } return; }
    const n = this.on.length, load = this.load, bed = Math.max(.2, depth(g.x, g.z) - .1), pace = clamp(wind) * WIND / (1 + load * .055);
    if (lift) { this.lifted = this.t; g.y -= .95; g.d -= .55; g.slack = 0; }
    const rising = clamp(wind) * (.55 + 1.25 * smooth(30, 6, g.d)); g.y = clamp(g.y + (wind > .15 ? -rising : SINK) * dt, .15, bed); g.d -= pace * dt; g.speed = pace; this.place(); g.down = g.y > bed - .05;
    // sink and draw: they hit as it flutters back down
    const since = this.t - this.lifted, alive = since < 2.2 ? 1 : wind > .2 && wind < 1.1 ? .5 : g.down ? .04 : RULES.still;
    for (let i = 0; i < HOOKS; i++) {
      if (g.fish[i] || g.d < 6) continue; const [s, k] = this.among(g.x, g.y - GAP * (i + 1), g.z); if (!s) continue; g.seen = this.t;
      if (r() < 1 - Math.exp(-RULES.take * k * alive * (1 + RULES.frenzy * n) * dt)) { g.fish[i] = this.weigh(s); g.shake = 1; this.say('on', { n: this.on.length, w: g.fish[i], x: g.x, z: g.z }); }
    }
    g.shake = Math.max(0, g.shake - dt * .8);
    // a slack line lets them off; so does hauling a heavy string flat out, and hurrying it over the rocks
    g.slack = wind > .1 || since < 1.4 ? 0 : g.slack + dt; g.near = g.d < 8;
    const risk = (g.slack > RULES.slackAfter ? RULES.slack : 0) + (wind > .85 && n >= 4 ? RULES.rip : 0) + (g.near && wind > .75 ? RULES.rocks : 0);
    if (n && r() < risk * dt * Math.sqrt(n)) { const on = g.fish.map((w, i) => w ? i : -1).filter(i => i >= 0), i = on[Math.floor(r() * on.length)]; const w = g.fish[i]; g.fish[i] = 0; this.say('off', { w, why: g.near ? 'rocks' : g.slack ? 'slack' : 'rip' }); }
    if (g.d <= 2.6) this.landed();
  }
  landed() {
    const list = this.on; this.bag.push(...list); this.best = Math.max(this.best, ...list, 0); this.rig = null; this.busy = .7 + .35 * list.length;
    const full = list.length === HOOKS; if (full) { this.full++; if (this.left) this.left += RULES.bonus; } this.say('landed', { list, full });
  }
}
