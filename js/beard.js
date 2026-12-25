// Bearded Matt's goatee, for when he is out of the water or going back into it: some fifteen hundred hairs from the chin. Made once, in the fish's own measure (its nose at x .5,
// its back up y, its length 1). The museum's picture has it too
import * as THREE from '../lib/three.module.min.js';
import { mulberry } from './strait.js'; import { murk } from './murk.js'; import { skin } from './bassskin.js';
let beard = null;
export function beardOf(length) { beard ||= make(); beard.scale.setScalar(length); return beard; }
function make() {
  const rnd = mulberry(23), V = (x, y, z) => new THREE.Vector3(x, y, z), up = V(0, 1, 0), m = new THREE.Matrix4(), q = new THREE.Quaternion(), all = [], shades = [], c = new THREE.Color();
  // a lock of hair: thin, tapering and bowed a little
  const hair = new THREE.ConeGeometry(.00115, 1, 4, 5, true).translate(0, .5, 0), P = hair.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); P.setX(i, P.getX(i) - .004 * Math.sin(y * 3.1)); } hair.computeVertexNormals();
  const [cx, cy] = skin(.040, 0), tip = V(cx + .006, cy - .078, 0);        // they all draw in to one point under the chin
  for (let i = 0; i < 1500; i++) {
    const s = .018 + .046 * rnd(), v = .16 * rnd() ** 1.3, side = rnd() < .5 ? -1 : 1, [x, y, z] = skin(s, v), root = V(x, y * .985, side * z * .97), to = tip.clone().add(V((rnd() - .5) * .012, (rnd() - .5) * .010, (rnd() - .5) * .010)).sub(root), long = to.length() * (.45 + .55 * rnd());
    all.push(m.compose(root, q.setFromUnitVectors(up, to.normalize()), V(1, long, 1)).clone());
    const k = .65 + .6 * rnd(); shades.push(c.setRGB(.150 * k, .066 * k, .024 * k).clone());
  }
  const mesh = new THREE.InstancedMesh(hair, murk(new THREE.MeshStandardMaterial({ roughness: .62, side: THREE.DoubleSide })), all.length); all.forEach((a, i) => { mesh.setMatrixAt(i, a); mesh.setColorAt(i, shades[i]); });
  mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; const g = new THREE.Group(); g.add(mesh); return g;
}
