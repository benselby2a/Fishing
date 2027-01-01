// What lies round the outlet beyond the houses: the reedbeds on the far side of Bridge Road, standing in rows one behind the other, and the line of trees the town climbs up to (from a photograph taken over the river).
import * as THREE from '../lib/three.module.min.js';
import { NOISE, Shape, dress, fbm } from '../js/air.js';
import { clamp, mulberry, smooth } from '../js/strait.js';
import { THICK, panel, reedLook } from './reeds.js';
import { wallAt } from './shipinn.js';
import { RAILWAY, rise } from './lymington.js';
import { CAUSEWAY } from './outlet.js';
// where the trees begin behind the town, on the map, going round from the south to the woods over the river
export const TOWN_WOODS = [[-268, 20], [-296, 130], [-318, 250], [-322, 370], [-300, 480], [-246, 585], [-160, 660], [-80, 690], [-10, 668]];
export function reedbeds(scene, toLine) {
  // the nearest: real reeds, thick at the edge of the road
  const near = [], R = (a, b) => a + (b - a) * q(), q = mulberry(23); for (let i = 1; i < CAUSEWAY.length; i++) { const [a, b] = CAUSEWAY[i - 1], [c, d] = CAUSEWAY[i], l = Math.hypot(c - a, d - b), F = wallAt(a, b, c - a, d - b, d - b, a - c, 0); for (let row = 0; row < 5; row++) for (let u = i === 1 ? 10 + row : -3; u < l + (i === 1 ? 2 : 20); u += .95) { const [x, , z] = F.at(u + R(-.5, .5), 0, -12.6 - row * 1.25 + R(-.5, .4) - .7 * Math.sin(u * .16)); if (toLine(x, z, RAILWAY) < 7) continue; near.push([x, rise(x, z) - .75 + R(-.12, .05), z, R(.80, 1.08) * (row ? 1 : .8)]); } }
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), C = new THREE.Color(), reeds = new THREE.InstancedMesh(panel(...THICK), reedLook(.5), near.length);
  near.forEach(([x, y, z, k], j) => { reeds.setMatrixAt(j, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(R(-.07, .07), q() * 6.283, R(-.07, .07))), S.set(k * R(.9, 1.15), k * R(.88, 1.1), k))); reeds.setColorAt(j, C.setRGB(1, .98, .94).multiplyScalar(R(.74, 1.12))); }); reeds.frustumCulled = false; scene.add(reeds);
  // and behind them, only their tops
  const s = new Shape(), r = mulberry(19), GOLD = [[.50, .37, .17], [.42, .30, .13], [.55, .43, .22]], FOOT = [.085, .060, .030];
  for (const back of [19, 23, 30, 40, 55, 78, 110, 150]) for (let i = 1; i < CAUSEWAY.length; i++) {
    const [a, b] = CAUSEWAY[i - 1], [c, d] = CAUSEWAY[i], l = Math.hypot(c - a, d - b), F = wallAt(a, b, c - a, d - b, d - b, a - c, 0), from = i === 1 ? 8 + back * .25 : -back * .2, to = i === 1 ? l + back * .2 : l + 70; let last = null, q = from, up = false;
    while (q < to) {
      const [x, , z] = F.at(q, 0, -back + 1.2 * Math.sin(q * .21 + back)), far = Math.hypot(x, z), y = rise(x, z) - .9, line = toLine(x, z, RAILWAY), stand = smooth(5, 11, line) * smooth(from, from + 5, q), thick = fbm(x * .07, back, z * .07, 3), tall = stand * (1.5 + 1.1 * thick) * (up ? 1 : .74 + .16 * r());
      const k = s.count, col = GOLD[Math.floor(r() * 3)].map(v => v * (.72 + .5 * thick)); s.v(x, y, z, F.m[0], .5, F.m[1], 0, 0, FOOT); s.v(x + (r() - .5) * .2, y + .4 + tall, z, F.m[0], .5, F.m[1], 0, 0, col);
      if (last !== null && stand > .02) s.i.push(last, k, last + 1, k, k + 1, last + 1); last = k; up = !up; q += clamp(far * .0045, .14, 1.1) * (.7 + .6 * r());          // never so fine that it glitters
    }
  }
  const m = new THREE.Mesh(s.build(), dress(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { fragHead: NOISE, surf: '{ vec3 P = vMurkPos; diffuseColor.rgb *= .70 + .34 * tn(vec2(P.x * 1.7 + P.z * 1.3, P.y * .5), 4096.) + .30 * tfbm(P.xz * .09, 512.); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .66, .71), .16 * smoothstep(2.2, 3.4, P.y)); }' })); m.frustumCulled = false; scene.add(m);
}
