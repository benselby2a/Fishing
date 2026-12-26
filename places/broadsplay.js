// Playing the Broads: the rules in broads.js and pikefight.js, on the screen.
import * as THREE from '../lib/three.module.min.js';
import { createLure } from '../js/lures.js';
import { clamp, lerp } from '../js/strait.js';
import { T } from '../js/text.js';
import { GAME } from '../js/gametext.js';
import { createAim } from './aim.js';
import { createDepthChart } from '../js/depthchart.js';
import { DECK, EIGHT, EYE, Broads, TIP, YOU, cover, depth, goodDepth, goodSpots, lengthOf, shore, wants, weightText } from './broads.js';
import { createFish } from './fishes.js';
import { PIKE } from './pikefight.js';
import { load, store } from '../js/save.js';
import { legendsOf } from './pikelegends.js';
import { WORDS } from './words.js';
const W = WORDS.broads, SHORT = 6, LONG = 38, PER_TURN = .62;          // metres of line for one turn of the handle, as in the main game
export function playBroads({ stage, scene, camera, panel, sound, tackle, time, counts = true }) {
  const aiming = createAim({ scene, camera, panel, sound, you: YOU, eye: DECK + EYE, near: SHORT, far: LONG, start: 16 }), over = p => { const s = shore(p.x, p.z); return s < 0 ? { bad: true, text: W.reedy } : { text: s < 1.6 ? W.besideReeds : '' }; };
  const chart = createDepthChart(panel.ui.root.querySelector('.interest > div'), T.depth, { depth, cover }), from = { x: YOU.x, z: YOU.z + TIP }; let castAt = 10;
  let g, spots = null, aim = 0, crank = 0, lean = 0, swing = 0, bend = 0, away = 0, pitch = -.12, done = 0, fly = 0, held = 0, was = null, hello = null; const target = new THREE.Vector3(), lure = createLure('surface'), fish = new Map(); lure.group.scale.setScalar(1.7); scene.add(lure.group); const pike = f => { if (!fish.has(f.id)) { const p = createFish('pike', lengthOf(f.w), f.face || f.id + 1, f); scene.add(p.group); fish.set(f.id, p); } return fish.get(f.id); };
  return {
    start(seed, opts) { for (const p of fish.values()) { scene.remove(p.group); p.dispose(); } fish.clear(); g = new Broads(seed, { time, ...opts }); aim = away = done = fly = held = 0; spots = null; aiming.reset(); hello = legendsOf(seed).map(p => p.name); }, get rules() { return g; }, title: W,
    update(dt, t) {
      if (hello) { panel.say(W.about, hello.map(n => n.replace(/ /g, '\u00a0')).join(', '), 4); hello = null; }
      let F = g.fight, twitch = 0; const l = g.lure, turns = panel.wind, wind = turns * PER_TURN; if (g.ready || F?.result) panel.setMode(F ? 'cast' : 'aim'); else panel.setMode(F ? 'fight' : g.bite ? 'strike' : fly ? 'cast' : 'retrieve');
      if (g.ready) { const c = aiming.aiming(dt, t, spots ||= goodSpots(g), over); aim = aiming.at.a; pitch = aiming.pitch; if (c) { g.cast(c.bearing, c.d, c.neat); castAt = c.d; fly = .8; spots = null; panel.say(aiming.word, '', 1.2); } }
      else { const tw = panel.hit('twitch'); if (tw && l) twitch = tw.way || -(l.way || 1); if (panel.hit('strike')) { const r = g.strike(); sound.play('strike'); if (r === 'early') panel.say(W.early); F = g.fight; } }
      const turn = F ? panel.lean : 0; if (F?.canNet) F.net(); fly = Math.max(0, fly - dt); if (!fly || !l) g.update(dt, { wind: F ? wind * 1.25 : wind, twitch: F ? 0 : twitch, lean: turn });
      if (twitch) { held = .28 * twitch; sound.play('twitch', .5); } held *= Math.exp(-dt * 5); lean += ((F ? turn : clamp(held * 5, -1, 1)) - lean) * Math.min(1, dt * 9); crank += turns * 6.283 * dt; sound.reel(turns); sound.drag(F?.giving ? .7 : 0); const back = g.ready ? panel.drawn : 0; swing += (back - swing) * Math.min(1, dt * (back ? 12 : 16));
      for (const e of g.events.splice(0)) { const K = e.type; if (K === 'splash') { setTimeout(() => { stage.splash(e.x, e.z, .5); sound.play('splash', .5); }, 750); } else if (K === 'turn') panel.say(W.turn[e.how], 1); else if (K === 'left') panel.say(e.name ? W.by.left(e.name) : W.left, W.why[e.why] || '', 3); else if (e.name && W.by[K]) panel.say(...W.by[K](e.name, e.beat), 3); else if (K === 'over') { const n = F?.fish.name; if (n && e.why === 'netted' && counts) { const log = load(); log.known[n] = (log.known[n] || 0) + 1; store(log); } sound.play(e.why === 'netted' ? 'fanfare' : 'snap'); panel.say(e.why === 'netted' ? `${n || W.over.netted}: ${weightText(e.w)}` : W.over[e.why], n && e.why !== 'netted' ? W.free(n) : '', 4); done = 3.2; } else if (K === 'twitch') { if (e.good) stage.ripple(g.lure?.x || 0, g.lure?.z || 0, .35); } else { if (W[K] && K !== 'run' && K !== 'jump' && K !== 'hit') panel.say(W[K]); if (K === 'hit') { stage.splash(e.x, e.z, 1.3); sound.play('bigsplash'); } if (K === 'jump') { stage.splash(e.x, e.z, 1.5); sound.play('bigsplash'); } if (K === 'run') sound.play('splash', .4); } }
      if (F?.result && (done -= dt) <= 0) g.finish();
      // fish that can be seen: the one following, biting or hooked
      const show = F ? F.fish : g.bite?.fish || g.eight?.fish || g.follower; for (const [id, p] of fish) p.group.visible = !!show && show.id === id; if (show) { const p = pike(show), out = F?.mood === 'walk' ? Math.sin(clamp(F.since / 1.5) * Math.PI) : 0; p.group.visible = true; p.group.position.set(show.x, -Math.max(.14, show.y * .55) + out * .75, show.z); p.group.rotation.set(0, -show.h, out * .95, 'YXZ'); if (out && Math.random() < dt * 12) stage.splash(show.x, show.z, .5); p.update(dt, { speed: show.speed + (out ? 2 : 0), turn: show.turn }); if (Math.random() < dt * (F ? 4 : 1.2)) stage.ripple(show.x, show.z, F ? .7 : .4); }
      const at = F ? F.fish : g.bite?.fish || g.lure, tip = tackle.tip; if (at) { const k = fly && g.lure ? 1 - fly / .8 : 1; k < 1 ? target.set(lerp(tip.x, at.x, k), lerp(tip.y, 0, k) + 9 * k * (1 - k), lerp(tip.z, at.z, k)) : target.set(at.x, F?.mood === 'walk' ? .7 : -.03, at.z); } else target.set(tip.x, tip.y - .55, tip.z);
      // the line runs straight to where it goes into the water, at the ring. Drawn on down to the lure, it would seem to drop in at your feet
      lure.group.visible = !F && !g.bite; lure.group.position.copy(target); if (g.lure) lure.group.rotation.set(0, -g.lure.h, 0); else lure.group.rotation.set(0, .6, 1.4); lure.update(dt, { speed: g.lure?.speed || 0, action: g.lure?.action || 0, twitch: !!twitch, depth: 0 });
      bend += ((F && !F.result ? clamp(.12 + F.tension / PIKE.limit * .8) : g.bite ? .6 : l ? clamp(.05 + .06 * wind, 0, .2) + Math.abs(held) * .4 : .03) - bend) * Math.min(1, dt * 9);
      // look towards what matters, and down when it is at your feet
      if (at && !fly) { const dx = at.x - YOU.x, dz = at.z - YOU.z, d = Math.hypot(dx, dz), a = clamp(Math.atan2(-dx, Math.max(.8, dz)), -1.35, 1.35), near = d < 6; away += (a * (g.eight ? .25 : 1) - away) * Math.min(1, dt * 2.5); pitch += ((near ? lerp(-.66, -.2, clamp((d - 2) / 4)) : -.13) - pitch) * Math.min(1, dt * 3); if (!F && !g.eight) { aim = aiming.at.a = away; } aiming.pitch = pitch; } else { away = aim; if (!g.ready) pitch += (-.12 - pitch) * Math.min(1, dt * 3); }
      if (!l || F) chart.show(null);
      // the screen
      const left = g.most - g.casts, f = g.follower || g.eight?.fish, e = g.eight, far = at ? Math.hypot(at.x - YOU.x, at.z - YOU.z) : 0; panel.chip(W.left_(left), g.caught.length ? `${W.best} ${weightText(Math.max(...g.caught))}` : '');
      if (!g.ready) aiming.out(dt, t, at && !fly && far > 3.4 && F?.mood !== 'walk' ? { x: at.x, z: at.z, a: F ? .55 : .8, warm: !F && f ? clamp(f.keen / wants(f.w)) : 0 } : null);
      const side = e?.side ? -e.side : 0, now = side && e.run > e.best[0]; panel.ui.snag(now ? side : 0);
      if (l && !F) { const a = l.advice; panel.ui.interest(g.interest, a, e ? W.sweep[now ? (side < 0 ? 'left' : 'right') : ''] : W.twitch[a]); chart.show({ from, x: l.x, z: l.z, y: l.y, cast: castAt, best: bed => goodDepth(bed, time) }, dt); panel.ui.far(aiming.feet(Math.max(0, far - EIGHT.from))); }
      if (F && !F.result) {
        const need = F.mood === 'run' && Math.abs(F.right || 0) > .3 ? -Math.sign(F.right) : 0; panel.ui.lean(need, need * turn > .3);
        panel.ui.tension(F.tension / PIKE.limit, F.stamina, .55, .25, turns > .4); { const ft = Math.max(1, aiming.feet(F.dist)); panel.ui.fishOut(ft, F.fish.name ? `${F.fish.name}, ${T.fishOut(ft)}` : undefined); }
        panel.ui.coach(F.mood === 'walk' ? GAME.ease : F.tension < .8 && F.t > 1 ? GAME.slackLine : F.giving ? GAME.letRun : need ? (need < 0 ? GAME.leanLeft : GAME.leanRight) : F.mood === 'sulk' ? GAME.windNow : '');
      }
      return { yaw: YOU.yaw - (g.ready ? aim : away), pitch, zoom: aiming.zoom(g.ready ? aiming.at.d : far), bend, crank, lift: g.eight ? -.5 : 0, lean: g.eight ? clamp(-(g.eight && l ? (l.x - YOU.x) : 0)) : lean, swing, slack: l || F || g.bite ? 0 : .2, target, giving: !!F?.giving, shake: F?.mood === 'sulk' ? .6 : 0 };
    },
    score: () => g.caught.reduce((a, w) => a + w, 0), get over() { return g.over && !g.fight; }, result: () => ({ title: W.done, rows: [[W.fish, String(g.caught.length)], [W.biggest, g.caught.length ? weightText(Math.max(...g.caught)) : W.none], ...(g.named.length ? [[W.legends, g.named.join(', ')]] : [])] }),
  };
}
