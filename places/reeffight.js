// A hooked pollack, from the boat. It dives for the rocks it came from: get it up off them, then stop winding and lean each time it goes down.
// Now and then it runs across instead. No three.js.
import { clamp, smooth, wrap } from '../js/strait.js'; import { STEADY, WIND, effort, heeding, holds, loosen, needle, pushing, sideways, slips, strips, spent, squeeze, steadied, swayed, tires, throwing, wears, widened } from '../js/reel.js';
import { swum } from '../js/swimming.js'; import { clearOf, rockOff } from './martins.js'; import { TIP } from './reef.js';

export const LINE = { limit: 24, clutch: 8, slip: .42, stiff: 9, net: 3.1, tired: .2, rocks: 4, warn: .8, near: .55 };       // lb, metres and seconds
const COMES = [.06, .3, .3, 7, .9], FRONT = .8;        // of the line that is out, how much at the least is outwards
const KIND = { pull: 11.4, dives: .84, tire: .2, run: [1.5, 1.3], rest: [1.4, 1.2] };
export class ReefFight {
  constructor(fish, reef) {
    const r = this.rand = reef.rand; Object.assign(this, { fish, reef, kind: KIND, t: 0, since: 0, tension: 5, stamina: 1, lean: 0, mood: 'rest', left: 1.8 + r() * .5, warn: 0, side: 0, heed: 0, effort: .55, steady: .4, push: 0, loose: 0, led: 0, result: null, events: [], giving: false, strain: 0, slack: 0, wrong: 0, low: 0, vx: 0, vy: 0, vz: 0, want: 0 });
    this.pull = this.kind.pull * fish.w ** .5; this.gives = clamp((COMES[3] / fish.w) ** COMES[4], .35, 2); this.hookedAt = this.line = this.dist;
  }
  get from() { const u = this.reef.you; return { x: u.x, y: -1.6, z: u.z - TIP }; }       // the tip of the rod; down is +
  get dist() { const p = this.from, f = this.fish; return Math.hypot(f.x - p.x, f.y - p.y, f.z - p.z); }
  get out() { const p = this.from, f = this.fish; return Math.hypot(f.x - p.x, f.z - p.z); }
  get off() { return Math.max(0, this.reef.depth(this.fish.x, this.fish.z) - this.fish.y - .25); }       // metres off the rocks
  get canNet() { return !this.result && this.dist < LINE.net && this.stamina < LINE.tired; }
  // 0..1 for the needle, and where its green ends. Winding while it goes squeezes the green at once, and the line parts only with the needle well in the red
  get used() { return Math.max(this.wrong / this.patience, this.strain / .9); }
  get gauge() { return needle(this.tension / LINE.limit, this.loose, this.used, this.effort); }
  get safe() { return widened(squeeze(this.used), this.heed, this.steady); }
  get patience() { return clamp(2.2 - this.fish.w * .07, 1.15, 1.95) * (this.grip || 1); }       // seconds of it that the line will stand
  say(type, o = {}) { const f = this.fish; this.events.push({ type, kind: f.kind, w: f.w, x: f.x, z: f.z, ...o }); }
  pick() {
    const f = this.fish, r = this.rand, K = this.kind, p = this.from; this.since = 0;
    if (this.mood !== 'rest' || this.stamina < .1) { this.mood = 'rest'; this.side = 0; this.left = K.rest[0] + r() * K.rest[1] + (1 - this.stamina) * .8; return; }
    if (this.next === undefined) this.next = 0; this.straight = !sideways(this); const dives = !this.straight && r() < K.dives; this.mood = dives ? 'dive' : 'run'; this.side = this.straight ? 0 : r() < .5 ? -1 : 1; this.warn = LINE.warn; this.left = K.run[0] + r() * K.run[1] + LINE.warn;
    this.want = Math.atan2(f.z - p.z, f.x - p.x) + this.side * (dives ? .5 : 1.1); this.say(this.mood);
  }
  update(dt, wind = 0) { for (let n = Math.ceil(dt / .02), i = 0; i < n && !this.result; i++) this.step(dt / n, clamp(wind, 0, 2.4)); }
  step(dt, wind) {
    const f = this.fish, r = this.rand, P = LINE, p = this.from, K = this.kind, { x: x0, y: y0, z: z0 } = f; this.t += dt; this.since += dt; this.effort = effort(this.effort, wind, STEADY.pollack, dt); this.push = pushing(this.effort); this.loose = loosen(this.loose, this.effort, dt); this.steady = steadied(this.steady, this.effort, dt); this.warn = Math.max(0, this.warn - dt); if ((this.left -= dt) < 0) this.pick();
    let ux = f.x - p.x, uy = f.y - p.y, uz = f.z - p.z; const d = Math.hypot(ux, uy, uz) || .01; ux /= d; uy /= d; uz /= d; const load = Math.max(0, (d - this.line) * P.stiff); this.tension += (load - this.tension) * Math.min(1, dt * 14);
    this.giving = load > P.clutch; if (this.giving) this.line += (load - P.clutch) * P.slip * dt; this.line = clamp(this.line - wind * dt, .5, d + .4);
    if (this.straight && this.mood === 'run') this.want = Math.atan2(uz, ux);
    // leaning away from where it is going turns it, slows the dive and tires it
    const off = this.warn > 0, busy = this.mood !== 'rest' && !off; this.led = busy && this.side ? clamp(-this.lean * Math.sign(this.right) * clamp(this.tension / 5), -1, 1) : 0;
    this.heed = heeding(this.heed, busy && this.side ? -Math.sign(this.right) : 0, this.lean, this.since - P.warn, dt); this.stamina = swayed(this.stamina, this.heed, dt); { const k = throwing(this.heed, smooth(3, 22, f.w), dt); if (k && r() < k / (this.grip || 1)) return this.finish('threw'); }
    const go = (busy ? (.35 + .7 * this.stamina) * (1 - .42 * Math.max(0, this.led)) : .1 + .12 * this.stamina) * this.pull, dive = this.mood === 'dive' && busy, down = dive ? .92 : busy ? .1 : .25, flat = Math.sqrt(1 - down * down), drag = 5.5 + f.w * .16;
    const across = this.lean * clamp(this.tension / 5) * 3, ax = (Math.cos(this.want) * go * flat - ux * this.tension + -uz * across) / drag, az = (Math.sin(this.want) * go * flat - uz * this.tension + ux * across) / drag, ay = (go * down - uy * this.tension) / drag;
    const cap = Math.min(1, 3 / (Math.hypot(ax, ay, az) || 1)), k = Math.min(1, dt * 5); this.vx += (ax * cap - this.vx) * k; this.vy += (ay * cap - this.vy) * k; this.vz += (az * cap - this.vz) * k; [f.x, f.z] = clearOf(f.x + this.vx * dt, f.z + this.vz * dt, .3, p, Math.hypot(this.vx, this.vz) * dt); f.y = clamp(f.y + this.vy * dt, .15, Math.max(.3, this.reef.depth(f.x, f.z) - .25));
    const takes = this.takes = this.gentle || d < P.net + 1.5 ? 0 : strips('pollack', f.w, busy, this.stamina, this.heed); if (takes) { this.giving = true; this.line = Math.max(this.line, d - P.clutch / P.stiff); }
    { const most = takes ? d + takes * dt : holds(d, wind, this.stamina, dt, P.net * .8, this.heed), dy = f.y - p.y, h = Math.hypot(f.x - p.x, f.z - p.z); if (Math.hypot(h, dy) > most) { if (dy > most) f.y = p.y + most; const k = Math.sqrt(Math.max(0, most * most - (f.y - p.y) ** 2)) / (h || 1); if (k < 1) [f.x, f.z] = clearOf(p.x + (f.x - p.x) * k, p.z + (f.z - p.z) * k, .3, p, .02); } f.z = Math.min(f.z, p.z + TIP - 1.35); }        // wound, it only comes in, unless it is big and running hard
    // nor quickly, while it has strength left: how fast, m/s, by how much of that is gone, by whether you are turning it, and slower the bigger it is
    { const D = this.dist, least = takes ? d + takes * dt : d - (COMES[0] + COMES[1] * (1 - this.stamina) + COMES[2] * Math.max(0, this.heed)) * this.gives * dt; if (wind >= WIND && this.stamina > P.tired && D < least) { const k = least / (D || 1); [f.x, f.z] = clearOf(p.x + (f.x - p.x) * k, p.z + (f.z - p.z) * k, .3, p, .02); f.y = Math.min(Math.max(.3, this.reef.depth(f.x, f.z) - .25), p.y + (f.y - p.y) * k); } }
    // and it stays out in front, however hard it dives: never in under the boat on a long line, where the feet you are told would all be downwards
    { const D = this.dist, dx = f.x - p.x, dz = f.z - p.z, h = Math.hypot(dx, dz), least = D * FRONT; if (D > P.net && h < least) { const [x, z] = h > .5 ? [dx / h, dz / h] : [0, -1]; [f.x, f.z] = clearOf(p.x + x * least, p.z + z * least, .3, p, .05); f.y = Math.min(f.y, p.y + Math.sqrt(D * D - least * least)); } }
    swum(f, x0, y0, z0, dt, (x, z) => rockOff(x, z).d > .2); f.speed = Math.hypot(this.vx, this.vz, this.vy); const face = this.mood === 'rest' ? Math.atan2(-uz, -ux) : this.want; f.turn = wrap(face - f.h); f.h = wrap(f.h + clamp(f.turn, -4 * dt, 4 * dt));
    this.stamina = Math.max(0, this.stamina - dt * tires(this.steady) * K.tire * (.006 + .062 * Math.min(1.4, this.tension / 10) * (1 + .9 * Math.max(0, this.led)) / Math.max(1, f.w / 4.5) ** .7));
    this.stamina = spent(this.stamina, d, P.net, wind, dt); const warned = this.since > P.warn + .3; this.strain = this.tension > P.limit * .82 ? this.strain + dt : Math.max(0, this.strain - dt); if (this.strain > .9) return this.finish('snapped');
    this.wrong = this.push && busy && this.tension > P.clutch * .92 && warned ? this.wrong + dt * this.push * wears(this.heed) : Math.max(0, this.wrong - dt * 2); if (this.wrong > this.patience) return this.finish('snapped');
    if (slips(this, dt, this.grip || 1)) return this.finish('slack');
    this.low = this.off < .1 && this.t > 1.2 ? this.low + dt * (this.led > .3 ? .5 : 1) : Math.max(0, this.low - dt); if (this.low > P.rocks) return this.finish('rocks');
  }
  // which way across the screen it is going: + is to your right
  get right() { const f = this.fish, p = this.from, d = this.out || 1; return Math.cos(this.want) * -(f.z - p.z) / d + Math.sin(this.want) * (f.x - p.x) / d; }
  finish(why) { this.result = why; this.tension = 0; this.giving = false; this.say('over', { why }); }
  net() { if (!this.canNet) return false; this.finish('netted'); return true; }
}
