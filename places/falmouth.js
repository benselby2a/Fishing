// Off Falmouth: bluefin tuna, from a boat. The rules only, no three.js. The boat is where you are: things are placed around it, in metres, +x to starboard,
// +z astern. First find them: steer for the birds. Then the fight: your strength against its, with the brake on the reel between you.
import { clamp, lerp, mulberry, smooth, wrap } from '../js/strait.js';

export const LOOK = [0, -.13, [0, 3.95, -5]];          // from the wheelhouse roof, looking ahead
export const TIMES = ['dawn', 'midday', 'evening'], EYE = 1.68, DECK = .85, YOU = { x: 0, z: 0, yaw: Math.PI };
export const TUNA = { limit: 82, spool: 620, drag: [6, 52], start: 24, late: 540, reach: 5, tired: .1 };        // lb, metres, seconds
export const lengthOf = w => .305 * Math.cbrt(w);           // metres: 400 lb is about 2.25
const TROLL = 3.1;
export class Falmouth {
  constructor(seed = 1, { fish = 0 } = {}) {        // fish: the weight of the one that takes, when everybody is to have the same
    this.rand = mulberry(seed); this.set = fish; this.seed = seed; Object.assign(this, { t: 0, state: 'look', heading: 0, turn: 0, events: [], fight: null, looked: 0, result: null }); this.pods = [0, 1, 2].map(i => this.pod({}, i));
  }
  say(type, o = {}) { this.events.push({ type, ...o }); }
  // a pod of tuna on a ball of bait, with gannets over it. ahead of the boat is -z
  pod(p, i) { const r = this.rand, a = (i - 1) * .75 + (r() - .5) * .5, d = 70 + r() * 80; return Object.assign(p, { x: Math.sin(a) * d, z: -Math.cos(a) * d, r: 11 + r() * 5, up: 1, next: 14 + r() * 20, way: r() * 6.28, big: r() }); }
  // the bearing of the best pod from where the boat points: + is to the right, looking forward
  get birds() { const p = this.pods.filter(p => p.up && p.z < -4).sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))[0]; return p ? { a: Math.atan2(p.x, -p.z), d: Math.hypot(p.x, p.z), p } : null; }
  // helm: -1..1. For the fight: lift, wind (true while held), drag (lb), chase (true on the frame you call for it). wind may also be a number: 1 is a steady turn
  update(dt, o = {}) {
    dt = Math.min(dt, .1); if (!(dt > 0) || this.result) return; this.t += dt; const r = this.rand;
    if (this.state === 'look') {
      this.looked += dt; this.turn += (clamp(o.helm || 0, -1, 1) * .24 - this.turn) * Math.min(1, dt * 1.6); const a = this.turn * dt; this.heading = wrap(this.heading + a); const c = Math.cos(a), s = Math.sin(a);
      for (const p of this.pods) { const x = p.x * c + p.z * s, z = -p.x * s + p.z * c; p.x = x + Math.cos(p.way) * .5 * dt; p.z = z + (TROLL * 2.4 + Math.sin(p.way) * .5) * dt; if ((p.next -= dt) < 0) { p.up = p.up ? 0 : 1; p.next = p.up ? 22 + r() * 24 : 3 + r() * 4; } if (p.z > 95 || Math.hypot(p.x, p.z) > 260) this.pod(p, Math.floor(r() * 3)); }
      // the lures run thirty to fifty metres astern
      for (const p of this.pods) { const d = Math.hypot(p.x, p.z - 40), k = (1 - smooth(.6, 1.35, d / p.r)) * (p.up ? 1 : .45); if (k && r() < k * .75 * dt) return this.hookup(p); }
      return;
    }
    if (this.state === 'fight') { const F = this.fight; F.update(dt, o); this.events.push(...F.events.splice(0)); if (F.result) { this.state = 'done'; this.result = F.result; } }
  }
  hookup(p) { const r = this.rand, w = this.set || Math.round(190 + 620 * r() ** 1.7 + p.big * 60); this.state = 'fight'; this.fight = new TunaFight(w, this.set ? mulberry(this.seed + 1) : r); this.say('hookup', { w }); }
}

export class TunaFight {
  constructor(w, rand) {
    Object.assign(this, { w, rand, t: 0, out: 62, deep: 3, bearing: 0, fresh: 1, you: 1, drag: TUNA.start, tension: 20, rod: .3, gain: 0, mood: 'run', left: 9, surge: 1.4, chases: 3, chasing: 0, result: null, events: [], strain: 0, slack: 0, giving: 0, ring: 0, heat: 0 });
    this.power = 26 + w * .034; this.say('run');
  }
  say(type, o = {}) { this.events.push({ type, ...o }); }
  // run: away, hard. deep: straight down, sulking. toward: it turns and comes at you. circle: beaten, going round under the boat
  pick(as) {
    const r = this.rand, F = this.fresh; this.surge = 1; if (F < .34 && this.out < 60) { this.mood = 'circle'; this.left = 99; this.say('circle'); return; }
    const last = this.mood, q = r(); this.mood = as ? as : last === 'run' ? (q < .3 && this.out > 60 ? 'toward' : 'deep') : q < .12 + .5 * F ? 'run' : q < .8 ? 'deep' : this.out > 50 ? 'toward' : 'deep';
    this.left = this.mood === 'run' ? 2.5 + r() * 6 * (.15 + F) : this.mood === 'toward' ? 2.5 + r() * 2.5 : 8 + r() * 8; if (this.mood === 'run') { this.surge = 1.35 + r() * .25; } if (this.mood !== last) this.say(this.mood); this.veer = (r() - .5) * .1;
  }
  get canLead() { return !this.result && this.out <= TUNA.reach + .2 && this.fresh < TUNA.tired + .12; }
  update(dt, { lift = false, wind = false, drag = this.drag, chase = false } = {}) {
    if (this.result) return; const T = TUNA, r = this.rand; this.t += dt; this.drag = clamp(drag, ...T.drag); if ((this.left -= dt) < 0) this.pick(); if (this.out < 16 && this.fresh > .3 && this.mood === 'deep') { this.pick('run'); this.say('boat'); } this.surge += (1 - this.surge) * Math.min(1, dt * .8);
    if (chase && this.chases && !this.chasing) { this.chases--; this.chasing = 10; this.say('chase'); } this.chasing = Math.max(0, this.chasing - dt);
    // what it pulls, in pounds on the line
    const f = this.fresh, round = this.mood === 'circle' ? Math.sin(this.ring += dt * (.75 + .25 * f)) : 0, pull = this.power * (this.mood === 'run' ? .62 + .62 * f : this.mood === 'deep' ? .34 + .36 * f : this.mood === 'circle' ? .34 + .22 * f + .20 * round : 0) * this.surge; this.round = round;
    const heat = 1 + .25 * smooth(150, 500, this.out), hold = this.drag * heat; let gone = 0;          // the more line there is in the water, the heavier it all is
    // the rod: lifted against the fish it gains nothing until you drop it again and wind down on to it
    const strong = .35 + .65 * smooth(0, .35, this.you), heave = lift ? 16 * strong : 0; this.rod = clamp(this.rod + (lift ? (hold > pull * .9 ? .62 * strong : .12) : -.85) * dt); const lifting = lift && this.rod < 1;
    let load = pull + (lifting ? heave : lift ? heave * .5 : 0); if (load > hold) { gone = Math.min(13, (load - hold) * (this.mood === 'run' ? .42 : .2)); load = hold + Math.min(9, (load - hold) * .22); }
    if (this.mood === 'toward') { gone = -3.2; load = 4; }
    const dropping = !lift && this.rod > .02, crank = wind ? Math.min(1.25, +wind) * (this.mood === 'toward' ? 4.4 : dropping ? (5.4 - this.w * .0018) * (.55 + .45 * strong) : pull < hold * .8 ? .5 + 2.2 * smooth(.3, .05, f) : 0) : 0, chased = this.chasing ? 2.4 : 0;
    if (this.mood === 'toward') { this.loose = clamp((this.loose || 0) + (3.2 + chased - crank) * dt, 0, 14); if (this.loose < .3) load = 14; this.out += (gone - chased) * dt; }
    else { this.loose = Math.max(0, (this.loose || 0) - 6 * dt); this.out += (gone - chased - crank * (gone ? .4 : 1)) * dt; }
    this.giving = Math.max(0, gone); this.crank = crank; this.out = Math.max(this.out, 3); this.tension += (load - this.tension) * Math.min(1, dt * 6);
    this.deep += ((this.mood === 'run' ? 4 + .1 * this.out : this.mood === 'toward' ? 5 : this.mood === 'circle' ? Math.min(this.out * .85, 30) : Math.min(this.out * .7, 55)) - this.deep) * dt * .4; this.bearing = clamp(this.bearing + ((this.veer || 0) + .10 * round) * dt * (this.mood === 'circle' ? 1.6 : 1), -.75, .75);
    // it wears itself out against the brake; you wear out by hauling, and get your breath by letting the harness take it
    this.fresh = Math.max(0, f - dt * (this.tension / 30) ** 1.15 * (this.mood === 'run' ? 1.35 : 1) * (this.mood === 'circle' && round < 0 && lift ? 1.5 : 1) * 5 / (this.w + 230)); if (this.tension < 12 && this.mood !== 'toward') this.fresh = Math.min(1, this.fresh + dt * .006);
    this.you = clamp(this.you + dt * (lift ? -.022 - .0009 * Math.max(0, this.tension - 20) : wind && crank ? -.004 : .046));
    if (this.you <= 0 && !this.spent) { this.spent = true; this.say('spent'); } if (this.you > .3) this.spent = false;
    this.strain = this.tension > T.limit * .72 ? this.strain + dt * (this.tension > T.limit * .85 ? 2 : 1) : Math.max(0, this.strain - dt); if (this.strain > 2.6) return this.end('snapped');
    this.slack = this.loose > 7 ? this.slack + dt : Math.max(0, this.slack - dt); if (this.slack > 1.4 && r() < .45 * dt) return this.end('slack');
    if (this.out > T.spool) return this.end('spooled'); if (this.t > T.late) return this.end('late');         // the skipper cuts it off to spare the fish
  }
  // the crew takes the leader: it is measured in the water, tagged, and let go
  lead() { if (!this.canLead) return false; this.end('released'); return true; }
  end(why) { this.result = why; this.say('over', { why }); }
}
