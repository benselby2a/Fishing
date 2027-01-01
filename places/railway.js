// The Lymington branch: the low bridge over the river on its posts, and the train, which goes over it every minute or so and comes back.
import * as THREE from '../lib/three.module.min.js';
import { Shape, dress } from '../js/air.js';
import { PX, frame, off, slab } from './houses.js';
import { RAILWAY, SPAN } from './lymington.js';
import { GAP, LONG, createTrain } from './traincar.js';

const DECKS = 2.75, IRON = [.10, .105, .11], SPEED = 10, EVERY = 80, FIRST = 14;
export function createRailway(scene, mat) {
  const s = new Shape(), run = [0]; for (let i = 1; i < RAILWAY.length; i++) run.push(run[i - 1] + Math.hypot(RAILWAY[i][0] - RAILWAY[i - 1][0], RAILWAY[i][1] - RAILWAY[i - 1][1])); const all = run.at(-1);
  const at = d => { let i = 0; while (i < run.length - 2 && d > run[i + 1]) i++; const k = (d - run[i]) / (run[i + 1] - run[i]), a = RAILWAY[i], b = RAILWAY[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }, bit = (d, e) => { const [x, z] = at(d), [x1, z1] = at(e), l = Math.hypot(x1 - x, z1 - z), t = [(x1 - x) / l, (z1 - z) / l]; return [frame([x, 0, z], t, [-t[1], t[0]]), l]; };
  const from = run[SPAN[0]] - 4, to = run[SPAN[1]] + 4, n = Math.round((to - from) / 4.4), step = (to - from) / n;
  for (let i = 0; i < n; i++) { const [F, l] = bit(from + i * step, from + (i + 1) * step); slab(s, F, -.02, l + .02, DECKS - .55, DECKS - .12, -2.3, -1.9, IRON); slab(s, F, -.02, l + .02, DECKS - .55, DECKS - .12, 1.9, 2.3, IRON); slab(s, F, 0, l, DECKS - .2, DECKS, -2.5, 2.5, [.20, .185, .165]); for (const q of [-.72, .72]) slab(s, F, 0, l, DECKS, DECKS + .15, q - .04, q + .04, [.24, .17, .13]);
    for (const q of [-1.75, 1.75]) { s.tube([[...F.at(0, -4, q * 1.12), .19], [...F.at(0, DECKS - .5, q), .19]], 9, [.16, .15, .135]); s.tube([[...F.at(0, .5, q * 1.05), .07], [...F.at(0, DECKS - .6, -q), .07]], 5, IRON); } slab(s, F, -.2, .2, DECKS - .75, DECKS - .5, -2.3, 2.3, IRON);
    for (const q of [-2.45, 2.45]) { const w = Math.max(.05, PX * off(F)) / 2; for (const h of w > .06 ? [.55, 1.1] : [.4, .75, 1.1]) slab(s, F, 0, l, DECKS + h - w, DECKS + h + w, q - .02, q + .02, IRON); for (let j = 0; j < 3; j++) slab(s, F, j * l / 3 - w, j * l / 3 + w, DECKS - .1, DECKS + 1.1, q - .03, q + .03, IRON); } }
  for (let d = 0; d < all - 6; d += 6) if (d < from || d > to) { const [F, l] = bit(d, d + 6); for (const q of [-.72, .72]) slab(s, F, 0, l, DECKS, DECKS + .15, q - .04, q + .04, [.24, .17, .13]); }
  const bridge = new THREE.Mesh(s.build(), mat); bridge.castShadow = bridge.receiveShadow = bridge.userData.rock = true; bridge.frustumCulled = false; scene.add(bridge);
  const train = createTrain(dress), { coaches } = train, long = 3 * (LONG + GAP); scene.add(...coaches);
  return { glow: train.glow, over: false,        // over: whether it is on the bridge now, for the sound of it
    update(t) { const since = t - FIRST, trip = Math.floor(since / EVERY), back = trip % 2 !== 0, d = (since - trip * EVERY) * SPEED + from - 190, on = since >= 0 && d > long && d < Math.min(all, to + 260); this.over = on && d > from && d - long < to; coaches.forEach((g, i) => { g.visible = on; if (!on) return; const front = d - i * (LONG + GAP), p = q => at(Math.max(0, Math.min(all, back ? from + to - q : q))), [ax, az] = p(front - 3.3), [bx, bz] = p(front - LONG + 3.3); g.position.set((ax + bx) / 2, DECKS + .13, (az + bz) / 2); g.rotation.y = Math.atan2(ax - bx, az - bz); }); } };
}
