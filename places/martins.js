// St Martin's Point, Guernsey: mackerel on feathers from a boat off the lighthouse, against the clock. The rules only, no three.js. Metres; the water is y = 0,
// +x east, +z south, out to sea. Nothing is cast: the string of six hooks goes straight down beside the boat. Let it run to the fish, stop it there, and
// lift and drop it in time until something bites. Lift again to hook it, at once or after waiting for more to join in. Wind them up against their surges, and swing them
// in over the rail. The shoals drift by under the boat; when one has gone, the next is not far behind.
// Once a game something bigger joins in: a pollack takes a hooked mackerel, and you fight it or let it go.
import { clamp, mulberry, smooth } from '../js/strait.js';

export const DECK = .85, YOU = { x: .79, z: -.35, yaw: -Math.PI / 2 }, EYE = 1.62;           // aboard, in the boat's own frame: at the rail, facing out over the side
export const ISLET = { x: 18, z: 9, r: 7 };          // the rock the lighthouse stands on
export const edge = x => .45 * Math.sin(x * .6 + 1) + .25 * Math.sin(x * 1.3) + (x < -4 ? (x + 4) * .5 : 0) - (x > 6 ? (x - 6) * .25 : 0);
export const shore = (x, z) => Math.min(z - edge(x), Math.hypot((x - ISLET.x) / 1.15, z - ISLET.z) - ISLET.r);       // + in the water
export const depth = (x, z) => { const d = shore(x, z); return d <= 0 ? 0 : 4.6 * smooth(0, 5, d) + 17 * (1 - Math.exp(-d / 45)) + .5 * Math.sin(x * .13) * Math.sin(z * .11 + 1); };
export const TIMES = ['dawn', 'midday', 'evening'], HOOKS = 6, LONG = 180, OFF = 62, MID = 13;        // where the boat lies: OFF south of the point, and MID along it, abreast of the lighthouse
export const GAP = .5, SINK = 2.2, WIND = 3.8;
export const RULES = { reach: 2.8, take: .05, still: .2, slackAfter: 4, slack: .16, bonus: 6 };

// the lifts have a beat: the feathers flutter back down, and the next lift is best just as they get there. The more fish on, the slower they fall. Each one in time
// after another makes the shoal keener, up to most in a row. best and good: how far out still counts, in seconds; jig: how likely each empty hook is to be hit on a lift
export const BEAT = { first: 1.0, each: .13, best: .13, good: .3, most: 5, jig: .04, more: .17 };

// a bite has to be answered within the window; until then others may join in, each empty hook at this rate a second
export const BITE = { window: 1.25, join: 1.1 };
// on the way up: how long between surges and how long they last (at least, and up to this much more), and the line at which fish tear off, after how long
export const PULL = { calm: [.9, 1.1], surge: [.8, .6], red: .80, grace: .5, tear: 1.7 };
// at the surface: how near the top it starts, the beat of the ring, how far out is good or fair, and how many chances you get
export const SWING = { from: 1.3, beat: .95, good: .17, fair: .32, most: 3.5 };

// once a game a big pollack takes a hooked mackerel on the way up. When (seconds in, at least, and up to this much more) and how heavy come from the seed alone.
// It dives for the rocks: how fast, and how long at a time (at least, up to this much more); tire: what each dive costs it; snap: how long the line stands the red; rocks: how long it lasts down there
// warn: how long it shows which way it will go before it does; build: how long the pull then takes to come on
export const BIG = { warn: .8, build: .7, from: 45, over: 50, least: 8, extra: 7, near: 4, dive: 3.5, long: [1.1, .8], rest: [1.6, 1.1], tire: .17, spent: .28, snap: .8, rocks: .9, rig: 5 };

export class Mackerel {
  constructor(seed = 1) {
    this.rand = mulberry(seed); this.t = 0; this.left = LONG; this.over = false; this.events = []; this.bag = []; this.strings = 0; this.full = 0; this.best = 0; this.boat = { x: MID, z: OFF };
    this.way = this.rand() < .5 ? -1 : 1; this.shoals = []; for (let i = 0; i < 3; i++) this.shoals.push(this.shoal({}, !i)); this.rig = null; this.busy = 0; this.lifted = -9; this.pollack = null;
    const w = this.wild = mulberry((seed ^ 0x5bd1e995) >>> 0); this.due = { at: BIG.from + w() * BIG.over, w: BIG.least + w() ** 1.6 * BIG.extra };
  }
  say(type, o = {}) { this.events.push({ type, ...o }); }
  // the shoals come along the coast on the tide, one behind another, and pass under the boat. up: this one has driven the fry to the top, and the birds have found it
  shoal(s, first) {
    const r = this.rand, W = this.way, last = this.shoals.reduce((a, o) => o === s ? a : Math.max(a, -o.x * W), -Infinity), x = first ? MID * W * -1 - 4 : last + 17 + r() * 4;       // how far up the tide it starts
    return Object.assign(s, { x: -x * W, z: OFF + (r() - .5) * 6, r: 9.5 + r() * 3.5, y: 3 + r() * 9, way: W, speed: .5, thick: .7 + r() * .5, up: 0, next: 9 + r() * 24, heavy: .8 + r() * .7 });
  }
  get weight() { return this.bag.reduce((a, w) => a + w, 0); }
  get on() { return this.rig ? this.rig.fish.filter(Boolean) : []; }
  get load() { return this.on.reduce((a, w) => a + w, 0); }
  get ready() { return !this.over && !this.rig && this.busy <= 0; }
  away(s) { return Math.hypot(s.x - this.boat.x, s.z - this.boat.z); }
  drop() { if (!this.ready || !this.left) return false; this.rig = { y: .3, run: true, dip: 0, row: 0, fish: Array(HOOKS).fill(0), slack: 0, speed: 0, shake: 0, bite: null, soon: null, haul: false, rest: 0, surge: null, calm: .8, tension: .1, strain: 0, swing: null }; this.strings++; this.say('splash'); return true; }
  weigh(s) { const r = this.rand; return clamp((.55 + .75 * r() ** 1.6 + (r() < .05 ? 1.1 * r() : 0)) * s.heavy, .3, 3.6); }
  // the shoal a hook is in, and how thick the fish are there
  among(y) { let best = null, much = 0; for (const s of this.shoals) { const k = (1 - smooth(.6, 1, this.away(s) / s.r)) * (1 - smooth(.5, 1, Math.abs(y - (s.up ? 1 : s.y)) / RULES.reach)) * s.thick * (s.up ? 1.6 : 1); if (k > much) { much = k; best = s; } } return [best, much]; }
  // how deep the weight has to be for the hooks to hang among a shoal
  band(s) { const mid = (s.up ? 1 : s.y) + GAP * 3.5; return [Math.max(.6, mid - 1.1), mid + 1.1]; }
  // how near the feathers are to the fish under the boat: k 0..1, and which way those lie
  get sounding() { const y = (this.rig ? this.rig.y + this.rig.dip : 0) - GAP * 3.5; let out = { k: 0, way: '', s: null };
    for (const s of this.shoals) { const flat = this.away(s); if (flat > s.r) continue; const dy = (s.up ? 1 : s.y) - y, k = clamp(1.15 - Math.abs(dy) / 5) * (1 - .6 * smooth(.6, 1, flat / s.r)); if (k > out.k || !out.s) out = { k, s, way: Math.abs(dy) < 1.1 ? 'here' : dy > 0 ? 'deeper' : 'higher' }; } return out; }
  // seconds from one lift to the next, and how far through that the feathers are: 1 is the moment to lift
  get beat() { return BEAT.first + BEAT.each * this.on.length; }
  get phase() { return this.rig && !this.rig.run && this.rig.row ? (this.t - this.lifted) / this.beat : null; }
  timing(g) {
    const off = this.t - this.lifted - this.beat, how = !g.row || off > this.beat ? 'start' : Math.abs(off) < BEAT.best ? 'best' : Math.abs(off) < BEAT.good ? 'good' : off < 0 ? 'early' : 'late';
    g.row = how === 'best' ? Math.min(BEAT.most, g.row + 1) : how === 'good' ? g.row : how === 'early' ? .5 : 1; return how;
  }
  // lean: -1..1, right is +. wind 0..1; lift: true on the frame the rod is swept up; drop: let out more line. It runs until you lift, wind, or it finds the bottom
  update(dt, { wind = 0, lift = false, drop = false, lean = 0 } = {}) {
    dt = Math.min(dt, .1); if (!(dt > 0) || this.over) return; const r = this.rand, B = this.boat; this.t += dt;
    if (this.left > 0 && (this.left -= dt) <= 0) { this.left = 0; this.say('time'); }
    for (const s of this.shoals) {
      s.x += s.way * s.speed * dt; s.next -= dt; if (s.next < 0) { s.up = s.up ? 0 : 1; s.next = s.up ? 11 + r() * 13 : 16 + r() * 26; if (s.up) this.say('birds', { x: s.x, z: s.z }); }
      if ((s.x - MID) * s.way > 24) this.shoal(s);
    }
    if (this.busy > 0) this.busy -= dt;
    const g = this.rig; if (!g) { if (!this.left && this.busy <= 0) this.over = true; return; }
    const n = this.on.length, bed = depth(B.x, B.z) - .1, turning = wind > .1 && !g.swing;
    // hauling: from when you wind with fish on until you have left off for a while
    if (turning && n) { g.haul = true; g.rest = 0; } else if (g.haul && !g.swing && !g.big && (g.rest += dt) > 1.6) { g.haul = false; g.surge = null; g.calm = .6; }
    if (g.haul && !g.swing && !g.big && this.due && this.t > this.due.at && g.y > BIG.near && g.y < bed - 2) this.grab(g);
    if (g.big) { lift &&= !!g.swing; drop = false; if (!g.swing && this.fight(g, wind, lean, dt, bed)) return; }
    else if (g.haul && !g.swing) this.pull(g, n, wind, lean, dt); else g.tension += (.1 + .05 * n - g.tension) * Math.min(1, dt * 4);
    const pace = !turning ? 0 : g.big ? clamp(wind) * WIND * (g.big.dive?.t > 0 ? .25 : .72 - .22 * g.big.power) : clamp(wind) * WIND / (1 + this.load * .10) * (g.surge ? .35 : 1);
    if (drop && !g.swing) { g.run = true; g.dip = 0; g.row = 0; g.haul = false; } if ((lift || turning) && g.run) { g.run = false; this.say('stop'); }
    if (lift && g.swing) return this.aboard();
    if (lift) {
      g.y -= .95 - g.dip; g.dip = .95; g.slack = 0;
      if (g.bite) { this.strike(); this.lifted = this.t; }
      else {
        const how = this.timing(g), jig = how === 'best' || how === 'good' ? BEAT.jig + BEAT.more * (g.row - 1) * (how === 'best' ? 1 : .5) : 0; this.lifted = this.t; this.say('lift', { how, row: g.row });
        for (let i = 0; i < HOOKS && !g.soon; i++) { const k = this.keen(i, .95); if (k && r() < jig * k) g.soon = { i, t: .15 + r() * .35 }; }        // it takes as they flutter back
      }
    } if (turning) { g.dip = 0; g.row = 0; g.soon = null; if (g.bite) this.strike(1); }
    const back = g.dip > 0 ? Math.min(g.dip, .95 / this.beat * dt) : 0; g.dip -= back; if (!g.swing) g.y += back + (g.run ? SINK * dt : 0) - pace * dt + (g.surge && g.haul ? .5 * dt : 0); if (g.y >= bed) { g.y = bed; g.run = false; g.dip = 0; } g.y = Math.max(g.y, .2); g.down = g.y > bed - .05; g.speed = pace;
    // bites: at a feather that is moving among them, and then at its neighbours. They let go again unless you lift
    const since = this.t - this.lifted, alive = g.run ? .5 : since < this.beat * 1.2 ? .4 + .35 * g.row : g.down ? .04 : RULES.still;
    if (g.bite) {
      const b = g.bite; if ((b.t += dt) > BITE.window) { this.say('missed', { n: b.on.length }); g.bite = null; g.row = Math.min(g.row, 1); }
      else for (let i = 0; i < HOOKS; i++) { if (b.on.includes(i)) continue; const k = this.keen(i); if (k && r() < 1 - Math.exp(-BITE.join * k * (.3 + .3 * g.row) * dt)) { b.on.push(i); g.shake = 1; this.say('bite', { n: b.on.length }); } }
    } else if (g.soon) { if ((g.soon.t -= dt) <= 0) { const i = g.soon.i; g.soon = null; if (this.keen(i)) this.nibble(i); } }
    else if (!turning && !g.swing) for (let i = 0; i < HOOKS && !g.bite; i++) { const k = this.keen(i); if (k && r() < 1 - Math.exp(-RULES.take * k * alive * dt)) this.nibble(i); }
    g.shake = Math.max(0, g.shake - dt * .8);
    // a line left hanging lets them off
    g.slack = turning || g.haul || g.run || since < 1.4 ? 0 : g.slack + dt; if (n && g.slack > RULES.slackAfter && r() < RULES.slack * dt * Math.sqrt(n)) this.lose('slack');
    // after time nothing more bites, and a string that nobody winds up comes in by itself
    if (!this.left && !g.haul && !g.swing && !turning && (g.late = (g.late || 0) + dt) > 12) return this.landed();
    if (g.swing) { if ((g.swing.t += dt) > SWING.beat * SWING.most) this.aboard(); return; }
    if (turning && n && g.y <= SWING.from && !(g.big && g.big.power > BIG.spent)) { g.swing = { t: 0 }; g.surge = null; this.say('swing'); } else if (turning && !n && g.y <= .35) this.landed();
  }
  // how keen a shoal is on hook i, if there is nothing on it: 0 if none is there. above: metres it was lower a moment ago
  keen(i, above = 0) { const g = this.rig, deep = g.y + above - GAP * (i + 1); return g.fish[i] || deep < .3 || !this.left ? 0 : this.among(deep)[1]; }
  nibble(i) { this.rig.bite = { t: 0, on: [i] }; this.rig.shake = 1; this.say('bite', { n: 1 }); }
  strike(most = HOOKS) { const g = this.rig, on = g.bite.on.slice(0, most); g.bite = null; g.shake = 1; g.row = Math.max(1, g.row); for (const i of on) g.fish[i] = this.weigh(this.among(g.y + .95 - GAP * (i + 1))[0] || this.shoals[0]); this.say('on', { n: this.on.length, hit: on.length }); }
  lose(why, most = 1) { const g = this.rig, r = this.rand; let gone = 0; while (gone < most) { const on = g.fish.map((w, i) => w && i !== g.big?.i ? i : -1).filter(i => i >= 0); if (!on.length) break; g.fish[on[Math.floor(r() * on.length)]] = 0; gone++; } if (gone) this.say('off', { why, n: gone }); }
  // winding a string up: it surges to one side or the other. Lean against that and ease off, or it tears some free
  pull(g, n, wind, lean, dt) {
    const r = this.rand, P = PULL; if (g.surge) { if ((g.surge.t += dt) > g.surge.for) { g.surge = null; g.calm = P.calm[0] + r() * P.calm[1]; } } else if ((g.calm -= dt) < 0) { g.surge = { t: 0, for: P.surge[0] + r() * P.surge[1], side: r() < .5 ? -1 : 1 }; g.shake = 1; this.say('surge', { side: g.surge.side }); }
    const against = g.surge ? clamp(-lean * g.surge.side) : 0; g.led = against; const to = .10 + .045 * n + clamp(wind) * (.26 + .035 * n) + (g.surge ? (.26 + .045 * n) * (1 - .55 * against) : 0);
    g.tension += (to - g.tension) * Math.min(1, dt * 5); g.strain = g.tension > P.red ? g.strain + dt : Math.max(0, g.strain - dt * 2); if (g.strain > P.grace && r() < P.tear * dt * (1 + n * .15)) { g.strain = 0; this.lose('rip'); }
  }
  // the pollack: it has swallowed one of the mackerel, and goes for the bottom. true once it has broken the line
  grab(g) { const on = g.fish.map((w, i) => w ? i : -1).filter(i => i >= 0), i = on[on.length - 1]; g.big = { i, w: this.due.w, power: 1, dive: null, calm: 0, deep: 0, off: 0 }; g.fish[i] = this.due.w; g.surge = null; g.strain = 0; this.due = null; this.pollack = { w: g.big.w, how: '' }; g.shake = 1; this.say('grab', { w: g.big.w }); }
  fight(g, wind, lean, dt, bed) {
    const F = g.big, r = this.wild;
    if (F.dive) { if ((F.dive.t += dt) > F.dive.for) { F.power = Math.max(.1, F.power - BIG.tire); F.dive = null; F.calm = BIG.rest[0] + r() * BIG.rest[1]; } }
    else if (F.power > BIG.spent && ((F.calm -= dt) < 0 || g.y <= SWING.from)) { F.dive = { t: -BIG.warn, for: BIG.long[0] + r() * BIG.long[1], side: r() < .5 ? -1 : 1 }; g.shake = 1; this.say('dive', { side: F.dive.side }); }
    const hard = F.dive ? clamp(F.dive.t / BIG.build) : 0, against = F.dive ? clamp(-lean * F.dive.side) : 0, was = g.y; g.led = against; if (F.dive) g.y += BIG.dive * (.45 + .55 * F.power) * (1 - .5 * against) * hard * dt;
    const to = .16 + clamp(wind) * (.34 + .14 * F.power) + hard * (.30 + .20 * F.power) * (1 - .45 * against); g.tension += (to - g.tension) * Math.min(1, dt * 5);
    F.off = Math.max(0, bed - g.y); F.deep = F.off < .3 ? F.deep + dt : Math.max(0, F.deep - dt); g.out = Math.max(0, (g.y - was) / dt);
    g.strain = g.tension > PULL.red ? g.strain + dt : Math.max(0, g.strain - dt * 1.5); if (g.strain > BIG.snap) return this.part('snapped'); if (F.deep > BIG.rocks) return this.part('rocks'); return false;
  }
  // the line goes, and the string with it: another has to be tied on
  part(how) { this.pollack.how = how; this.rig = null; this.busy = BIG.rig; this.say('parted', { how }); return true; }
  // or give it slack, and it opens its mouth. That one mackerel is gone, and the rest are still yours
  free() { const g = this.rig, F = g?.big; if (!F || g.swing) return false; g.fish[F.i] = 0; g.big = null; g.strain = 0; g.calm = .8; g.rest = 0; g.shake = .6; this.pollack.how = 'freed'; this.say('freed'); return true; }
  // at the surface: swung in over the rail, all of them if it is timed right, and fewer if not
  aboard() {
    const g = this.rig, k = g.swing.t / SWING.beat, off = Math.abs(k - Math.max(1, Math.round(k))) * SWING.beat, late = k >= SWING.most, n = this.on.length, lost = Math.min(n - 1, late ? 1 : off < SWING.good ? 0 : off < SWING.fair ? 1 : 2);
    if (lost > 0) this.lose('rail', lost); else if (!late && off < SWING.good) this.say('clean'); this.landed(lost);
  }
  // how far the ring has closed for swinging them in: 1 is the moment
  get swinging() { const w = this.rig?.swing; if (!w) return null; const k = w.t / SWING.beat; return k < 1.3 ? k : (k - .3) % 1 + .3; }
  landed(lost = 0) {
    const list = this.on; this.bag.push(...list); this.best = Math.max(this.best, ...list, 0); const big = this.rig.big?.w || 0; if (big) this.pollack.how = 'landed'; this.rig = null; this.busy = .5 + .3 * list.length + (big ? 1 : 0);
    const full = list.length === HOOKS; if (full) { this.full++; if (this.left) this.left += RULES.bonus; } this.say('landed', { list, full, lost, big });
  }
}
