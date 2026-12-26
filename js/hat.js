// The Christmas hat every fish wears while it is measured, and swims off in: felt, with a brim and bobble of white fur. Made once and shared, in the fish's own
// measure: its nose at x .5, its back up y, its length 1. It lies on the mat with z down
import * as THREE from '../lib/three.module.min.js';
import { mulberry } from './strait.js'; import { beardOf } from './beard.js'; import { murk } from './murk.js';

const up = -1, AT = .335;       // where along the fish it sits
let hat = null;
// at: how far along from the middle it sits; size: of the hat, to the fish; rise: how much higher or lower than on a bass, all in lengths of the fish
export function wear(bass, { at = AT, size = 1, rise = 0 } = {}) {
  if (!hat) { const g = make(); g.position.x = -AT; hat = new THREE.Group(); hat.add(g); }
  const L = bass.length, own = bass.group.scale; bass.group.add(hat); hat.scale.set(L * size / own.x, L * size / own.y, L * size / own.z); const beard = bass.name === 'Bearded Matt' ? beardOf(bass.length) : null; if (beard) bass.group.add(beard);
  return { move() { const { z, slope } = bass.bend(.5 - at); hat.position.set(at * L / own.x, rise * L / own.y, z * L / own.z); hat.rotation.y = slope; if (beard) beard.position.z = bass.bend(.09).z * bass.length; }, off() { hat.removeFromParent(); beard?.removeFromParent(); } };
}
function make() {
  const g = new THREE.Group(), V = (x, y, z) => new THREE.Vector3(x, y, z), rnd = mulberry(7);
  const c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d'); q.fillStyle = '#808080'; q.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9000; i++) { q.fillStyle = `rgba(${rnd() > .5 ? '255,255,255' : '0,0,0'},.16)`; q.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 2, 1 + rnd() * 2); }
  const bump = new THREE.CanvasTexture(c); bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.repeat.set(5, 4);
  const felt = murk(new THREE.MeshPhysicalMaterial({ color: 0x86080f, roughness: .95, bumpMap: bump, bumpScale: .6, sheen: 1, sheenRoughness: .5, sheenColor: new THREE.Color(0xff5a55).multiplyScalar(.22), side: THREE.DoubleSide }));
  // the cone: up from the brim, folding over and falling back beside the fin
  const line = new THREE.CatmullRomCurve3([V(.338, .076, 0), V(.349, .118, 0), V(.349, .160, -.002 * up), V(.324, .194, -.008 * up), V(.282, .204, -.018 * up), V(.243, .190, -.030 * up)]);
  const N = 40, M = 32, pos = [], uv = [], idx = [], side = V(0, 0, 1);
  for (let i = 0; i <= N; i++) { const t = i / N, p = line.getPoint(t), T = line.getTangent(t), A = V().crossVectors(side, T).normalize(), B = V().crossVectors(T, A).normalize();
    for (let j = 0; j <= M; j++) { const a = j / M * Math.PI * 2, taper = Math.pow(1 - t, .8) * .93 + .07, crease = 1 + .10 * Math.sin(t * 21 + 1.3 * Math.sin(a * 2)) * Math.exp(-(((t - .52) / .2) ** 2)) + .035 * Math.sin(a * 3 + t * 9);
      const r = taper * crease, P = p.clone().addScaledVector(A, Math.cos(a) * .056 * r).addScaledVector(B, Math.sin(a) * .046 * r); pos.push(P.x, P.y, Math.sign(P.z) * Math.min(Math.abs(P.z), .062)); uv.push(j / M, t); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, felt));
  // white fur: a soft core with thousands of short hairs
  const wool = murk(new THREE.MeshStandardMaterial({ color: 0xe9e6df, roughness: 1 })), hair = new THREE.ConeGeometry(.0007, .0088, 3, 1, true).translate(0, .0036, 0), hairs = [], m = new THREE.Matrix4(), y = V(0, 1, 0), Q = new THREE.Quaternion();
  const tuft = (P, n, s) => { n.x += (rnd() - .5) * 1.1; n.y += (rnd() - .5) * 1.1; n.z += (rnd() - .5) * 1.1; hairs.push(m.compose(P, Q.setFromUnitVectors(y, n.normalize()), V(1.3, s, 1.3)).clone()); };
  const tilt = .29, ring = a => V(.338 + .058 * Math.cos(a), .076 - .058 * Math.cos(a) * tilt, .046 * Math.sin(a)), R = .0135, core = new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => ring(i / 40 * Math.PI * 2)), true);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(core, 64, R, 9, true), wool));
  for (let i = 0; i < 4200; i++) { const t = rnd(), p = core.getPoint(t), T = core.getTangent(t), a = rnd() * 6.283, A = V().crossVectors(T, y).normalize(), B = V().crossVectors(A, T), n = A.multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a)); tuft(p.addScaledVector(n, R * .9), n, .6 + rnd() * .6); }
  const bob = V(.234, .182, -.034 * up), r = .024; { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), wool); b.position.copy(bob); g.add(b); }
  for (let i = 0; i < 1700; i++) { const n = V(rnd() - .5, rnd() - .5, rnd() - .5).normalize(); tuft(bob.clone().addScaledVector(n, r * .9), n, .7 + rnd() * .7); }
  const fur = new THREE.InstancedMesh(hair, wool, hairs.length); hairs.forEach((h, i) => fur.setMatrixAt(i, h)); fur.frustumCulled = false; g.add(fur);
  g.traverse(o => { if (o.isMesh) { o.receiveShadow = true; o.castShadow = o !== fur; } }); return g;
}
