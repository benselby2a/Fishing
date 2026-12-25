// Spare scenery, with no game to it yet. Chesil Beach: the bank of shingle, the waves breaking on it, Portland across the bay and the hills behind Abbotsbury.
import * as THREE from '../lib/three.module.min.js';
import { NOISE, Shape, bake, dress, fbm } from '../js/air.js';
import { mulberry, smooth } from '../js/strait.js';

// its shape: where the sea meets the stones, how it shelves, the bank up to the crest; and the seconds between waves
const edge = x => .9 * Math.sin(x * .05) + .45 * Math.sin(x * .17 + 1) + x * x * .0005, shore = (x, z) => z - edge(x), depth = d => 3.6 * (1 - Math.exp(-d / 6)) + 8.5 * (1 - Math.exp(-d / 75));
export const ground = (x, z) => { const b = -shore(x, z); if (b < 0) return -depth(-b); const w = .5 * Math.sin(x * .05 + 2); return .17 * Math.min(b, 6) + .75 * smooth(4, 9 + w, b) + .25 * smooth(9, 14, b) + 2.6 * smooth(13, 27 + w * 3, b) + 6 * smooth(24, 58, b); };
export const YOU = { x: 0, z: edge(0) - 4.2, yaw: Math.PI }, EYE = 1.62; const WAVE = 7.5;

const EDGE = 'float edgeOf(float x) { return .9 * sin(x * .05) + .45 * sin(x * .17 + 1.) + x * x * .0005; }';
// a swell comes in, steepens on the shelf, tumbles on the stones and runs up them. 
const HEAVE = `${EDGE}
vec4 heave(vec2 p, float t) {
  float d = p.y - edgeOf(p.x), late = .055 * sin(p.x * .055 + 1.3) + .03 * sin(p.x * .19), q = t / ${WAVE.toFixed(1)} - late * smoothstep(0., 30., abs(p.x)) - .02 * sin(p.x * .31) , n = fract(q), h = 0., sl = 0., foam = 0.;
  float big = .82 + .30 * sin(floor(q) * 2.4 + p.x * .021), far = max(d, 0.);
  for (int j = 0; j < 5; j++) { float at = 27. * (float(j) - n + .06); if (at < -.5) continue; float A = big * mix(.50, .15, smoothstep(4., 60., at)) * smoothstep(-.5, 1.6, at), back = mix(1.9, 6.5, smoothstep(2., 26., at)), front = mix(.75, 5., smoothstep(1.5, 26., at));
    float x = d - at, w = x > 0. ? back : front, g = A * exp(-x * x / (w * w)); h += g; sl += -2. * x / (w * w) * g;
    float broke = smoothstep(5.5, 2.2, at) * smoothstep(-.6, .4, at); foam += broke * (exp(-pow((x + front * .55) / (front * .8), 2.)) * 1.1 + .85 * smoothstep(-.6, .4, x) * exp(-max(x, 0.) / 2.6)); }
  float s = n < .34 ? sin(n / .34 * 3.14159) : -.75 * sin((n - .34) / .66 * 3.14159), run = (.30 * s + .02) * big, k = d < 0. ? 1. : exp(-d / 2.4); h += run * k; if (d > 0.) sl += -run * k / 2.4;
  // white water left behind, thinning; the edge of the run-up; the drag back down the stones
  float left = smoothstep(.0, .06, n) * (1. - smoothstep(.10, .85, n)); foam += left * (1. - smoothstep(.5, 6.5 - 2.5 * n, d)) * (.86 - .62 * n) + .20 * smoothstep(11., 0., d) * smoothstep(.9, .25, n);
  float open = smoothstep(14., 60., far); vec2 u = vec2(.34, .94); float a1 = dot(p, u) * .21 + t * .72, a2 = dot(p, vec2(-.6, .8)) * .47 + t * 1.15; h += open * (.06 * sin(a1) + .025 * sin(a2)); vec2 g2 = open * (u * .21 * .06 * cos(a1) + vec2(-.6, .8) * .47 * .025 * cos(a2));
  return vec4(h, g2.x - sl * .0, g2.y + sl, clamp(foam, 0., 1.1)); }`;

// rounded pebbles, every size and colour of them. rgb: the way each point faces (xz) and how high it is; a: which pebble
const PEBBLES = `${NOISE}
vec4 lay(vec2 p, float n, float seed) { vec2 i = floor(p), f = fract(p); vec4 best = vec4(0., 0., -1., 0.);
  for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 o = vec2(x, y), id = mod(i + o, n), h = h22(id + seed), k = h22(id + seed + 41.); vec2 q = f - o - .5 - (h - .5) * .62; float a = k.x * 6.283; q = mat2(cos(a), sin(a), -sin(a), cos(a)) * q; float r = .34 + .30 * k.y; q /= vec2(r, r * (.62 + .30 * h.y));
    float l = dot(q, q); if (l > 1.) continue; float up = sqrt(1. - l) * r + h.x * .30; if (up > best.z) { vec2 g = -q / sqrt(1.12 - l) * .8; g = mat2(cos(a), -sin(a), sin(a), cos(a)) * g; best = vec4(g, up, h21(id + seed * 3.)); } }
  return best; }
void main() { vec4 a = lay(v * 26., 26., 0.), b = lay(v * 15., 15., 9.), c = lay(v * 48., 48., 21.); vec4 r = c; r.z = r.z * .45 - .05; if (a.z > 0. && a.z * .9 > r.z) { r = a; r.z *= .9; } if (b.w > .55 && b.z * 1.25 > r.z) { r = b; r.z *= 1.25; }
  gl_FragColor = vec4(clamp(-r.xy * .5 + .5, 0., 1.), clamp(r.z, 0., 1.), r.w); }`;
const STONE = `vec3 stoneOf(float k) { float a = fract(k * 7.13), b = fract(k * 23.7); vec3 c = mix(vec3(.19, .175, .155), vec3(.36, .315, .245), a); c = mix(c, vec3(.27, .165, .095), step(.80, b)); c = mix(c, vec3(.105, .11, .12), step(b, .17)); return mix(c, vec3(.56, .53, .47), step(.955, fract(k * 91.3))) * (.72 + .55 * fract(k * 51.)); }`;
const WETTED = `${EDGE}
float wetAt(vec3 P, float t) { float late = .055 * sin(P.x * .055 + 1.3) + .03 * sin(P.x * .19), n = fract(t / ${WAVE.toFixed(1)} - late * smoothstep(0., 30., abs(P.x)) - .02 * sin(P.x * .31)); return 1. - smoothstep(.40, .56 - .05 * n, P.y + .05 * sin(P.x * 1.3) + .03 * sin(P.x * 3.1)); }`;

export function buildChesil({ renderer, scene, quality }) {
  const pebble = bake(renderer, 1024, 1024, PEBBLES, {}, { mips: true, aniso: Math.min(8, renderer.capabilities.getMaxAnisotropy()) }).texture, uTime = { value: 0 };
  const shingle = dress(new THREE.MeshStandardMaterial({ roughness: .8, color: 0xffffff }), { uniforms: { tPeb: { value: pebble } }, fragHead: `uniform sampler2D tPeb; ${NOISE} ${STONE} ${WETTED}`,
    surf: `vec3 P = vMurkPos; float far = distance(P, cameraPosition), nr = 1. - smoothstep(9., 42., far); vec2 warp = vec2(tn(P.xz * .31, 512.), tn(P.zx * .37 + 5., 512.)) * .5;
      vec4 a = texture2D(tPeb, P.xz * .68), b = texture2D(tPeb, P.zx * .23 + warp * .1), c = texture2D(tPeb, P.xz * 1.9 + .3); vec2 nq = (a.xy - .5) * 2.; float big = tfbm(P.xz * .09, 512.), id = a.a;
      // finer at the top of each step, coarser in the hollows
      float fine = smoothstep(.44, .60, big + .18 * sin(P.z * 1.1 + P.x * .1)); vec3 col = mix(stoneOf(id), stoneOf(c.a), fine * .8); nq = mix(nq, (c.xy - .5) * 1.5, fine * .8); float hi = mix(a.b, c.b, fine * .8);
      vec3 mean = vec3(.262, .226, .180) * (.86 + .34 * b.b + .18 * (big - .5)); col = mix(mean, col, .12 + .88 * nr) * mix(.90, .34 + .92 * smoothstep(.0, .55, hi), nr);
      float wet = wetAt(P, uTime) ; col *= mix(1., .46, wet); float rg = mix(.80, .24, wet); vec3 steep = vec3(nq.x, 0., nq.y) * (.70 * nr + .08); 
      // snow in the hollows at the top of the bank, out of reach of the spray
      float lie = smoothstep(1.75, 3.1, P.y + (big - .5) * 2.) * smoothstep(.62, .40, hi * .8 + (b.b - .4) * .4) * .85; lie = max(lie, smoothstep(2.6, 4.2, P.y + (big - .5) * 3.) * .42); col = mix(col, vec3(.66, .71, .78) * (.84 + .3 * b.b), lie); rg = mix(rg, .85, lie); steep *= 1. - .6 * lie;
      diffuseColor.rgb = col;`, rough: 'roughnessFactor = rg;', bump: 'normal = normalize((viewMatrix * vec4(normalize(wn + steep * vec3(1., 0., 1.)), 0.)).xyz);' });
  // the bank: columns along it, close together near you
  const s = new Shape(), xs = [], bs = [-60, -34, -20, -12, -7, -4, -2, -1, 0]; for (let b = .3; b < 10; b += .35) bs.push(b); for (let b = 10; b < 60; b += 1.6) bs.push(b); bs.push(70, 90, 130);
  for (let i = -130; i <= 130; i++) { const q = i / 130; xs.push(Math.sign(q) * (26 * Math.abs(q) + 1750 * Math.abs(q) ** 4)); }
  const W = bs.length, land = (x, b) => { const z = edge(x) - b; return [z, b < 0 ? Math.max(-7, ground(x, z)) : ground(x, z) + (fbm(x * .5, 1, z * .5, 3) - .5) * .16 * smooth(0, 3, b) * smooth(1.2, 3, Math.hypot(x - YOU.x, z - YOU.z))]; };
  for (const x of xs) for (const b of bs) { const [z, y] = land(x, b); s.v(x, y, z, 0, 1, 0); } for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < W - 1; j++) { const k = i * W + j; s.i.push(k, k + W, k + 1, k + 1, k + W, k + W + 1); }
  const bank = new THREE.Mesh(s.build(true), shingle); bank.receiveShadow = true; bank.frustumCulled = false; scene.add(bank);
  stones(scene, quality); far(scene);
  return { light: { at: [0, 2], wide: 22, tall: 16 }, sea: { box: { x: -70, z: -12, w: 140, d: 112 }, map: () => ({ rough: 1.0, edge: 9 }), heave: HEAVE, reach: 6000 }, look: (t, w, k) => ({ calm: Math.min(k.calm, .35) }) };
}

// real pebbles about your feet, among the painted ones
function stones(scene, quality) {
  const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .22 * (fbm(x * 1.1 + 4, y * 1.1, z * 1.1, 2) - .5); p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals();
  const mat = dress(new THREE.MeshStandardMaterial({ roughness: .78 }), { fragHead: `${NOISE} ${WETTED}`, surf: 'float wet = wetAt(vMurkPos, uTime); diffuseColor.rgb *= mix(1., .46, wet) * (.86 + .28 * tn(vMurkPos.xz * 90. + vMurkPos.y * 60., 512.));', rough: 'roughnessFactor = mix(.80, .24, wet);' });
  const n = [500, 1300, 2600][quality], m = new THREE.InstancedMesh(g, mat, n), r = mulberry(5), M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), E = new THREE.Euler(), C = new THREE.Color();
  for (let i = 0; i < n; i++) { const a = r() * 6.283, d = .35 + 6.5 * r() ** .8, x = YOU.x + Math.cos(a) * d, z = YOU.z + .8 + Math.sin(a) * d, k = (.012 + .026 * r() ** 2.4) * 1.15; const y = ground(x, z) + (fbm(x * .5, 1, z * .5, 3) - .5) * .16 * smooth(0, 3, YOU.z - z + 4) * smooth(1.2, 3, Math.hypot(x - YOU.x, z - YOU.z));
    if (y < .3) { i--; continue; }
    M.compose(P.set(x, y + k * .25, z), Q.setFromEuler(E.set((r() - .5) * .7, r() * 6.283, (r() - .5) * .7)), S.set(k * (1.1 + .5 * r()), k * (.5 + .3 * r()), k)); m.setMatrixAt(i, M);
    const b = r(), t = r(); C.setRGB(.19 + .17 * t, .175 + .14 * t, .155 + .09 * t); if (b > .8) C.setRGB(.27, .165, .095); if (b < .17) C.setRGB(.105, .11, .12); if (r() > .955) C.setRGB(.56, .53, .47); m.setColorAt(i, C.multiplyScalar(.75 + .5 * r())); }
  m.castShadow = m.receiveShadow = true; scene.add(m);
}

// Portland: a great wedge of stone, high at this end and running down to the south; and the downs to the west
function far(scene) {
  const mat = dress(new THREE.MeshLambertMaterial({ vertexColors: true }), { fragHead: NOISE, surf: `vec3 P = vMurkPos; float steep = 1. - smoothstep(.55, .85, wn.y), n = tfbm(P.xz * .011, 512.), m = tfbm(vec2(P.x + P.z, P.y * 2.) * .03, 512.); vec3 grass = mix(vec3(.085, .085, .045), vec3(.13, .115, .065), n), rock = mix(vec3(.24, .22, .185), vec3(.40, .375, .32), m);
      diffuseColor.rgb = mix(mix(grass, vec3(.52, .57, .64), smoothstep(.46, .62, n) * .55), rock, steep) * vColor.rgb;` });
  const s = new Shape(), put = (cols, rows, at) => { const base = s.count; for (let i = 0; i <= cols; i++) for (let j = 0; j <= rows; j++) { const [x, y, z] = at(i / cols, j / rows); s.v(x, y, z, 0, 1, 0); } for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const k = base + i * (rows + 1) + j; s.i.push(k, k + 1, k + rows + 1, k + 1, k + rows + 2, k + rows + 1); } };
  // u along it from the end near the beach to the Bill; v from this shore over the top to the far one
  put(120, 22, (u, v) => { const ax = 1980 - 1050 * u, az = 1950 + 1950 * u, high = 150 * (smooth(-.02, .10, u) * (1 - .86 * smooth(.12, 1.02, u))) * (1 - smooth(.985, 1, u)) + 5 * (1 - smooth(.985, 1, u)), across = (v - .22) * 900, n = fbm(u * 26, v * 5, 3, 4) - .5, cliff = smooth(.015, .10 + .05 * n, v) * .55 + .45 * smooth(.10, .23, v);
    return [ax + across * .88 + n * 26, -4 + (high + 4) * cliff * (1 - .25 * smooth(.4, 1, v)) + n * 9 * cliff, az + across * .47]; });
  put(150, 16, (u, v) => { const x = -1500 - 2600 * u, z0 = edge(-1500) + 60 + 2300 * u ** .9, n = fbm(u * 9, v * 2, 7, 5), up = 18 + 210 * smooth(0, .75, u) * n * 1.4 * (1 - .8 * smooth(.6, 1, u)); return [x + v * 200, -3 + up * smooth(0, .85, v), z0 - v * 900]; });
  const m = new THREE.Mesh(s.build(true), mat); m.material.side = THREE.DoubleSide; m.frustumCulled = false; scene.add(m);
}
