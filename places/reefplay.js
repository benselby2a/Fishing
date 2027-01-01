// Playing St Martin's Point: what is the reef's own, for swimplay.js. You stand at the rail of the boat, facing the lighthouse.
import * as THREE from '../lib/three.module.min.js';
import { coaching } from '../js/reel.js';
import { GAME } from '../js/gametext.js';
import { rockOff } from './martins.js';
import { createBirds } from './birds.js';
import { DECK, EYE, HOME, Reef, TIP, YOU, lengthOf, weightText } from './reef.js';
import { LINE } from './reeffight.js';
import { playWith } from './swimplay.js';
import { WORDS } from './words.js';
const W = WORDS.reef, off = (x, z) => rockOff(x, z).d; let boat = 0;
// the reefs, dark under the water, and gulls over the nearest
function sight({ scene }) {
  const c = document.createElement('canvas'); c.width = c.height = 64; { const q = c.getContext('2d'), r = q.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(5,17,18,.9)'); r.addColorStop(.55, 'rgba(5,17,18,.55)'); r.addColorStop(1, 'rgba(5,17,18,0)'); q.fillStyle = r; q.fillRect(0, 0, 64, 64); }
  const dark = new THREE.CanvasTexture(c), gulls = createBirds(scene, 7, 'gull', 7), patches = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: dark, transparent: true, depthWrite: false, opacity: .55, fog: false })); m.layers.set(1); m.renderOrder = 11; m.position.y = .3; scene.add(m); return m; });
  return { update(g, dt, t) {
    const you = g.you, by = g.reefs.filter(q => Math.abs(q.x - you.x) < 46).sort((a, b) => Math.abs(a.x - you.x) - Math.abs(b.x - you.x)), lively = by[0]; patches.forEach((m, i) => { const q = by[i]; m.visible = !!q; if (q) { m.position.x = q.x; m.position.z = q.z; m.scale.set(q.r * 1.35, 1, q.r * 1.2); } });
    gulls.update(dt, t, lively ? { x: lively.x, z: lively.z, r: 7, busy: false } : { x: you.x, z: you.z - 40, r: 10, busy: false });
  } };
}
// a bigger reel than on the Menai, for deeper water
export const playReef = playWith({ R: { DECK, EYE, TIP, YOU, lengthOf, weightText, shore: (x, z) => Math.min(off(x, z), boat - z - .8) }, W, kind: 'pollack', first: 'soft', BIG: 10, SHORT: 9, LONG: 32, PER_TURN: .95, lure: 1.5, deep: true, haul: 1.35, limit: LINE.limit, home: HOME + TIP, net: 1.35, ahead: -1, turn: YOU.yaw, up: .3, seen: 4, sight,
  rules: (seed, o) => new Reef(seed, o), spots: (g, far) => g.spots(far - 1), fresh: 3, depth: (g, x, z) => g.depth(x, z), best: (g, bed) => g.band(bed), model: f => lengthOf(f), tell: (g, a) => W.tell[a],
  over: p => (off(p.x, p.z) < 0 ? { bad: true, text: GAME.on_.rock } : { text: '' }),
  aboard(g, you, from, stage, t) { Object.assign(you, g.you); from.x = you.x; from.z = you.z - TIP; boat = you.z; stage.place.at.set(g.boat.x, g.boat.z); if (t !== undefined) stage.place.ride(t); },
  from: F => (F.side && F.mood !== 'rest' ? -Math.sign(F.right) : 0), shakes: F => (F.mood === 'dive' && !F.warn ? .5 : 0),
  // it starts from what the lure read, and only ever means how far out
  outOf: (F, near, feet) => feet(Math.max(0, F.dist - LINE.net)) * (F.scale ??= Math.max(12, near) / Math.max(6, feet(F.hookedAt - LINE.net))),
  coach(F, landing) { const dive = F.mood === 'dive'; return landing ? '' : F.loose > .6 ? GAME.slackLine : F.warn > 0 ? dive ? W.about : W.off_ : dive ? F.off < .8 ? W.low : '' : GAME[coaching(F, false, F.mood === 'run')]; },
  on: {
    splash(e, { stage, sound }) { setTimeout(() => { stage.splash(e.x, e.z, .4); sound.play('plop', .8); }, 750); },
    hit(e, { stage, sound, fx }) { fx.bite(); sound.play('strike', .8); stage.splash(e.x, e.z, .4); },
    dive(e, { sound, fx }) { fx.jolt(.6); sound.play('twitch', .8); }, run(e, { sound }) { sound.play('splash', .4); },
    thrash(e, { stage, sound, fx }) { fx.jolt(.35); stage.splash(e.x, e.z, 1.2); sound.play('bigsplash', .7); },
  } });
