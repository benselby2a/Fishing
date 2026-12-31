// Lymington harbour in winter: the pontoon by Town Quay, yachts on their moorings, the quay with its lights, saltmarsh, the ferry, and the Isle of Wight across the Solent.
import * as THREE from '../lib/three.module.min.js';
import { survey } from '../js/drape.js';
import { NOISE, Shape, dress, fbm } from '../js/air.js';
import { frosted } from '../js/frost.js';
import { lerp, mulberry, smooth } from '../js/strait.js';
import { DECK, YACHTS, YOU, depth, east, shore, west } from './lymington.js';
import { coast } from './cornwall.js';
import { quayhouses } from './quayhouses.js';
import { createYachts } from './yachts.js';

const QUAY = 1.75;        // how high the quay stands
export async function buildLymington({ scene, tick = async () => {} }) {
  land(scene); await tick(.3); const windows = quay(scene); await tick(.45); pontoon(scene); await tick(.6); const yachts = createYachts(scene, YACHTS); await tick(.8); const boat = ferry(scene), lamps = lights(scene);
  // the island: low by Yarmouth, the downs behind it, falling away west to the Needles (on the right as you look)
  coast(scene, [[-50, 2300, 4, 300], [-40, 2200, 66, 500], [-26, 2050, 128, 700], [-10, 2000, 104, 800], [4, 2000, 78, 800], [18, 2100, 104, 900], [36, 2300, 62, 800], [50, 2500, 6, 300]], { step: .25, sheer: 8, share: .25 });
  scene.updateMatrixWorld(true); survey(scene, YOU.x, YOU.z); let glow = 1;
  return { light: { at: [2, 24], wide: 42, tall: 34 }, sea: { box: { x: -26, z: -20, w: 96, d: 130 }, map: (x, z) => ({ vz: .10 * smooth(2, 20, shore(x, z)), rough: .20 + .45 * smooth(0, 24, shore(x, z)), edge: Math.abs(x) < 1.7 && z < 1.3 ? .1 : 9 }), reach: 3000 },
    look: (t, w, k) => ({ calm: w === 'windy' ? .45 : Math.max(k.calm, .62), murk: new THREE.Color(.020, .030, .022) }), set(look, time) { glow = time === 'midday' ? .9 : time === 'dawn' ? 1.3 : 1.7; yachts.glow(glow); lamps.color.setScalar(glow); windows.color.setScalar(time === 'midday' ? .35 : time === 'dawn' ? .7 : 1); }, update(dt, t) { yachts.update(t); boat.update(t); } };
}

const boards = () => frosted(dress(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 }), { fragHead: NOISE, surf: `{ vec3 P = vMurkPos; vec2 g = abs(wn.y) > .6 ? P.zx * vec2(1., 26.) : vec2((P.x + P.z) * 1.3, P.y * 24.); float n = tn(g.yx * vec2(3., 1.), 4096.) * .55 + tn(g.yx * vec2(7., 3.1), 4096.) * .3 + tn(P.xz * 3. + P.y, 512.) * .3, wet = smoothstep(.30, .02, P.y + (n - .5) * .16);
  diffuseColor.rgb = vColor.rgb * mix(vec3(.15, .125, .095), vec3(.46, .42, .36), n) * mix(vec3(1.), vec3(.34, .40, .22), wet); }` }), { snow: .40, frost: .30, above: .30, edge: .5, scale: .35 });
const solid = (o = {}, f = { snow: .8, frost: .08, above: .8, edge: .55, scale: .7 }, more = '') => frosted(dress(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, ...o }), { fragHead: NOISE, surf: 'diffuseColor.rgb *= .82 + .32 * tn(vec2(vMurkPos.x + vMurkPos.z, vMurkPos.y) * 2.1, 4096.);' + more }), f);
const put = (scene, s, mat, rock) => { const m = new THREE.Mesh(s.build(), mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; if (rock) m.userData.rock = true; scene.add(m); return m; };

// mud under the river, saltmarsh in cushions on the far side and downstream, creeks through it
function land(scene) {
  const s = new Shape(), far = [6, 14, 26, 44, 70, 110, 170, 260, 400, 640, 1000, 1600], line = (a, b, n) => [...[...far].reverse().map(d => a - d), ...Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n)), ...far.map(d => b + d)], X = line(-24, 84, 90), Z = line(-20, 130, 110), W = X.length;
  for (const z of Z) for (const x of X) { const b = -shore(x, z), sea = z > 620 ? -3 : 0; s.v(x, sea || (b < 0 ? -depth(x, z) : x < west(z) ? (z < 72 ? -.6 : lerp(-.3, 1.6, smooth(0, 8, b)) + 2 * smooth(10, 90, b) * fbm(x * .03, 1, z * .03, 3)) : -.35 + .85 * smooth(0, 2.5, b) + .30 * fbm(x * .25, 1, z * .25, 3) - 1.1 * smooth(.80, .92, 1 - Math.abs(fbm(x * .035, 4, z * .035, 3) - .5) * 5)), z, 0, 1, 0); }
  for (let j = 0; j < Z.length - 1; j++) for (let i = 0; i < W - 1; i++) { const k = j * W + i; s.i.push(k, k + W, k + 1, k + 1, k + W, k + W + 1); }
  const m = new THREE.Mesh(s.build(true), dress(new THREE.MeshStandardMaterial({ roughness: .92 }), { fragHead: NOISE, surf: `vec3 P = vMurkPos; float n = tfbm(P.xz * .09, 512.), f = tfbm(P.xz * 1.9, 512.); vec3 mud = mix(vec3(.075, .066, .050), vec3(.13, .115, .088), f), marsh = mix(vec3(.105, .098, .045), vec3(.205, .165, .085), n * .6 + f * .4);
    diffuseColor.rgb = mix(mud, marsh, smoothstep(.12, .34, P.y + (f - .5) * .25)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .67, .73), smoothstep(.44, .62, n * .5 + f * .5) * smoothstep(.3, .6, P.y) * .55);` })); m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
}

// the quay: a wall of old stone with ladders and tyres, setts on top, a row of cottages and shops behind, and masts in the marina past them
function quay(scene) {
  const s = new Shape(), r = mulberry(21), R = (a, b) => a + (b - a) * r(), z0 = -40, z1 = 71, x = z => west(z) - .2;
  for (let z = z0; z < z1; z += .62) for (let j = 0; j < 5; j++) { const y = -.9 + j * .52, v = R(.72, 1.08), o = (j % 2) * .3; s.box(x(z) - .6, y, z + o, x(z) + R(-.03, .03), y + .505, z + o + .605, [.40 * v, .375 * v, .33 * v]); }
  s.box(-60, 1.2, z0, x(0) + .10, QUAY, z1, [.36, .345, .32]); s.box(x(0) - .30, QUAY, z0, x(0) + .12, QUAY + .16, z1, [.42, .40, .37]); s.box(-60, -.9, z1 - .4, x(0), QUAY, z1, [.38, .36, .32]);
  for (let z = -6; z < z1; z += 9) { s.tube([[x(z) - .8, QUAY, z, .15], [x(z) - .8, QUAY + .42, z, .13], [x(z) - .8, QUAY + .46, z, .19], [x(z) - .8, QUAY + .56, z, .16], [x(z) - .8, QUAY + .57, z, .01]], 12, [.05, .055, .06]); for (const q of [-.22, .22]) s.box(x(z) + .02, -.6, z + 4 + q - .03, x(z) + .09, QUAY + .1, z + 4 + q + .03, [.2, .13, .1]); for (let y = -.4; y < QUAY; y += .3) s.box(x(z) + .03, y, z + 3.78, x(z) + .08, y + .04, z + 4.22, [.2, .13, .1]); }
  put(scene, s, solid({}, { snow: .75, frost: .10, above: .6, edge: .6, scale: .8 }, 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.030, .040, .016), smoothstep(.95, .25, vMurkPos.y + .5 * (tfbm(vec2(vMurkPos.x + vMurkPos.z, vMurkPos.y) * 1.3, 512.) - .5)) * .85);'), true);
  const glow = quayhouses(scene, [[-29, QUAY, -16, 70], [-45, 2.6, -10, 60], [-34, 1.7, 88, 112], [-26, 1.9, 124, 140]]);
  // the marina down the river on this side: too far off for more than masts and hulls
  const m = new Shape(); for (let i = 0; i < 70; i++) { const z = R(100, 250), a = west(z) + R(2, 15), h = R(9, 15), L = R(3.6, 5), w = [.72, .72, .70]; m.box(a - 1.3, 0, z - L, a + 1.3, 1.15, z + L, r() < .3 ? [.05, .08, .16] : w, .92, .94); m.box(a - .8, 1.15, z - L * .4, a + .8, 1.6, z + L * .3, w, .8, .9); m.tube([[a, 1, z, .07], [a, h, z, .05]], 4, [.6, .61, .62]); m.tube([[a, h, z, .015], [a, 1.2, z + L, .015]], 3, [.5, .5, .5]); } put(scene, m, solid()); return glow;
}

// you stand at the end of this: grey planks on floats, between piles
function pontoon(scene) {
  const s = new Shape(), t = new Shape(), r = mulberry(5), R = (a, b) => a + (b - a) * r(); for (let z = -24; z < 1.1; z += .152) { const v = R(.74, 1.12), y = DECK - .035 + R(-.003, .003); s.box(-1.5 + R(-.01, .01), y, z, 1.5 + R(-.01, .01), y + .034, z + .142, [v, v * .985, v * .95], 1, .97); }
  for (const q of [-1, 1]) s.box(q * 1.53 - .06, DECK - .22, -24, q * 1.53 + .06, DECK + .02, 1.12, [.62, .6, .55]); s.box(-1.59, DECK - .22, 1.08, 1.59, DECK + .02, 1.18, [.62, .6, .55]); put(scene, s, boards(), true);
  for (let z = -21; z < 1; z += 5.4) for (const q of [-.85, .85]) t.box(q - .55, -.30, z - 1.7, q + .55, DECK - .20, z + 1.7, [.34, .35, .35]);
  for (const [x, z] of [[-1.85, -1.2], [1.85, -9]]) { t.tube([[x, -4, z, .17], [x, 3.1, z, .17]], 14, [.20, .17, .15]); t.tube([[x, 3.1, z, .19], [x, 3.42, z, .02]], 14, [.80, .80, .78]); t.box(x - .25, DECK - .05, z - .25, x + .25, DECK + .04, z + .25, [.45, .46, .47]); }
  for (const [x, z] of [[-1.3, .7], [1.3, .7], [-1.3, -3.4], [1.3, -3.4]]) { t.box(x - .035, DECK, z - .05, x + .035, DECK + .07, z + .05, [.55, .56, .57]); t.tube([[x, DECK + .085, z - .17, .016], [x, DECK + .08, z, .024], [x, DECK + .085, z + .17, .016]], 8, [.55, .56, .57]); }
  // a post for power and water, with its lamp
  t.box(1.18, DECK, -2.1, 1.40, DECK + 1.0, -1.88, [.74, .75, .75], .9, .9); put(scene, t, solid({ roughness: .55 }), true);
}

// strings of bulbs along the quay, between lamp posts
function lights(scene) {
  const s = new Shape(), p = new Shape(), g = new THREE.OctahedronGeometry(.075, 0), M = new THREE.Matrix4(), x = west(0) - 2.6, C = [[1, .42, .10], [1, .38, .08], [1, .50, .16]]; for (let z = -4; z < 70; z += 10.5) { p.tube([[x, QUAY, z, .11], [x, QUAY + .8, z, .07], [x, QUAY + 4.3, z, .05]], 8, [.045, .05, .055]); p.box(x - .17, QUAY + 4.3, z - .17, x + .17, QUAY + 4.72, z + .17, [.05, .055, .06], .7, .7); s.box(x - .12, QUAY + 4.36, z - .18, x + .12, QUAY + 4.62, z + .18, [1, .72, .40]);
    if (z < 60) for (let i = 1; i < 20; i++) s.add(g, M.makeTranslation(x, QUAY + 4.25 - 1.1 * Math.sin(i / 20 * Math.PI), z + i * .525), C[i % 3]); }
  put(scene, p, solid()); const mat = dress(new THREE.MeshBasicMaterial({ vertexColors: true })), m = new THREE.Mesh(s.build(), mat); m.frustumCulled = false; scene.add(m); return mat;
}

// the Yarmouth ferry: a car deck between two ends alike, the saloon over it and the bridge on top
function ferry(scene) {
  const s = new Shape(), W = [.80, .81, .81], N = [.03, .07, .17], G = [.04, .05, .07], L = 31, B = 8;
  s.box(-B * .94, -.6, -L, B * .94, 1.1, L, N, 1, .96); s.box(-B, 1.1, -L * .97, B, 5.0, L * .97, W, 1, .99); for (const q of [-1, 1]) { s.box(-B * .62, 1.6, q * L * .968 - .1, B * .62, 4.6, q * L * .968 + .1, G); s.box(-B * .60, 1.0, q * L - .5, B * .60, 5.6, q * L - .2, [.40, .42, .44]); for (let i = -9; i < 9; i++) { s.box(q * B - .03, 2.7, i * 3.1 + .5, q * B + .03, 3.9, i * 3.1 + 2.5, G); if (Math.abs(i + .5) < 6.5) s.box(q * B * .905 - .03, 6.0, i * 3.1 + .3, q * B * .905 + .03, 7.3, i * 3.1 + 2.8, G); } s.box(q * B - .04, 4.72, -L * .96, q * B + .04, 5.0, L * .96, [.10, .42, .52]); }
  s.box(-B * .9, 5.0, -21, B * .9, 7.9, 21, W, 1, .98); s.box(-B, 7.9, -22, B, 8.1, 22, W); for (const q of [-1, 1]) for (const h of [8.6, 9.1]) s.tube([[q * B * .97, h, -21.5, .03], [q * B * .97, h, 21.5, .03]], 4, W); s.box(-B * .5, 8.1, -5, B * .5, 10.4, 5, W, .96, .96); s.box(-B * .62, 10.4, -4.2, B * .62, 11.4, 4.2, W); s.box(-B * .63, 11.4, -4.3, B * .63, 12.5, 4.3, G, 1.03, 1.05); s.box(-B * .66, 12.5, -4.7, B * .66, 12.75, 4.7, W);
  s.tube([[0, 12.7, 0, .2], [0, 17.5, 0, .1]], 8, W); s.box(-1.4, 15, -.1, 1.4, 15.2, .1, W); for (const q of [-1, 1]) { s.tube([[q * 4.6, 8, 11, .75], [q * 4.6, 11, 11, .7]], 12, N); s.tube([[q * 6.9, 8.4, -14, .5], [q * 6.9, 8.4, -10, .5]], 10, [.80, .24, .05]); }
  const m = put(scene, s, solid({ roughness: .45 }, { snow: .8, frost: .03, above: 3, edge: .8, scale: 2 })); m.castShadow = false; const g = new THREE.Group(); g.add(m); scene.add(g); g.position.set(east(150) - 46, 0, 172); g.rotation.y = .42;
  return { group: g, update() {} };
}
