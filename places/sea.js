// The live game's water surface, for a place of any shape, and with waves that really rise and fall. A place gives:
//   box { x, z, w, d }: the part of the water its map covers; map(x, z) -> { vx, vz, boil, foam, rough, edge }: how the water runs there, and metres to anything standing in it
//   heave: GLSL for vec4 heave(vec2 p, float t) -> height in metres, its two slopes, and foam 0..1. Left out, the water is flat
import * as THREE from '../lib/three.module.min.js';
import { air, shared } from '../js/air.js';
import { createMirror } from '../js/mirror.js';
import { FRAG, RINGS, VERT } from '../js/watershader.js';
import { bakeWaves } from '../js/waterwaves.js';
import { clamp } from '../js/strait.js';

const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('sea.js: the water shader has changed: ' + a); return s.split(a).join(b); };
export function createSea(renderer, scene, sky, { box, map, heave = '', uniforms = {}, reach = 1500 }) {
  const waves = bakeWaves(renderer), mirror = createMirror(renderer, scene), rings = Array.from({ length: RINGS }, () => new THREE.Vector4()), old = [], seen = new THREE.Quaternion(9); let level = 1, skip = false, calm = 0;
  shared.tNet.value = waves.net;
  const TW = 256, TH = Math.max(16, Math.round(256 * box.d / box.w)), half = THREE.DataUtils.toHalfFloat, tex = () => { const t = new THREE.DataTexture(new Uint16Array(TW * TH * 4), TW, TH, THREE.RGBAFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }, flow = tex(), wake = tex();
  for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) { const k = (j * TW + i) * 4, m = map(box.x + (i + .5) / TW * box.w, box.z + (j + .5) / TH * box.d);
    flow.image.data.set([m.vx || 0, m.vz || 0, m.boil || 0, m.foam || 0].map(half), k); wake.image.data.set([.5, .5, clamp((m.rough ?? 1) / 1.5), clamp((m.edge ?? 9) / 1.2)].map(half), k); }
  const v = value => ({ value }), U = { tWave: v(waves.wave), tBoil: v(waves.boil), tSmooth: v(waves.smooth), tRain: v(waves.rain), tFlow: v(flow), tWake: v(wake), tRefl: v(null), tSky: sky.texture, uTex: v(mirror.matrix), uFoam: v(new THREE.Color()), uPower: v(3), uK: v(1), uRing: v(rings), uRings: v(0),
    uTime: shared.uTime, uSun: shared.uSun, uSunCol: shared.uSunCol, uMurk: shared.uMurk, uSea: shared.uSea, ...air, ...uniforms };
  let frag = swap(swap(FRAG, 'vec2(-84., -7.)', `vec2(${box.x.toFixed(1)}, ${box.z.toFixed(1)})`), 'vec2(168., 62.)', `vec2(${box.w.toFixed(1)}, ${box.d.toFixed(1)})`), vert = VERT;
  if (heave) {
    vert = swap(swap(VERT, 'void main() {', `uniform float uTime; ${heave}\nvoid main() {`), 'vP = w.xyz; vR = uTex * w;', 'vR = uTex * w; w.y += heave(w.xz, uTime).x; vP = w.xyz;');
    frag = swap(frag, 'vec3 finish(vec3 c) {', `${heave}\nvec3 finish(vec3 c) {`); frag = swap(frag, '  // foam: carried lace', '  vec4 hv = heave(p, uTime); s += hv.yz;\n  // foam: carried lace');
    frag = swap(frag, '  fo = clamp(fo, 0., 1.)', '  fo += smoothstep(1.02 - hv.w, 1.42 - hv.w, lace * .62 + .12 + streak * .16) * smoothstep(.0, .2, hv.w);\n  fo = clamp(fo, 0., 1.)');
    frag = swap(frag, 'mix(1., .22, smoothstep(25., 110., L))', 'mix(1., .75, smoothstep(40., 300., L))');
  }
  const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: vert, fragmentShader: frag, defines: { TAPS: 4 }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  // fine close to you, coarser and coarser away
  const N = heave ? 130 : 24, span = i => { const q = (i / N) * 2 - 1; return Math.sign(q) * reach * (.035 * Math.abs(q) + .965 * Math.abs(q) ** 4.2); }, pos = [], idx = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) pos.push(span(i), 0, span(j)); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * (N + 1) + i; idx.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, mat); mesh.layers.set(1); mesh.renderOrder = 10; mesh.frustumCulled = false; scene.add(mesh);
  return { mesh, foam: U.uFoam, uniforms: U,
    ripple(x, z, k = .5) { old.unshift([x, z, shared.uTime.value, k]); if (old.length > RINGS) old.length = RINGS; },
    weather(rain, c) { calm = c; shared.uSea.value.set((.6 + .3 * (heave ? 1 : 0)) * (1 - .72 * c) * (1 + .35 * rain), rain, c, 0); },
    set(k) { U.uPower.value = k.power; U.uFoam.value.copy(k.foam); this.weather(k.rain || 0, k.calm || 0); },
    quality(n) { level = n; mirror.scale = [.3, .42, .6][n]; mat.defines.TAPS = [3, 4, 5][n]; mat.needsUpdate = true; },
    update(camera) {
      const now = shared.uTime.value; while (old.length && now - old[old.length - 1][2] > 9) old.pop(); old.forEach((r, i) => rings[i].fromArray(r)); U.uRings.value = old.length;
      const turned = 1 - Math.abs(seen.dot(camera.quaternion)) > 2e-5; if (turned || level > 1 || (skip = !skip)) { seen.copy(camera.quaternion); mirror.reflect(camera); } U.tRefl.value = mirror.texture; U.uK.value = mirror.k;
    } };
}
