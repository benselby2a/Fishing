// The Broads in winter: a sheet of still water shut in by reeds, alders beyond, a drainage mill on the marsh, a thatched boathouse, and the staging you stand on.
import * as THREE from '../lib/three.module.min.js';
import { survey } from '../js/drape.js';
import { NOISE, Shape, dress, fbm } from '../js/air.js';
import { frosted } from '../js/frost.js';
import { clamp, lerp, mulberry, smooth } from '../js/strait.js';
import { BANK, DECK, ISLE, POSTS, WATER, WEED, YOU, depth, shore } from './broads.js';
import { nearBoathouse } from './broadsbuildings.js';
import { outline } from './broadswims.js';

const cut = (c, w, h, fill) => { const d = c.getContext('2d').getImageData(0, 0, w, h).data, px = new Uint8Array(d.buffer.slice(0)); for (let i = 0; i < px.length; i += 4) if (px[i + 3] < 24) { px[i] = fill[0]; px[i + 1] = fill[1]; px[i + 2] = fill[2]; }
  const t = new THREE.DataTexture(px, w, h); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.lineCap = 'round'; return [c, g]; };       // drawn upside down: the picture's first row is the bottom of the card

// two pictures side by side: a thick stand, and a thin one for the edges. Straw-coloured stems, leaves hanging down the wind, feathery heads
function reedPicture() {
  const W = 2048, H = 1024, [c, g] = canvas(W, H), r = mulberry(3), R = (a, b) => a + (b - a) * r();
  const stem = (x, top, tone, back) => { const lean = R(-34, 60), at = t => [x + lean * t * t, top * t], v = tone * (back ? .55 : 1), col = (a, b, d, k = 1) => `rgb(${a * v * k | 0},${b * v * k | 0},${d * v * k | 0})`;
    for (let i = 0; i < 10; i++) { const [x0, y0] = at(i / 10), [x1, y1] = at((i + 1) / 10); g.strokeStyle = col(206, 174, 116, .55 + .5 * i / 10); g.lineWidth = lerp(6.2, 2.6, i / 10); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
    for (let i = 0; i < 7; i++) { const t = R(.18, .92), [lx, ly] = at(t), way = r() < .78 ? 1 : -1, L = R(80, 190), droop = R(.2, 1.1); g.fillStyle = col(R(188, 226), R(158, 190), R(98, 128), .62 + .4 * t); g.beginPath(); g.moveTo(lx, ly - 3); g.quadraticCurveTo(lx + way * L * .45, ly + 46 - droop * 14, lx + way * L, ly + 30 - droop * L * .55); g.quadraticCurveTo(lx + way * L * .42, ly + 30 - droop * 18, lx, ly + 5); g.fill(); }
    if (r() < .74) { const [px, py] = at(.985), n = back ? 26 : 60; for (let i = 0; i < n; i++) { const t = i / n, a = R(.2, 1.15) * (r() < .75 ? 1 : -1), L = R(16, 46) * Math.sin(clamp(t * .9 + .12) * Math.PI) ** .6, y = py - 14 + t * 86, X = px + lean * .06 * t * 10; g.strokeStyle = col(R(122, 176), R(96, 142), R(82, 118), 1); g.lineWidth = R(1.6, 3.4); g.beginPath(); g.moveTo(X, y); g.quadraticCurveTo(X + Math.sin(a) * L * .6, y + L * .5, X + Math.sin(a) * L * 1.1, y + Math.cos(a) * L * .55); g.stroke(); } } };
  for (const [ox, n] of [[0, 78], [1024, 26]]) { g.save(); g.beginPath(); g.rect(ox, 0, 1024, H); g.clip(); for (let i = 0; i < n; i++) { const k = i / n; stem(ox + R(70, 930), R(610, 900) * (k < .4 ? .92 : 1), R(.72, 1.1), k < .45); }
    for (let i = 0; i < n * 2; i++) { const x = ox + R(20, 1000), h = R(40, 230); g.strokeStyle = `rgba(${R(120, 170) | 0},${R(98, 132) | 0},${R(58, 82) | 0},.95)`; g.lineWidth = R(2, 6); g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + R(-20, 20), h * .6, x + R(-70, 70), h); g.stroke(); } g.restore(); }
  return cut(c, W, H, [150, 124, 80]);
}
function treePicture() {       // four bare trees: alder, willow, birch, alder again
  const S = 1024, [c, g] = canvas(S * 2, S), r = mulberry(17), R = (a, b) => a + (b - a) * r();
  const fork = (x, y, a, L, w, n, spread, up) => { const x1 = x + Math.cos(a) * L, y1 = y + Math.sin(a) * L, v = R(.8, 1.2); g.strokeStyle = `rgb(${92 * v | 0},${80 * v | 0},${70 * v | 0})`; g.lineWidth = Math.max(1, w); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + x1) / 2 + R(-4, 4), (y + y1) / 2 + R(-4, 4), x1, y1); g.stroke(); if (n <= 0) return;
    fork(x1, y1, lerp(a + R(-.22, .22), Math.PI / 2, up), L * R(.78, .92), w * .76, n - 1, spread, up); const kids = n > 6 ? 1 : 2; for (let i = 0; i < kids; i++) { const way = kids === 1 ? (n % 2 ? 1 : -1) : i ? 1 : -1; fork(x1, y1, lerp(a + way * spread * R(.8, 1.7), Math.PI / 2, up * .6), L * R(.55, .8), w * R(.42, .6), n - (r() < .3 ? 2 : 1), spread, up); } };
  [[.44, .14, 22], [.62, .05, 34], [.34, .18, 13], [.50, .10, 20]].forEach(([spread, up, w], i) => { g.save(); g.beginPath(); g.rect(i * 512, 0, 512, S); g.clip(); fork(i * 512 + 256, -6, Math.PI / 2 + R(-.05, .05), i === 1 ? 130 : 165, w, 8, spread, up); g.restore(); });
  return cut(c, S * 2, S, [84, 74, 66]);
}
const cards = (map, o = {}, f) => { const m = dress(new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide, alphaTest: .4, alphaToCoverage: true }), { soft: true, glow: o.glow ?? .5, sway: o.sway ?? .012, alpha: `vec2 mx = dFdx(vMapUv) * vec2(${map.image.width}., ${map.image.height}.), my = dFdy(vMapUv) * vec2(${map.image.width}., ${map.image.height}.); float size = .5 * log2(max(dot(mx, mx), dot(my, my)) + 1e-6), mip = max(0., size); diffuseColor.a *= 1. + mip * ${(o.fat ?? .28).toFixed(2)};`, surf: o.surf });
  if (f) frosted(m, f);
  // far off, a twig is thinner than a dot of the screen: it fades by how much of the dot it covers. Cut to a hard edge it would flick in and out as you turn, and again in the water
  const was = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { was(s, r); s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', '{ float fade = smoothstep(-.2, 1.1, size), lo = mix(.4, .06, fade), hi = max(lo + fwidth(diffuseColor.a), mix(.4, .85, fade)); diffuseColor.a = smoothstep(lo, hi, diffuseColor.a); if (diffuseColor.a <= 0.) discard; }'); };
  return m; };

export async function buildBroads({ renderer, scene, quality, tick = async () => {} }) {
  const r = mulberry(8), R = (a, b) => a + (b - a) * r(), M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), C = new THREE.Color();
  // ---- reeds: a card is 2.3 m wide; the thick picture for the body of a bed, the thin one for its edge
  const panel = (u0, u1) => { const s = new Shape(); for (const a of [0, 1.05, 2.1]) { const c = Math.cos(a) * 1.15, z = Math.sin(a) * 1.15, k = s.count; for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) s.v(x * c, y * 2.55, x * z, x * .25, .82, .5, x < 0 ? u0 : u1, y ? .995 : .005, [1, 1, 1]); s.i.push(k, k + 1, k + 2, k, k + 2, k + 3); } return s.build(); };
  const reed = reedPicture(), look = cards(reed, { glow: .55, sway: .010, surf: 'float low = smoothstep(.0, .85, vMapUv.y); diffuseColor.rgb *= mix(.20, 1.06, low) * vec3(1., .97, .90);' }, { snow: .22, frost: .16, above: 1.2, edge: .86, scale: .5 }), geos = [panel(.002, .498), panel(.502, .998)], lists = [[], []];
  const put = (x, z, thick, k) => lists[thick ? 0 : 1].push([x, Math.max(-.35, -depth(x, z)) - .05, z, k]);
  if (WATER.gap) { const step = [1.12, .79, .6][quality], hut = WATER.boathouse, free = (x, z) => { if (hut) { const c = Math.cos(hut[2]), s = Math.sin(hut[2]), dx = x - hut[0], dz = z - hut[1], u = dx * c - dz * s, v = dx * s + dz * c; if (Math.abs(u - .7) < 3.6 && v > -6 && v < 7.4) return false; } return true; };
    for (const [x0, z0, nx, nz] of outline(WATER.water, step)) for (let row = 0; row < 7; row++) { const out = row * 1.05 + R(-.35, .5) - .15, along = R(-.5, .5) * step, x = x0 + nx * out - nz * along, z = z0 + nz * out + nx * along;
      if (WATER.water(x, z) > .5 - row * .75 || !free(x, z) || z < BANK + 7 && Math.abs(x) < 2.5 + row * .15 || z < YOU.z - 3 && row > 3) continue; put(x, z, row > 0, R(.82, 1.12) * (row ? 1 : .86)); } }
  else for (let a = 0; a < 6.283; a += [.034, .024, .018][quality]) for (let row = 0; row < 7; row++) { const d = 36 + 26 * 0, ang = a + R(-.012, .012); let lo = 20, hi = 75; for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; ring(ang, m) > 0 ? lo = m : hi = m; } const out = lo + row * 1.05 + R(-.35, .5) - .15, x = Math.sin(ang) * out, z = 46 - Math.cos(ang) * out;
    if (z < BANK + 7 && Math.abs(x) < 2.5 + row * .15) continue; if (z < YOU.z - 3) { if (row > 3) continue; } put(x, z, row > 0, R(.82, 1.12) * (row ? 1 : .86)); }
  for (let a = 0; a < 6.283; a += .16 * 5.5 / ISLE.r) for (let q = .2; q < 1; q += .26) { const x = ISLE.x + Math.cos(a) * ISLE.r * q * 1.08, z = ISLE.z + Math.sin(a) * ISLE.r * q * 1.08; put(x + R(-.3, .3), z + R(-.3, .3), q > .3 && q < .9, R(.8, 1.08)); }
  await tick(.35); lists.forEach((list, i) => { const m = new THREE.InstancedMesh(geos[i], look, list.length); list.forEach(([x, y, z, k], j) => { M.compose(P.set(x, y, z), Q.setFromEuler(E.set(R(-.07, .07), r() * 6.283, R(-.07, .07))), S.set(k * R(.85, 1.15), k * R(.88, 1.1), k)); m.setMatrixAt(j, M); m.setColorAt(j, C.setRGB(1, .98, .94).multiplyScalar(R(.74, 1.12))); }); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); });
  await tick(.5); land(scene); await tick(.65); woods(scene, r); await tick(.8); staging(scene); mill(scene, WATER.mill); if (WATER.boathouse !== null) boathouse(scene, WATER.boathouse); dinghy(scene);
  // posts in the water, and what is left of the lilies
  const s = new Shape(); for (const [x, z] of POSTS) s.tube([[x, -2.4, z, .10], [x + .03, .2, z, .095], [x + .05, .75 + .3 * Math.sin(x * 9), z + .02, .085], [x + .05, .78 + .3 * Math.sin(x * 9), z + .02, .01]], 10, [.5, .48, .42]); const posts = new THREE.Mesh(s.build(true), wood({ above: .25, snow: .9 })); posts.userData.rock = posts.castShadow = true; scene.add(posts);
  await tick(.9); const PADS = WATER.pads || 26, leaf = new THREE.CircleGeometry(1, 14, .25, 5.8).rotateX(-Math.PI / 2), pads = new THREE.InstancedMesh(leaf, dress(new THREE.MeshStandardMaterial({ roughness: PADS > 40 ? .7 : .45, side: THREE.DoubleSide })), WEED.length * PADS); let n = 0;
  for (const w of WEED) for (let i = 0; i < PADS; i++) { const a = r() * 6.283, d = w.r * Math.sqrt(r()); M.compose(P.set(w.x + Math.cos(a) * d, .012 + r() * .012, w.z + Math.sin(a) * d), Q.setFromEuler(E.set(R(-.05, .05), r() * 6.283, R(-.05, .05))), S.setScalar(R(.05, .13) * (PADS > 40 ? 1.6 : 1))); pads.setMatrixAt(n, M); pads.setColorAt(n++, C.setRGB(R(.10, .24), R(.085, .13), .035)); } pads.receiveShadow = true; scene.add(pads);
  scene.updateMatrixWorld(true); survey(scene, YOU.x, YOU.z);         // the staging, the old posts and the dinghy, for the line to lie over
  return { light: { at: [0, 16], wide: 34, tall: 24 }, sea: { box: WATER.gap ? { x: -30, z: -14, w: 60, d: 60 } : { x: -62, z: -14, w: 124, d: 122 }, map: (x, z) => ({ rough: .22 + .5 * smooth(0, 16, shore(x, z)), edge: 9 }), reach: 700 },
    look: (t, w, k) => ({ calm: w === 'windy' ? .5 : Math.max(k.calm, w === 'rain' ? .72 : .82), murk: new THREE.Color(.0125, .0135, .0065), mist: t === 'midday' ? [.0012, 1.4, .8] : t === 'dawn' ? [Math.max(k.mist[0], .009), Math.max(k.mist[1], 1.3), .9] : w === 'mist' ? k.mist : [Math.max(k.mist[0], .005), 1.2, .9] }) };
}
const ring = (a, d) => shoreAt(Math.sin(a) * d, 46 - Math.cos(a) * d), shoreAt = (x, z) => { const i = Math.hypot(x - ISLE.x, z - ISLE.z); return i < ISLE.r + 2 ? 1 : shore(x, z); };

function wood({ above = .2, snow = .6, frost = .3 } = {}) { return frosted(dress(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 }), { fragHead: NOISE, surf: `{ vec3 P = vMurkPos; vec2 g = abs(wn.y) > .6 ? P.xz * vec2(1., 26.) : vec2(P.y * 1.3, (P.x + P.z) * 24.); float n = tn(g * vec2(3., 1.), 4096.) * .55 + tn(g * vec2(7., 3.1), 4096.) * .3 + tn(P.xz * 3. + P.y, 512.) * .3;
    float slime = smoothstep(.30, .02, P.y + (n - .5) * .2); diffuseColor.rgb = vColor.rgb * mix(vec3(.13, .11, .085), vec3(.44, .41, .365), n) * mix(vec3(1.), vec3(.34, .42, .20), slime); }` }), { snow, frost, above, edge: .5, scale: .35 }); }

// the same for the other swims, whose water is no such round shape: a net, fine over the water and wide beyond it
function marsh() {
  const s = new Shape(), line = (a, b, n) => { const l = [], far = [3, 7, 13, 22, 36, 60, 100, 170, 300, 520, 850]; for (const d of [...far].reverse()) l.push(a - d); for (let i = 0; i <= n; i++) l.push(lerp(a, b, i / n)); for (const d of far) l.push(b + d); return l; }, X = line(-25, 25, 42), Z = line(-13, 44, 46), W = X.length;
  for (const z of Z) for (const x of X) { const b = -shore(x, z), far = smooth(9, 24, b); s.v(x, b < 0 ? -depth(x, z) : -.30 + .55 * smooth(0, 5, b) + lerp(.1 * fbm(x, 1, z, 2), .5 * fbm(x * .05, 1, z * .05, 3), far), z, 0, 1, 0, 0, 0, [smooth(2, 18, b), 1, 1]); }
  for (let j = 0; j < Z.length - 1; j++) for (let i = 0; i < W - 1; i++) { const k = j * W + i; s.i.push(k, k + W, k + 1, k + 1, k + W, k + W + 1); } return s.build(true);
}
function land(scene) {       // mud and litter under the reeds, and the marsh beyond, white with frost
  const s = new Shape(), N = 180, ds = [0, 14, 26, 34, 39, 42, 44, 46, 48, 50, 52, 54, 57, 62, 72, 95, 140, 220, 420, 900]; for (let i = 0; i <= N; i++) for (const d of ds) { const a = (i % N) / N * Math.PI * 2, x = Math.sin(a) * d, z = 46 - Math.cos(a) * d, b = -shore(x, z); s.v(x, b < 0 ? -depth(x, z) : -.30 + .55 * smooth(0, 5, b) + (d > 60 ? .5 * fbm(x * .05, 1, z * .05, 3) : .1 * fbm(x, 1, z, 2)), z, 0, 1, 0); }
  const W = ds.length; for (let i = 0; i < N; i++) for (let j = 0; j < W - 1; j++) { const k = i * W + j; s.i.push(k, k + 1, k + W, k + 1, k + W + 1, k + W); }
  const g = WATER.gap ? marsh() : s.build(true); if (!WATER.gap && g.attributes.normal.getY(5) < 0) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) [a[i], a[i + 1]] = [a[i + 1], a[i]]; g.computeVertexNormals(); }
  const m = new THREE.Mesh(g, dress(new THREE.MeshStandardMaterial({ roughness: .95, vertexColors: !!WATER.gap }), { fragHead: NOISE, surf: `vec3 P = vMurkPos; float n = tfbm(P.xz * .07, 512.), f = tfbm(P.xz * 2.3, 512.), out1 = ${WATER.gap ? 'vColor.r' : 'smoothstep(48., 66., length(P.xz - vec2(0., 46.)))'}; vec3 mud = mix(vec3(.045, .036, .022), vec3(.11, .088, .052), f), grass = mix(vec3(.10, .092, .046), vec3(.165, .145, .085), f);
      diffuseColor.rgb = mix(mix(mud, grass, out1), vec3(.62, .67, .73) * (.8 + .4 * f), out1 * smoothstep(.36, .56, n * .6 + f * .4) * .75);` })); m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
}
function woods(scene, r) {
  const at = WATER.trees || { from: 60, gap: [2.97, .22], lone: 1 }, mid = WATER.mid ?? 46, map = treePicture(), R = (a, b) => a + (b - a) * r(), mat = cards(map, { glow: .2, sway: .0004, fat: .08 }, { snow: .12, frost: .16, above: 1, edge: .8, scale: 2 }), M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), C = new THREE.Color();
  for (let kind = 0; kind < 4; kind++) { const s = new Shape(); for (const a of [0, 1.57]) { const c = Math.cos(a) * .26, z = Math.sin(a) * .26, k = s.count; for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) s.v(x * c, y, x * z, x * .3, .7, .6, (kind + (x < 0 ? .01 : .99)) / 4, y ? .998 : .004); s.i.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    const list = []; for (let i = 0; i < 190; i++) { const a = r() * 6.283, clump = fbm(Math.sin(a) * 3 + 9, 1, Math.cos(a) * 3, 3), d = at.from + R(0, 1) ** 1.6 * 150; if (clump < .47 / at.lone || Math.abs(wrapTo(a - at.gap[0])) < at.gap[1] && d > 0) continue; const x = Math.sin(a) * d, z = mid - Math.cos(a) * d; if (WATER.gap && WATER.water(x, z) > -8) continue; list.push([x, z, R(5.5, 11) * (kind === 1 ? .85 : 1) * (1 + d / 500)]); }
    const m = new THREE.InstancedMesh(s.build(), mat, list.length); list.forEach(([x, z, h], j) => { M.compose(P.set(x, -.1, z), Q.setFromEuler(E.set(0, r() * 6.283, 0)), S.set(h * R(.9, 1.3), h, h * R(.9, 1.3))); m.setMatrixAt(j, M); m.setColorAt(j, C.setRGB(1, .96, .92).multiplyScalar(R(.7, 1.15))); }); m.frustumCulled = false; scene.add(m); }
}
const wrapTo = a => Math.atan2(Math.sin(a), Math.cos(a));

function staging(scene) {
  const s = new Shape(), r = mulberry(12), R = (a, b) => a + (b - a) * r(), z1 = YOU.z + 1.0, z0 = BANK - 3; let z = z0;
  while (z < z1) { const w = R(.138, .150), v = R(.72, 1.12), y = DECK - .035 + R(-.004, .004), x0 = -.95 + R(-.03, .02), x1 = .95 + R(-.02, .03); s.box(x0, y, z, x1, y + .034, z + w, [v, v * .985, v * .95], 1, .97); z += w + R(.008, .014); }
  const b = (x0, y0, z0, x1, y1, z1, v) => s.box(x0, y0, z0, x1, y1, z1, [v, v, v]); for (const x of [-.8, .8]) b(x - .04, DECK - .16, z0, x + .04, DECK - .036, z1 - .05, .6); for (let q = YOU.z + .9; q > BANK - 2; q -= 2.1) for (const x of [-1.0, 1.0]) { const h = DECK + (q > YOU.z ? .52 : .10); s.tube([[x, -2.6, q, .075], [x, h - .02, q, .068], [x, h, q, .062], [x, h + .001, q, .002]], 12, [.72, .70, .64]); }
  const m = new THREE.Mesh(s.build(), wood({ above: .30, snow: .42, frost: .34 })); m.castShadow = m.receiveShadow = m.userData.rock = true; scene.add(m);
}
function mill(scene, at = [22, 176]) {       // a brick tower with a white cap and its sails stopped, a long way over the marsh
  const s = new Shape(), H = 11, br = [.40, .20, .135]; s.tube([[at[0], -.5, at[1], 3.3], [at[0], H, at[1], 2.15]], 28, br); const cap = []; for (let i = 0; i <= 7; i++) { const t = i / 7; cap.push([at[0], H + 2.3 * Math.sin(t * 1.57), at[1], 2.35 * Math.cos(t * 1.52) + .02]); } s.tube(cap, 24, [.62, .62, .58]);
  const cx = at[0] + .6, cy = H + .9, cz = at[1] - 2.9; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .42, ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux, L = 8.2; s.tube([[cx, cy, cz, .14], [cx + ux * L, cy + uy * L, cz, .08]], 6, [.5, .48, .44]);
    for (const o of [.95, 1.75]) s.tube([[cx + ux * 1.4 + px * o, cy + uy * 1.4 + py * o, cz, .035], [cx + ux * L + px * o, cy + uy * L + py * o, cz, .035]], 4, [.6, .58, .54]); for (let q = 1.4; q <= L; q += .42) s.tube([[cx + ux * q, cy + uy * q, cz, .03], [cx + ux * q + px * 1.75, cy + uy * q + py * 1.75, cz, .03]], 4, [.6, .58, .54]); }
  s.box(at[0] - .5, 0, at[1] - 3.35, at[0] + .5, 2, at[1] - 3, [.07, .09, .07]); s.box(at[0] - .4, 5, at[1] - 3.0, at[0] + .4, 6, at[1] - 2.5, [.05, .06, .07]);
  const m = new THREE.Mesh(s.build(), frosted(dress(new THREE.MeshLambertMaterial({ vertexColors: true })), { snow: .8, frost: .12, above: 1, edge: .4 })); scene.add(m);
}
function boathouse(scene, near) {      // thatch nearly to the water, tarred boards, double doors
  const g = new THREE.Group(), s = new Shape(), t = new Shape(), W = 2.6, D = 7, H = 2.0, T = 5.0; for (let i = 0; i < 26; i++) { const x = -W + i * .2, v = .7 + .5 * fbm(i * .9, 2, 1, 2); s.box(x, -.4, 0, x + .19, H + (T - H - .5) * (1 - Math.abs(x + .1) / W), .05, [.13 * v, .115 * v, .10 * v]); } for (const x of [-W, W]) s.box(x - .04, -.4, 0, x + .04, H, D, [.10, .09, .08]); s.box(-1.35, -.35, -.03, 1.35, 1.95, -.005, [.045, .05, .05]);
  for (const x of [-1.4, 1.4]) s.box(x - .06, -.35, -.06, x + .06, 2.02, 0, [.5, .49, .45]); s.box(-1.46, 1.95, -.06, 1.46, 2.07, 0, [.5, .49, .45]);
  for (const q of [-1, 1]) { const n = 14; for (let j = 0; j < n; j++) for (let k = 0; k < 12; k++) { const at = (a, b) => { const u = a / n, over = 3.15 * u, y = T - (T - 1.35) * u + .18 * Math.sin(u * 3.14) + .05 * fbm(a * 2, b * 2, 4, 2); return [q * over, y, -.45 + (D + .9) * b / 12]; }, A = at(j, k), B = at(j, k + 1), CC = at(j + 1, k + 1), DD = at(j + 1, k), c = [.33, .285, .20].map(v => v * (.8 + .4 * fbm(j * .8, k * .8, 3, 2))); q > 0 ? t.quad(A, B, CC, DD, c) : t.quad(DD, CC, B, A, c); }
    t.quad(...(q > 0 ? [[0, T, -.45], [3.15, 1.35, -.45], [2.8, 1.25, -.4], [0, T - .45, -.4]] : [[-3.15, 1.35, -.45], [0, T, -.45], [0, T - .45, -.4], [-2.8, 1.25, -.4]]), [.27, .23, .16]); }
  t.tube([[0, T + .04, -.5, .20], [0, T + .10, D / 2, .22], [0, T + .04, D + .5, .20]], 8, [.29, .25, .17]);
  const w = new THREE.Mesh(s.build(), dress(new THREE.MeshLambertMaterial({ vertexColors: true }))), th = new THREE.Mesh(t.build(true), frosted(dress(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { fragHead: NOISE, surf: 'diffuseColor.rgb *= .72 + .56 * tn(vec2(vMurkPos.z * 14., vMurkPos.y * 3.), 4096.);' }), { snow: .92, frost: .25, above: 1, edge: .18, scale: 1.2 })); g.add(w, th); g.position.set(-37, .1, 72.5); g.rotation.y = -.75; if (near) { g.position.set(near[0], .1, near[1]); g.rotation.y = near[2]; nearBoathouse(g, wood); } w.castShadow = th.castShadow = true; scene.add(g);
}
function dinghy(scene) {      // an old clinker boat, tied up beside the staging
  const s = new Shape(), L = 3.1, hull = (u, v, k) => { const w = .62 * Math.sin(Math.min(1, u * 1.35 + .06) * 1.571) ** .7 * (u > .98 ? .92 : 1), a = (v - .5) * 2, lap = Math.floor(Math.abs(a) * 5.999) * .006; return [a * w * (1 - .12 * (1 - Math.abs(a))) * k + Math.sign(a) * lap, .40 * Math.abs(a) ** 2.1 + .10 * (1 - u) ** 2 - .13, -L / 2 + L * u]; };
  for (const k of [1, .955]) { const n = 26, m = 24, base = s.count; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const p = hull(i / n, j / m, k); s.v(p[0], p[1] + (k < 1 ? .018 : 0), p[2], 0, 1, 0, 0, 0, k < 1 ? [.95, .82, .62] : [.62, .74, .70]); } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = base + i * (m + 1) + j; k < 1 ? s.i.push(q, q + m + 1, q + 1, q + 1, q + m + 1, q + m + 2) : s.i.push(q, q + 1, q + m + 1, q + 1, q + m + 2, q + m + 1); } }
  const g = new THREE.Group(), body = new THREE.Mesh(s.build(true), wood({ above: .12, snow: .8, frost: .3 })); const t = new Shape(); for (const z of [-.75, .15, 1.0]) t.box(-.54, .13, z, .54, .155, z + .2, [.9, .8, .62]); t.box(-.50, -.05, 1.52, .50, .30, 1.55, [.8, .7, .52]); for (const x of [-1, 1]) t.tube([[x * .06, .39, -1.54, .02], [x * .42, .30, -1.0, .022], [x * .62, .27, -.1, .022], [x * .60, .27, 1.52, .022]], 6, [.95, .85, .65]);
  const fit = new THREE.Mesh(t.build(), body.material); body.castShadow = fit.castShadow = body.receiveShadow = body.userData.rock = true; g.add(body, fit); g.position.set(1.85, .05, YOU.z - .3); g.rotation.y = .06; scene.add(g);
}
