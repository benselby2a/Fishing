// Playing St Martin's Point: the rules in reef.js and reeffight.js, on the screen. You stand at the rail of the boat, facing the lighthouse.
import { HOT } from '../js/reel.js'; import * as THREE from '../lib/three.module.min.js';
import { createDepthChart } from '../js/depthchart.js';
import { rockOff } from './martins.js'; import { GAME } from '../js/gametext.js';
import { createLure } from '../js/lures.js';
import { clamp, lerp } from '../js/strait.js';
import { T } from '../js/text.js';
import { createAim } from './aim.js';
import { createEffects } from './effects.js';
import { createBirds } from './birds.js';
import { createFish } from './fishes.js'; import { lineTo, lipOf } from '../js/lip.js';
import { DECK, EYE, HOME, Reef, TIP, YOU, lengthOf, weightText } from './reef.js';
import { LINE } from './reeffight.js';
import { WORDS } from './words.js';
// a fish with a name is only ever 'a big one' until it is in the net, and so is any other over BIG lb, so that the clue doesn't give it away
const W = WORDS.reef, BIG = 10, SHORT = 9, LONG = 32, PER_TURN = .95;          // metres of line for one turn of the handle: a bigger reel than on the Menai, for deeper water

export function playReef({ stage, scene, camera, panel, sound, tackle, time, gotAway }) {
  const P = stage.place, you = { x: 0, z: 0 }, aiming = createAim({ scene, camera, panel, sound, you, eye: DECK + EYE, near: SHORT, far: LONG, start: 16, y: .3, ahead: -1 }), from = { x: 0, z: 0 };
  const fx = createEffects({ stage, sound, panel, perTurn: PER_TURN, swell: .2 });
  let g, castAt = 16, near = 20, spots = null, due = 0, aim = 0, away = 0, pitch = -.13, crank = 0, lean = 0, swing = 0, bend = 0, fly = 0, held = 0, done = 0, hung = null;
  const chart = createDepthChart(panel.ui.root.querySelector('.interest > div'), T.depth, { depth: (x, z) => g.depth(x, z), cover: () => ({ d: 9 }) }), target = new THREE.Vector3(), gulls = createBirds(scene, 7, 'gull', 7), fish = new Map(); let lureId = 'soft', lure = null; const setLure = id => { if (lure && id === lureId) return; if (lure) scene.remove(lure.group); lureId = id; lure = createLure(id); lure.group.scale.setScalar(1.5); scene.add(lure.group); g?.use(id); };
  const model = f => { if (!fish.has(f.id)) { const m = createFish('pollack', lengthOf(f), f.face || f.id + 1, f); scene.add(m.group); fish.set(f.id, m); } return fish.get(f.id); };
  // the reefs, dark under the water
  const c = document.createElement('canvas'); c.width = c.height = 64; { const q = c.getContext('2d'), r = q.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(5,17,18,.9)'); r.addColorStop(.55, 'rgba(5,17,18,.55)'); r.addColorStop(1, 'rgba(5,17,18,0)'); q.fillStyle = r; q.fillRect(0, 0, 64, 64); }
  const dark = new THREE.CanvasTexture(c), patches = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: dark, transparent: true, depthWrite: false, opacity: .55, fog: false })); m.layers.set(1); m.renderOrder = 11; m.position.y = .3; scene.add(m); return m; });
  function events(F) {
    for (const e of g.events.splice(0)) {
      const K = e.type;
      if (K === 'splash') setTimeout(() => { stage.splash(e.x, e.z, .4); sound.play('plop', .8); }, 750);
      else if (K === 'follow') e.name || e.w > BIG ? panel.say(...W.by.follow(e.likes), 3) : panel.say(W.follow[e.kind], W.want[e.kind], 3); else if (K === 'left') panel.say(e.name ? W.by.left : W.left[e.kind], W.why[e.why], 3); else if (K === 'spat' && e.slipped) panel.say(W.slipped); else if (K === 'spat' && e.name) panel.say(W.by.spat);
      else if (K === 'top') fx.top(e); else if (K === 'hit') { fx.bite(); sound.play('strike', .8); stage.splash(e.x, e.z, .4); } else if (K === 'hooked') panel.say(e.name || g.fight?.fish.w > BIG ? W.by.hooked : W.hooked[e.kind], W.first[e.kind], 3);
      else if (K === 'dive') { fx.jolt(.6); sound.play('twitch', .8); } else if (K === 'run') sound.play('splash', .4); else if (K === 'thrash') { fx.jolt(.35); stage.splash(e.x, e.z, 1.2); sound.play('bigsplash', .7); }
      else if (K === 'over') { const got = e.why === 'netted', n = F.fish.name, sub = got ? '' : gotAway?.(F.fish) || ''; if (!got) fx.jolt(.5); sound.play(got ? 'fanfare' : 'snap'); if (got) { stage.splash(e.x, e.z, .8); hung = F.fish; } panel.say(got ? `${n || W.name[e.kind]}: ${weightText(e.w)}` : W.over[e.why], sub, 3.6); done = got ? 1.3 : 3.4; }
      else if (W[K] && typeof W[K] === 'string' && K !== 'twitch' && K !== 'stuck') panel.say(W[K]);
    }
  }
  const place = () => { Object.assign(you, g.you); from.x = you.x; from.z = you.z - TIP; P.at.set(g.boat.x, g.boat.z); };
  setLure(lureId);
  return {
    setLure, start(seed, opts) { for (const m of fish.values()) { scene.remove(m.group); m.dispose(); } fish.clear(); g = new Reef(seed, { time, lure: lureId, ...opts }); aim = away = done = fly = held = 0; spots = hung = null; fx.reset(); aiming.reset(); place(); }, get rules() { return g; }, title: W,
    update(dt, t) {
      let F = g.fight, twitch = 0; const l = g.lure, turns = panel.wind, wind = turns * PER_TURN; panel.setMode(fx.landing ? 'land' : g.ready || F?.result ? F ? 'cast' : 'aim' : F ? 'fight' : g.bite ? 'strike' : fly ? 'cast' : 'retrieve');
      if (g.ready) {
        if (!spots || (due -= dt) < 0) { spots = g.spots(LONG - 1); due = 3; } const c = aiming.aiming(dt, t, spots, p => rockOff(p.x, p.z).d < 0 ? { bad: true, text: GAME.on_.rock } : { text: '' }); aim = aiming.at.a; pitch = aiming.pitch;
        if (c) { g.cast(c.bearing, c.d, c.neat); castAt = c.d; fly = .8; spots = null; fx.cast(c, aiming.word); }
      } else { const tw = panel.hit('twitch'); if (tw && l && !fly) twitch = tw.way || -(l.way || 1); if (panel.hit('strike')) { const r = g.strike(); sound.play('strike'); if (r === 'hooked') fx.jolt(.6); if (r === 'early') panel.say(W.early); F = g.fight; } }
      const turn = F ? panel.lean : 0; fx.step(dt, F); fly = Math.max(0, fly - dt); const pull = fx.landing || F?.canNet ? fx.draw(dt, F, { x: you.x, z: you.z - 1.35 }, () => F.finish('netted')) : 0; if (!fx.landing) g.update(dt, { wind: fly ? 0 : wind * (F ? 1.35 : 1), twitch, lean: turn }); place(); P.ride(t); events(F);
      if (twitch) { held = .28 * twitch; sound.play('twitch', .5); } held *= Math.exp(-dt * 5); lean += ((F ? turn : clamp(held * 5, -1, 1)) - lean) * Math.min(1, dt * 9); crank += (pull || turns) * 6.283 * dt; sound.reel(fx.landing ? pull : turns); sound.drag(F?.giving ? .7 : 0); const back = g.ready ? panel.drawn : 0; swing += (back - swing) * Math.min(1, dt * (back ? 12 : 16));
      if (F?.result && (done -= dt) <= 0) { g.finish(); hung = null; }
      // the water: the reefs, and gulls over the nearest
      const by = g.reefs.filter(q => Math.abs(q.x - you.x) < 46).sort((a, b) => Math.abs(a.x - you.x) - Math.abs(b.x - you.x)), lively = by[0]; patches.forEach((m, i) => { const q = by[i]; m.visible = !!q; if (q) { m.position.x = q.x; m.position.z = q.z; m.scale.set(q.r * 1.35, 1, q.r * 1.2); } });
      gulls.update(dt, t, lively ? { x: lively.x, z: lively.z, r: 7, busy: false } : { x: you.x, z: you.z - 40, r: 10, busy: false });
      const tip = tackle.tip, at = F ? F.fish : g.bite?.fish || g.lure, show = F ? F.fish : g.bite?.fish || g.follower; for (const m of fish.values()) m.group.visible = false;
      if (show && !hung && show.y < 2.4) { const m = model(show); m.group.visible = true; m.group.position.set(show.x, -Math.max(.12, show.y * .6) + (F?.mood === 'thrash' ? .16 * Math.sin(t * 17) : 0), show.z); m.group.rotation.set(0, -show.h, 0, 'YXZ'); m.update(dt, { speed: show.speed, turn: show.turn }); if (F && show.y < 1 && Math.random() < dt * 7) stage.splash(show.x, show.z, F.mood === 'thrash' ? .8 : .3); }
      fx.rolling(dt, t, model);
      if (hung) { const m = model(hung), G = m.group, long = lengthOf(hung); G.visible = true; G.position.set(tip.x, tip.y - .12 - long * .5, tip.z - .1); G.rotation.set(0, .35 * Math.sin(t * 2.2), Math.PI / 2 - .12, 'YXZ'); m.update(dt, { speed: .4 }); }
      if (hung || !at || F?.result) target.set(tip.x, tip.y - (hung ? .13 : .55), tip.z); else { const k = fly && l ? 1 - fly / .8 : 1; k < 1 ? target.set(lerp(tip.x, at.x, k), lerp(tip.y, 0, k) + 9 * k * (1 - k), lerp(tip.z, at.z, k)) : target.set(at.x, .24, at.z); }          // over the swell, or the line would go under before it got there
      if (hung) lipOf(model(hung), target); else if (at && at === show && !F?.result && fish.get(at.id)?.group.visible) lineTo(fish.get(at.id), target);       // tight to where it goes into the water, as on the Broads
      lure.group.visible = !F && !g.bite && (!l || !!fly); lure.group.position.copy(target); lure.group.rotation.set(0, .6, 1.4); lure.update(dt, { speed: 0, action: 0, twitch: false, depth: 0 });
      bend += ((fx.landing ? .55 : hung ? .3 + hung.w * .02 : F && !F.result ? clamp(.14 + F.tension / LINE.limit * .85) : g.bite ? .55 : l ? clamp(.05 + .07 * wind, 0, .2) + (l.stuck ? .35 * clamp(wind) : 0) + Math.abs(held) * .4 : .03) - bend) * Math.min(1, dt * 9);
      const far = at ? Math.hypot(at.x - you.x, at.z - you.z) : 0;
      if (at && !fly && !hung) { const a = clamp(Math.atan2(at.x - you.x, Math.max(.8, you.z - at.z)), -1.25, 1.25), want = far < 9 ? lerp(-.46, -.2, clamp((far - 3) / 6)) : -.14; away += (a - away) * Math.min(1, dt * 2.5); pitch += (want - pitch) * Math.min(1, dt * 3); if (!F) aim = aiming.at.a = away; aiming.pitch = pitch; } else { if (!hung) away = aim; if (!g.ready) pitch += ((hung ? -.1 : -.13) - pitch) * Math.min(1, dt * 3); }
      // the screen
      const f = g.follower;
      if (!g.ready) aiming.out(dt, t, at && !fly && !hung && !F?.result && far > 3.4 ? { x: at.x, z: at.z, a: F ? .55 : .8, warm: !F && l ? fx.warm(f ? g.interest * 1.2 : 0) : 0 } : null);
      if (l && !F) { const a = l.advice; panel.ui.interest(g.interest, a, W.tell[a]); panel.ui.snag(l.stuck ? 'both' : 0); chart.show({ from, x: l.x, z: l.z, y: l.y, cast: castAt, best: bed => g.band(bed) }, dt); { const in_ = HOME + TIP; panel.ui.far(near = aiming.feet(Math.max(0, far - in_) * castAt / Math.max(1, castAt - in_))); } } else chart.show(null);
      if (F && !F.result) {
        const need = F.side && F.mood !== 'rest' ? -Math.sign(F.right) : 0, dive = F.mood === 'dive', k = F.scale ??= Math.max(12, near) / Math.max(6, aiming.feet(F.hookedAt - LINE.net)), ft = fx.landing ? (fx.out && Math.max(1, aiming.feet(fx.out))) : Math.max(1, Math.round(aiming.feet(Math.max(0, F.dist - LINE.net)) * k));      // it starts from what the lure read, and only ever means how far out
        panel.ui.lean(need, need * turn > .3, undefined, F.heed < -.6); if (!fx.landing) { panel.ui.level(panel.input.level); panel.ui.tension(F.gauge, F.stamina, F.safe, HOT, turns > .15); }
        panel.ui.fishOut(ft);
        panel.ui.coach(F.loose > .6 && !fx.landing ? GAME.slackLine : F.warn > 0 ? dive ? W.about : W.off_ : dive ? F.off < .8 ? W.low : '' : F.mood === 'thrash' ? GAME.ease : F.mood === 'run' ? need ? '' : GAME.letRun : fx.landing ? '' : F.tension > LINE.limit * .8 ? GAME.tooHard : GAME.windNow);
      }
      return { wet: !!at && !fly && !hung && !F?.result, pull: F && !F.result ? F.tension / LINE.limit : 0, kick: fx.kick, yaw: YOU.yaw - (g.ready ? aim : away), pitch, zoom: hung ? 0 : aiming.zoom(g.ready ? aiming.at.d : far) * .8, bend, crank, lift: hung ? 1.15 : 0, lean, swing, slack: F && !fx.landing ? F.loose * .5 : l || F || g.bite ? 0 : .2, target, giving: !!F?.giving, shake: F?.mood === 'dive' && !F.warn ? .5 : 0 };
    },
    score: () => g.caught.reduce((a, f) => a + f.w, 0), get over() { return g.over && !g.fight; },
  };
}
