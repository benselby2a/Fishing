// Mackerel and bluefin tuna, and the way to a pollack, a pike and a mullet, which have files of their own (pollack.js, pikemodel.js, mullet.js). One way of building these: a body from its outline, flat fins with rays, eyes; the colours are worked out in the shader.
// A fish is 1 long, nose at x = +.5, back up; group is scaled to its length in metres.
import * as THREE from '../lib/three.module.min.js';
import { NOISE, Shape, dress } from '../js/air.js';
import { clamp, lerp, smooth } from '../js/strait.js';
import { createPike } from './pikemodel.js';
import { createPollack } from './pollack.js';
import { createMullet } from './mullet.js';

// a smooth curve through points [s, value], with no overshoot
const curve = pts => { const n = pts.length, d = pts.slice(1).map((p, i) => (p[1] - pts[i][1]) / (p[0] - pts[i][0])), m = pts.map((_, i) => !i ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]));
  return s => { let i = 0; while (i < n - 2 && s > pts[i + 1][0]) i++; const [a, y0] = pts[i], [b, y1] = pts[i + 1], h = b - a, t = clamp((s - a) / h), t2 = t * t, t3 = t2 * t; return y0 * (2 * t3 - 3 * t2 + 1) + m[i] * h * (t3 - 2 * t2 + t) + y1 * (3 * t2 - 2 * t3) + m[i + 1] * h * (t3 - t2); }; };
const nose = (s, k) => s < k ? Math.sqrt(1 - (1 - s / k) ** 2) : 1;
// top, low, wide: the outline. fins: [kind, points along the base, points along the edge]; p(s, out) is out from the body's edge there. eye: s, y, r
const KIND = {
  mackerel: { end: .885, blunt: .012, top: [[0, .004], [.05, .030], [.12, .055], [.24, .080], [.36, .087], [.5, .080], [.65, .056], [.78, .026], [.85, .0125], [.885, .011]], low: [[0, -.006], [.05, -.028], [.12, -.052], [.24, -.079], [.36, -.088], [.5, -.083], [.65, -.056], [.78, -.023], [.85, -.0115], [.885, -.011]], wide: [[0, .004], [.05, .021], [.12, .038], [.25, .054], [.4, .056], [.55, .047], [.7, .028], [.8, .015], [.885, .008]],
    eye: [.092, .012, .0165], gill: .215, back: [[.335, .400, .425, .445, .465, .49], [.004, .062, .052, .036, .016, .002], .05], soft: [[.60, .62, .65, .69, .72], [.003, .036, .024, .012, .006], .03], anal: [[.62, .64, .67, .70, .73], [.003, .036, .022, .012, .006], .03], finlets: [.745, .865, 5, .014], pec: [.225, .000, .085, .040, .30], pel: [.27, .055, .030], tail: { root: .868, fork: .905, tip: 1.0, span: .115, thick: .30 }, rows: 1 },
  tuna: { end: .895, blunt: .020, top: [[0, .004], [.04, .036], [.10, .070], [.18, .105], [.28, .130], [.40, .138], [.52, .122], [.66, .082], [.78, .040], [.86, .0135], [.895, .010]], low: [[0, -.010], [.04, -.040], [.10, -.072], [.18, -.106], [.28, -.132], [.40, -.140], [.52, -.125], [.66, -.080], [.78, -.036], [.86, -.0125], [.895, -.010]], wide: [[0, .006], [.04, .030], [.10, .057], [.18, .083], [.30, .100], [.42, .101], [.55, .084], [.68, .055], [.80, .027], [.86, .0225], [.895, .009]],
    eye: [.080, .004, .0125], gill: .235, back: [[.295, .315, .37, .45, .53], [.008, .078, .040, .026, .014], .035], soft: [[.545, .575, .600, .615, .63], [.006, .070, .108, .050, .010], .075], anal: [[.60, .63, .652, .667, .68], [.006, .066, .102, .046, .010], .075], finlets: [.655, .865, 9, .020], pec: [.255, .000, .150, .042, -.06], pel: [.285, .060, .034], tail: { root: .880, fork: .912, tip: 1.0, span: .170, thick: .17 }, rows: 1, keel: true },
};
for (const k of Object.values(KIND)) { const [t, l, w] = [k.top, k.low, k.wide].map(curve); k.at = s => { const n = nose(s, k.blunt), a = t(s) * n, b = l(s) * n - .004 * (1 - n); return { mid: (a + b) / 2, h: (a - b) / 2, w: w(s) * n }; }; }
const LOOK = {
  mackerel: `float bars = 0.; { float w = f.x * 118. + 2.4 * tn(vec2(f.x * 26., f.y * 3.1), 256.) + 1.5 * sin(f.y * 9. + f.x * 31.) + 2.2 * (tn(vec2(f.x * 60. + uMine.x, f.y * 6.), 256.) - .5); bars = smoothstep(-.10, .42, sin(w)) * smoothstep(.10, .24, f.y + .07 * sin(f.x * 140.)); }
    vec3 back = mix(vec3(.035, .20, .185), vec3(.05, .13, .24), tfbm(f.xy * vec2(5., 2.) + uMine.x, 256.)); float up = smoothstep(.02, .42, f.y); c = mix(mix(vec3(.86, .84, .80), vec3(.60, .70, .72), smoothstep(-.35, .15, f.y)), back, up); c = mix(c, vec3(.012, .026, .040), bars * .93); c = mix(c, vec3(.74, .52, .62), smoothstep(.22, .0, abs(f.y + .12)) * .22);
    float sc = tn(vec2(f.x * 260., f.y * 60.), 1024.); c *= .90 + .20 * sc; if (f.x < .20) c = mix(c, back * .55, smoothstep(.12, .45, f.y) * .75); shine = mix(.62, .32, up); rough1 = .24;`,
  tuna: `float up = smoothstep(.02, .44, f.y + .03 * sin(f.x * 40.)); c = mix(mix(vec3(.80, .81, .81), vec3(.48, .55, .62), smoothstep(-.45, .20, f.y)), mix(vec3(.030, .075, .155), vec3(.012, .024, .055), smoothstep(.40, .95, f.y)), up); float gold = smoothstep(.10, .0, abs(f.y - .20)) * smoothstep(.2, .4, f.x); c = mix(c, vec3(.62, .52, .22), gold * .22);
    float pale = smoothstep(.62, .82, sin(f.x * 210. + 3. * tn(f.xy * vec2(14., 3.), 256.))) * smoothstep(-.10, -.35, f.y) * smoothstep(.30, .40, f.x); c = mix(c, vec3(.94), pale * .30); float cor = smoothstep(.40, .28, f.x - .10 * f.y); c *= 1. - .14 * cor * tn(vec2(f.x * 190., f.y * 44.), 1024.); c *= .93 + .12 * tn(vec2(f.x * 420., f.y * 90.), 1024.); if (uKeel > .5 && f.x > .80) c = mix(c, vec3(.018, .024, .034), smoothstep(.17, .10, abs(f.y))); shine = mix(.55, .30, up); rough1 = .20;` };
const FINS = { mackerel: 'c = mix(vec3(.20, .23, .22), vec3(.44, .44, .40), f.y) * (f.w > 4.5 ? vec3(.5, .56, .56) : vec3(1.)); see = .80;', tuna: 'c = f.w > 5.5 ? mix(vec3(.80, .58, .05), vec3(.12, .11, .06), smoothstep(.72, 1., f.y)) : f.w > 1.5 && f.w < 3.5 ? mix(vec3(.10, .12, .15), vec3(.62, .46, .08), smoothstep(.25, .9, f.y)) : vec3(.028, .036, .052); see = 1.;' };
const IRIS = { mackerel: 'vec3(.58, .56, .42)', tuna: 'vec3(.40, .42, .40)' };

// aFish: s, height -1..1, and what it is (0 body, 1 fin, 2 eye), and which fin
function build(name, fine) {
  const K = KIND[name], s = new Shape(), tag = [], put = (x, y, z, a, b, k, w = 0, nx = 0, ny = 0, nz = 1) => { s.v(x, y, z, nx, ny, nz); tag.push(a, b, k, w); };
  const N = fine ? 74 : 26, M = fine ? 40 : 14; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const q = i / N, t = (q < .5 ? 2 * q * q * .55 + q * .45 : q) * K.end, { mid, h, w } = K.at(t), a = j / M * 6.2832, si = Math.sin(a), co = Math.cos(a); let z = w * Math.sign(co) * Math.abs(co) ** .92, y = mid + h * si;
    const back = K.gill - .55 * (si * .5 - .04) ** 2, d = t - back, lift = Math.abs(co) > .3 ? smooth(-.05, -.002, d) * (d < 0 ? 1 : 0) : 0; z += Math.sign(co) * .0030 * lift * smooth(.3, .6, Math.abs(co)); if (K.keel) z += Math.sign(co) * .012 * Math.exp(-(((t - .852) / .022) ** 2)) * Math.exp(-((si / .22) ** 2)); put(.5 - t, y, z, t, si, 0, 0, 0, si, co); }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const k = i * (M + 1) + j; s.i.push(k, k + 1, k + M + 1, k + 1, k + M + 2, k + M + 1); }
  // a sheet of fin: base(u), edge(u) -> [s, y, z]
  const fin = (id, base, edge, nu = 14, nv = 6, bow = 0) => { const b = s.count; if (!fine) { nu = 6; nv = 3; } for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = j / nv, p = base(u), q = edge(u); put(.5 - lerp(p[0], q[0], v), lerp(p[1], q[1], v), lerp(p[2] || 0, q[2] || 0, v) + bow * v * (1 - v), u, v, 1, id); } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const k = b + i * (nv + 1) + j; s.i.push(k, k + 1, k + nv + 1, k + 1, k + nv + 2, k + nv + 1); } };
  const edgeAt = (t, dir) => { const { mid, h } = K.at(t); return mid + dir * h; }, unpaired = (id, [xs, hs, lean], dir) => { const X = curve(xs.map((x, i) => [i / (xs.length - 1), x])), H = curve(hs.map((h, i) => [i / (hs.length - 1), h])); fin(id, u => { const t = X(u); return [t, edgeAt(t, dir) - dir * .004]; }, u => { const t = X(u), h = H(u); return [t + lean * h / Math.max(...hs), edgeAt(t, dir) + dir * h]; }, 20, 7); };
  if (K.back) unpaired(1, K.back, 1); unpaired(2, K.soft, 1); unpaired(3, K.anal, -1);
  if (K.finlets) { const [a, b, n, h] = K.finlets; for (let i = 0; i < n; i++) for (const dir of [1, -1]) { const t = lerp(a, b, i / (n - 1)) + (dir < 0 ? .008 : 0); fin(6, u => [t + .012 * u, edgeAt(t + .012 * u, dir) - dir * .002], u => [t + .012 + .018 * u, edgeAt(t + .02, dir) + dir * h * (1 - u) * (1 - .4 * i / n)], 3, 2); } }
  for (const q of [1, -1]) { const [t, y, L, W, tilt] = K.pec, { w } = K.at(t); fin(4, u => [t, y + (.5 - u) * W * .42, q * w * .95], u => { const a = -tilt + (.5 - u) * .5, l = L * (1 - .55 * u) * (1 - .25 * smooth(.12, 0, u)); return [t + Math.cos(a) * l, y + Math.sin(a) * l, q * (w * .95 + .020 + L * .12)]; }, 10, 5, q * .006);
    const [pt, PL, PW] = K.pel, B = K.at(pt), py = B.mid - B.h; fin(4.2, u => [pt + PW * .5 * u, py + .006, q * B.w * .32], u => [pt + PW * .5 + PL * (1 - .55 * u), py - PL * .42 * (1 - u) - .004, q * (B.w * .36 + .010)], 8, 4); }
  { const T = K.tail, R = K.at(T.root); for (const dir of [1, -1]) fin(5, u => [T.root + .004 + .012 * u, R.mid + dir * R.h * (1 - u) * .98], u => { const v = 1 - u; return [lerp(T.fork, T.tip, v ** (K.keel ? 1.7 : 1.25)) - .012 * smooth(.9, 1, v), dir * T.span * v ** (K.keel ? .92 : .85)]; }, 16, 10); }
  const [es, ey, er] = K.eye; for (const q of [1, -1]) { const { h, w, mid } = K.at(es), z = w * Math.sqrt(Math.max(0, 1 - ((ey - mid) / h) ** 2)), b = s.count, nr = fine ? 5 : 2, na = fine ? 26 : 10; for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) { const r = i / nr, a = j / na * 6.2832, X = Math.cos(a) * r, Y = Math.sin(a) * r, sl = (K.at(es + er * X).w - w) * .9, dy = -(Math.max(0, (ey + er * Y - mid) / h) ** 2) * w * .5 + Math.max(0, (ey - mid) / h) ** 2 * w * .5; put(.5 - es - er * X, ey + er * Y, q * (z + sl + dy + er * (.42 * Math.sqrt(1 - r * r * .96) - .12)), X, Y, 2, 0, -X * .5, Y * .5, q); } for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const k = b + i * (na + 1) + j; q < 0 ? s.i.push(k, k + 1, k + na + 1, k + 1, k + na + 2, k + na + 1) : s.i.push(k, k + na + 1, k + 1, k + 1, k + na + 1, k + na + 2); } }
  const g = s.build(true), n = g.attributes.normal; for (let i = 0; i <= N; i++) { const a = i * (M + 1), b = a + M; const v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  // the body's faces may have come out inside out
  if (n.getZ(Math.floor(N / 2) * (M + 1)) < 0) { const all = (N * M) * 6, ix = g.index.array; for (let i = 0; i < all; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; for (let i = 0; i < (N + 1) * (M + 1); i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); }
  g.setAttribute('aFish', new THREE.Float32BufferAttribute(tag, 4)); return g;
}
const BEND = `uniform vec4 uSwim; attribute vec4 aFish; varying vec4 vFish; float swimAt(float s) { float k = max(0., s - .30); return uSwim.y * (.012 + uSwim.w * s * s) * sin(6. * s - uSwim.x) + uSwim.z * k * k; }`;
function material(name, U) {
  const K = KIND[name], [ex, ey, er] = K.eye, m = dress(new THREE.MeshStandardMaterial({ roughness: .3, metalness: 0, side: THREE.DoubleSide, alphaTest: .35 }), { fragHead: `${NOISE}\nvarying vec4 vFish; uniform vec2 uMine; uniform vec3 uTone; uniform float uWet; float shine, rough1, see;`, uniforms: {}, surf: `vec4 f = vFish; vec3 c = vec3(.5); shine = 0.; rough1 = .4; see = 1.; const float uKeel = ${K.keel ? '1.' : '0.'};
    if (f.z < .5) { ${LOOK[name]} c *= uTone;
      float edge = ${K.gill.toFixed(3)} - .55 * pow(f.y * .5 - .04, 2.), d = f.x - edge; c *= 1. - .62 * exp(-pow((d - .002) / .0032, 2.)) * smoothstep(.93, .75, abs(f.y)); float d2 = f.x - (edge - .062 + .03 * f.y); c *= 1. - .28 * exp(-pow(d2 / .0022, 2.)) * smoothstep(.8, .5, abs(f.y));
      float my = ${name === 'tuna' ? '-.10 - 3.0 * f.x' : '-.12 - 1.8 * f.x'}, ml = ${name === 'tuna' ? '.072' : '.082'}; c *= 1. - .80 * exp(-pow((f.y - my) / .035, 2.)) * smoothstep(ml, ml - .012, f.x); }
    else if (f.z < 1.5) { ${FINS[name]} float ray = .5 + .5 * sin(f.x * (f.w > 5.5 ? 20. : f.w > 4.5 ? 150. : 95.) + .6 * f.y); c *= .84 + .24 * ray; float rag = f.y + .05 * tn(vec2(f.x * 40., f.w * 7.), 256.); diffuseColor.a = mix(1., see, .5 + .5 * f.y) * step(rag, 1.03); rough1 = .42; }
    else { float r = length(f.xy); c = mix(vec3(.004), ${IRIS[name]} * (.65 + .5 * tn(vec2(atan(f.y, f.x) * 7., r * 5.), 256.)), smoothstep(.52, .60, r)); c *= 1. - .85 * smoothstep(.76, 1., r); c *= 1. - .45 * smoothstep(.0, .9, f.y); shine = .25 * step(.47, r); rough1 = .05; }
    diffuseColor.rgb = c;`, rough: 'roughnessFactor = mix(rough1 + .25, rough1, uWet); metalnessFactor = shine;' });
  m.metalness = .001; const was = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { was.call(m, sh, r); Object.assign(sh.uniforms, U); sh.fragmentShader = sh.fragmentShader.replace('#include <metalnessmap_fragment>', 'float metalFish = 1.;\n#include <metalnessmap_fragment>').replace('metalnessFactor = shine;', '').replace('#include <lights_physical_fragment>', 'metalnessFactor = shine;\n#include <lights_physical_fragment>');
    sh.vertexShader = `${BEND}\n${sh.vertexShader}`.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvFish = aFish; { float s = .5 - position.x, e = .01, sl = (swimAt(s + e) - swimAt(s - e)) / (2. * e); objectNormal.x += objectNormal.z * sl; }').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ float s = .5 - position.x; transformed.z += swimAt(s) - swimAt(.32) * .4; }'); };
  m.customProgramCacheKey = () => 'fish ' + name; return m;
}
const kits = {};
// tone: what its colours are multiplied by; stout: how deep and broad it is for its length
export function createFish(name, length, seed = 1, { tone = [1, 1, 1], stout = 1 } = {}) {
  if (name === 'pike') return createPike(length, seed, { tone, stout });
  if (name === 'pollack') return createPollack(length, seed, { tone, stout });
  if (name === 'mullet') return createMullet(length, seed, { tone, stout });
  const kit = kits[name] ||= [build(name, true), build(name, false)], U = { uSwim: { value: new THREE.Vector4(seed * 2.3, .4, 0, { mackerel: .095, tuna: .05 }[name]) }, uMine: { value: new THREE.Vector2((seed * .618) % 1, seed % 5) }, uWet: { value: 1 }, uTone: { value: new THREE.Vector3(...tone) } }, mat = material(name, U), group = new THREE.LOD(), sw = U.uSwim.value;
  kit.forEach((g, i) => { const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; group.addLevel(m, i * 5 * length + i * 2); }); group.scale.set(length, length * stout, length * stout); let tail = .4, turn = 0;
  return { group, length, name, set wet(v) { U.uWet.value = v; },
    update(dt, { speed = .5, turn: to = 0, limp = 0 } = {}) { const e = 1 - Math.exp(-dt * 6); tail += (clamp(.35 + speed * .5, 0, 1.5) * (1 - limp) - tail) * e; turn += (clamp(to, -1.5, 1.5) - turn) * e; sw.x = (sw.x + dt * (2.5 + 8 * speed / Math.sqrt(length))) % 628.318; sw.y = tail; sw.z = turn * .9; }, dispose() { mat.dispose(); },
    // how far to the side it is bent, s of the way from the nose, and the slope of that, in lengths: swimAt in the shader. For what it wears
    bend(s) { const at = s => { const k = Math.max(0, s - .30); return sw.y * (.012 + sw.w * s * s) * Math.sin(6 * s - sw.x) + sw.z * k * k; }; return { z: at(s) - at(.32) * .4, slope: (at(s + .01) - at(s - .01)) / .02 }; },
    // the outline there, in lengths: its middle, half its height and half its width
    shape: s => { const { mid, h, w } = KIND[name].at(s); return { mid: mid * stout, h: h * stout, w: w * stout }; } };
}
