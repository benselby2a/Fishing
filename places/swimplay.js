// Playing anywhere but the Menai Strait, on the screen: aiming, the cast, the lure, the fight and the net. The camera and the rod are the Menai's own (js/eye.js).
// What is different about each place is in its kit: broadsplay.js, harbourplay.js, reefplay.js.
// kit: { rules(seed, opts), kind, first: lure to start with, BIG lb, reach: of each lure, PER_TURN, W: its words, lure: its scale, deep: the lure is out of sight once it is down,
//   R: { DECK, EYE, TIP, YOU, cover, depth, lengthOf, shore }, limit: what the line bears, haul: how much quicker a fish is wound than a lure, home: metres from you at which a lure is in, net: how near a fish is drawn,
//   ahead: 1 if you face +z, -1 if -z, turn: what to add to a yaw in the world for one on the boat, up: how high marks and the line's end lie, for a swell, seen: metres down a fish can be seen,
//   spots(g), fresh: seconds before they are looked for again, track(g, spots), over(p): { bad: what is in the way, for GAME.blocked, text }, best(g, bed), depth(g, x, z), tell(g, advice, turning): words for the interest panel, from(F): the side to lean to,
//   home: metres from you at which a lure is lifted out, coach(F, landing), shakes(F), aboard(g, you, from, stage, t), model(f): a fish's length, on: { event(e, tools) }, sight({ scene, stage, sound }): what else is to be seen, with update(g, dt, t, fish) and reset() }
import { HAUL, HOT, PER_TURN, coaching } from '../js/reel.js'; import * as THREE from '../lib/three.module.min.js';
import { createLure } from '../js/lures.js';
import { clamp, lerp, smooth } from '../js/strait.js';
import { T } from '../js/text.js';
import { GAME } from '../js/gametext.js';
import { createRod, createTwitch } from '../js/eye.js';
import { createEffects } from './effects.js';
import { createAim } from './aim.js'; import { REACH, flying, goesIn } from '../js/cast.js';
import { createDepthChart } from '../js/depthchart.js';
import { createFish } from './fishes.js'; import { lineTo } from '../js/lip.js';
import { createEnd, createSwimmer, fishBy, outBy, shownAt, tugOf } from '../js/swimming.js';
// a fish with a name is only ever 'a big one' until it is in the net, and so is any other over BIG lb, so that the clue doesn't give it away
const NONE = { from: 0, lead: .4 }, KIT = { PER_TURN: PER_TURN.pike, haul: HAUL.pike, ahead: 1, turn: 0, up: .06, seen: 9, fresh: Infinity, net: 1.1, lure: 1.7, on: {}, home: 0 };
export const playWith = kit => function play({ stage, scene, camera, panel, sound, tackle, time, gotAway, eye }) {
  const K = { ...KIT, ...kit }, { W, R } = K, { DECK, EYE, TIP, YOU } = R, EIGHT = K.EIGHT || NONE, TOP = K.up > .1 ? .27 : .02, sight = K.sight?.({ scene, stage, sound }), { ui } = panel, HOME = K.ahead > 0 ? Math.PI : 0;
  const you = { x: YOU.x, z: YOU.z }, from = { x: YOU.x, z: YOU.z + TIP * K.ahead }, aiming = createAim({ scene, camera, panel, sound, you, y: K.up, ahead: K.ahead }), fx = createEffects({ stage, sound, panel, perTurn: K.PER_TURN, swell: K.up > .1 ? .2 : undefined });
  const rod = createRod(), tw = createTwitch(), target = new THREE.Vector3(), fish = new Map(), end = createEnd(), deep = K.depth || ((g, x, z) => R.depth(x, z)); let g, spots = null, due = 0, crank = 0, castAt = 10, near = 20, top = 0, left = 9, fly = 0, thrown = null, late = [], done = 0, struck = 0, lure = null, lureId = K.first;
  const chart = createDepthChart(ui.root.querySelector('.interest > div'), T.depth, { depth: (x, z) => deep(g, x, z), cover: R.cover || (() => ({ d: 9 })) });
  const setLure = id => { if (lure && id === lureId) return; if (lure) scene.remove(lure.group); lureId = id; lure = createLure(id); lure.group.scale.setScalar(K.lure); scene.add(lure.group); g?.use(id); spots = null; }; setLure(lureId);
  const model = f => { if (!fish.has(f.id)) { const m = createFish(K.kind, K.model(f), f.face || f.id + 1, f); m.swim = createSwimmer(); scene.add(m.group); fish.set(f.id, m); } return fish.get(f.id); };
  const tools = { stage, sound, panel, fx };
  function happen(e, F, slipped) {
    const E = e.type, told = fx.tell(e, { W, big: K.BIG, slipped, on: !!g.lure });
    if (E === 'splash') return goesIn(stage, sound, e.x, e.z, lureId, clamp((you.x - e.x) * K.ahead / 25, -1, 1));
    if (K.on[E]) return K.on[E](e, tools);
    if (E === 'top') fx.top(e);
    else if (E === 'scatter') panel.say(...W.scatter(e.hard), 3.4);
    else if (E === 'turn') panel.say(W.turn[e.how], 1);
    else if (E === 'over') done = fx.over(e.why, F.fish, gotAway);
    else if (E === 'eight' && (e.name || e.w > K.BIG) && W.by?.eight) panel.say(...W.by.eight(e.beat), 3);
    else if (E === 'twitch') { if (e.good) stage.ripple(g.lure?.x || 0, g.lure?.z || 0, .35); }
    else {
      if (!told) { if (E === 'reeds') panel.say(F ? GAME.making : W.reeds); else if (typeof W[E] === 'string') panel.say(W[E]); else if (Array.isArray(W[E])) panel.say(...W[E], 3.4); }
      if (E === 'hit') { fx.bite(); stage.splash(e.x, e.z, 1.3); sound.play('bigsplash'); } else if (E === 'jump') { fx.jolt(.35); stage.splash(e.x, e.z, 1.5); sound.play('bigsplash'); } else if (E === 'run') sound.play('splash', .4);
    }
  }
  const home = t => K.aboard?.(g, you, from, stage, t);
  return {
    setLure, get rules() { return g; }, title: W,
    start(seed, opts) { for (const m of fish.values()) { scene.remove(m.group); m.dispose(); } fish.clear(); sight?.reset?.(); g = K.rules(seed, { time, lure: lureId, ...opts }); done = fly = struck = late.length = 0; spots = null; tw.forget(); fx.reset(); aiming.reset(); home(); eye.face(HOME); },
    update(dt, t) {
      let F = g.fight, way = 0, slipped = false; const l = g.lure, turns = panel.wind, wind = turns * K.PER_TURN, over = () => !!F?.result;
      panel.setMode(fx.landing ? 'land' : g.ready || over() ? F ? 'cast' : 'aim' : F ? 'fight' : g.bite ? 'strike' : fly ? 'cast' : 'retrieve'); struck = Math.max(0, struck - dt * 1.6);
      // ---- what you do
      if (g.ready) {
        if (!spots || (due -= dt) < 0) { spots = K.spots(g); due = K.fresh; } const c = aiming.aiming(dt, t, spots, K.over, REACH[K.place][lureId]); K.track?.(g, spots);
        if (c) { const tip = tackle.tip; g.cast(c.bearing, c.d, c.neat, c.power); castAt = c.d; fly = c.lasts; thrown = { ...c, from: { x: tip.x, y: tip.y, z: tip.z } }; spots = null; }
      } else {
        const j = panel.hit('twitch'); if (j && l && !fly) { tw.jerk(j.way || -(l.way || 1)); sound.play('twitch', .5); }
        if (panel.hit('strike')) { const r = g.strike(); struck = 1; sound.play('strike'); if (r === 'hooked') fx.jolt(.6); slipped = r === 'slipped'; if (r === 'early') panel.say(GAME.early, GAME.earlyMore); F = g.fight; }
      }
      way = tw.step(dt) || 0; if (F || !l) way = 0; const turn = F ? panel.lean : 0; fx.step(dt, F, you); const up = fly > 0; fly = Math.max(0, fly - dt);
      const pull = fx.landing || F?.canNet ? fx.draw(dt, F, { x: you.x, z: you.z + K.net * K.ahead }, () => F.finish('netted')) : 0;
      if (fx.landing || fly && l) g.sail?.(dt); else g.update(dt, { wind: F ? wind * K.haul : wind, twitch: way, lean: turn });
      home(t); for (const e of g.events.splice(0)) if (fly && (e.type === 'splash' || e.type === 'scatter')) late.push(e); else happen(e, F, slipped);
      // the cast comes down
      if (up && !fly) { if (l) fx.cast(thrown, g.made.at(-1).neat); for (const e of late.splice(0)) happen(e, F, slipped); }
      if (over() && (done -= dt) <= 0) g.finish();
      crank += (pull || turns) * 6.283 * dt; sound.reel(fx.landing ? pull : turns); sound.drag(F?.giving ? .7 : 0);
      // ---- the fish that can be seen: the one following, biting or hooked
      const on = F && !over(), strain = F ? F.tension / K.limit : 0, show = F ? F.fish : g.bite?.fish || g.eight?.fish || g.follower; for (const m of fish.values()) m.group.visible = false;
      const m = show && model(show), S = m ? m.swim.follow(show, dt, t, m.length, on ? { from, go: fx.landing ? 0 : F.stamina, room: R.shore } : null) : null;
      if (S && S.y < K.seen) {
        const out = F?.mood === 'thrash' && F.since !== undefined ? Math.sin(clamp(F.since / 1.5) * Math.PI) : 0, toss = out * Math.sin(t * 16), low = K.up > .1 ? .12 : lerp(.14, .11, out);
        m.group.visible = true; m.group.position.set(S.x, -Math.max(low, top += ((on ? shownAt(S.y * .57, S.y, tackle.tip.y, K.deep && K.seen) : S.y * .57) - top) * (on ? Math.min(1, dt * 3) : 1)) + out * .02 * toss, S.z); m.group.rotation.set(.35 * toss, -S.h + .3 * toss, 0, 'YXZ'); m.update(dt, { speed: S.speed + out * 2, turn: S.turn });
        if (out && Math.random() < dt * 12) stage.splash(S.x, S.z, .5); if (S.y < 1.2 && Math.random() < dt * (F ? 4 : 1.2)) stage.ripple(S.x, S.z, F ? .7 : .4); if (K.up > .1 && F && S.y < 1 && Math.random() < dt * 7) stage.splash(S.x, S.z, .3);
      }
      fx.rolling(dt, t, model, show); sight?.update(g, dt, t, show);
      // ---- the line: straight to where it goes into the water. Drawn on down to the lure, it would seem to drop in at your feet
      const tug = on && S ? tugOf(S, strain * 2) : { bend: 0, slack: 0 }, at = over() ? null : (F || g.bite) && S ? S : g.lure, tip = tackle.tip, k = fly && l ? 1 - fly / thrown.lasts : 1, air = k < 1 && at ? flying(thrown, k, thrown.from, at.x, at.z, TOP) : null;
      if (!at) target.set(tip.x, tip.y - .55, tip.z); else if (air) target.copy(air); else target.set(at.x, TOP, at.z);
      if (at && at === S && m.group.visible) { lineTo(m, target); if (K.deep) target.y = lerp(target.y, TOP, smooth(.35, .9, -target.y)); }       // in deep water one well down is shown by where the line goes in
      end(target, !at ? 'off' : at === S ? 'fish' : 'lure', dt);
      lure.group.visible = !F && !g.bite && (!K.deep || !l || !!fly); lure.group.position.copy(target); if (air) lure.group.rotation.set(0, -air.h, air.pitch, 'YXZ'); else lure.group.rotation.set(0, l && !K.deep ? -l.h : .6, l && !K.deep ? 0 : 1.4); lure.update(dt, { speed: l?.speed || 0, action: l?.action || 0, twitch: tw.dart, depth: 0 });
      // ---- the rod and where you look, as on the Menai Strait
      const back = g.ready ? panel.drawn : 0, far = at ? Math.hypot(at.x - you.x, at.z - you.z) : 0, hard = tw.hard, e = g.eight;
      const r = rod.settle(dt, { swing: back, snap: hard, lean: e && l ? clamp((you.x - l.x) * K.ahead, -1, 1) : F ? turn : tw.side * hard * .8,
        lift: struck + (e ? -.5 : fx.landing ? lerp(.8, .2, clamp(far / 3)) : on ? .1 + strain * .12 : g.ready ? .15 : fly ? lerp(-.2, .1, k) : hard * (tw.side ? .35 : .7)),
        bend: fx.landing ? .55 : on ? clamp(.1 + strain * .9) : l ? clamp(.04 + .06 * wind + (l.stuck ? .35 * clamp(wind) : 0) + (g.bite ? .45 : 0) + hard * .12, 0, .8) : .03,
        slack: F && !fx.landing ? F.loose * .8 : F || g.bite ? 0 : fly ? .35 : l ? clamp(.6 - wind * .6, .06, .6) : .2 });
      const ring = g.ready ? aiming.point() : null, going = fly && l ? { x: l.x, z: l.z, y: target.y * .5 } : null, close = e ? .25 : 1;
      eye.update(dt, t, { x: you.x, z: you.z, high: DECK + EYE, home: HOME, mode: panel.mode, most: 1.35, still: -.12, zoom: ring ? .35 : fly ? k * .5 : F ? F.mood === 'thrash' ? 1 : .7 : 1,
        follow: ring ? { ...ring, y: 0 } : going || (at ? { x: you.x + (at.x - you.x) * close, y: 0, z: at.z } : null) });
      if (!g.ready && at && !fly && !F && !e) aiming.at.a = clamp(Math.atan2((you.x - at.x) * K.ahead, Math.max(.8, (at.z - you.z) * K.ahead)), -1.15, 1.15);          // the next cast starts from where you are looking
      // ---- what the screen says
      if (!g.ready) aiming.out(dt, t, at && !fly && far > 3.4 && F?.mood !== 'walk' ? { x: at.x, z: at.z, a: F ? .9 : .8, fish: !!F, warm: !F && l ? fx.warm(g.follower || e ? g.interest * 1.2 : 0) : 0, near: eye.scale() } : null);
      const side = e?.side ? -e.side : 0, now = side && e.run > e.best[0] - EIGHT.lead; ui.snag(l?.stuck && !F ? 'both' : now ? side : 0, !l?.stuck);
      if (l && !F) { const a = l.advice; ui.interest(g.interest, a, K.tell(g, a, now ? side : 0)); chart.show({ from, x: l.x, z: l.z, y: l.y, cast: castAt, best: bed => K.best(g, bed, time) }, dt); ui.far(near = aiming.feet(left = outBy(far, K.home, castAt))); } else chart.show(null);
      if (on) {
        const need = K.from(F); ui.lean(need, need * turn > .3, undefined, F.heed < -.6); if (!fx.landing) { ui.level(panel.input.level); ui.tension(F.gauge, F.stamina, F.safe, HOT, turns > .15); }
        near = fx.landing ? fx.out && Math.max(1, Math.min(near, aiming.feet(fx.out))) : Math.max(1, aiming.feet(left += (fishBy(far, Math.hypot(at.x - tip.x, at.z - tip.z), K.home, castAt) - left) * Math.min(1, dt * 4))); ui.fishOut(near); ui.coach(K.coach?.(F, fx.landing) ?? (fx.landing ? '' : GAME[coaching(F, F.mood === 'thrash', F.mood === 'run')]));
      }
      eye.jolt(fx.kick);
      return { look: eye, turn: K.turn, wet: !!at && !fly, pull: on ? strain : 0, crank, target, ...r, snap: hard, bend: clamp(r.bend + tug.bend), slack: r.slack + tug.slack, giving: !!F?.giving, shake: F && K.shakes?.(F) || 0 };
    },
    score: () => g.caught.reduce((a, f) => a + (f.w ?? f), 0), get over() { return g.over && !g.fight; },
  };
};
