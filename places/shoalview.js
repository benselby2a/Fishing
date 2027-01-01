// The shoal, as you see it from above: soft shadows just under the top, all facing one way, that gleam a little when they turn; and the rings they leave feeding. One mesh for all of them.
import * as THREE from '../lib/three.module.min.js';
import { clamp } from '../js/strait.js';
import { lengthOf } from './lymington.js'; import { createSwimmer } from '../js/swimming.js';
const MOST = 14, BULGE = 1.35;            // drawn a little over life size, or a shoal thirty yards off is a few specks
export function createShoal({ scene, stage }) {
  // a fish from above: 1 long, nose along +x
  const g = new THREE.BufferGeometry(), P = [], I = [], R = [], wide = s => .15 * Math.sin(Math.PI * Math.min(1, s * 1.12) ** .62) + .004, N = 14; for (let i = 0; i <= N; i++) { const s = i / N * .84, w = wide(s); P.push(.5 - s, 0, -w, .5 - s, .02, 0, .5 - s, 0, w); R.push(1, 0, 1); if (i) { const a = (i - 1) * 3, b = i * 3; I.push(a, a + 1, b, a + 1, b + 1, b, a + 1, a + 2, b + 1, a + 2, b + 2, b + 1); } } { const k = P.length / 3; P.push(-.33, 0, 0, -.5, 0, -.085, -.45, 0, 0, -.5, 0, .085); R.push(.35, 1, .8, 1); I.push(k, k + 1, k + 2, k, k + 2, k + 3); } g.setAttribute('aRim', new THREE.Float32BufferAttribute(R, 1)); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const swim = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4); swim.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aSwim', swim);        // phase, how hard, how clearly seen, flash
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: {}, vertexShader: `attribute vec4 aSwim; attribute float aRim; varying vec3 v; varying float edge; void main() { vec3 p = position; float s = .5 - p.x; p.z += aSwim.y * (.012 + .10 * s * s) * sin(6. * s - aSwim.x); v = vec3(s, aSwim.zw); edge = aRim; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.); }`,
    fragmentShader: `varying vec3 v; varying float edge; void main() { // no outline: it thickens towards the middle, and fades away before the nose and the tail
      float body = 1. - smoothstep(0., 1., edge), a = body * smoothstep(0., .16, v.x) * (1. - smoothstep(.62, 1., v.x)); vec3 c = mix(vec3(.020, .030, .030), vec3(.30, .34, .34), .5 * v.z * body);
      gl_FragColor = vec4(c, v.y * a); \n#include <colorspace_fragment>\n }` });
  const mesh = new THREE.InstancedMesh(g, mat, MOST); mesh.frustumCulled = false; mesh.renderOrder = 11; mesh.count = 0; scene.add(mesh); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), S = new THREE.Vector3(), seen = new Map();
  return {
    reset() { seen.clear(); mesh.count = 0; },
    // show: the one that is drawn as a whole fish just now
    update(rules, dt, t, show) {
      let n = 0; for (const f of rules.fish) {
        if (n >= MOST) break; if (f === show || f.state === 'hooked') { seen.delete(f.id); continue; } const o = seen.get(f.id) || seen.set(f.id, { phase: f.id * 2, flash: 0, a: 0, swim: createSwimmer() }).get(f.id), w = o.swim.follow(f, dt, t, lengthOf(f.w));
        o.phase += dt * (3 + 9 * w.speed); o.flash = Math.max(o.flash - dt * 2.5, f.wary > 7 && f.speed > 1.6 && Math.random() < dt * 3 || Math.random() < dt * .02 ? 1 : 0); o.a += ((f.shoal ? .29 : .16) * clamp(1.5 - f.y * .8) - o.a) * Math.min(1, dt * 2);
        const L = lengthOf(f.w) * BULGE; M.compose(V.set(w.x, .07, w.z), Q.setFromAxisAngle(U, -w.h), S.set(L, L, L)); mesh.setMatrixAt(n, M); swim.setXYZW(n, o.phase % 6283.2, clamp(.5 + f.speed * .4, 0, 1.3), o.a, o.flash); n++;
        if (Math.random() < dt * (f.speed > 1.8 ? 1.2 : .05)) stage.ripple(f.x, f.z, f.speed > 1.8 ? .5 : .22);
      } mesh.count = n; mesh.instanceMatrix.needsUpdate = swim.needsUpdate = true;
    },
  };
}
