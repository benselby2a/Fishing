// What the boathouse has about it at Boathouse Bay, where it is seen from close to.
import * as THREE from '../lib/three.module.min.js';
import { NOISE, Shape, dress } from '../js/air.js';
import { frosted } from '../js/frost.js';
import { mulberry } from '../js/strait.js';

const mesh = (s, mat, group, smoothed) => { const m = new THREE.Mesh(s.build(smoothed), mat); m.castShadow = m.receiveShadow = true; group.add(m); return m; };
const painted = (surf, snow = .7) => frosted(dress(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { fragHead: NOISE, surf }), { snow, frost: .12, above: 1, edge: .4 });
const GRIME = 'diffuseColor.rgb *= .74 + .5 * tfbm(vec2((vMurkPos.x + vMurkPos.z) * 1.6, vMurkPos.y * .5), 512.);';

// about the boathouse, in its own group (doors at -z): two boarded doors, one ajar, a window in the gable, a pegged ridge, and a landing stage along the side with a punt on it
export function nearBoathouse(g, wood) {
  const s = new Shape(), r = mulberry(21), pale = [.42, .43, .40];
  for (const [hinge, way, open] of [[-1.34, 1, .16], [1.34, -1, .95]]) { const c = Math.cos(open), sn = Math.sin(open), p = (u, y, d = 0) => [hinge + way * u * c + d * sn * way, y, -.07 - u * sn - d * c]; for (let i = 0; i < 6; i++) { const v = .7 + .5 * r(), u0 = i * .22, u1 = u0 + .205, col = [.115 * v, .19 * v, .155 * v], y0 = -.12 + .1 * r(); for (const d of [0, .05]) s.quad(...(way > 0 === !!d ? [p(u1, y0, d), p(u0, y0, d), p(u0, 1.93, d), p(u1, 1.93, d)] : [p(u0, y0, d), p(u1, y0, d), p(u1, 1.93, d), p(u0, 1.93, d)]), col); }
    for (const y of [.35, 1.55]) s.quad(p(1.3, y, .08), p(0, y, .08), p(0, y + .13, .08), p(1.3, y + .13, .08), [.10, .16, .13]); }
  s.quad([2.55, -.4, .07], [-2.55, -.4, .07], [-2.55, 1.9, .07], [2.55, 1.9, .07], [.02, .02, .02]); s.quad([2.55, 1.9, .07], [-2.55, 1.9, .07], [0, 4.5, .07], [0, 4.5, .07], [.02, .02, .02]);       // no daylight between the boards
  s.box(-.62, 2.55, -.09, .62, 3.5, -.02, pale); for (const x of [-.54, .04]) for (const y of [2.63, 3.06]) s.box(x, y, -.11, x + .5, y + .37, -.085, [.03, .04, .05]);
  for (const q of [-1, 1]) { const p = (x, y) => [q * x, y, -.50]; s.quad(...(q < 0 ? [p(0, 4.98), p(0, 4.66), p(3.12, 1.16), p(3.12, 1.44)] : [p(3.12, 1.44), p(3.12, 1.16), p(0, 4.66), p(0, 4.98)]), pale); }
  mesh(s, painted(GRIME, .5), g);
  const t = new Shape(), tan = [.36, .31, .20]; for (let i = 0; i < 24; i++) for (const q of [-1, 1]) { const z = -.45 + i * .325, a = [q * .06, 5.24, z], b = [q * .06, 5.24, z + .325], c = [q * .78, 4.42, z + .325], d = [q * .78, 4.42, z], e = [q * .92, 4.26, z + .1625], up = v => [v[0] + q * .05, v[1] + .07, v[2]], v = .85 + .3 * r(); t.quad(...(q > 0 ? [a, b, c, d] : [d, c, b, a]).map(up), tan.map(k => k * v)); t.quad(...(q > 0 ? [d, c, e, e] : [e, e, c, d]).map(up), tan.map(k => k * v)); } mesh(t, painted(GRIME, .8), g);
  const w = new Shape(), X = 3.1; for (let z = -4.6; z < 3; z += .19) { const v = .7 + .4 * r(); w.box(X - .05 * r(), .36, z, X + 1.35, .40, z + .17, [v, v * .98, v * .93]); } for (const x of [X + .1, X + 1.25]) { w.box(x - .05, .2, -4.6, x + .05, .36, 3, [.6, .58, .54]); for (const z of [-4.5, -2.3, -.1, 2.1]) w.tube([[x, -2.4, z, .085], [x, z < -4 ? 1.15 : .5, z, .08], [x, z < -4 ? 1.17 : .52, z, .01]], 8, [.62, .6, .54]); }
  for (const x of [-2.9, -1.75, 1.75]) w.tube([[x, -2.4, -2.6 - .2 * x, .1], [x + .04, .95, -2.6 - .2 * x, .09], [x + .04, .97, -2.6 - .2 * x, .01]], 8, [.58, .56, .5]);
  // the punt, long, low and square at both ends
  const px = X - .75, L = 2.5, hull = (u, y) => .42 * (1 - .22 * Math.abs(u) ** 3) * (.86 + .14 * y), rise = u => .20 * Math.abs(u) ** 3; for (let i = 0; i < 12; i++) { const a = i / 6 - 1, b = (i + 1) / 6 - 1, p = (u, side, y) => [px + side * hull(u, y), rise(u) - .1 + y * .36 * (1 - .35 * Math.abs(u) ** 3), -2.7 + u * L], c = [.34, .40, .36]; for (const q of [-1, 1]) for (const inn of [0, 1]) w.quad(...(q > 0 !== !!inn ? [p(b, q, 0), p(a, q, 0), p(a, q, 1), p(b, q, 1)] : [p(a, q, 0), p(b, q, 0), p(b, q, 1), p(a, q, 1)]).map(v => [v[0] - q * inn * .03, v[1], v[2]]), inn ? [.6, .52, .4] : c); w.quad(p(a, 1, .25), p(a, -1, .25), p(b, -1, .25), p(b, 1, .25), [.55, .48, .37]); }
  for (const e of [-1, 1]) w.box(px - .36, .02, -2.7 + e * L - .1, px + .36, .32, -2.7 + e * L + .1, [.36, .42, .38]); for (const z of [-3.7, -1.9]) w.box(px - .4, .17, z, px + .4, .20, z + .26, [.8, .7, .54]);
  mesh(w, wood({ above: .3, snow: .55 }), g);
}
