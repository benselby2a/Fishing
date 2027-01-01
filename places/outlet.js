// What only the Outlet has, at the end of Almansa Way: the causeway that carries Bridge Road, its weedy verge and wire fence, the openings the river comes out of with the platform and the boom,
// the flats and houses of Lymington Shores across the basin, and the railings of Undershore Road on the far bank. All by the real map.
import * as THREE from '../lib/three.module.min.js';
import { NOISE, Shape, dress } from '../js/air.js';
import { frosted } from '../js/frost.js';
import { lerp, mulberry } from '../js/strait.js';
import { BANK, MOUTHS, local, onMap, rise, shore, turned } from './lymington.js';
import { frame, slab } from './houses.js';
import { wallAt } from './shipinn.js';
import { basinHouses, roadHouses, shoresFlats, shoresHouses } from './outlethouses.js';

// the edge of the causeway, on the map, from the corner by Almansa Way to where Undershore Road turns off
export const CAUSEWAY = [[-104.4, 439.1], [-54.2, 475.9], [39.7, 558.8]];
const DEEP = 11, OUT = turned(.66, -.75), STEEL = [.44, .46, .47], POST = [.44, .425, .39], CONCRETE = [.255, .245, .22], TAR = [.018, .019, .021];
export const inCauseway = (x, z, toLine) => toLine(x, z, CAUSEWAY.map(p => local(...p))) < DEEP && shore(x, z) < 0;
const nearMouth = (x, z) => Math.min(...MOUTHS.map(p => { const [a, b] = local(...p); return Math.hypot(x - a, z - b); }));
// how the current runs: out of each opening and away from the road, spreading and slowing as it goes
export function outflow(x, z) { let vx = 0, vz = 0, boil = 0; for (const p of MOUTHS) { const [a, b] = local(...p), dx = x - a, dz = z - b, on = dx * OUT[0] + dz * OUT[1], side = dx * OUT[1] - dz * OUT[0]; if (on < -4) continue; const wide = 2.4 + Math.max(0, on) * .17, k = Math.exp(-((side / wide) ** 2)) * Math.exp(-Math.max(0, on) / 26); vx += OUT[0] * k; vz += OUT[1] * k; boil += k * .62 * Math.exp(-Math.max(0, on) / 9); } return { vx, vz, boil }; }

// points along the causeway every step metres: [where, along, out over the water, metres along]
function along(step) { const P = CAUSEWAY.map(p => local(...p)), list = []; let far = 0; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; let m = [-t[1], t[0]]; const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (shore(c[0] + m[0], c[1] + m[1]) < 0) m = m.map(v => -v); const n = Math.round(l / step); for (let j = i > 1 ? 1 : 0; j <= n; j++) list.push([[lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n)], t, m, far + l * j / n]); far += l; } return list; }

export function causeway(scene, put, solid, stained) {
  // the ground: a grassy verge that bulges out a little where you stand, a kerb, the footpath and the road
  const s = new Shape(), L = along(.75), r = mulberry(12), R = (a, b) => a + (b - a) * r(), rows = [[1.2, -1.1], [.55, -.2], [.25, .22], [0, .52], [-.55, .74], [-1.3, .84], [-2.35, .92]], W = rows.length;
  L.forEach(([p, , m, q], i) => { const bulge = 1.15 * Math.exp(-((Math.hypot(...p) / 2.3) ** 2)), rag = .22 * Math.sin(q * .9) + .16 * Math.sin(q * 2.3 + 1); rows.forEach(([o, h], j) => { const d = o + (o > -1 ? bulge + rag * (o > .1 ? 1 : .5) : 0), x = p[0] + m[0] * d, z = p[1] + m[1] * d; s.v(x, h - (nearMouth(...p) < 2.9 ? 3 : 0) + (j > 2 && j < 6 ? .05 * Math.sin(q * 3.1 + j * 2) : 0), z, 0, 1, 0, 0, 0, [1, 1, 1]); }); if (i) for (let j = 0; j < W - 1; j++) { const k = s.count - 2 * W + j; m[0] * L[i][1][1] - m[1] * L[i][1][0] > 0 ? s.i.push(k, k + 1, k + W, k + 1, k + W + 1, k + W) : s.i.push(k, k + W, k + 1, k + 1, k + W, k + W + 1); } });
  const grass = new THREE.Mesh(s.build(true), frosted(dress(new THREE.MeshStandardMaterial({ roughness: .95, side: THREE.DoubleSide }), { fragHead: NOISE, surf: `{ vec3 P = vMurkPos; float f = tfbm(P.xz * 2.6, 512.), n = tfbm(P.xz * .45, 512.), b = tn(P.xz * vec2(31., 23.), 4096.); vec3 mud = mix(vec3(.050, .044, .028), vec3(.120, .105, .062), f), weed = mix(vec3(.105, .110, .022), vec3(.205, .200, .050), f), g = mix(vec3(.070, .092, .026), vec3(.190, .175, .080), n * .55 + f * .45) * (.62 + .7 * b); diffuseColor.rgb = mix(mix(mud, weed, smoothstep(.42, .58, n) * .8), g, smoothstep(.22, .55, P.y + (f - .5) * .4)); }` }), { snow: .20, frost: .20, above: .5, edge: .6, scale: 1.4 })); grass.receiveShadow = true; grass.frustumCulled = false; grass.userData.rock = true; scene.add(grass);
  const p = new Shape(), g = new Shape(), w = new Shape();
  for (let i = 1; i < CAUSEWAY.length; i++) { const [a, b] = CAUSEWAY[i - 1], [c, d] = CAUSEWAY[i], l = Math.hypot(c - a, d - b), F = wallAt(a, b, c - a, d - b, d - b, a - c, 0), E = i === 1 ? .2 : 0;
    slab(w, F, -E, l + E, .3, 1.02, -2.52, -2.36, [.40, .39, .37]); slab(w, F, -E, l + E, .3, .99, -3.8, -2.52, [.21, .195, .175]); slab(w, F, -E, l + E, -1.5, .93, -10.4, -3.8, [.062, .063, .067]); slab(w, F, -E, l + E, .3, 1.02, -10.6, -10.4, [.40, .39, .37]); for (let q = 1; q < l; q += 6) slab(w, F, q, q + 3, .9, .936, -7.16, -7.04, [.55, .55, .53]);
    // concrete posts and four wires
    const many = Math.round(l / 2.9); for (let j = 0; j <= many; j++) { const q = l * j / many, [x, , z] = F.at(q, 0, 0); if (nearMouth(x, z) < 4.6) continue; const lean = R(-.03, .03), t = F.at(q, .7, -1.95), u = F.at(q + lean, 2.02, -1.95 + R(-.03, .03)); p.tube([[...t, .085], [...u, .070], [u[0], u[1] + .04, u[2], .02]], 4, POST.map(v => v * R(.8, 1.1))); }
    for (const h of [1.08, 1.36, 1.64, 1.92]) for (let q = 0; q < l; q += 2.9) { if ([q, q + 2.9].some(v => { const [x, , z] = F.at(v, 0, 0); return nearMouth(x, z) < 4.6; })) continue; const A = F.at(q, h, -1.88), B = F.at(Math.min(l, q + 2.9), h, -1.88), C = F.at(q + 1.45, h - .025, -1.88); g.tube([[...A, .0055], [...C, .0055], [...B, .0055]], 4, [.36, .37, .37]); } }
  // tall dead grass along the edge, and round the posts
  for (const [q, t, m, far] of along(.24)) { if (nearMouth(...q) < 3 || Math.hypot(...q) > 60) continue; const here = Math.hypot(...q) < 2.2, d = here ? R(-1.9, -1.2) : R(-2.2, .12), n = Math.hypot(...q) < 25 ? 5 : 2; for (let i = 0; i < n; i++) { const x = q[0] + m[0] * d + R(-.12, .12), z = q[1] + m[1] * d + R(-.12, .12), y = d > -.1 ? .45 : .70, h = R(.18, .52) * (Math.sin(far * .7) > .2 ? 1.25 : .7), a = R(0, 6.28), b = R(.05, .22), w = .011, c = [[.30, .27, .11], [.20, .22, .07], [.38, .32, .17]][Math.floor(r() * 3)], k = p.count, u = Math.cos(a), v = Math.sin(a); p.v(x - v * w, y, z + u * w, 0, 1, 0, 0, 0, c); p.v(x + v * w, y, z - u * w, 0, 1, 0, 0, 0, c); p.v(x + u * b, y + h, z + v * b, 0, 1, 0, 0, 0, c); p.i.push(k, k + 1, k + 2, k, k + 2, k + 1); } }
  openings(p, g); far(p, g); put(scene, w, solid({ roughness: .92 }, { snow: .05, frost: .10, above: .5, edge: .8, scale: 1.6 })); put(scene, p, stained()); put(scene, g, solid({ roughness: .45, metalness: .35 }, { snow: .12, frost: .10, above: 1, edge: .8, scale: .4 })); weed(scene); buoys(scene, solid, put);
}

const tubeRail = (g, F, pts, thick, col) => g.tube(pts.map(q => [...F.at(...q), thick]), 8, col);
function openings(p, g) {
  MOUTHS.forEach(([e, n], i) => {
    const F = wallAt(e, n, .75, .66, .66, -.75, 0), RUST = [.105, .056, .036], one = i === 1;
    slab(p, F, -5.2, 5.2, .46, .90, -DEEP, .35, CONCRETE); slab(p, F, -5.3, 5.3, .90, 1.16, -.12, .42, [.33, .32, .29]); slab(p, F, -5.2, 5.2, -2, .5, -DEEP, -3.4, [.004, .005, .005]); for (const q of [-2.55, 0, 2.55]) slab(p, F, q - .16, q + .16, -2, .5, -3.4, q ? .1 : .3, CONCRETE.map(v => v * .8));
    // the wings: rusty sheet piling, in and out
    for (const k of [-1, 1]) for (let j = 0; j < (one ? 11 : 8); j++) { const q = k * (2.75 + j * .36) - (k < 0 ? .36 : 0), d = j % 2 ? .52 : .30; slab(p, F, q, q + .36, -2, .84, -.6, d, RUST.map(v => v * (j % 2 ? 1.15 : .75))); }
    // galvanised railings along the deck
    const rail = (pts, h0) => { for (const h of [.38, .74, 1.10]) for (let j = 1; j < pts.length; j++) tubeRail(g, F, [[pts[j - 1][0], h0 + h, pts[j - 1][1]], [pts[j][0], h0 + h, pts[j][1]]], h > 1 ? .028 : .020, STEEL); for (let j = 1; j < pts.length; j++) { const [a, b] = [pts[j - 1], pts[j]], m = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.3)); for (let k = 0; k <= m; k++) { const s = lerp(a[0], b[0], k / m), d = lerp(a[1], b[1], k / m); tubeRail(g, F, [[s, h0, d], [s, h0 + 1.1, d]], .026, STEEL); } } };
    if (!one) return rail([[-5.2, .28], [5.2, .28]], 1.16);
    // the platform, out over the water on legs, with the gear for the flaps on it; and the sign by the path
    slab(p, F, -4.4, 1.6, .98, 1.14, .3, 2.7, CONCRETE.map(v => v * .72)); slab(g, F, -4.4, 1.6, 1.14, 1.17, .3, 2.7, STEEL.map(v => v * .7)); for (const s of [-4.1, -1.4, 1.3]) tubeRail(p, F, [[s, -2, 2.45], [s, 1, 2.45]], .10, [.20, .19, .17]); rail([[-4.4, .3], [-4.4, 2.7], [1.6, 2.7], [1.6, .3]], 1.17); rail([[1.6, .28], [5.2, .28]], 1.16); rail([[-5.2, .28], [-4.4, .28]], 1.16);
    for (const s of [-3, -.4]) { slab(p, F, s - .17, s + .17, 1.17, 1.78, 1.3, 1.6, [.10, .16, .13]); tubeRail(g, F, [[s, 1.78, 1.45], [s, 2.2, 1.45]], .03, STEEL); } tubeRail(g, F, [[4.9, .8, -1.5], [4.9, 3.9, -1.5]], .045, STEEL); slab(g, F, 4.62, 5.18, 2.95, 3.8, -1.48, -1.45, [.62, .63, .62]);
    // the boom: lengths of black pipe chained end to end, bowed out round the opening
    const many = 8, at = k => { const a = lerp(-.10, .95, k) * Math.PI; return [Math.cos(a) * 3.9 - 1.5, 3.3 + Math.sin(a) * 2.1]; }; for (let j = 0; j < many; j++) { const a = at((j + .03) / many), b = at((j + .97) / many); tubeRail(p, F, [[a[0], .05, a[1]], [lerp(a[0], b[0], .01), .05, lerp(a[1], b[1], .01)], [lerp(a[0], b[0], .99), .05, lerp(a[1], b[1], .99)], [b[0], .05, b[1]]], .145, j === 3 ? [.10, .06, .035] : TAR); }
  });
  // where Almansa Way comes down: more piling, a railing on top of it, and the red post with a basket on its head
  { const F = wallAt(-104.4, 439.1, 50.2, 36.8, 36.8, -50.2, 0); for (let j = 0; j < 34; j++) slab(p, F, j * .5, j * .5 + .5, -2, 1.25, -.5, j % 2 ? .42 : .16, [.105, .056, .036].map(v => v * (j % 2 ? 1.15 : .75))); slab(p, F, 0, 17, 1.25, 1.36, -.55, .46, [.30, .28, .25]); for (const h of [1.85, 2.35]) tubeRail(g, F, [[0, h, 0], [17, h, 0]], .025, STEEL); for (let q = 0; q <= 17; q += 1.7) tubeRail(g, F, [[q, 1.3, 0], [q, 2.35, 0]], .025, STEEL);
    const [x, z] = local(-85.5, 444.5), RED = [.42, .035, .025]; p.tube([[x, -2, z, .075], [x + .10, 2.5, z, .065]], 8, RED); p.tube([[x + .10, 2.5, z, .08], [x + .10, 2.52, z, .30], [x + .11, 2.60, z, .30], [x + .11, 2.61, z, .1]], 12, RED); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, c = Math.cos(a), s = Math.sin(a); p.tube([[x + .11 + c * .27, 2.6, z + s * .27, .018], [x + .11 + c * .33, 3.18, z + s * .33, .018]], 5, RED); } for (const h of [2.88, 3.18]) for (let i = 0; i < 12; i++) { const k = h > 3 ? .33 : .30, a = i / 12 * 6.283, b = (i + 1) / 12 * 6.283; p.tube([[x + .11 + Math.cos(a) * k, h, z + Math.sin(a) * k, .02], [x + .11 + Math.cos(b) * k, h, z + Math.sin(b) * k, .02]], 5, RED); } }
}
// Undershore Road, across the basin: the black railings along it, two rails between posts with a ball on top
function far(p, g) { const K = [.022, .023, .025]; for (let i = 1; i < BANK.length; i++) { const [a, b] = [BANK[i - 1], BANK[i]], [e, n] = onMap(...a), [e1, n1] = onMap(...b); if (Math.min(e, e1) < 60 || n < 290 || n1 < 290 || n > 590) continue; const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; let m = [-t[1], t[0]]; if (shore((a[0] + b[0]) / 2 + m[0], (a[1] + b[1]) / 2 + m[1]) < 0) m = m.map(v => -v); const y = q => Math.max(.75, rise(lerp(a[0], b[0], q / l) - m[0] * 3, lerp(a[1], b[1], q / l) - m[1] * 3) * .6), F = frame([a[0], 0, a[1]], t, m); slab(p, F, 0, l, 0, .95, -3.4, -2.7, [.30, .29, .26]); for (let q = 0; q < l; q += 2.8) { const o = F.at(q, .9, -3), h = .9; g.tube([[o[0], h, o[2], .06], [o[0], h + 1.0, o[2], .045], [o[0], h + 1.06, o[2], .085], [o[0], h + 1.16, o[2], .02]], 6, K); } for (const h of [1.42, 1.85]) tubeRail(g, F, [[0, h, -3], [l, h, -3]], .03, K); void y; } }

// mats of weed lying on the water along the bank, never far out
function weed(scene) {
  const s = new Shape(), L = along(1.2); L.forEach(([p, , m, q], i) => { [0, 1.1, 2.2, 3.4].forEach((d, j) => s.v(p[0] + m[0] * d, .038, p[1] + m[1] * d, 0, 1, 0, q * .5, d, [j / 3, Math.min(1, Math.max(0, (5.6 - nearMouth(...p)) / 3)), 0])); if (i) for (let j = 0; j < 3; j++) { const k = s.count - 8 + j; s.i.push(k, k + 1, k + 4, k + 1, k + 5, k + 4); } });
  const m = new THREE.Mesh(s.build(), dress(new THREE.MeshStandardMaterial({ roughness: .75, vertexColors: true, side: THREE.DoubleSide, alphaTest: .5 }), { fragHead: NOISE, surf: `{ vec3 P = vMurkPos; float big = tfbm(P.xz * .33, 512.), f = tfbm(P.xz * 3.1, 512.), c = tn(P.xz * 17., 4096.), hold = big * .75 + f * .42 - vColor.r * .50 - vColor.g * .6; diffuseColor.a = step(.33, hold + (c - .5) * .10); diffuseColor.rgb = mix(vec3(.052, .060, .014), vec3(.215, .205, .048), clamp(f * 1.5 - .25 + (c - .5) * .5, 0., 1.)) * mix(.55, 1., smoothstep(.29, .44, hold)); }` })); m.receiveShadow = true; m.frustumCulled = false; m.renderOrder = 3; scene.add(m);
}
function buoys(scene, solid, put) { const s = new Shape(), [x, z] = [-7, 27.2], Y = [.80, .50, .03]; s.tube([[x, -.25, z, .16], [x, .04, z, .34], [x, .22, z, .34], [x, .36, z, .22], [x, .40, z, .07], [x, .50, z, .05]], 16, Y); put(scene, s, solid({ roughness: .45 }, { snow: .5, frost: .05, above: .3, edge: .7, scale: .4 })); }

// Lymington Shores: the flats and houses are in outlethouses.js; here is what lies between them and the water
const SAND = [.42, .305, .18], SHADE = [.35, .25, .145];
export const shoresHome = (e, n) => e > -136 && e < 46 && n > 292 && !(e < -100 && n < 372);
export function shores(M) {
  shoresFlats(M); shoresHouses(M, shoresHome); basinHouses(M); roadHouses(M);
  // a low wall between their gardens and the bank
  for (const [a, b] of [[[-84, 397], [-24, 387]], [[-24, 387], [12, 381]], [[-100, 396], [-84, 397]]]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), F = wallAt(a[0], a[1], b[0] - a[0], b[1] - a[1], -(b[1] - a[1]), b[0] - a[0], 1.35); for (let q = 0; q < l; q += 4) { slab(M.brick, F, q, Math.min(l, q + 4), -1, 1.25, -.14, .14, SHADE); slab(M.plain, F, q - .2, q + .2, -1, 1.5, -.2, .2, SAND); } }
}
// trees between the flats and the water, on the map: [east, north, height, which of the four sorts, evergreen]
export const SHORE_TREES = [[-101, 401, 11, 0, 1], [-98.5, 397.5, 9.8, 2, 1], [-93, 395, 11.7, 0], [-89.6, 393.1, 7.4, 3], [-87, 400, 10.4, 3], [-83.6, 399.2, 6.6, 0], [-79, 399, 12.3, 1], [-75.6, 397.8, 11.3, 0], [-71, 396.5, 10.4, 0], [-67.6, 394.5, 8.2, 2], [-64, 397, 13.0, 2], [-60.6, 397.5, 11.6, 2], [-57, 394.5, 10.4, 3], [-53.6, 392.5, 9.6, 2], [-50, 394, 12.3, 1], [-46.6, 394.6, 8.2, 2], [-43, 391.5, 11.1, 0], [-39.6, 389.8, 10.0, 2], [-36, 392, 12.3, 3], [-32.6, 389.4, 10.0, 3], [-29, 389.5, 10.4, 2], [-25.6, 388.8, 6.9, 3], [-20, 388, 11.7, 0], [-16.6, 386.3, 10.9, 2], [-9, 387, 10.4, 1], [-5.6, 384.0, 7.3, 2], [3, 385, 11.7, 3], [6.4, 385.8, 9.1, 3], [14, 380.5, 10.4, 0], [17.4, 379.4, 7.3, 3], [24, 372, 11.7, 2], [27.4, 369.7, 8.3, 0]];
// the evergreens: a heap of dark leaves
export function evergreens(scene) {
  const s = new Shape(), r = mulberry(8), lump = new THREE.IcosahedronGeometry(1, 3), P = lump.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + .11 * Math.sin(x * 7 + z * 5) * Math.sin(y * 8 + 1) + .07 * Math.sin(z * 13 + x * 11); P.setXYZ(i, x * k, y * k, z * k); }       // it keeps the ball's own normals: faceted, it looked like cut glass
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), A = new THREE.Vector3(), B = new THREE.Vector3(); for (const [e, n, h, , green] of SHORE_TREES) { if (!green) continue; const [x, z] = local(e, n), y = rise(x, z); for (let i = 0; i < 9; i++) { const a = i * 2.4, k = i ? 1 : 0, w = h * (.24 + .10 * r()); s.add(lump, M.compose(A.set(x + Math.cos(a) * h * .27 * k, y + h * (i ? .16 + .50 * r() : .66), z + Math.sin(a) * h * .27 * k), Q.setFromEuler(E.set(r() * 6, r() * 6, 0)), B.set(w, w * .9, w)), [1, 1, 1]); } }
  const m = new THREE.Mesh(s.build(), frosted(dress(new THREE.MeshStandardMaterial({ roughness: .9 }), { fragHead: NOISE, surf: '{ vec3 P = vMurkPos; float a = tfbm(P.xz * 1.1 + P.y * 1.7, 512.), b = tn(vec2(P.x + P.z, P.y) * 5.5, 4096.), c = tn(vec2(P.x - P.z, P.y) * 11., 4096.); diffuseColor.rgb = mix(vec3(.016, .026, .011), vec3(.085, .100, .036), a * .5 + b * .3 + c * .2) * (.35 + 1.1 * b * (.5 + c)); }' }), { snow: .25, frost: .1, above: 1, edge: .7, scale: .6 })); m.castShadow = true; m.frustumCulled = false; scene.add(m);
}
