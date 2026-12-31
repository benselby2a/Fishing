// swell: how high the water can stand over its level
// What the main game has around a cast and a fight, for the places away from the Menai Strait: the jolt and buzz of a bite, the golden glow after a perfect cast, a fish showing at the top, and a beaten one drawn in to the net.
import { GAME } from '../js/gametext.js';
import { clamp, lerp, smooth, wrap } from '../js/strait.js';
const ROLL = 1.5, DEEP = .5;       // seconds a fish takes to come up, show its back and go down, and from how far under
export function createEffects({ stage, sound, panel, perTurn, swell = 0 }) {
  let kick = 0, golden = 0, roll = null, net = null; const buzz = ms => navigator.vibrate?.(ms);
  const fx = {
    get kick() { return kick; }, get landing() { return !!net; },
    reset() { kick = golden = 0; roll = net = null; }, jolt(v) { kick = v; }, bite() { kick = 1; buzz(60); },
    // F: the fight, if there is one
    step(dt, F) { if (!F || F.result) net = null; kick *= Math.exp(-dt * 7); golden = Math.max(0, golden - dt / 8); },
    // how the cast went. A perfect one gets the glow, and they do come sooner after it
    cast(c, word) { golden = 0; if (c.off) return panel.say(...c.off, 3.4); if (c.neat <= .97) return panel.say(word, '', 1.2); golden = 1; sound.play('click', .5); buzz(20); panel.say(GAME.perfect, GAME.perfectMore, 2.6); },
    warm: v => Math.max(clamp(v), golden),
    // e: where one shows, and which. It rolls at the top, back out, and never leaves the water
    top(e) { roll = { f: e.fish, x: e.x, z: e.z, h: e.fish.h, t: 0, wet: false }; },
    rolling(dt, t, model) {
      if (!roll) return; const R = roll, q = (R.t += dt) / ROLL; if (q >= 1) { roll = null; return; }
      const m = model(R.f), G = m.group, up = Math.sin(Math.PI * q), go = (q - .5) * 1.1; G.visible = true; G.position.set(R.x + Math.cos(R.h) * go, swell + lerp(-DEEP, .03, up), R.z + Math.sin(R.h) * go); G.rotation.set(0, -R.h, .5 * Math.cos(Math.PI * q), 'YXZ'); m.update(dt, { speed: 1.4, turn: .2 });
      if (!R.wet && q > .4) { R.wet = true; const k = clamp(.35 + R.f.w * .03, .4, 1); stage.splash(R.x, R.z, k); stage.ripple(R.x, R.z, k); sound.play('slurp', .5 * smooth(40, 8, R.far ?? 20)); } if (q > .75 && !R.last) { R.last = true; stage.ripple(R.x, R.z, .8); }
    },
    // a beaten fish comes the last few feet at about the pace it was being wound, the reel still turning. Gives how many turns a second, and calls done() once it is in the net. you: where it comes to
    draw(dt, F, you, done) {
      const f = F.fish; if (!net) net = { v: clamp(f.speed || .8, .5, 1.5), t: 0, in: 0 }; const N = net, dx = you.x - f.x, dz = you.z - f.z, d = Math.hypot(dx, dz), k = Math.min(1, dt * 4); N.t += dt;
      N.v = lerp(N.v, clamp(d * 2.6, .4, 2), k); f.speed = N.v; const s = d ? Math.min(1, N.v * dt / d) : 1; f.x += dx * s; f.z += dz * s; f.y = lerp(f.y, .04, k); f.turn = 0; if (d > .3) f.h = wrap(f.h + wrap(Math.atan2(dz, dx) - f.h) * k);
      if (!N.in && (d < .25 || N.t > 4)) { N.in = N.t; sound.play('net', .8); stage.splash(f.x, f.z, .35); kick = .4; } if (N.in && N.t > N.in + .45) { net = null; done(); }
      N.d = N.in ? 0 : d; return N.in ? 0 : N.v / perTurn;
    },
    get out() { return net ? net.d : 0; },
  };
  return fx;
}
