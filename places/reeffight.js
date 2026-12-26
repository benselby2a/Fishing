// A hooked pollack or bass, from the boat. A pollack dives for the rocks it came from: get it up off them, then stop winding and lean each time it goes down.
// A bass runs across instead, and thrashes on the top. No three.js.
import { clamp, wrap } from '../js/strait.js';
import { TIP } from './reef.js';

export const LINE = { limit: 24, clutch: 8, slip: .42, stiff: 9, net: 3.1, tired: .2, rocks: 2, warn: .8, near: .55 };       // lb, metres and seconds
const KIND = { pollack: { pull: 12, dives: .84, tire: 1.0, run: [1.5, 1.3], rest: [1.4, 1.2] }, bass: { pull: 8.8, dives: .12, tire: 1.05, run: [1.3, 1.2], rest: [1.2, 1.3] } };
export class ReefFight {
  constructor(fish, reef) {
    const r = this.rand = reef.rand; Object.assign(this, { fish, reef, kind: KIND[fish.kind], t: 0, since: 0, tension: 5, stamina: 1, lean: 0, mood: 'rest', left: 1.8 + r() * .5, warn: 0, side: 0, led: 0, result: null, events: [], giving: false, strain: 0, slack: 0, wrong: 0, low: 0, vx: 0, vy: 0, vz: 0, want: 0 });
    this.pull = this.kind.pull * fish.w ** .5; this.line = this.dist;
  }
  get from() { const u = this.reef.you; return { x: u.x, y: -1.6, z: u.z - TIP }; }       // the tip of the rod; down is +
  get dist() { const p = this.from, f = this.fish; return Math.hypot(f.x - p.x, f.y - p.y, f.z - p.z); }
  get out() { const p = this.from, f = this.fish; return Math.hypot(f.x - p.x, f.z - p.z); }
  get off() { return Math.max(0, this.reef.depth(this.fish.x, this.fish.z) - this.fish.y - .25); }       // metres off the rocks
  get canNet() { return !this.result && this.dist < LINE.net && this.stamina < LINE.tired; }
  // 0..1 for the gauge. Winding while it goes shows here at once, and the line parts only at the top: never out of the green
  get gauge() { return Math.max(this.tension / LINE.limit, this.wrong > 0 ? .5 + .5 * this.wrong / this.patience : 0); }
  get patience() { return clamp(2.5 - this.fish.w * .08, 1.3, 2.2); }       // seconds of it that the line will stand
  say(type, o = {}) { const f = this.fish; this.events.push({ type, kind: f.kind, w: f.w, x: f.x, z: f.z, ...o }); }
  pick() {
    const f = this.fish, r = this.rand, K = this.kind, p = this.from; this.since = 0;
    if (this.mood !== 'rest' || this.stamina < .1) { this.mood = 'rest'; this.side = 0; this.left = K.rest[0] + r() * K.rest[1] + (1 - this.stamina) * .8; return; }
    if (this.next === undefined) this.next = 0; const dives = r() < K.dives; this.mood = dives ? 'dive' : f.kind === 'bass' && f.y < 2.5 && r() < .5 ? 'thrash' : 'run'; this.side = r() < .5 ? -1 : 1; this.warn = LINE.warn; this.left = K.run[0] + r() * K.run[1] + LINE.warn; if (this.mood === 'thrash') { this.side = 0; this.left = 1.5; this.warn = 0; }
    this.want = Math.atan2(f.z - p.z, f.x - p.x) + this.side * (dives ? .5 : 1.1); this.say(this.mood);
  }
  update(dt, wind = 0) { for (let n = Math.ceil(dt / .02), i = 0; i < n && !this.result; i++) this.step(dt / n, clamp(wind, 0, 1.6)); }
  step(dt, wind) {
    const f = this.fish, r = this.rand, P = LINE, p = this.from, K = this.kind; this.t += dt; this.since += dt; this.warn = Math.max(0, this.warn - dt); if ((this.left -= dt) < 0) this.pick();
    let ux = f.x - p.x, uy = f.y - p.y, uz = f.z - p.z; const d = Math.hypot(ux, uy, uz) || .01; ux /= d; uy /= d; uz /= d; const load = Math.max(0, (d - this.line) * P.stiff); this.tension += (load - this.tension) * Math.min(1, dt * 14);
    this.giving = load > P.clutch; if (this.giving) this.line += (load - P.clutch) * P.slip * dt; this.line = clamp(this.line - wind * dt, .5, d + .4);
    // leaning away from where it is going turns it, slows the dive and tires it
    const off = this.warn > 0, busy = this.mood !== 'rest' && !off; this.led = busy && this.side ? clamp(-this.lean * Math.sign(this.right) * clamp(this.tension / 5), -1, 1) : 0;
    const go = (busy ? (.35 + .7 * this.stamina) * (1 - .42 * Math.max(0, this.led)) : .1 + .12 * this.stamina) * this.pull, dive = this.mood === 'dive' && busy, down = dive ? .92 : busy ? .1 : .25, flat = Math.sqrt(1 - down * down), drag = 5.5 + f.w * .16;
    const across = this.lean * clamp(this.tension / 5) * 3, ax = (Math.cos(this.want) * go * flat - ux * this.tension + -uz * across) / drag, az = (Math.sin(this.want) * go * flat - uz * this.tension + ux * across) / drag, ay = (go * down - uy * this.tension) / drag;
    const cap = Math.min(1, 3 / (Math.hypot(ax, ay, az) || 1)), k = Math.min(1, dt * 5); this.vx += (ax * cap - this.vx) * k; this.vy += (ay * cap - this.vy) * k; this.vz += (az * cap - this.vz) * k; f.x += this.vx * dt; f.z += this.vz * dt; f.y = clamp(f.y + this.vy * dt, this.mood === 'thrash' ? .05 : .15, Math.max(.3, this.reef.depth(f.x, f.z) - .25)); if (this.mood === 'thrash') f.y += (.1 - f.y) * Math.min(1, dt * 3);
    f.speed = Math.hypot(this.vx, this.vz, this.vy); const face = this.mood === 'rest' ? Math.atan2(-uz, -ux) : this.want; f.turn = wrap(face - f.h); f.h = wrap(f.h + clamp(f.turn, -4 * dt, 4 * dt));
    this.stamina = Math.max(0, this.stamina - dt * K.tire * (.006 + .062 * Math.min(1.4, this.tension / 10) * (1 + .9 * Math.max(0, this.led)) / Math.max(1, f.w / 4.5) ** .7));
    const warned = this.since > P.warn + .3; this.strain = this.tension > P.limit * .82 ? this.strain + dt : Math.max(0, this.strain - dt); if (this.strain > .9) return this.finish('snapped');
    this.wrong = wind > .4 && busy && (this.tension > P.clutch * .92 || this.mood === 'thrash') && warned ? this.wrong + dt : Math.max(0, this.wrong - dt * 2); if (this.wrong > this.patience) return this.finish(this.mood === 'thrash' ? 'threw' : 'snapped');
    this.slack = this.tension < .8 ? this.slack + dt : 0; if (this.slack > 2.6 && r() < .4 * dt) return this.finish('slack');
    this.low = this.off < .1 && this.t > 1.2 ? this.low + dt * (this.led > .3 ? .5 : 1) : Math.max(0, this.low - dt); if (this.low > P.rocks) return this.finish('rocks');
  }
  // which way across the screen it is going: + is to your right
  get right() { const f = this.fish, p = this.from, d = this.out || 1; return Math.cos(this.want) * -(f.z - p.z) / d + Math.sin(this.want) * (f.x - p.x) / d; }
  finish(why) { this.result = why; this.tension = 0; this.giving = false; this.say('over', { why }); }
  net() { if (!this.canNet) return false; this.finish('netted'); return true; }
}
