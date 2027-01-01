// Playing St Martin's Point: the rules in reef.js and reeffight.js, on the screen. You stand at the rail of the boat, facing the lighthouse.
import { HOT, coaching } from '../js/reel.js'; import * as THREE from '../lib/three.module.min.js';
import { createDepthChart } from '../js/depthchart.js';
import { rockOff } from './martins.js'; import { GAME } from '../js/gametext.js';
import { createLure } from '../js/lures.js';
import { clamp, lerp } from '../js/strait.js';
import { T } from '../js/text.js';
import { createAim } from './aim.js';
import { createEffects } from './effects.js';
import { createBirds } from './birds.js';
import { createFish } from './fishes.js'; import { lineTo } from '../js/lip.js';
import { DECK, EYE, HOME, Reef, TIP, YOU, lengthOf, weightText } from './reef.js';
import { LINE } from './reeffight.js'; import { createEnd, createSwimmer, tugOf } from '../js/swimming.js';
import { WORDS } from './words.js';
// a fish with a name is only ever 'a big one' until it is in the net, and so is any other over BIG lb, so that the clue doesn't give it away
const W = WORDS.reef, BIG = 10, SHORT = 9, LONG = 32, PER_TURN = .95, SEEN = 4;          // metres of line for one turn of the handle: a bigger reel than on the Menai, for deeper water

export function playReef({ stage, scene, camera, panel, sound, tackle, time, gotAway }) {
  const P = stage.place, you = { x: 0, z: 0 }, aiming = createAim({ scene, camera, panel, sound, you, eye: DECK + EYE, near: SHORT, far: LONG, start: 16, y: .3, ahead: -1 }), from = { x: 0, z: 0 };
  const fx = createEffects({ stage, sound, panel, perTurn: PER_TURN, swell: .2 });
  let g, castAt = 16, near = 20, spots = null, due = 0, aim = 0, away = 0, pitch = -.13, crank = 0, lean = 0, swing = 0, bend = 0, fly = 0, held = 0, done = 0;
  const chart = createDepthChart(panel.ui.root.querySelector('.interest > div'), T.depth, { depth: (x, z) => g.depth(x, z), cover: () => ({ d: 9 }) }), target = new THREE.Vector3(), gulls = createBirds(scene, 7, 'gull', 7), fish = new Map(), end = createEnd(); let lureId = 'soft', lure = null; const setLure = id => { if (lure && id === lureId) return; if (lure) scene.remove(lure.group); lureId = id; lure = createLure(id); lure.group.scale.setScalar(1.5); scene.add(lure.group); g?.use(id); };
  const model = f => { if (!fish.has(f.id)) { const m = createFish('pollack', lengthOf(f), f.face || f.id + 1, f); m.swim = createSwimmer(); scene.add(m.group); fish.set(f.id, m); } return fish.get(f.id); };
  // the reefs, dark under the water
  const c = document.createElement('canvas'); c.width = c.height = 64; { const q = c.getContext('2d'), r = q.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(5,17,18,.9)'); r.addColorStop(.55, 'rgba(5,17,18,.55)'); r.addColorStop(1, 'rgba(5,17,18,0)'); q.fillStyle = r; q.fillRect(0, 0, 64, 64); }
  const dark = new THREE.CanvasTexture(c), patches = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: dark, transparent: true, depthWrite: false, opacity: .55, fog: false })); m.layers.set(1); m.renderOrder = 11; m.position.y = .3; scene.add(m); return m; });
  function events(F, slipped) {
    for (const e of g.events.splice(0)) {
      const K = e.type; fx.tell(e, { W, big: BIG, slipped, on: !!g.lure });
      if (K === 'splash') setTimeout(() => { stage.splash(e.x, e.z, .4); sound.play('plop', .8); }, 750);
      else if (K === 'top') fx.top(e); else if (K === 'hit') { fx.bite(); sound.play('strike', .8); stage.splash(e.x, e.z, .4); }
      else if (K === 'dive') { fx.jolt(.6); sound.play('twitch', .8); } else if (K === 'run') sound.play('splash', .4); else if (K === 'thrash') { fx.jolt(.35); stage.splash(e.x, e.z, 1.2); sound.play('bigsplash', .7); }
      else if (K === 'over') done = fx.over(e.why, F.fish, gotAway);
    }
  }
  const place = () => { Object.assign(you, g.you); from.x = you.x; from.z = you.z - TIP; P.at.set(g.boat.x, g.boat.z); };
  setLure(lureId);
  return {
    setLure, start(seed, opts) { for (const m of fish.values()) { scene.remove(m.group); m.dispose(); } fish.clear(); g = new Reef(seed, { time, lure: lureId, ...opts }); aim = away = done = fly = held = 0; spots = null; fx.reset(); aiming.reset(); place(); }, get rules() { return g; }, title: W,
    update(dt, t) {
      let F = g.fight, twitch = 0, slipped = false; const l = g.lure, turns = panel.wind, wind = turns * PER_TURN; panel.setMode(fx.landing ? 'land' : g.ready || F?.result ? F ? 'cast' : 'aim' : F ? 'fight' : g.bite ? 'strike' : fly ? 'cast' : 'retrieve');
      if (g.ready) {
        if (!spots || (due -= dt) < 0) { spots = g.spots(LONG - 1); due = 3; } const c = aiming.aiming(dt, t, spots, p => rockOff(p.x, p.z).d < 0 ? { bad: true, text: GAME.on_.rock } : { text: '' }); aim = aiming.at.a; pitch = aiming.pitch;
        if (c) { g.cast(c.bearing, c.d, c.neat); castAt = c.d; fly = .8; spots = null; fx.cast(c, aiming.word); }
      } else { const tw = panel.hit('twitch'); if (tw && l && !fly) twitch = tw.way || -(l.way || 1); if (panel.hit('strike')) { const r = g.strike(); sound.play('strike'); if (r === 'hooked') fx.jolt(.6); slipped = r === 'slipped'; if (r === 'early') panel.say(GAME.early, GAME.earlyMore); F = g.fight; } }
      const turn = F ? panel.lean : 0; fx.step(dt, F, you); fly = Math.max(0, fly - dt); const pull = fx.landing || F?.canNet ? fx.draw(dt, F, { x: you.x, z: you.z - 1.35 }, () => F.finish('netted')) : 0; if (!fx.landing) g.update(dt, { wind: fly ? 0 : wind * (F ? 1.35 : 1), twitch, lean: turn }); place(); P.ride(t); events(F, slipped);
      if (twitch) { held = .28 * twitch; sound.play('twitch', .5); } held *= Math.exp(-dt * 5); lean += ((F ? turn : clamp(held * 5, -1, 1)) - lean) * Math.min(1, dt * 9); crank += (pull || turns) * 6.283 * dt; sound.reel(fx.landing ? pull : turns); sound.drag(F?.giving ? .7 : 0); const back = g.ready ? panel.drawn : 0; swing += (back - swing) * Math.min(1, dt * (back ? 12 : 16));
      if (F?.result && (done -= dt) <= 0) g.finish();
      // the water: the reefs, and gulls over the nearest
      const by = g.reefs.filter(q => Math.abs(q.x - you.x) < 46).sort((a, b) => Math.abs(a.x - you.x) - Math.abs(b.x - you.x)), lively = by[0]; patches.forEach((m, i) => { const q = by[i]; m.visible = !!q; if (q) { m.position.x = q.x; m.position.z = q.z; m.scale.set(q.r * 1.35, 1, q.r * 1.2); } });
      gulls.update(dt, t, lively ? { x: lively.x, z: lively.z, r: 7, busy: false } : { x: you.x, z: you.z - 40, r: 10, busy: false });
      const tip = tackle.tip, show = F ? F.fish : g.bite?.fish || g.follower, S = show && model(show).swim.follow(show, dt, t, model(show).length, F && !F.result ? { from, go: fx.landing ? 0 : F.stamina, room: (x, z) => Math.min(rockOff(x, z).d, you.z - z - .8) } : null), tug = F && S ? tugOf(S, F.tension / LINE.limit * 2) : { bend: 0, slack: 0 }, at = (F || g.bite) && S ? S : g.lure; for (const m of fish.values()) m.group.visible = false;
      if (show && S.y < SEEN) { const m = model(show); m.group.visible = true; m.group.position.set(S.x, -Math.max(.12, S.y * .6), S.z); m.group.rotation.set(0, -S.h, 0, 'YXZ'); m.update(dt, { speed: S.speed, turn: S.turn }); if (F && S.y < 1 && Math.random() < dt * 7) stage.splash(S.x, S.z, F.mood === 'thrash' ? .8 : .3); }
      fx.rolling(dt, t, model, show);
      if (!at || F?.result) target.set(tip.x, tip.y - .55, tip.z); else { const k = fly && l ? 1 - fly / .8 : 1; k < 1 ? target.set(lerp(tip.x, at.x, k), lerp(tip.y, 0, k) + 9 * k * (1 - k), lerp(tip.z, at.z, k)) : target.set(at.x, .24, at.z); }          // over the swell, or the line would go under before it got there
      if (at && at === S && !F?.result && model(show).group.visible) lineTo(model(show), target); end(target, F?.result ? 'off' : at ? at === S ? 'fish' : 'lure' : 'off', dt);       // tight to where it goes into the water, as on the Broads
      lure.group.visible = !F && !g.bite && (!l || !!fly); lure.group.position.copy(target); lure.group.rotation.set(0, .6, 1.4); lure.update(dt, { speed: 0, action: 0, twitch: false, depth: 0 });
      bend += ((fx.landing ? .55 : F && !F.result ? clamp(.14 + F.tension / LINE.limit * .85 + tug.bend) : g.bite ? .55 : l ? clamp(.05 + .07 * wind, 0, .2) + (l.stuck ? .35 * clamp(wind) : 0) + Math.abs(held) * .4 : .03) - bend) * Math.min(1, dt * 9);
      const far = at ? Math.hypot(at.x - you.x, at.z - you.z) : 0;
      if (at && !fly) { const a = clamp(Math.atan2(at.x - you.x, Math.max(.8, you.z - at.z)), -1.25, 1.25), want = far < 9 ? lerp(-.46, -.2, clamp((far - 3) / 6)) : -.14; away += (a - away) * Math.min(1, dt * 2.5); pitch += (want - pitch) * Math.min(1, dt * 3); if (!F) aim = aiming.at.a = away; aiming.pitch = pitch; } else { away = aim; if (!g.ready) pitch += (-.13 - pitch) * Math.min(1, dt * 3); }
      // the screen
      const f = g.follower;
      if (!g.ready) aiming.out(dt, t, at && !fly && !F?.result && far > 3.4 ? { x: at.x, z: at.z, a: F ? .55 : .8, warm: !F && l ? fx.warm(f ? g.interest * 1.2 : 0) : 0 } : null);
      if (l && !F) { const a = l.advice; panel.ui.interest(g.interest, a, W.tell[a]); panel.ui.snag(l.stuck ? 'both' : 0); chart.show({ from, x: l.x, z: l.z, y: l.y, cast: castAt, best: bed => g.band(bed) }, dt); { const in_ = HOME + TIP; panel.ui.far(near = aiming.feet(Math.max(0, far - in_) * castAt / Math.max(1, castAt - in_))); } } else chart.show(null);
      if (F && !F.result) {
        const need = F.side && F.mood !== 'rest' ? -Math.sign(F.right) : 0, dive = F.mood === 'dive', k = F.scale ??= Math.max(12, near) / Math.max(6, aiming.feet(F.hookedAt - LINE.net)), ft = fx.landing ? (fx.out && Math.max(1, aiming.feet(fx.out))) : Math.max(1, Math.round(aiming.feet(Math.max(0, F.dist - LINE.net)) * k));      // it starts from what the lure read, and only ever means how far out
        panel.ui.lean(need, need * turn > .3, undefined, F.heed < -.6); if (!fx.landing) { panel.ui.level(panel.input.level); panel.ui.tension(F.gauge, F.stamina, F.safe, HOT, turns > .15); }
        panel.ui.fishOut(ft);
        panel.ui.coach(F.loose > .6 && !fx.landing ? GAME.slackLine : F.warn > 0 ? dive ? W.about : W.off_ : dive ? F.off < .8 ? W.low : '' : fx.landing ? '' : GAME[coaching(F, false, F.mood === 'run')]);
      }
      return { wet: !!at && !fly && !F?.result, pull: F && !F.result ? F.tension / LINE.limit : 0, kick: fx.kick, yaw: YOU.yaw - (g.ready ? aim : away), pitch, zoom: aiming.zoom(g.ready ? aiming.at.d : far) * .8, bend, crank, lift: 0, lean, swing, slack: F && !fx.landing ? F.loose * .8 + tug.slack : F || g.bite ? 0 : fly ? .35 : l ? clamp(.6 - wind * .6, .06, .6) : .2, target, giving: !!F?.giving, shake: F?.mood === 'dive' && !F.warn ? .5 : 0 };
    },
    score: () => g.caught.reduce((a, f) => a + f.w, 0), get over() { return g.over && !g.fight; },
  };
}
