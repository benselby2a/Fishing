// Gulls and gannets: wings that beat and glide, circling over fish, and gannets that fold up and drop like a dart. One mesh for each bird, few of them.
import * as THREE from '../lib/three.module.min.js';
import { Shape, dress } from '../js/air.js';
import { clamp, lerp, mulberry, smooth } from '../js/strait.js';

// span about 1 unit either side; aWing says how far out along the wing a point is, for the beat
function shapeOf(kind) {
  const s = new Shape(), gannet = kind === 'gannet', W = [.86, .87, .88], B = gannet ? [.035, .035, .04] : [.05, .05, .055], G = gannet ? W : [.42, .45, .49], wing = [];
  const L = gannet ? .50 : .33, R = gannet ? .085 : .080, N = 14, K = 10; for (let i = 0; i <= N; i++) for (let j = 0; j <= K; j++) { const t = i / N, a = j / K * 6.283, r = R * Math.sin(Math.min(1, t * 1.25 + .04) * 1.571) ** .7 * (1 - smooth(.62, 1, t) * .93) * (t < .16 ? .62 + t * 2.4 : 1), c = gannet && t < .2 ? [.86, .76, .52] : W; s.v(Math.cos(a) * r, Math.sin(a) * r * .92, L * (1 - 2 * t), 0, 1, 0, 0, 0, c); wing.push(0); }
  for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const k = i * (K + 1) + j; s.i.push(k, k + 1, k + K + 1, k + 1, k + K + 2, k + K + 1); }
  const flat = (pts, c) => { const b = s.count; for (const [x, y, z, w] of pts) { s.v(x, y, z, 0, 1, 0, 0, 0, c); wing.push(w || 0); } for (let i = 1; i < pts.length - 1; i++) s.i.push(b, b + i, b + i + 1); };
  flat([[-.018, .005, L - .02], [.018, .005, L - .02], [0, -.012, L + (gannet ? .15 : .08)]], gannet ? [.52, .60, .66] : [.78, .60, .12]); flat([[-.03, 0, -L + .1], [.03, 0, -L + .1], [gannet ? .02 : .075, .004, -L - .12], [0, .004, -L - (gannet ? .24 : .13)], [gannet ? -.02 : -.075, .004, -L - .12]], W);
  // each wing in strips: forward to the wrist, then swept back to a point; the ends black
  const lead = t => t < .42 ? lerp(.13, .20, t / .42) : lerp(.20, gannet ? -.13 : -.10, ((t - .42) / .58) ** 1.25), wide = t => lerp(.27, .16, t) * (1 - smooth(.62, 1.02, t) * .94) * (gannet ? .84 : 1);
  for (const q of [-1, 1]) for (let i = 0; i < 12; i++) { const a = i / 12, b = (i + 1) / 12, X = t => q * (.045 + .955 * t), c = b > (gannet ? .72 : .84) ? B : G; flat([[X(a), .03, lead(a), a], [X(b), .03, lead(b), b], [X(b), .03, lead(b) - wide(b), b], [X(a), .03, lead(a) - wide(a), a]], c); }
  const g = s.build(true); g.setAttribute('aWing', new THREE.Float32BufferAttribute(wing, 1)); return g;
}
const kits = {}, size = { gannet: .92, gull: .66 };
function material(beat) {       // beat: x how far up the wings are, y how folded
  const m = dress(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), was = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { was?.call(m, sh, r); sh.uniforms.uBeat = beat; sh.vertexShader = 'attribute float aWing; uniform vec2 uBeat;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { float w = aWing, sd = sign(position.x), a = uBeat.x * (.55 + .6 * w); transformed.y += sin(a) * w * .95; transformed.x -= sd * w * (1. - cos(a)) * .95; transformed.x = mix(transformed.x, sd * (.05 + .10 * w), uBeat.y * step(.001, w)); transformed.z -= uBeat.y * w * .85; }`); }; m.customProgramCacheKey = () => 'bird'; return m;
}
export function createBirds(scene, n, kind = 'gannet', seed = 1) {
  const geo = kits[kind] ||= shapeOf(kind), r = mulberry(seed), birds = Array.from({ length: n }, () => { const beat = { value: new THREE.Vector2() }, mesh = new THREE.Mesh(geo, material(beat)); mesh.scale.setScalar(size[kind]); mesh.frustumCulled = false; scene.add(mesh); return { mesh, beat, a: r() * 6.283, way: r() < .7 ? 1 : -1, wide: .6 + r() * .9, h: 9 + r() * 14, k: r() * 9, dive: 0, next: 1 + r() * 7, at: new THREE.Vector3(), was: new THREE.Vector3(), on: false }; });
  const to = new THREE.Vector3(), M = new THREE.Matrix4(), O = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  return { birds,
    // where: the middle of what they are after { x, z, r, busy: diving }, or null to have them drift about far out
    update(dt, t, where, hit) {
      const c = where || { x: -40, z: 130, r: 30, busy: false };
      birds.forEach((b, i) => {
        b.was.copy(b.at); const v = kind === 'gannet' ? 11 : 7.5, rad = (c.r + 7) * b.wide; b.a += b.way * v / Math.max(8, rad) * dt; to.set(c.x + Math.cos(b.a) * rad, b.h + 2 * Math.sin(t * .4 + b.k), c.z + Math.sin(b.a) * rad);
        if (!b.on) { b.at.copy(to); b.was.copy(to); b.on = true; }
        if (b.dive > 0) { b.dive -= dt; if (b.fall) { b.vy = Math.max(-24, b.vy - 17 * dt); b.at.y += b.vy * dt; b.at.x += b.vx * dt; b.at.z += b.vz * dt; if (b.at.y < -.3) { hit?.(b.at.x, b.at.z); b.fall = false; b.dive = 2.2; b.mesh.visible = false; } } else if (b.dive < 0 || b.dive === 0) b.mesh.visible = true; if (b.dive <= 0) { b.at.y = .5; b.mesh.visible = true; b.next = 5 + r() * 9; } }
        else { const far = b.at.distanceTo(to), step = Math.min(far, (v * 1.25 + Math.max(0, far - 40) * .15) * dt); if (far > .01) b.at.lerp(to, step / far); b.next -= dt; if (c.busy && b.next < 0 && kind === 'gannet' && b.at.y > 7 && far < 6) { b.dive = 9; b.fall = true; b.vy = -2; b.vx = (c.x - b.at.x) * .30; b.vz = (c.z - b.at.z) * .30; } }
        const fold = b.fall && b.dive > 0 ? smooth(-3, -12, b.vy) : 0, climbing = b.at.y < b.h - 2.5, glide = climbing ? 0 : smooth(-.1, .5, Math.sin(t * .55 + b.k * 3)); b.beat.value.set(lerp(Math.sin(t * (kind === 'gannet' ? 15 : 17) + b.k * 7) * .62, .10, glide) * (1 - fold), fold);
        O.copy(b.at).sub(b.was); if (O.lengthSq() > 1e-7) { O.normalize(); M.lookAt(O, to.set(0, 0, 0), UP); b.mesh.quaternion.setFromRotationMatrix(M); if (!fold) b.mesh.rotateZ(b.way * .32); } b.mesh.position.copy(b.at);
      });
    }, set visible(v) { for (const b of birds) b.mesh.visible = v; } };
}
