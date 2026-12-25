// St Martin's Point, Guernsey, from the boat you fish from: the ledges of the point, the small white lighthouse out on its rock with a causeway to it, the Pea Stacks, the cliffs of the
// south coast, and Sark and Jersey far off.
import * as THREE from '../lib/three.module.min.js';
import { NOISE, Shape, dress, fbm, noise } from '../js/air.js';
import { winter } from '../js/frost.js';
import { clamp, lerp, mulberry, smooth } from '../js/strait.js';
import { shoreMaterial } from '../js/terrain.js';
import { coast, landMaterial } from './cornwall.js';
import { buildBoat } from './boat.js';
import { ISLET, MID, OFF, depth, edge, shore } from './martins.js';

const SLAB = { x: 0, z: edge(0) - 1.35, y: 1.9 };          // a flat ledge at the foot of the point

const HEAVE = `vec4 heave(vec2 p, float t) { float far = length(p - vec2(0., 4.)), k = smoothstep(3., 70., far); vec2 u = vec2(.22, .975), v = vec2(-.48, .877), w = vec2(.76, .65); float a = dot(p, u) * .125 + t * .72, b = dot(p, v) * .31 + t * 1.12, c = dot(p, w) * .83 + t * 1.7, H = mix(.45, 1., k);
  vec2 g = H * (u * .125 * .21 * cos(a) + v * .31 * .065 * cos(b) + w * .83 * .016 * cos(c)); return vec4(H * (.21 * sin(a) + .065 * sin(b) + .016 * sin(c)), g, 0.); }`;
// the same sea for the boat to ride: height, and its slopes
function heaveAt(x, z, t) {
  const k = smooth(3, 70, Math.hypot(x, z - 4)), H = lerp(.45, 1, k); let h = 0, sx = 0, sz = 0;
  for (const [u, v, f, w, a] of [[.22, .975, .125, .72, .21], [-.48, .877, .31, 1.12, .065], [.76, .65, .83, 1.7, .016]]) { const q = (x * u + z * v) * f + t * w; h += H * a * Math.sin(q); sx += H * u * f * a * Math.cos(q); sz += H * v * f * a * Math.cos(q); } return [h, sx, sz];
}
// the lie of the rocks: beds of gneiss tipped over to one side, broken into steps, with your own slab left flat
const STRAYS = [[-9, 5.6, 1.5, .8], [-15, 9.5, 2.4, 1.5], [-6.6, 11.5, .9, .35], [8.8, 14, 1.2, .5], [-22, 13, 2.8, 1.9], [28.5, 17, 1.6, 1.0]];       // rocks awash off the point: x, z, how wide, how high
export function rocks(x, z) {
  let stray = -9, high = 0; for (const [a, c, q, h] of STRAYS) { const e = q - Math.hypot(x - a, (z - c) * 1.2); if (e > stray) { stray = e; high = h; } }
  const main = edge(x) - z, d = Math.hypot((x - ISLET.x) / 1.15, z - ISLET.z), isle = ISLET.r - d, out = Math.max(main, isle, stray); if (out < -7) return -Math.max(4.5, depth(x, z)) - 1;
  const top = (b, h, up) => b < 0 ? -5.6 * smooth(0, 4.5, -b) : h * smooth(-.1, .9, b) + up * Math.max(0, b - 3); let y = Math.max(top(main, 1.7, .16), top(isle, 2.6, .28), stray < 0 ? -5.6 * smooth(0, 2.6, -stray) : high * smooth(-.1, .8, stray));
  const n = fbm(x * .33 + 5, 2, z * .33, 5) - .5, tilt = x * .30 + z * .16, step = q => { const f = Math.floor(q); return f + smooth(.62, .97, q - f); }, k = smooth(-3.5, .3, out); y += n * 2.3 * k; const T = .52, lift = step((y + tilt + .5 * noise(x * .8, 4, z * .8)) / T) * T - tilt - .25; y = lerp(y, lift, .8 * k);
  y += (fbm(x * 1.7, 6, z * 1.7, 4) - .5) * .20 * k; const me = Math.max(Math.abs(x - SLAB.x) / 1.7, Math.abs(z - SLAB.z + .25) / 1.25), flat = 1 - smooth(.8, 1.5, me); y = lerp(y, SLAB.y + .035 * (fbm(x * 2.2, 1, z * 2.2, 3) - .5) * 2, flat); if (Math.abs(x) < 3 && z > SLAB.z + .9) y = Math.min(y, SLAB.y + .02); return y;
}
export function buildMartins({ scene, renderer }) {
  winter.uSnow.value = .55; const mat = shoreMaterial(renderer, { tri: true }), s = new Shape(), grid = (xs, zs, skip) => { const base = s.count, W = zs.length; for (const x of xs) for (const z of zs) { const v = .92 + .30 * (fbm(x * .4, 9, z * .4, 3) - .5); s.v(x, rocks(x, z), z, 0, 1, 0, 0, 0, [v * 1.10, v * 1.0, v * .93]); } for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < W - 1; j++) { const k = base + i * W + j; s.i.push(k, k + 1, k + W, k + 1, k + W + 1, k + W); } };
  const range = (a, b, st) => { const n = Math.round((b - a) / st); return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); }; grid([...range(-46, -26, .8), ...range(-25.7, -9, .28), ...range(-8.8, 9, .15), ...range(9.25, 32, .25)], [...range(-34, -12, 1.1), ...range(-11.6, -5, .4), ...range(-4.8, 4, .15), ...range(4.25, 21, .25)]);
  const m = new THREE.Mesh(s.build(true), mat); m.castShadow = m.receiveShadow = true; m.userData.rock = true; m.frustumCulled = false; scene.add(m);
  const light = lighthouse(scene), boat = buildBoat(scene), spot = new THREE.Vector2(MID, OFF); far(scene); boat.rotation.order = 'YXZ';
  const api = { boat, at: spot, light: { at: [MID, OFF], wide: 9, tall: 9 }, sea: { box: { x: -50, z: -22, w: 104, d: 90 }, map: (x, z) => { const d = Math.min(shore(x, z), ...STRAYS.map(([a, c, q]) => Math.hypot(x - a, (z - c) * 1.2) - q)), race = smooth(4, 26, d) * smooth(-30, -5, x) * smooth(50, 20, x); return { vx: .55 * race + .1, vz: .12 * race, rough: .96, edge: Math.max(0, d) * .55, foam: .55 * (1 - smooth(.2, 2.6, d)) + .30 * race * smooth(.52, .70, fbm(x * .035, 2, z * .16, 3)), boil: .5 * race * smooth(.5, .7, fbm(x * .09, 5, z * .12, 3)) }; }, heave: HEAVE, reach: 8000 },
    look: (t, w, k) => ({ calm: Math.min(k.calm, .3), haze: k.haze * .6, murk: k.murk.clone().multiply(new THREE.Color(.9, 1.25, 1.35)) }), 
    // the boat lies along the coast, bow to the west, so that from her rail you look at the lighthouse
    ride(t) { const [h, sx, sz] = heaveAt(spot.x, spot.y, t - .2); boat.position.set(spot.x, h * .95 + .03, spot.y); boat.rotation.set(sx * .8 + .010 * Math.sin(t * 1.5), Math.PI / 2, sz * 1.1 + .018 * Math.sin(t * 1.15)); boat.updateMatrixWorld(true); boat.userData.aboard.copy(boat.matrixWorld).invert(); },
    update(dt, t) { light(t); api.ride(t); } };
  return api;
}
function far(scene) {
  // the head behind the point, seen from the sea
  coast(scene, [[-238, 120, 0, 60], [-226, 104, 5, 90], [-212, 94, 12, 120], [-194, 88, 20, 150], [-172, 86, 30, 170], [-150, 90, 40, 170], [-130, 110, 52, 170], [-114, 165, 68, 170], [-103, 215, 84, 170]], { step: .35, sheer: 17, share: .5 });
  coast(scene, [[-104, 212, 84, 170], [-98, 250, 92, 170], [-86, 360, 90, 170], [-76, 430, 78, 160], [-69, 470, 46, 120], [-65, 500, 8, 50], [-63.5, 505, 0, 40]], { step: .25, sheer: 62, share: .74 });
  coast(scene, [[-84, 2300, 88, 260], [-74, 2500, 90, 260], [-67, 2750, 86, 260], [-61, 3050, 74, 240], [-57.5, 3180, 40, 200], [-56.3, 3200, 0, 120]], { step: .12, sheer: 66, share: .74 });
  coast(scene, [[72, 6400, 0, 200], [73.5, 6300, 40, 200], [77, 6200, 54, 300], [88, 6100, 56, 300], [96, 6150, 50, 300], [98, 6200, 0, 200]], { step: .15, sheer: 40, share: .8 }); coast(scene, [[24, 7700, 0, 300], [26, 7600, 15, 400], [34, 7600, 20, 400], [43, 7600, 13, 400], [45, 7700, 0, 300]], { step: .2, sheer: 14, share: .8 });
  // the Pea Stacks: three teeth of rock off the next head
  const s = new Shape(); for (const [az, D, q, h] of [[-55, 455, 17, 30], [-51, 440, 13, 21], [-47.6, 432, 9, 13], [-45.8, 428, 5, 5]]) { const a = az / 57.2958, x = Math.sin(a) * D, z = Math.cos(a) * D, N = 48, K = 18, base = s.count; for (let i = 0; i <= N; i++) for (let j = 0; j <= K; j++) { const t = j / K, b = i / N * 6.283, n = fbm(Math.cos(b) * 1.8 + az, t * 3, Math.sin(b) * 1.8, 5) - .5, rr = q * (1.05 - t ** 1.5) * (1 + n * 1.0); s.v(x + Math.cos(b) * rr, -4 + (h + 4) * t * (1 + n * .35), z + Math.sin(b) * rr, 0, 1, 0); } for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const k = base + i * (K + 1) + j; s.i.push(k, k + 1, k + K + 1, k + 1, k + K + 2, k + K + 1); } }
  const m = new THREE.Mesh(s.build(true), landMaterial()); scene.add(m);
}
// a small square house of whitewashed concrete with a stub of a tower, a lantern and a foghorn; the causeway and steps out to it, with rails
function lighthouse(scene) {
  const s = new Shape(), t = new Shape(), W = [.84, .84, .80], G = [.46, .45, .42], { x: X, z: Z } = ISLET, y = 4.0; s.box(X - 3.6, 1, Z - 3.2, X + 3.6, y, Z + 3.0, G, .97, .97); s.box(X - 2.5, y, Z - 2.0, X + 2.3, y + 2.9, Z + 1.7, W); s.box(X - 2.7, y + 2.9, Z - 2.2, X + 2.5, y + 3.12, Z + 1.9, W); s.box(X - .2, y + 3.1, Z - 1.3, X + 1.9, y + 5.2, Z + .9, W); s.box(X - .45, y + 5.2, Z - 1.55, X + 2.15, y + 5.4, Z + 1.15, W);
  const dark = [.05, .06, .07]; s.box(X - 2.53, y + .02, Z - .6, X - 2.49, y + 2.1, Z + .35, [.06, .17, .30]); for (const q of [-1.6, .6]) s.box(X + q, y + 1.2, Z + 1.68, X + q + .7, y + 2.1, Z + 1.73, dark); s.box(X - 2.53, y + 1.3, Z - 1.6, X - 2.49, y + 2.1, Z - 1.0, dark); s.box(X + .5, y + 3.9, Z + .88, X + 1.2, y + 4.7, Z + .93, dark); const cx = X + .85, cz = Z - .2, top = y + 5.4;
  t.tube([[cx, top, cz, .62], [cx, top + .35, cz, .62], [cx, top + .36, cz, .5]], 20, W); for (let i = 0; i < 10; i++) { const a = i * .628; t.tube([[cx + Math.sin(a) * .55, top + .35, cz + Math.cos(a) * .55, .02], [cx + Math.sin(a) * .55, top + 1.35, cz + Math.cos(a) * .55, .02]], 5, dark); } t.tube([[cx, top + 1.35, cz, .72], [cx, top + 1.45, cz, .70], [cx, top + 1.85, cz, .22], [cx, top + 2.05, cz, .10], [cx, top + 2.7, cz, .02]], 20, W); for (const q of [-1.9, -1.2]) t.tube([[X + q, y + 3.1, Z + .9, .10], [X + q, y + 3.8, Z + .9, .10], [X + q, y + 3.95, Z + 1.2, .14], [X + q, y + 3.98, Z + 1.75, .34], [X + q, y + 3.98, Z + 1.78, .05]], 14, [.50, .09, .06]);
  // rails round the terrace and along the causeway
  const rail = (pts, h = 1.0) => { for (let i = 0; i < pts.length; i++) { const [a, b, c] = pts[i]; t.tube([[a, b - .1, c, .024], [a, b + h, c, .024]], 6, W); if (i) { const p = pts[i - 1]; for (const k of [.5, 1]) t.tube([[p[0], p[1] + h * k, p[2], .018], [a, b + h * k, c, .018]], 5, W); } } }, line = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a.map((v, k) => lerp(v, b[k], i / n)));
  rail([...line([X - 3.4, y, Z - 3.0], [X - 3.4, y, Z + 2.8], 4), ...line([X - 3.4, y, Z + 2.8], [X + 3.4, y, Z + 2.8], 5).slice(1), ...line([X + 3.4, y, Z + 2.8], [X + 3.4, y, Z - 3], 4).slice(1)]); const A = [X - 4.2, 3.5, Z - 3.4], B = [10.5, 3.2, -13], n = 22; for (let i = 0; i < n; i++) { const q = i / n, p = A.map((v, k) => lerp(v, B[k], q)), e = A.map((v, k) => lerp(v, B[k], (i + 1) / n)); const dx = B[0] - A[0], dz = B[2] - A[2], l = Math.hypot(dx, dz), ux = -dz / l * .7, uz = dx / l * .7; s.quad([p[0] + ux, p[1], p[2] + uz], [e[0] + ux, e[1], e[2] + uz], [e[0] - ux, e[1], e[2] - uz], [p[0] - ux, p[1], p[2] - uz], G); s.quad([p[0] - ux, p[1], p[2] - uz], [e[0] - ux, e[1], e[2] - uz], [p[0] + ux, p[1], p[2] + uz].map((v, k) => k === 1 ? v : v), [p[0] + ux, p[1], p[2] + uz], G);
    for (const w of [1, -1]) s.quad(...(w > 0 ? [[e[0] + ux, e[1] - 1.1, e[2] + uz], [e[0] + ux, e[1], e[2] + uz], [p[0] + ux, p[1], p[2] + uz], [p[0] + ux, p[1] - 1.1, p[2] + uz]] : [[p[0] - ux, p[1] - 1.1, p[2] - uz], [p[0] - ux, p[1], p[2] - uz], [e[0] - ux, e[1], e[2] - uz], [e[0] - ux, e[1] - 1.1, e[2] - uz]]), G); }
  for (const w of [.62, -.62]) { const dx = B[0] - A[0], dz = B[2] - A[2], l = Math.hypot(dx, dz), ux = -dz / l * w, uz = dx / l * w; rail(line([A[0] + ux, A[1], A[2] + uz], [B[0] + ux, B[1], B[2] + uz], 12)); } for (let i = 0; i < 4; i++) { const q = .12 + i * .24, p = A.map((v, k) => lerp(v, B[k], q)); s.box(p[0] - .5, -1, p[2] - .4, p[0] + .5, p[1] - .9, p[2] + .4, G); }
  const M = dress(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: THREE.DoubleSide }), { fragHead: NOISE, surf: `vec3 P = vMurkPos; float n = tfbm(vec2(P.x + P.z, P.y * .35) * 1.6, 512.), g = tfbm(P.xz * 2. + P.y, 512.); diffuseColor.rgb *= mix(vec3(1.), vec3(.70, .64, .54), smoothstep(.52, .74, n) * .55) * (.90 + .18 * g); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.08, .085, .06), smoothstep(2.0, .9, P.y + n) * .7);` });
  for (const q of [s, t]) { const m = new THREE.Mesh(q.build(), M); m.castShadow = m.receiveShadow = true; scene.add(m); } const lamp = new THREE.Mesh(new THREE.SphereGeometry(.3, 14, 10), new THREE.MeshBasicMaterial({ color: 0xfff2d0, fog: false })); lamp.position.set(cx, top + .85, cz); scene.add(lamp);
  return t2 => { const p = t2 % 10, on = [0, 2, 4].some(a => p > a && p < a + .6); lamp.material.color.setScalar(1).multiply(on ? new THREE.Color(9, 8, 5.6) : new THREE.Color(.35, .33, .28)); };       // three flashes every ten seconds
}
