// St Martin's Point, Guernsey, from a boat off the end of it, looking north-west: the little white light on its rock, the railed path back to the land, the rocky peak and green neck, and the
// real head behind (martinsland.js). The Pea Stacks and Icart are away to the left; Castle Cornet, St Peter Port, Jethou and Herm to the right.
import * as THREE from '../lib/three.module.min.js';
import { NOISE, Shape, dress, fbm, noise } from '../js/air.js';
import { winter } from '../js/frost.js';
import { clamp, lerp, mulberry, smooth } from '../js/strait.js';
import { shoreMaterial } from '../js/terrain.js';
import { coast, landMaterial } from './cornwall.js';
import { createLife } from './martinslife.js'; import { buildBoat, topAt } from './boat.js';
import { MID, OFF, rockOff } from './martins.js'; 
import { LIGHT, at, height, land, off, strays, view } from './martinsland.js';

const HEAVE = `vec4 heave(vec2 p, float t) { float far = length(p - vec2(0., 4.)), k = smoothstep(3., 70., far); vec2 u = vec2(.22, .975), v = vec2(-.48, .877), w = vec2(.76, .65); float a = dot(p, u) * .125 + t * .72, b = dot(p, v) * .31 + t * 1.12, c = dot(p, w) * .83 + t * 1.7, H = mix(.45, 1., k);
  vec2 g = H * (u * .125 * .21 * cos(a) + v * .31 * .065 * cos(b) + w * .83 * .016 * cos(c)); return vec4(H * (.21 * sin(a) + .065 * sin(b) + .016 * sin(c)), g, 0.); }`;
// the same sea for the boat to ride: height, and its slopes
function heaveAt(x, z, t) {
  const k = smooth(3, 70, Math.hypot(x, z - 4)), H = lerp(.45, 1, k); let h = 0, sx = 0, sz = 0;
  for (const [u, v, f, w, a] of [[.22, .975, .125, .72, .21], [-.48, .877, .31, 1.12, .065], [.76, .65, .83, 1.7, .016]]) { const q = (x * u + z * v) * f + t * w; h += H * a * Math.sin(q); sx += H * u * f * a * Math.cos(q); sz += H * v * f * a * Math.cos(q); } return [h, sx, sz];
}
// dark rock from the live game's own pictures, with turf, bracken and scrub over what is marked for it. A vertex's colour: how light the stone is, how green, how worn by feet
function headMaterial(renderer) {
  const m = shoreMaterial(renderer), first = m.onBeforeCompile, key = m.customProgramCacheKey;
  m.onBeforeCompile = (s, r) => { first.call(m, s, r); const swap = (a, b) => { if (!s.fragmentShader.includes(a)) throw Error('the shore has changed: ' + a); s.fragmentShader = s.fragmentShader.replace(a, b); };
    swap('uniform sampler2D tDet;', 'uniform sampler2D tDet;\n#define mott(p) texture2D(tDet, p).r\n'); swap('vec3 tint = diffuseColor.rgb;', 'vec3 code = diffuseColor.rgb, tint = mix(vec3(.52, .47, .41), vec3(.50, .45, .39), smoothstep(60., 500., far)) * code.r;');
    swap('diffuseColor.rgb = col;', `float gn = mott(vec2(P.x - P.z * .4, P.z * .5 + P.y * 1.6) * .010), gm = mott(P.xz * .08 + P.y * .06), lump = mott(vec2(P.x + P.z, P.y * 1.7) * .028);
      float gw = smoothstep(.40, .62, code.g + (gn - .5) * .7 + (lump - .5) * .7) * smoothstep(.42, .70, wn.y + (gm - .5) * .35 - smoothstep(.56, .70, gn) * .22) * smoothstep(3.5, 7., P.y + (gm - .5) * 5.);
      vec3 turf = mix(vec3(.052, .068, .020), vec3(.105, .115, .040), gm), scrub = mix(vec3(.026, .038, .014), vec3(.072, .088, .028), gm), brack = mix(vec3(.080, .054, .026), vec3(.125, .088, .042), gm);
      vec3 gc = mix(turf, scrub, smoothstep(.42, .60, gn + smoothstep(18., 60., P.y) * .16)); gc = mix(gc, brack, smoothstep(.52, .66, mott(vec2(P.x + P.z, P.y * 2. + P.x) * .007 + .4)) * .7); gc = mix(gc, vec3(.21, .165, .11), code.b * smoothstep(.35, .55, gm + code.b * .3));
      float bush = mott(vec2(P.x + P.z * .4, P.y * 1.5 + P.z * .8) * .084); gc = mix(gc, scrub, smoothstep(.46, .60, bush) * .8); gc *= (.55 + .8 * smoothstep(.25, .75, lump)) * (.60 + .8 * smoothstep(.32, .62, bush)); col = mix(col, gc, gw); rg = mix(rg, .96, gw); steep *= 1. - .9 * gw; diffuseColor.rgb = col;`); };
  m.customProgramCacheKey = () => key.call(m) + 'head'; return m;
}
// only what the boat ever sees, where she lies: not the backs of things. Fewer triangles, and only the points they use
function seen(s) {
  const g = s.build(true), P = g.attributes.position.array, I = g.index.array, eyes = [[MID, 6, OFF], [MID, -6, OFF]], keep = [];
  for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (Math.max(P[a + 1], P[b + 1], P[c + 1]) > -1.5 && eyes.some(([x, y, z]) => nx * (x - P[a]) + ny * (y - P[a + 1]) + nz * (z - P[a + 2]) > 0)) keep.push(I[i], I[i + 1], I[i + 2]); }
  const at = new Map(), order = []; const index = keep.map(k => at.get(k) ?? (at.set(k, order.length), order.push(k) - 1)), out = new THREE.BufferGeometry();
  for (const [n, q] of Object.entries(g.attributes)) { const z = q.itemSize, l = new q.array.constructor(order.length * z); order.forEach((k, i) => { for (let j = 0; j < z; j++) l[i * z + j] = q.array[k * z + j]; }); out.setAttribute(n, new THREE.BufferAttribute(l, z, q.normalized)); }
  out.setIndex(index); g.dispose(); return out;
}
// how the water runs off one of the other swims, and where it breaks white. The shore is only worked out every metre and a bit
function water(v) {
  const G = 1.25, known = new Map(), near = (x, z) => { const i = Math.round(x / G), j = Math.round(z / G), k = i * 4096 + j; let d = known.get(k); if (d === undefined) known.set(k, d = off(i * G, j * G)); return d; };
  return (x, z) => { const X = x / G, Z = z / G, i = Math.floor(X), j = Math.floor(Z), d = lerp(lerp(near(i * G, j * G), near(i * G + G, j * G), X - i), lerp(near(i * G, j * G + G), near(i * G + G, j * G + G), X - i), Z - j), race = smooth(4, 26, d); return { vx: v.run[0] * race + .06, vz: v.run[1] * race, rough: .96, edge: Math.max(0, d) * .55, foam: .78 * (1 - smooth(.2, 3.8, d)) + .22 * race * smooth(.54, .72, fbm(x * .035, 2, z * .16, 3)), boil: .3 * race * smooth(.5, .7, fbm(x * .09, 5, z * .12, 3)) }; };
}
const tread = (x, z) => { let d = 99; for (let i = 0; i < PATH.length - 1; i++) { const [a, c] = PATH[i], [b, e] = PATH[i + 1], dx = b - a, dz = e - c, t = clamp(((x - a) * dx + (z - c) * dz) / (dx * dx + dz * dz)); d = Math.min(d, Math.hypot(x - a - dx * t, z - c - dz * t)); } return 1 - smooth(.7, 2.2, d); };
// the land as seen from one of the other swims: rays from the boat, close together where the shore is, and a finer round of its own for each rock near by. put takes the mesh, vert makes a point of it
function cove(v, vert, put) {
  const s = new Shape(), [a0, a1, N] = v.rays, [r0, r1, st] = v.fine, rs = [36]; for (let r = 36; r < 1750;) rs.push(r += Math.max(st, r < r0 ? Math.min(r * .05, Math.max(st, (r0 - r) * .3)) : r > r1 ? st + (r - r1) * .055 : st)); const W = rs.length, ys = [];
  for (let i = 0; i <= N; i++) { const a = lerp(a0, a1, i / N), c = Math.sin(a), d = Math.cos(a); for (const r of rs) ys.push(vert(s, MID + c * r, OFF - d * r, false)); }
  for (let i = 0; i < N; i++) for (let j = 0; j < W - 1; j++) { const k = i * W + j; if (Math.max(ys[k], ys[k + 1], ys[k + W], ys[k + W + 1]) > -4) s.i.push(k, k + W, k + 1, k + 1, k + W, k + W + 1); } put(s);
  for (const [x, z, q] of strays()) { const o = new Shape(), n = Math.round(26 + q * 7), m = Math.round(9 + q * 4), at = (i, j) => { const a = i / n * 6.28318, r = q * 1.75 * j / m; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; }; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) vert(o, ...at(i % n, j), true); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const k = i * (m + 1) + j; o.i.push(k, k + m + 1, k + 1, k + 1, k + m + 1, k + m + 2); } put(o); }
}
export function buildMartins({ scene, renderer }) {
  winter.uSnow.value = .3; const v = view(), mat = headMaterial(renderer), range = (a, b, st) => { const n = Math.round((b - a) / st); return Array.from({ length: n }, (_, i) => a + (b - a) * i / n); }, put = s => { const m = new THREE.Mesh(seen(s), mat); m.frustumCulled = false; scene.add(m); };        // (no shadows: they are only worked out about the boat)
  const vert = (s, x, z, near) => { const [y, green] = land(x, z, near); s.v(x, y, z, 0, 1, 0, 0, 0, [.72 + .5 * (fbm(x * .1, 9, z * .1, 3) - .2), green, !v && y > 5 && green > .3 ? tread(x, z) : 0]); return y; };
  if (v) cove(v, vert, put); else {
  // near: the light's own rock finely, the rest of the point less so. far: rays from the boat, so that detail goes where it is seen
  { const s = new Shape(), xs = [...range(-30, -4, 1.6), ...range(-4, 34, .5), ...range(34, 62, .85), ...range(62, 131, 2)], zs = [...range(-190, -84, 2.6), ...range(-84, -40, 1.3), ...range(-40, -8, .85), ...range(-8, 57, .5)], W = zs.length, ys = []; for (const x of xs) for (const z of zs) ys.push(vert(s, x, z));
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < W - 1; j++) { const k = i * W + j; if (Math.max(ys[k], ys[k + 1], ys[k + W], ys[k + W + 1]) > -4) s.i.push(k, k + 1, k + W, k + 1, k + W + 1, k + W); } put(s); }
  { const s = new Shape(), N = 250, M = 60, W = M + 1, ys = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const a = lerp(-1.45, .75, i / N), r = 175 * (1750 / 175) ** (j / M); ys.push(vert(s, MID + Math.sin(a) * r, OFF - Math.cos(a) * r)); }
    const inside = k => { const x = s.p[k * 3], z = s.p[k * 3 + 2]; return x > -28 && x < 127 && z > -186; }; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const k = i * W + j, q = [k, k + 1, k + W, k + W + 1]; if (Math.max(...q.map(v => ys[v])) > -4 && !q.every(inside)) s.i.push(k, k + W, k + 1, k + 1, k + W, k + W + 1); } put(s); } }
  // the light stands where the land does
  const stand = new THREE.Group(); { const [x, z] = at(0, 0); stand.position.set(x, 0, z); stand.rotation.y = v ? (45 + v.face) / 57.2958 : 0; } const post = new THREE.Group(); post.position.set(-LIGHT.x, 0, -LIGHT.z); stand.add(post); if (v) scene.add(stand);
  const light = !v ? lighthouse(scene) : v.light ? lighthouse(post) : () => {}, life = createLife(scene, heaveAt, v || {}), boat = buildBoat(scene), spot = new THREE.Vector2(MID, OFF); far(scene); boat.rotation.order = 'YXZ';
  const api = { boat, height: (x, z) => rockOff(x, z).d < 1 ? land(x, z)[0] : topAt(boat, x, z), at: spot, light: { at: [MID, OFF], wide: 9, tall: 9 }, sea: { box: v ? { x: -87, z: -92, w: 200, d: 166 } : { x: -40, z: -62, w: 150, d: 130 }, map: v ? water(v) : (x, z) => { const d = off(x, z), race = smooth(4, 26, d) * smooth(-30, -5, x) * smooth(60, 24, x); return { vx: .55 * race + .1, vz: .12 * race, rough: .96, edge: Math.max(0, d) * .55, foam: .78 * (1 - smooth(.2, 3.8, d)) + .30 * race * smooth(.52, .70, fbm(x * .035, 2, z * .16, 3)), boil: .5 * race * smooth(.5, .7, fbm(x * .09, 5, z * .12, 3)) }; }, heave: HEAVE, reach: 8000 },
    look: (t, w, k) => ({ calm: Math.min(k.calm, .3), haze: k.haze * .6, murk: k.murk.clone().multiply(new THREE.Color(.9, 1.25, 1.35)) }),
    // the boat lies off the end of the point, so that from her rail you look at the lighthouse
    ride(t) { const [h, sx, sz] = heaveAt(spot.x, spot.y, t - .2); boat.position.set(spot.x, h * .6 + .03, spot.y); boat.rotation.set(sx * .5 + .004 * Math.sin(t * 1.1), Math.PI / 2, sz * .6 + .006 * Math.sin(t * .8)); boat.updateMatrixWorld(true); boat.userData.aboard.copy(boat.matrixWorld).invert(); },
    update(dt, t) { light(t); life(t); api.ride(t); } };
  return api;
}
// a coast far off, from points east and north of the lighthouse: [E, N, how high, how far back its top is], left to right as you see it
const shoreline = (scene, pts, o, id) => { if (view() && !view().coasts.includes(id)) return; const l = pts.map(([E, N, h, b]) => { const [x, z] = at(E, N); let az = Math.atan2(x, z) * 57.2958; if (az < 0) az += 360; return [az, Math.hypot(x, z), h, b]; }).sort((a, b) => a[0] - b[0]); return coast(scene, l, o); };
const ahead = (x, z, m) => { const d = Math.hypot(x - MID, z - OFF); return [x + (MID - x) * m / d, z + (OFF - z) * m / d]; };        // m metres nearer the boat
function far(scene) {
  const V = view();
  shoreline(scene, [[-2650, -1090, 0, 60], [-2720, -960, 40, 160], [-2700, -760, 88, 260], [-2620, -540, 92, 260], [-2500, -380, 88, 260], ...(V ? [[-2420, -60, 82, 240], [-2200, 220, 74, 220], [-1800, 330, 62, 200], [-1400, 330, 50, 160]] : [])], { step: .12, sheer: 40, share: .5 }, 'icart');       // Icart Point, across Moulin Huet
  shoreline(scene, [[-520, 2100, 74, 200], [-430, 2700, 60, 260], [-380, 3300, 46, 300], [-260, 4100, 34, 300], [200, 5200, 16, 300], [900, 6500, 10, 300], [1500, 7500, 0, 200]], { step: .1, sheer: 5, share: .3 }, 'port');       // St Peter Port, and the low north
  shoreline(scene, [[4420, 4280, 0, 60], [4560, 4180, 60, 160], [4720, 4060, 80, 200], [4900, 3960, 50, 160], [5000, 3880, 0, 60]], { step: .08, sheer: 14, share: .3 }, 'jethou'); shoreline(scene, [[4900, 6900, 0, 100], [5100, 6300, 18, 200], [5250, 5700, 55, 240], [5350, 5200, 66, 240], [5500, 4800, 50, 200], [5650, 4600, 0, 60]], { step: .08, sheer: 26, share: .5 }, 'herm');       // Jethou, and Herm behind
  shoreline(scene, [[10200, 2900, 0, 200], [10300, 2300, 80, 300], [10200, 1200, 104, 300], [10300, 0, 100, 300], [10700, -900, 70, 300], [11000, -1300, 0, 200]], { step: .15, sheer: 70, share: .8 }, 'sark');       // Sark
  // the Pea Stacks, Tas de Pois d'Amont: teeth of rock off the end of the head
  if (!V) { const s = new Shape(); for (const [E, N, q, h] of [[-712, -312, 21, 31], [-722, -362, 14, 22], [-738, -398, 11, 17], [-742, -434, 7, 8], [-668, -330, 6, 5]]) { const [X, Z] = at(E, N), L = 48, K = 18, base = s.count; for (let i = 0; i <= L; i++) for (let j = 0; j <= K; j++) { const t = j / K, b = i / L * 6.283, n = fbm(Math.cos(b) * 1.8 + E, t * 3, Math.sin(b) * 1.8, 5) - .5, rr = q * (1.05 - t ** 1.7) * (1 + n * 1.1); s.v(X + Math.cos(b) * rr, -4 + (h + 4) * t * (1 + n * .35), Z + Math.sin(b) * rr, 0, 1, 0); } for (let i = 0; i < L; i++) for (let j = 0; j < K; j++) { const k = base + i * (K + 1) + j; s.i.push(k, k + 1, k + K + 1, k + 1, k + K + 2, k + K + 1); } }
  scene.add(new THREE.Mesh(s.build(true), landMaterial())); }
  // on top of the head: pines along the skyline, the white hotel, a few villas, and General Doyle's column
  const r = mulberry(31), t = new Shape(), b = new Shape(), balls = [0, 1, 2, 3].map(q => { const g = new THREE.IcosahedronGeometry(1, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const [X, Y, Z] = [P.getX(i), P.getY(i), P.getZ(i)], k = .55 + .9 * noise(X * 1.7 + q * 9, Y * 1.7, Z * 1.7); P.setXYZ(i, X * k, Y * k, Z * k); } const I = Array.from({ length: P.count / 3 }, (_, i) => i * 3).filter(i => P.getY(i) + P.getY(i + 1) + P.getY(i + 2) > -.9).flatMap(i => [i, i + 1, i + 2]), o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(I.flatMap(i => [P.getX(i), P.getY(i), P.getZ(i)]), 3)); o.computeVertexNormals(); return o; }), M = new THREE.Matrix4(), W = [.80, .79, .74], S = [.16, .17, .19];
  const wood = V?.trees || { E: [-900, -180], N: [-160, 460], y: 50, gap: .40, brow: 5 }; for (let i = 0; i < 6000 && t.count < 80000; i++) { const E = wood.E[0] + (wood.E[1] - wood.E[0]) * r(), N = wood.N[0] + (wood.N[1] - wood.N[0]) * r(), [x, z] = at(E, N), y = height(x, z); if (y < wood.y || fbm(x * .009, 1, z * .009, 3) < wood.gap || y - height(...ahead(x, z, 45)) < wood.brow) continue; const k = 2.8 + 3.4 * r(); M.makeScale(k * (1 + .4 * r()), k * (.85 + .35 * r()), k * (1 + .4 * r())).setPosition(x, y + k * .55, z); const c = .9 + .9 * r(); t.add(balls[i & 3], M, [.030 * c, .040 * c, .018 * c]); }
  const house = (E, N, w, d, h) => { let [x, z] = at(E, N); for (let i = 0; i < 40 && height(x, z) - height(...ahead(x, z, 30)) < 3; i++) [x, z] = ahead(x, z, 10); const y = height(x, z);       // brought forward to the brow, where it shows
    b.box(x - w / 2, y - 4, z - d / 2, x + w / 2, y + h, z + d / 2, W); b.box(x - w / 2 - .4, y + h, z - d / 2 - .4, x + w / 2 + .4, y + h + 2.6, z + d / 2 + .4, S, .8, .15); for (let u = -w / 2 + 1.6; u < w / 2 - 1; u += 3.1) for (let f = 1; f + 1.4 < h; f += 2.9) b.box(x + u, y + f, z + d / 2, x + u + 1.2, y + f + 1.4, z + d / 2 + .1, [.06, .07, .09]); };
  if (V) for (const [E, N, w = 10 + 6 * r(), d = 8, h = 5.6] of V.houses) house(E, N, w, d, h); else { house(-318, 236, 34, 12, 8.5); house(-352, 262, 18, 12, 6); for (const [E, N] of [[-420, 120], [-470, 60], [-520, 150], [-300, 330], [-560, 20], [-390, 420]]) house(E, N, 10 + 6 * r(), 8, 5.6); }
  if (!V) { const [x, z] = at(-425, 584), y = height(x, z); b.tube([[x, y - 2, z, 1.9], [x, y + 3, z, 1.7], [x, y + 3.1, z, 1.1], [x, y + 17, z, .8], [x, y + 17.1, z, 1.4], [x, y + 18, z, 1.4], [x, y + 18.1, z, .1]], 10, [.42, .40, .36]); }
  // Castle Cornet on its rock, and the white light at the end of its breakwater; the front at St Peter Port going up the hill behind
  if (!V) { { const [x, z] = at(60, 3480), C = [.36, .33, .28]; for (const [u, v, w, d, y0, y1] of [[-80, 10, 150, 90, -3, 13], [-66, 0, 112, 66, 10, 22], [-40, -6, 60, 40, 20, 31], [-26, -4, 20, 18, 30, 40], [70, 6, 170, 9, -3, 7]]) b.box(x + u, y0, z - d / 2 + v, x + u + w, y1, z + d / 2 + v, C, .95, .92); b.tube([[x + 238, 6, z + 6, 2.4], [x + 238, 17, z + 6, 2], [x + 238, 17.1, z + 6, 2.6], [x + 238, 20, z + 6, .3]], 10, W); }
  for (let i = 0; i < 260; i++) { const q = r() ** 1.6, E = -330 - 260 * q + 200 * (r() - .5) * .3, N = 3050 + 1500 * r(), [x, z] = at(E, N), w = 9 + 12 * r(), y = 3 + 48 * q, k = .62 + .3 * r(); b.box(x - w / 2, y - 12, z - 5, x + w / 2, y + 8 + 5 * r(), z + 5, [k, k * .96, k * .88]); b.box(x - w / 2, y + 12.4, z - 5, x + w / 2, y + 15, z + 5, S, .95, .1); } }
  const fir = dress(new THREE.MeshLambertMaterial({ vertexColors: true }), { fragHead: NOISE, surf: 'vec3 P = vMurkPos; diffuseColor.rgb *= .35 + 1.7 * tfbm(vec2(P.x + P.z * .6, P.y * 1.2) * .55, 4096.);' }), wall = dress(new THREE.MeshLambertMaterial({ vertexColors: true })); for (const [q, m] of [[t, fir], [b, wall]]) { const mesh = new THREE.Mesh(seen(q), m); mesh.frustumCulled = false; mesh.layers.set(1); scene.add(mesh);        // too far off to show in the water
    }
}
// the light: a small square hut of whitewashed concrete, flat-topped, with a black door towards the land; a lamp and horn on its seaward side. A concrete path with iron rails comes along the
// spine to it from the land, over a bridge and up steps. PATH: x, z, height
const HUT = { x: 20.6, z: 8.2, y: 11.4 }, PATH = [[21.4, 5.6, 11.35], [24.4, 3, 10.9], [30.5, -3, 10.3], [33, -5.6, 9.1], [43, -16.4, 8.5], [48.5, -22.4, 7.8], [57, -32.5, 7.6], [63.5, -44, 11], [74, -58, 15.5], [80, -76, 18], [82, -100, 19], [84, -130, 19], [84, -165, 22]];
function lighthouse(scene) {
  const s = new Shape(), t = new Shape(), W = [.90, .90, .87], G = [.40, .385, .35], I = [.20, .19, .175], K = [.035, .038, .042], { x: X, z: Z, y } = HUT, a = 2.05;
  s.box(X - 2.6, y - 1.6, Z - 2.6, X + 2.6, y, Z + 2.6, G, .97, .97); s.box(X - a, y, Z - a, X + a, y + 3.7, Z + a, W); s.box(X - a - .16, y + 3.7, Z - a - .16, X + a + .16, y + 3.95, Z + a + .16, W); s.box(X - .5, y, Z - a - .03, X + .5, y + 2.1, Z - a + .01, K);
  s.box(X + .35, y + 1.5, Z + a, X + 1.35, y + 2.7, Z + a + .28, [.60, .60, .57]); s.box(X - 1.4, y + 1.7, Z + a, X - .75, y + 2.5, Z + a + .03, K);                      // the lamp's window, and a small one beside it
  for (const [u, v] of [[-1.8, -1.8], [1.8, -1.8], [1.8, 1.8], [-1.8, 1.8]]) t.tube([[X + u, y + 3.9, Z + v, .035], [X + u, y + 4.75, Z + v, .035]], 5, W); t.tube([[X - .9, y + 3.9, Z, .04], [X - .9, y + 6.1, Z, .025]], 5, K); s.box(X - .2, y + 4.25, Z - .8, X + 1.4, y + 4.33, Z + .9, [.03, .045, .09]);       // aerial, and the solar panels
  const post = (x, h, z) => t.tube([[x, h - .15, z, .035], [x, h + 1.05, z, .035], [x, h + 1.1, z, .06], [x, h + 1.16, z, .01]], 6, I), rope = (p, q) => { for (const k of [.52, 1]) t.tube([[p[0], p[1] + k, p[2], .022], [q[0], q[1] + k, q[2], .022]], 5, I); };
  for (const o of [1, -1]) { let was = null; for (let i = 0; i < 7; i++) { const [ax, az, ah] = PATH[i], [bx, bz, bh] = PATH[i + 1], l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l, nz = (bx - ax) / l, n = Math.ceil(l / 2.1); for (let k = i ? 1 : 0; k <= n; k++) { const q = k / n, p = [lerp(ax, bx, q) + nx * .72 * o, lerp(ah, bh, q), lerp(az, bz, q) + nz * .72 * o]; post(...p); if (was) rope(was, p); was = p; } } }
  { let was = null; for (const [u, v] of [[-2.5, -2.4], [-2.5, 0], [-2.5, 2.5], [0, 2.5], [2.5, 2.5], [2.5, 0], [2.5, -2.4]]) { const p = [X + u, y, Z + v]; post(...p); if (was) rope(was, p); was = p; } }
  for (let i = 0; i < 7; i++) { const [ax, az, ah] = PATH[i], [bx, bz, bh] = PATH[i + 1], l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l * .8, nz = (bx - ax) / l * .8, n = Math.abs(bh - ah) > .9 && l < 8 ? 7 : 1, D = i === 5 ? .4 : view() && i < 3 ? 2.6 : .9;
    for (let k = 0; k < n; k++) { const f = q => lerp(ax, bx, q), g = q => lerp(az, bz, q), u = k / n, v = (k + 1) / n, h0 = n > 1 ? lerp(ah, bh, u) : ah, h1 = n > 1 ? h0 : bh, A = [f(u), h0, g(u)], B = [f(v), h1, g(v)], c = (p, o, d) => [p[0] + nx * o, p[1] - d, p[2] + nz * o]; s.quad(c(A, -1, 0), c(B, -1, 0), c(B, 1, 0), c(A, 1, 0), G, undefined, [0, 1, 0]); for (const o of [1, -1]) s.quad(c(A, o, D), c(B, o, D), c(B, o, 0), c(A, o, 0), G, undefined, [nx * o, 0, nz * o]); } }
  const M = dress(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: THREE.DoubleSide }), { fragHead: NOISE, surf: `vec3 P = vMurkPos; float n = tfbm(vec2(P.x + P.z, P.y * .35) * 1.6, 512.), g = tfbm(P.xz * 2. + P.y, 512.); diffuseColor.rgb *= mix(vec3(1.), vec3(.74, .67, .56), smoothstep(.55, .76, n) * .45) * (.90 + .18 * g);` });
  for (const q of [s, t]) { const m = new THREE.Mesh(q.build(), M); scene.add(m); } const lamp = new THREE.Mesh(new THREE.SphereGeometry(.24, 14, 10), new THREE.MeshBasicMaterial({ color: 0xfff2d0, fog: false })); lamp.position.set(X + .85, y + 2.1, Z + a + .3); scene.add(lamp);
  return t2 => { const p = t2 % 10, on = [0, 2, 4].some(q => p > q && p < q + .6); lamp.material.color.setScalar(1).multiply(on ? new THREE.Color(9, 8, 5.6) : new THREE.Color(.35, .33, .28)); };       // three flashes every ten seconds
}
