// What else there is to see from the boat at St Martin's Point: shags standing on the rocks, one of them drying its wings, and lobster pot buoys riding the swell
import * as THREE from '../lib/three.module.min.js';
import { Shape } from '../js/air.js';
import { height } from './martinsland.js';

const SHAGS = [[4.4, 36.6, 1.1, 1], [29.3, 44.3, 2.6, 0], [-9, 27, .4, 0], [36.3, 26, -1.2, 0], [35.4, 25.6, -2.2, 1], [58, 38, -2, 0], [-23, 40, 1.2, 0], [-24, 39.4, .2, 1]];      // x, z, which way it faces, wings out
const BUOYS = [[-14, 33, [.85, .16, .05]], [43, 42, [.90, .48, .05]], [-20, 48, [.85, .16, .05]]];
const INK = [.018, .024, .022], BILL = [.32, .27, .10];
function shag(s, x, z, a, open) {
  const y = height(x, z) - .04, c = Math.cos(a), n = Math.sin(a), p = (f, h, r, w = 0) => [x + c * f - n * w, y + h, z + n * f + c * w, r];
  s.tube([p(-.24, .04, .02), p(-.13, .12, .06), p(-.04, .26, .11), p(.03, .42, .10), p(.07, .54, .055), p(.05, .66, .04), p(.08, .75, .045), p(.13, .77, .035), p(.15, .77, .012)], 7, INK); s.tube([p(.14, .77, .012), p(.23, .76, .005)], 4, BILL);
  if (open) for (const w of [1, -1]) s.tube([p(.02, .50, .05, .06 * w), p(-.02, .53, .075, .26 * w), p(-.06, .43, .07, .44 * w), p(-.10, .30, .015, .54 * w)], 5, INK);
}
// heave(x, z, t): how high the sea is there, and its slopes
export function createLife(scene, heave, { shags = SHAGS, buoys: floats = BUOYS } = {}) {
  const M = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7 }), s = new Shape(); for (const b of shags) shag(s, ...b); scene.add(new THREE.Mesh(s.build(), M));
  const buoys = floats.map(([x, z, col]) => { const b = new Shape(); b.tube([[0, -.22, 0, .02], [0, -.16, 0, .16], [0, .02, 0, .22], [0, .18, 0, .16], [0, .24, 0, .03], [0, 1.5, 0, .016]], 9, col); b.box(.01, 1.18, -.012, .36, 1.48, .012, [.05, .05, .055]); const m = new THREE.Mesh(b.build(), M); m.position.set(x, 0, z); scene.add(m); return m; });
  return t => { for (const m of buoys) { const [h, sx, sz] = heave(m.position.x, m.position.z, t); m.position.y = h; m.rotation.set(sz * 1.5 + .06 * Math.sin(t * .9 + m.position.x), .4, -sx * 1.5 + .05 * Math.sin(t * 1.3 + m.position.z)); } };
}
