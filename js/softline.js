// Wires, rods, rails and masts that don't shimmer: each is a flat line that always faces you, as wide as it really is on the screen, its edges blended over a pixel and a half.
// Solid ones that thin would come and go as you turn. What the water reflects is drawn from solid ones, in layer 2 (js/mirror.js).
import * as THREE from '../lib/three.module.min.js';
import { dress } from './air.js';
import { extend } from './modelkit.js';

// vLine: pixels from the middle, and half its width in them. A flat line facing you would catch more of the light than something round, so it is darkened (LIT)
const HEAD = 'attribute vec4 aLine; uniform vec2 uHalf; varying vec2 vLine;', LIT = '.58';
const WAY = `vec3 objectNormal; { vec3 e = cameraPosition - position, t = aLine.xyz, n = normalize(e - t * dot(e, t) + 1e-5); objectNormal = normalize(n + .9 * sign(aLine.w) * cross(t, n)); }`;
const SPREAD = `{ vec4 on = projectionMatrix * viewMatrix * vec4(transformed + aLine.xyz * .1, 1.); float w = max(gl_Position.w, .05); vec2 d = (on.xy / max(on.w, .05) - gl_Position.xy / w) * uHalf; d = length(d) < 1e-5 ? vec2(0., 1.) : normalize(d);
    float r = abs(aLine.w) * projectionMatrix[1][1] / w * uHalf.y; if (r < .5) r = .5 * pow(r * 2., .75); float s = sign(aLine.w) * (r + .75); vLine = vec2(s, r); gl_Position.xy += vec2(-d.y, d.x) * s / uHalf * w; }`;
const COVER = 'diffuseColor.a *= clamp((min(abs(vLine.x) + .75, vLine.y) - max(abs(vLine.x) - .75, -vLine.y)) / 1.5, 0., 1.);';
// o: as for dress(). The geometry, in world metres: position, color, and aLine: which way it runs, and half its thickness, minus on one side
export function softMaterial(o = {}) {
  const uHalf = { value: new THREE.Vector2(400, 800) }, m = extend(dress(new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }), { ...o, head: (o.head || '') + HEAD, uniforms: { ...o.uniforms, uHalf }, fragHead: (o.fragHead || '') + ' varying vec2 vLine;', surf: `diffuseColor.rgb *= ${LIT}; ${o.surf || ''}`, alpha: COVER, soft: true }),
    'softline', s => { s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', WAY).replace('#include <logdepthbuf_vertex>', SPREAD); });
  m.userData.half = uHalf; return m;
}
// drawn after the water, and not in what it reflects
export function softMesh(g, m) { const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 11; mesh.layers.set(1); mesh.onBeforeRender = r => { r.getDrawingBufferSize(m.userData.half.value).multiplyScalar(.5); m.uniformsNeedUpdate = true; }; return mesh; }

// gathers lines: add([[x, y, z], ...], half its thickness, colour)
export class Lines {
  constructor() { this.p = []; this.c = []; this.l = []; this.i = []; }
  add(pts, r, col) { const base = this.p.length / 3; pts.forEach((p, k) => { const a = pts[Math.max(k - 1, 0)], b = pts[Math.min(k + 1, pts.length - 1)], d = b.map((v, i) => v - a[i]), L = Math.hypot(...d) || 1; for (const s of [-r, r]) { this.p.push(...p); this.c.push(...col); this.l.push(d[0] / L, d[1] / L, d[2] / L, s); } if (k) { const i = base + k * 2; this.i.push(i - 2, i - 1, i, i - 1, i + 1, i); } }); }
  mesh(o) { const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', this.p, 3], ['color', this.c, 3], ['aLine', this.l, 4]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.setIndex(this.i); const m = softMesh(g, softMaterial(o)); m.frustumCulled = false; return m; }
}
