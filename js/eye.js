// Where you look, the same in every place: round after the lure or the fish, slowly while you wind so that the view stays steady, closer in the further off it is, and always with it above the rod's tip.
// No three.js: gives a yaw, a pitch (radians) and a field of view (degrees) for the camera to take.
import { clamp, lerp, wrap } from './strait.js';
const DEG = 180 / Math.PI;
export function createEye() {
  let facing = null;
  const eye = { yaw: 0, pitch: -.1, fov: 60, kick: 0, base: 60, aspect: 1,
    // the screen's shape: a tall one sees more, up and down
    shape(w, h) { eye.aspect = w / h; eye.base = eye.aspect < 1 ? 66 : 54; },
    face(yaw, pitch = -.12) { eye.yaw = yaw; eye.pitch = pitch; facing = null; },
    jolt(k) { eye.kick = Math.max(eye.kick, k); },
    // s: { x, z: where you stand, high: your eye over the water, home: the way you face, follow { x, y, z } or null, mode, zoom 0..1, most: how far round from home you may look, still: a pitch for when there is nothing to follow }
    update(dt, t, s) {
      const k = r => 1 - Math.exp(-r * dt), tall = eye.aspect < 1; let yaw = s.home, pitch = s.still ?? -.1, fov = eye.base;
      if (s.follow) {
        const dx = s.follow.x - s.x, dz = s.follow.z - s.z, d = Math.hypot(dx, dz); yaw = Math.atan2(-dx, -dz);
        // winding in, you turn slowly after the lure as it is carried along, and never let it get far off to one side
        const winding = s.mode === 'retrieve' || s.mode === 'strike', fighting = s.mode === 'fight' || s.mode === 'land';
        if (winding) { facing ??= yaw; const most = Math.max(.12, Math.atan(1.2 / Math.max(d, 1))); facing += wrap(yaw - facing) * k(.5); const off = wrap(yaw - facing); if (Math.abs(off) > most) facing += off - Math.sign(off) * most; yaw = facing; } else facing = null;
        pitch = -Math.atan2(s.high - s.follow.y, d) + (winding || fighting ? 0 : tall ? .03 : .05);
        const wide = 2 * Math.atan(3.6 / Math.max(d, 1)) * DEG;
        if (winding || fighting) pitch -= Math.atan(Math.tan(eye.fov / DEG / 2) * (fighting ? tall ? .32 : .3 : tall ? .2 : .12));       // the lure or fish above the rod's tip, so the line runs out to it
        fov = lerp(eye.base, clamp(wide, 24, eye.base), s.zoom || 0);
      } else { facing = null; if (s.mode === 'title') { yaw += Math.sin(t * .05) * .35; pitch = -.03; } }
      if (s.most) yaw = s.home + clamp(wrap(yaw - s.home), -s.most, s.most);
      eye.yaw += wrap(yaw - eye.yaw) * k(s.follow ? 4 : 2.5); eye.pitch += (pitch - eye.pitch) * k(3.5); eye.fov += (fov - eye.fov) * k(2.2); eye.kick *= 1 - k(7);
    },
    // breathing, and being jolted: [pitch, yaw, roll, up]
    shakes(t) { return [Math.sin(t * 1.1) * .0025 + eye.kick * .05, Math.sin(t * .7) * .002, Math.sin(t * 43) * eye.kick * .012, Math.sin(t * .9) * .006]; },
    // how much bigger the closer look makes things: for what should stay the same size on the screen
    scale(fov = eye.fov) { return Math.tan(fov / DEG / 2) / Math.tan(eye.base / DEG / 2); },
  };
  return eye;
}
// The rod in your hands, the same in every place: how quickly it goes where it is wanted, and a twitch, where it goes first and the lure a moment after
export const PULL = .15;        // seconds between the rod's twitch and the lure's
export function createRod() {
  const now = { swing: 0, bend: 0, lean: 0, lift: 0, slack: .5 };
  return { now, settle(dt, s) {
    const k = r => 1 - Math.exp(-r * dt), snap = s.snap || 0;
    now.swing += (s.swing - now.swing) * k(22); now.bend += (s.bend - now.bend) * k(12); now.lean += (s.lean - now.lean) * k(7 + 30 * snap); now.lift += (s.lift - now.lift) * k(9 + 28 * snap); now.slack += (s.slack - now.slack) * k(5); return now;
  } };
}
export function createTwitch() {
  let jerked = 9, due = null; const tw = { hard: 0, dart: 0, side: 0,
    jerk(way) { due = way === 1 || way === -1 ? way : true; tw.hard = 1; jerked = 0; tw.side = due === true ? 0 : way; },
    // gives the twitch for the lure, in the one frame when it comes: 1, -1, true or false
    step(dt) { let go = false; jerked += dt; if (jerked > PULL) tw.hard = Math.max(0, tw.hard - dt * 4.5); tw.dart = Math.max(0, tw.dart - dt * 5); if (due && jerked >= PULL) { go = due; due = null; tw.dart = 1; } return go; },
    forget() { due = null; },
  };
  return tw;
}
