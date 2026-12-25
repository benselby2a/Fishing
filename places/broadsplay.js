// Playing the Broads: the rules in broads.js and pikefight.js, on the screen.
import * as THREE from '../lib/three.module.min.js';
import { createLure } from '../js/lures.js';
import { clamp, lerp } from '../js/strait.js';
import { EIGHT, Broads, YOU, lengthOf, wants, weightText } from './broads.js';
import { createFish } from './fishes.js';
import { PIKE } from './pikefight.js';
import { WORDS } from './words.js';
const W = WORDS.broads, SHORT = 6, LONG = 40;
export function playBroads({ stage, scene, panel, sound, tackle, marker, time }) {
  let g, aim = 0, power = 0, charge = 0, crank = 0, lean = 0, swing = 0, bend = 0, away = 0, pitch = -.12, done = 0, fly = 0, held = 0, was = null; const target = new THREE.Vector3(), lure = createLure('surface'), fish = new Map(); lure.group.scale.setScalar(1.7); scene.add(lure.group); const pike = f => { if (!fish.has(f.id)) { const p = createFish('pike', lengthOf(f.w), f.id + 1); scene.add(p.group); fish.set(f.id, p); } return fish.get(f.id); };
  return {
    start(seed, opts) { for (const p of fish.values()) { scene.remove(p.group); p.dispose(); } fish.clear(); g = new Broads(seed, { time, ...opts }); aim = away = charge = power = done = fly = held = 0; }, get rules() { return g; }, title: W,
    update(dt, t) {
      const F = g.fight, turn = (panel.held('right') ? 1 : 0) - (panel.held('left') ? 1 : 0), l = g.lure, wind = panel.held('wind') ? 1 : 0; let twitch = 0;
      if (g.ready) { aim = clamp(aim + turn * dt * .7, -1.35, 1.35); if (panel.held('cast')) { charge += dt; power = 1 - Math.abs(1 - (charge * .7) % 2); } else if (charge) { g.cast(aim, lerp(SHORT, LONG, power)); charge = 0; fly = .8; sound.play('whoosh'); } } else { charge = 0; twitch = panel.hit('right') ? 1 : panel.hit('left') ? -1 : 0; if (panel.hit('strike')) { const r = g.strike(); sound.play('strike'); if (r === 'early') panel.say(W.early); } }
      if (F && !F.result && panel.hit('net')) F.net(); fly = Math.max(0, fly - dt); if (!fly || !l) g.update(dt, { wind: F ? wind : wind * .8, twitch: F ? 0 : twitch, lean: F ? turn : 0 });
      if (twitch) { held = .28 * twitch; sound.play('twitch', .5); } held *= Math.exp(-dt * 5); lean += ((F ? turn : clamp(held * 5, -1, 1)) - lean) * Math.min(1, dt * 9); crank += wind * dt * (F && F.giving ? 2 : 8); sound.reel(wind * 1.8); sound.drag(F?.giving ? .7 : 0); swing += ((charge ? .9 : 0) - swing) * Math.min(1, dt * (charge ? 5 : 16));
      for (const e of g.events.splice(0)) { const T = e.type; if (T === 'splash') { setTimeout(() => { stage.splash(e.x, e.z, .5); sound.play('splash', .5); }, 750); } else if (T === 'turn') panel.say(W.turn[e.how], 1); else if (T === 'over') { sound.play(e.why === 'netted' ? 'fanfare' : 'snap'); panel.say(e.why === 'netted' ? `${W.over.netted}: ${weightText(e.w)}` : W.over[e.why], 4); done = 3.2; } else if (T === 'twitch') { if (e.good) stage.ripple(g.lure?.x || 0, g.lure?.z || 0, .35); } else { if (W[T]) panel.say(W[T]); if (T === 'hit') { stage.splash(e.x, e.z, 1.3); sound.play('bigsplash'); } if (T === 'jump') { stage.splash(e.x, e.z, 1.5); sound.play('bigsplash'); } if (T === 'run') sound.play('splash', .4); } }
      if (F?.result && (done -= dt) <= 0) g.finish();
      // fish that can be seen: the one following, biting or hooked
      const show = F ? F.fish : g.bite?.fish || g.eight?.fish || g.follower; for (const [id, p] of fish) p.group.visible = !!show && show.id === id; if (show) { const p = pike(show), out = F?.mood === 'walk' ? Math.sin(clamp(F.since / 1.5) * Math.PI) : 0; p.group.visible = true; p.group.position.set(show.x, -Math.max(.14, show.y * .55) + out * .75, show.z); p.group.rotation.set(0, -show.h, out * .95, 'YXZ'); if (out && Math.random() < dt * 12) stage.splash(show.x, show.z, .5); p.update(dt, { speed: show.speed + (out ? 2 : 0), turn: show.turn }); if (Math.random() < dt * (F ? 4 : 1.2)) stage.ripple(show.x, show.z, F ? .7 : .4); }
      const at = F ? F.fish : g.bite?.fish || g.lure, tip = tackle.tip; if (at) { const k = fly && g.lure ? 1 - fly / .8 : 1; k < 1 ? target.set(lerp(tip.x, at.x, k), lerp(tip.y, 0, k) + 9 * k * (1 - k), lerp(tip.z, at.z, k)) : target.set(at.x, F?.mood === 'walk' ? .7 : -Math.max(.02, (at.y || .1) * .5), at.z); } else target.set(tip.x, tip.y - .55, tip.z);
      lure.group.visible = !F && !g.bite; lure.group.position.copy(target); if (g.lure) lure.group.rotation.set(0, -g.lure.h, 0); else lure.group.rotation.set(0, .6, 1.4); lure.update(dt, { speed: g.lure?.speed || 0, action: g.lure?.action || 0, twitch: !!twitch, depth: 0 });
      bend += ((F && !F.result ? clamp(.12 + F.tension / PIKE.limit * .8) : g.bite ? .6 : l ? .05 + .06 * wind + Math.abs(held) * .4 : .03) - bend) * Math.min(1, dt * 9);
      // look towards what matters, and down when it is at your feet
      if (at && !fly) { const dx = at.x - YOU.x, dz = at.z - YOU.z, d = Math.hypot(dx, dz), a = clamp(Math.atan2(-dx, Math.max(.8, dz)), -1.35, 1.35), near = d < 6; away += (a * (g.eight ? .25 : 1) - away) * Math.min(1, dt * 2.5); pitch += ((near ? lerp(-.66, -.2, clamp((d - 2) / 4)) : -.13) - pitch) * Math.min(1, dt * 3); if (!F && !g.eight) aim = away; } else { away = aim; pitch += (-.12 - pitch) * Math.min(1, dt * 3); }
      marker.show(charge > 0, YOU.x - Math.sin(aim) * lerp(SHORT, LONG, power), YOU.z + Math.cos(aim) * lerp(SHORT, LONG, power), .05);
      panel.stats({ [W.casts]: g.most - g.casts, [W.best]: g.caught.length ? weightText(Math.max(...g.caught)) : '-' }); const f = g.follower || g.eight?.fish, e = g.eight;
      panel.bars(F && !F.result ? [{ name: W.line, value: F.tension / PIKE.limit, good: [.2, .55], tone: F.tension > PIKE.limit * .75 ? 'bad' : F.tension > PIKE.limit * .55 ? 'warm' : 'good' }, { name: W.tired, value: F.stamina }] : e ? [{ name: 'beat', text: 'Sweep', value: clamp(e.run / 1.8), good: e.side ? [EIGHT.best[0] / 1.8, EIGHT.best[1] / 1.8] : [0, 1], tone: 'warm' }, { name: W.keen, value: e.fish.keen / wants(e.fish.w), tone: 'good' }] : f ? [{ name: W.keen, value: f.keen / wants(f.w), tone: 'good' }] : charge ? [{ name: WORDS.cast, value: power, tone: 'warm' }] : []);
      const ways = panel.pair(WORDS.left, WORDS.right); if (e) { ways[0].glow = e.side === 1 && e.run > .7; ways[1].glow = e.side === -1 && e.run > .7; } if (F?.mood === 'run' && F.right) { ways[0].glow = F.right > 0; ways[1].glow = F.right < 0; }
      panel.buttons(F ? [...ways, F.canNet ? { id: 'net', label: WORDS.net, big: true, keys: ['Space'], glow: true } : { id: 'wind', label: WORDS.wind, big: true, keys: ['ArrowUp', 'KeyW', 'Space'] }] : g.ready ? [...ways, { id: 'cast', label: WORDS.cast, big: true, keys: ['Space'] }] : [...ways, { id: 'strike', label: WORDS.strike, keys: ['Space'], glow: !!g.bite }, { id: 'wind', label: WORDS.wind, big: true, keys: ['ArrowUp', 'KeyW'] }]);
      return { yaw: YOU.yaw - (g.ready ? aim : away), pitch, bend, crank, lift: g.eight ? -.5 : 0, lean: g.eight ? clamp(-(g.eight && l ? (l.x - YOU.x) : 0)) : lean, swing, slack: F || wind ? 0 : .2, target, giving: !!F?.giving, shake: F?.mood === 'sulk' ? .6 : 0 };
    },
    score: () => g.caught.reduce((a, w) => a + w, 0), get over() { return g.over && !g.fight; }, result: () => ({ title: W.done, rows: [[W.fish, String(g.caught.length)], [W.biggest, g.caught.length ? weightText(Math.max(...g.caught)) : W.none]] }),
  };
}
