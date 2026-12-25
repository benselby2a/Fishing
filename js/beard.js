// Bearded Matt's beard, for when he is out of the water or going back into it: a few thousand hairs from the chin. Made once, in the fish's own measure (its nose at x .5,
// its back up y, its length 1). The museum's picture has it too
import * as THREE from '../lib/three.module.min.js';
import { mulberry } from './strait.js'; import { murk } from './murk.js'; import { skin } from './bassskin.js';
let beard = null;
export function beardOf(length) { beard ||= make(); beard.scale.setScalar(length); return beard; }
function make() {
  const rnd = mulberry(23), V = (x, y, z) => new THREE.Vector3(x, y, z), up = V(0, 1, 0), m = new THREE.Matrix4(), q = new THREE.Quaternion(), all = [], shades = [], c = new THREE.Color();
  // a lock of hair: thin, tapering and curling a little towards the tail
  const hair = new THREE.ConeGeometry(.00115, 1, 4, 5, true).translate(0, .5, 0), P = hair.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); P.setX(i, P.getX(i) - .10 * y * y); } hair.computeVertexNormals();
  for (let i = 0; i < 3600; i++) {
    const s = .022 + .150 * rnd() ** .9, v = .30 * rnd(), side = rnd() < .5 ? -1 : 1, [x, y, z] = skin(s, v), full = Math.exp(-(((s - .078) / .042) ** 2)), long = (.010 + .100 * full * (1 - v * 1.6)) * (.45 + .65 * rnd());
    const n = V(-.20 + (rnd() - .5) * .20 - (s - .085) * .5, -1, side * z * 1.5 + (rnd() - .5) * .20).normalize(); all.push(m.compose(V(x, y * .985, side * z * .97), q.setFromUnitVectors(up, n), V(1, long, 1)).clone());
    const k = .65 + .6 * rnd(); shades.push(c.setRGB(.150 * k, .066 * k, .024 * k).clone());
  }
  const mesh = new THREE.InstancedMesh(hair, murk(new THREE.MeshStandardMaterial({ roughness: .62, side: THREE.DoubleSide })), all.length); all.forEach((a, i) => { mesh.setMatrixAt(i, a); mesh.setColorAt(i, shades[i]); });
  mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; const g = new THREE.Group(); g.add(mesh); return g;
}
