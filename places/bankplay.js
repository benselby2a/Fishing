// Playing from a bank or a pontoon: the Broads and Lymington harbour, on the screen. What is different about each is in its kit (broadsplay.js, harbourplay.js)
// kit: { rules(seed, opts), kind, BIG lb, SHORT, LONG, lure: its scale, W: its words, R: { DECK, EYE, TIP, YOU, cover, depth, goodDepth, lengthOf, shore, weightText }, over(p): { bad, text }, spots(g), track(spots), sight({ scene, stage }): what else is to be seen, with update(g, dt, t) and reset() }
import { HOT, coaching } from '../js/reel.js'; import * as THREE from '../lib/three.module.min.js';
import { createLure } from '../js/lures.js';
import { clamp, lerp } from '../js/strait.js';
import { T } from '../js/text.js';
import { GAME } from '../js/gametext.js';
import { createEffects } from './effects.js';
import { createAim } from './aim.js';
import { createDepthChart } from '../js/depthchart.js';
import { createFish } from './fishes.js'; import { lineTo } from '../js/lip.js';
import { PIKE } from './pikefight.js'; import { createEnd, createSwimmer, tugOf } from '../js/swimming.js';
// a fish with a name is only ever 'a big one' until it is in the net, and so is any other over BIG lb, so that the clue doesn't give it away
const PER_TURN = .62, NONE = { from: 0, lead: .4 };          // metres of line for one turn of the handle, as in the main game
export const playWith = K => function play({ stage, scene, camera, panel, sound, tackle, time, gotAway }) {
  const { W, BIG, SHORT, LONG } = K, { DECK, EYE, TIP, YOU, cover, depth, goodDepth, lengthOf, weightText } = K.R, EIGHT = K.EIGHT || NONE, sight = K.sight?.({ scene, stage, sound });
  const aiming = createAim({ scene, camera, panel, sound, you: YOU, eye: DECK + EYE, near: SHORT, far: LONG, start: 16 }), { over } = K;
  const chart = createDepthChart(panel.ui.root.querySelector('.interest > div'), T.depth, { depth, cover }), from = { x: YOU.x, z: YOU.z + TIP }; let castAt = 10; const fx = createEffects({ stage, sound, panel, perTurn: PER_TURN });
  let g, spots = null, aim = 0, crank = 0, lean = 0, swing = 0, bend = 0, away = 0, pitch = -.12, done = 0, fly = 0, held = 0, was = null; const target = new THREE.Vector3(), fish = new Map(), end = createEnd(); let lureId = K.first, lure = null; const setLure = id => { if (lure && id === lureId) return; if (lure) scene.remove(lure.group); lureId = id; lure = createLure(id); lure.group.scale.setScalar(K.lure); scene.add(lure.group); g?.use(id); }; setLure(lureId); const pike = f => { if (!fish.has(f.id)) { const p = createFish(K.kind, lengthOf(f.w), f.face || f.id + 1, f); p.swim = createSwimmer(); scene.add(p.group); fish.set(f.id, p); } return fish.get(f.id); };
  return {
    setLure, start(seed, opts) { for (const p of fish.values()) { scene.remove(p.group); p.dispose(); } fish.clear(); sight?.reset(); g = K.rules(seed, { time, lure: lureId, ...opts }); aim = away = done = fly = held = 0; spots = null; fx.reset(); aiming.reset(); }, get rules() { return g; }, title: W,
    update(dt, t) {
      let F = g.fight, twitch = 0, slipped = false; const l = g.lure, turns = panel.wind, wind = turns * PER_TURN; if (fx.landing) panel.setMode('land'); else if (g.ready || F?.result) panel.setMode(F ? 'cast' : 'aim'); else panel.setMode(F ? 'fight' : g.bite ? 'strike' : fly ? 'cast' : 'retrieve');
      if (g.ready) { const c = aiming.aiming(dt, t, spots ||= K.spots(g), over); K.track?.(g, spots); aim = aiming.at.a; pitch = aiming.pitch; if (c) { g.cast(c.bearing, c.d, c.neat, c.force); castAt = c.d; fly = .8; spots = null; fx.cast(c, aiming.word); } }
      else { const tw = panel.hit('twitch'); if (tw && l) twitch = tw.way || -(l.way || 1); if (panel.hit('strike')) { const r = g.strike(); sound.play('strike'); if (r === 'hooked') fx.jolt(.6); slipped = r === 'slipped'; if (r === 'early') panel.say(GAME.early, GAME.earlyMore); F = g.fight; } }
      const turn = F ? panel.lean : 0; fx.step(dt, F, YOU); fly = Math.max(0, fly - dt); const pull = fx.landing || F?.canNet ? fx.draw(dt, F, { x: YOU.x, z: YOU.z + 1.1 }, () => F.finish('netted')) : 0; if (fx.landing || fly && l) g.sail?.(dt); else g.update(dt, { wind: F ? wind * 1.25 : wind, twitch: F ? 0 : twitch, lean: turn });
      if (twitch) { held = .28 * twitch; sound.play('twitch', .5); } held *= Math.exp(-dt * 5); lean += ((F ? turn : clamp(held * 5, -1, 1)) - lean) * Math.min(1, dt * 9); crank += (pull || turns) * 6.283 * dt; sound.reel(fx.landing ? pull : turns); sound.drag(F?.giving ? .7 : 0); const back = g.ready ? panel.drawn : 0; swing += (back - swing) * Math.min(1, dt * (back ? 12 : 16));
      for (const e of g.events.splice(0)) { const E = e.type; if (E === 'splash') { setTimeout(() => { stage.splash(e.x, e.z, .5); sound.play('splash', .5); }, 750); } else if (E === 'top') fx.top(e); else if (E === 'scatter') setTimeout(() => panel.say(...W.scatter(e.hard), 3.4), 800); else if (E === 'turn') panel.say(W.turn[e.how], 1); else if (E === 'over') done = fx.over(e.why, F.fish, gotAway); else if (E === 'eight' && (e.name || e.w > BIG) && W.by?.eight) panel.say(...W.by.eight(e.beat), 3); else if (E === 'twitch') { if (e.good) stage.ripple(g.lure?.x || 0, g.lure?.z || 0, .35); } else { if (fx.tell(e, { W, big: BIG, slipped, on: !!g.lure })) {} else if (E === 'reeds') panel.say(F ? GAME.making : W.reeds); else if (typeof W[E] === 'string') panel.say(W[E]); else if (Array.isArray(W[E])) panel.say(...W[E], 3.4); if (E === 'hit') { fx.bite(); stage.splash(e.x, e.z, 1.3); sound.play('bigsplash'); } if (E === 'jump') { fx.jolt(.35); stage.splash(e.x, e.z, 1.5); sound.play('bigsplash'); } if (E === 'run') sound.play('splash', .4); } }
      if (F?.result && (done -= dt) <= 0) g.finish();
      // fish that can be seen: the one following, biting or hooked
      const show = F ? F.fish : g.bite?.fish || g.eight?.fish || g.follower; for (const [id, p] of fish) p.group.visible = !!show && show.id === id; let seen = null; if (show) { const p = pike(show), S = seen = p.swim.follow(show, dt, t, p.length, F && !F.result ? { from, go: fx.landing ? 0 : F.stamina, room: K.R.shore } : null), out = F?.mood === 'thrash' ? Math.sin(clamp(F.since / 1.5) * Math.PI) : 0, toss = out * Math.sin(t * 16); p.group.visible = true; p.group.position.set(S.x, -Math.max(lerp(.14, .11, out), S.y * .55) + out * .02 * toss, S.z); p.group.rotation.set(.35 * toss, -S.h + .3 * toss, 0, 'YXZ'); if (out && Math.random() < dt * 12) stage.splash(S.x, S.z, .5); p.update(dt, { speed: S.speed + out * 2, turn: S.turn }); if (Math.random() < dt * (F ? 4 : 1.2)) stage.ripple(S.x, S.z, F ? .7 : .4); }
      fx.rolling(dt, t, pike, show); sight?.update(g, dt, t, show);
      const tug = F && seen ? tugOf(seen, F.tension / PIKE.limit * 2) : { bend: 0, slack: 0 };
      const at = (F || g.bite) && seen ? seen : g.lure, tip = tackle.tip; if (at && !F?.result) { const k = fly && g.lure ? 1 - fly / .8 : 1; k < 1 ? target.set(lerp(tip.x, at.x, k), lerp(tip.y, 0, k) + 9 * k * (1 - k), lerp(tip.z, at.z, k)) : target.set(at.x, .02, at.z); } else target.set(tip.x, tip.y - .55, tip.z);
      if (at && at === seen && !F?.result) lineTo(pike(show), target); end(target, F?.result ? 'off' : at ? at === seen ? 'fish' : 'lure' : 'off', dt);
      // to a lure, the line runs straight to where it goes into the water, at the ring. Drawn on down to the lure, it would seem to drop in at your feet
      lure.group.visible = !F && !g.bite; lure.group.position.copy(target); if (g.lure) lure.group.rotation.set(0, -g.lure.h, 0); else lure.group.rotation.set(0, .6, 1.4); lure.update(dt, { speed: g.lure?.speed || 0, action: g.lure?.action || 0, twitch: !!twitch, depth: 0 });
      bend += ((fx.landing ? .55 : F && !F.result ? clamp(.12 + F.tension / PIKE.limit * .8 + tug.bend) : g.bite ? .6 : l ? clamp(.05 + .06 * wind, 0, .2) + Math.abs(held) * .4 : .03) - bend) * Math.min(1, dt * 9);
      // look towards what matters, and down when it is at your feet
      if (at && !fly) { const dx = at.x - YOU.x, dz = at.z - YOU.z, d = Math.hypot(dx, dz), a = clamp(Math.atan2(-dx, Math.max(.8, dz)), -1.35, 1.35), near = d < 6; away += (a * (g.eight ? .25 : 1) - away) * Math.min(1, dt * 2.5); pitch += ((near ? lerp(-.66, -.2, clamp((d - 2) / 4)) : -.13) - pitch) * Math.min(1, dt * 3); if (!F && !g.eight) { aim = aiming.at.a = away; } aiming.pitch = pitch; } else { away = aim; if (!g.ready) pitch += (-.12 - pitch) * Math.min(1, dt * 3); }
      if (!l || F) chart.show(null);
      // the screen
      const f = g.follower || g.eight?.fish, e = g.eight, far = at ? Math.hypot(at.x - YOU.x, at.z - YOU.z) : 0;
      if (!g.ready) aiming.out(dt, t, at && !fly && far > 3.4 && F?.mood !== 'walk' ? { x: at.x, z: at.z, a: F ? .55 : .8, warm: !F && l ? fx.warm(f ? g.interest * 1.2 : 0) : 0 } : null);
      const side = e?.side ? -e.side : 0, now = side && e.run > e.best[0] - EIGHT.lead; panel.ui.snag(now ? side : 0, true);
      if (l && !F) { const a = l.advice; panel.ui.interest(g.interest, a, e ? W.sweep[now ? (side < 0 ? 'left' : 'right') : ''] : W.twitch[a]); chart.show({ from, x: l.x, z: l.z, y: l.y, cast: castAt, best: bed => goodDepth(bed, time) }, dt); panel.ui.far(aiming.feet(Math.max(0, far - EIGHT.from))); }
      if (F && !F.result) {
        const need = F.mood === 'run' && Math.abs(F.right || 0) > .3 ? -Math.sign(F.right) : 0; panel.ui.lean(need, need * turn > .3, undefined, F.heed < -.6);
        if (!fx.landing) { panel.ui.level(panel.input.level); panel.ui.tension(F.gauge, F.stamina, F.safe, HOT, turns > .15); } { const ft = fx.landing ? fx.out && Math.max(1, aiming.feet(fx.out)) : Math.max(1, aiming.feet(F.dist)); panel.ui.fishOut(ft); }
        panel.ui.coach(fx.landing ? '' : GAME[coaching(F, F.mood === 'thrash', F.mood === 'run')]);
      }
      return { wet: !!at && !fly && !F?.result, pull: F && !F.result ? F.tension / PIKE.limit : 0, kick: fx.kick, yaw: YOU.yaw - (g.ready ? aim : away), pitch, zoom: aiming.zoom(g.ready ? aiming.at.d : far), bend, crank, lift: g.eight ? -.5 : 0, lean: g.eight ? clamp(-(g.eight && l ? (l.x - YOU.x) : 0)) : lean, swing, slack: F && !fx.landing ? F.loose * .8 + tug.slack : F || g.bite ? 0 : fly ? .35 : l ? clamp(.6 - wind * .6, .06, .6) : .2, target, giving: !!F?.giving, shake: F?.mood === 'sulk' ? .6 : 0 };
    },
    score: () => g.caught.reduce((a, w) => a + w, 0), get over() { return g.over && !g.fight; },
  };
};
