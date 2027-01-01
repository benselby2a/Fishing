// A fish swims: wherever the rules put it, and whatever pulls or pushes it, it gets there through the water and never jumps. No three.js.
import { clamp, lerp, smooth, wrap } from './strait.js';

// fast: metres a second that a hooked fish can go; rise: up or down; lost: one not yet hooked that is further off than this has come from somewhere else; deep: it is then seen to come up from this much further down; gone: seconds unseen before the same goes for it
const SWIMS = { fast: 3.4, rise: 2.6, lost: 2.6, deep: 1.2, gone: .4 };
// how one moves that is seen. tight: the smallest circle it turns in, in lengths; spin: radians a second at the most; round: how fast it swims as it turns, m/s, and more for each metre of it; dash: its best; keen: how closely it keeps to the rules, a second
// weave: on the line it swims to and fro in a figure of eight, this wide each way, in metres, and more for each metre of it; beat: how quickly, radians a second
const MOVES = { tight: .42, spin: 4, round: [.4, .35], dash: 4.4, keen: 3.2, weave: [.22, .38], beat: 1.25 };

// in the rules, at the end of each step of a fight: f was at x, y, z. free(x, z): whether there is water there
export function swum(f, x, y, z, dt, free) {
  const dx = f.x - x, dy = f.y - y, dz = f.z - z, k = Math.min(1, SWIMS.fast * dt / (Math.hypot(dx, dz) || 1e-9), SWIMS.rise * dt / (Math.abs(dy) || 1e-9));
  if (k === 1) return; f.x = x + dx * k; f.y = y + dy * k; f.z = z + dz * k; if (free && !free(f.x, f.z) && free(x, z)) { f.x = x; f.z = z; }
}

// on the screen, one for each fish drawn: gives where it is seen to be, { x, y, z, h, speed, turn }. It only ever swims forwards, and turns by going round in a curve: it never spins where it is, slides or goes backwards
// t: now, in seconds. len: its length. on: null, or for one on the line { from: { x, z }, where the line comes from; go: 0 to 1, how much fight is left in it; room(x, z): metres of clear water there }
export function createSwimmer() {
  const at = { x: 0, y: 0, z: 0, h: 0, speed: 0, turn: 0, away: 0 }; let u = 0, vy = 0, last = -99, px = 0, pz = 0, ux = 0, uz = 0, phase = 0, wide = 0, curl = 0, hx = 0, hz = 0;
  return { at, follow(f, dt, t, len = .6, on = null) {
    const off = Math.hypot(f.x - at.x, f.z - at.z), new_ = last < 0, M = MOVES;
    if (new_ || off > (on ? 6 : SWIMS.lost) || !on && (t - last > SWIMS.gone || t < last)) { Object.assign(at, { x: f.x, y: f.y + (new_ && on ? 0 : SWIMS.deep), z: f.z, h: f.h }); px = f.x; pz = f.z; ux = uz = vy = wide = hx = hz = 0; u = f.speed || 0; phase = Math.PI / 2; } last = t; if (!(dt > 0)) return at;
    { const k = Math.min(1, dt * 10), jump = Math.hypot(f.x - px, f.z - pz) > 5 * dt ? 0 : 1 / dt; ux += ((f.x - px) * jump - ux) * k; uz += ((f.z - pz) * jump - uz) * k; px = f.x; pz = f.z; }
    // across the line, and along it
    let cx = 0, cz = 0; if (on) { const d = Math.hypot(f.x - on.from.x, f.z - on.from.z) || 1; cx = (f.x - on.from.x) / d; cz = (f.z - on.from.z) / d; }
    const room = on?.room ? clamp(on.room(f.x, f.z) - .5, 0, 9) : 9, to = on ? Math.min(room, (M.weave[0] + M.weave[1] * len) * clamp(on.go * 1.6) * (1 - .6 * smooth(.8, 2.4, Math.hypot(ux, uz)))) : 0; wide += (to - wide) * Math.min(1, dt * 2);
    for (let n = Math.ceil(dt / .017), i = 0, s = dt / n; i < n; i++) {
      phase += s * M.beat; const a = Math.sin(phase) * wide, b = Math.sin(phase * 2) * wide * .5, da = Math.cos(phase) * wide * M.beat, db = Math.cos(phase * 2) * wide * M.beat;
      const ex = f.x - cz * a + cx * b - at.x, ez = f.z + cx * a + cz * b - at.z, gap = Math.hypot(ex, ez), vx = ux - cz * da + cx * db + ex * M.keen, vz = uz + cx * da + cz * db + ez * M.keen, v = Math.min(Math.hypot(vx, vz), Math.hypot(ux, uz) + wide * 2 + Math.sqrt(9 * gap));
      const idle = !on && gap < .22 && Math.hypot(ux, uz) < .16, err = wrap((idle ? f.h : Math.atan2(vz, vx)) - at.h), sharp = Math.abs(err) > .5, round = M.round[0] + M.round[1] * len;
      const want = idle ? Math.min(v, .12) * Math.max(0, Math.cos(err)) : Math.min(M.dash, Math.max(v * Math.max(0, Math.cos(err)), sharp ? round : 0)); u += clamp(want - u, -7 * s, 7 * s);
      const most = idle ? .25 : Math.min(M.spin, u / (M.tight * len)), w = clamp(err * 5, -most, most); curl = clamp(curl + (w - curl) * Math.min(1, s * 12), -most, most); at.h = wrap(at.h + curl * s);
      // hauled along by the line as well, once it has got that far behind, or is up against something
      const near = on?.room ? on.room(at.x, at.z) : 9, haul = Math.min(gap * 3, smooth(.5, 1.6, gap) * 1.7 + 1.3 * smooth(.6, .2, near)) / (gap || 1), q = Math.min(1, s * 6); hx += (ex * haul - hx) * q; hz += (ez * haul - hz) * q;
      { const c = Math.cos(at.h), n = Math.sin(at.h), over = -(hx * c + hz * n) - .6 * u; if (over > 0) { hx += c * over; hz += n * over; } }       // but never so hard that it stops, or goes tail first
      const mx = Math.cos(at.h) * u + hx, mz = Math.sin(at.h) * u + hz, k = Math.min(1, M.dash / (Math.hypot(mx, mz) || 1)) * s;
      at.x += mx * k; at.z += mz * k;
      vy += (150 * (f.y - at.y) - 24 * vy) * s; vy = clamp(vy, -SWIMS.rise, SWIMS.rise); at.y += vy * s;
    }
    at.speed = Math.max(u, on ? .5 * (f.speed || 0) : 0); at.turn = clamp(curl * .5, -1.5, 1.5); at.away = on ? u * (Math.cos(at.h) * cx + Math.sin(at.h) * cz) : 0; return at;
  } };
}
// what that does to the rod and the line: bent a little further each time it turns away from you, and a little slack as it comes back
export const tugOf = (at, tension) => ({ bend: clamp(at.away, -.6, 1.2) * .09, slack: clamp(-at.away - .3) * .22 * (1 - clamp(tension)) });

// how deep a hooked fish is drawn, metres. Near the top, or the line, running down to its mouth, would go in far short of it and it would look half as far off as it is. tip: how high the rod's tip is;
// real: how deep it is; y: how deep it would be drawn; hides: in deep water, how far down one can no longer be seen. That one comes up into sight from where it is
export const shownAt = (y, real, tip, hides) => lerp(Math.min(y, .2 * clamp(tip, .5, 2)), y, hides ? smooth(.45 * hides, .95 * hides, real) : 0);
// how far out a lure or a fish is said to be: the whole cast where it lands, and nothing where it is lifted out. The same sum for both, so that the number doesn't jump when one takes the other
// far: metres from where the cast is measured; home: how near a lure comes before it is lifted out; cast: how long the cast was
export function outBy(far, home, cast) { const x = Math.max(0, far - home); return x + home * clamp(x / Math.max(1, cast - home)) ** 2; }
// one on the line, by the sum above, but never much less than it looks from the rod's tip, gap metres off
export const fishBy = (far, gap, home, cast) => Math.max(outBy(far, home, cast), gap * .8);

// a lost one goes off and down, rather than hanging where the hook came out
export function swimsOff(f, from, dt) { const away = Math.atan2(f.z - from.z, f.x - from.x); f.h = wrap(f.h + clamp(wrap(away - f.h), -4 * dt, 4 * dt)); f.speed = 2.4; f.x += Math.cos(f.h) * 1.6 * dt; f.z += Math.sin(f.h) * 1.6 * dt; f.y += 1.3 * dt; }

// the end of the line: it runs across from one thing to the next, lure to fish or fish to nothing, as quickly as line does, but it is never just somewhere else
export function createEnd() {
  let on = null, x = 0, y = 0, z = 0; const was = { x: 0, y: 0, z: 0 };
  return (to, what, dt) => { if (what !== on) { if (on !== null) { x = was.x - to.x; y = was.y - to.y; z = was.z - to.z; } on = what; } const k = Math.exp(-dt * 9); x *= k; y *= k; z *= k; to.x += x; to.y += y; to.z += z; was.x = to.x; was.y = to.y; was.z = to.z; return to; };
}
