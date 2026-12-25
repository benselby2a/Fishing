// Off Falmouth: the open sea with a swell running, the coast from the Lizard round to Nare Head, and the boat. The boat and you turn; the land stays put.
import * as THREE from '../lib/three.module.min.js';
import { winter } from '../js/frost.js';
import { mulberry } from '../js/strait.js';
import { createBirds } from './birds.js';
import { castle, coast, cottages, heightOn, lighthouse } from './cornwall.js';
import { buildBoat } from './boat.js';

const SWELL = [[.30, .954, .058, .74, .44], [-.42, .908, .115, 1.03, .17], [.72, .694, .29, 1.62, .055]];       // which way, how close together, how quick, how high
export const heaveAt = (x, z, t) => { let h = 0, sx = 0, sz = 0; for (const [u, v, k, w, a] of SWELL) { const q = (x * u + z * v) * k + t * w; h += a * Math.sin(q); sx += a * k * u * Math.cos(q); sz += a * k * v * Math.cos(q); } return [h, sx, sz]; };
const HEAVE = `uniform vec4 uHull, uFish[4]; uniform vec2 uBoat; vec4 heave(vec2 p, float t) { float h = 0., q; vec2 g = vec2(0.); ${SWELL.map(([u, v, k, w, a]) => `q = dot(p, vec2(${u.toFixed(3)}, ${v.toFixed(3)})) * ${k.toFixed(3)} + t * ${w.toFixed(3)}; h += ${a.toFixed(3)} * sin(q); g += vec2(${(u * k * a).toFixed(5)}, ${(v * k * a).toFixed(5)}) * cos(q);`).join(' ')}
  vec2 o = p - uBoat, b = vec2(o.x * uHull.x - o.y * uHull.y, o.x * uHull.y + o.y * uHull.x); float aft = b.y - 1.4, ax = abs(b.x), f = uHull.z * (smoothstep(-.4, .6, aft) * exp(-max(aft, 0.) * .055) * smoothstep(1.5 + aft * .10, .5 + aft * .05, ax) * .95 + smoothstep(-7., -5., b.y) * exp(-max(b.y + 6., 0.) * .06) * exp(-pow((ax - 1.75 - max(b.y + 5., 0.) * .34) / (.25 + max(b.y + 6., 0.) * .025), 2.)) * .7);
  f += .62 * exp(-pow((length(max(abs(b - vec2(0., -3.)) - vec2(1.35, 3.6), 0.)) - .42) / .22, 2.)) * (.35 + .5 * uHull.z); for (int i = 0; i < 4; i++) { float d = length(p - uFish[i].xy) / max(uFish[i].z, .1); f += uFish[i].w * smoothstep(1.1, .25, d); }
  float cap = sin(dot(p, vec2(.031, .047)) + t * .11) * sin(dot(p, vec2(-.053, .037)) - t * .07); f += smoothstep(.62, .95, cap) * smoothstep(.22, .52, h) * .55; return vec4(h, g, clamp(f, 0., 1.)); }`;
const EAST = [[92, 9800, 0, 500], [98, 9600, 62, 700], [116, 8200, 78, 700], [130, 6400, 70, 700], [142, 4700, 66, 600], [150, 3500, 60, 420], [156, 2750, 64, 300], [161, 2350, 56, 240], [164.5, 2250, 26, 160], [166, 2260, 0, 100]];
const WEST = [[174, 3500, 0, 200], [175.5, 3250, 44, 260], [178, 3150, 62, 240], [182, 3200, 44, 260], [186, 3700, 26, 300], [194, 4000, 48, 500], [206, 3700, 60, 500], [216, 3050, 62, 420], [221, 2700, 40, 300], [225, 2750, 30, 300], [232, 3700, 56, 500], [246, 4700, 70, 600], [262, 6200, 74, 700], [276, 8300, 66, 700], [284, 9600, 50, 700], [288, 9900, 0, 500]];

const NEARER = .62, nearer = t => t.map(([a, d, h, b]) => [a, d * NEARER, h, b * .7]), E1 = nearer(EAST), W1 = nearer(WEST);
export function buildFalmouth({ scene }) {
  winter.uSnow.value = .45; coast(scene, E1, { step: .14, sheer: 30 }); coast(scene, W1, { step: .14, sheer: 26 }); const at = (az, d) => [Math.sin(az / 57.2958) * d * NEARER, Math.cos(az / 57.2958) * d * NEARER];
  { const [x, z] = at(165.2, 2215); lighthouse(scene, x, 5, z); } { const [x, z] = at(178, 3400); castle(scene, x, heightOn(W1, x, z, 26) + 1, z, false); }
  const r = mulberry(5), homes = []; for (let i = 0; i < 90; i++) { const [x, z] = at(185 + 15 * r(), 4120 + 420 * r()); homes.push([x, heightOn(W1, x, z, 26) - .5, z]); } cottages(scene, homes, 6);
  const spot = { value: new THREE.Vector2() }, hull = { value: new THREE.Vector4(1, 0, 0, 0) }, fish = { value: Array.from({ length: 4 }, () => new THREE.Vector4()) }, boat = buildBoat(scene), birds = createBirds(scene, 14, 'gannet', 3), gulls = createBirds(scene, 3, 'gull', 9);
  const api = { boat, fish: fish.value, birds, gulls, heading: 0, way: 1, base: -.62, at: spot.value, pod: null, hit: null,
    // from the boat's own sideways and astern to the world's, on the water
    world(x, z, out = new THREE.Vector3()) { const a = boat.rotation.y, c = Math.cos(a), s = Math.sin(a), X = x * c + z * s + spot.value.x, Z = -x * s + z * c + spot.value.y; return out.set(X, heaveAt(X, Z, api.t || 0)[0], Z); },
    light: { at: [0, 0], wide: 9, tall: 9 }, sea: { box: { x: -100, z: -100, w: 200, d: 200 }, map: () => ({ rough: 1.05, vx: .1, vz: .1 }), heave: HEAVE, uniforms: { uHull: hull, uFish: fish, uBoat: spot }, reach: 8800 },
    look: (t, w, k) => ({ calm: Math.min(k.calm, .22), haze: k.haze * .42, murk: k.murk.clone().multiply(new THREE.Color(.62, 1.05, 1.35)) }),
    update(dt, t) {
      api.t = t; const yaw = api.base - api.heading, c = Math.cos(yaw), s = Math.sin(yaw), A = spot.value; A.x -= s * 4.2 * api.way * dt; A.y -= c * 4.2 * api.way * dt; if (A.length() > 700) A.setLength(700); const a = heaveAt(A.x, A.y, t - .25), bow = -a[1] * s - a[2] * c, side = a[1] * c - a[2] * s; boat.position.set(A.x, a[0] * .92 + .04, A.y); boat.rotation.set(0, 0, 0); boat.rotation.order = 'YXZ'; boat.rotation.set(bow * .75 + .012 * Math.sin(t * 1.7) + .018 * api.way, yaw, side * .8 + .016 * Math.sin(t * 1.25)); boat.updateMatrixWorld(true); boat.userData.aboard.copy(boat.matrixWorld).invert();
      hull.value.set(c, s, api.way, 0); const w = api.pod && api.world(api.pod.x, api.pod.z); birds.update(dt, t, w && { x: w.x, z: w.z, r: api.pod.r, busy: true }, api.hit); const g = api.world(3, 16); gulls.update(dt, t, { x: g.x, z: g.z, r: 4, busy: false });
    } };
  return api;
}
