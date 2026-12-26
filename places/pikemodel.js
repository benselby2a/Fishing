// The pike itself: a duck-billed body with its lower jaw out in front, teeth, gill covers that stand off it, eyes, and the shaders that colour it. The shape and pictures are shared by every
// pike (pikeskin.js, pikefins.js); its size, its seed, its tone and its build make one unlike the next.
import * as THREE from '../lib/three.module.min.js';
import { murk } from '../js/murk.js';
import { clamp, lerp, smooth, mulberry } from '../js/strait.js';
import { extend, flip, join, sheet, tube } from '../js/modelkit.js';
import { END, EYE, GILL, HEAD_END, JUT, MOUTH, PATCH, cols, gill, lineAt, mouthY, paintSkin, shape, skin, vAt } from './pikeskin.js';
import { attr, buildFins, mirror, paintFins } from './pikefins.js';

const once = fn => { const had = new Map(); return s => { let v = had.get(s); if (v === undefined) had.set(s, v = fn(s)); return v; }; };
const M_END = MOUTH.end, seam = once(s => s <= M_END ? vAt(s, mouthY(s)) : lerp(vAt(M_END, mouthY(M_END)), .40, smooth(0, .12, s - M_END)));
const jaw = s => smooth(.205, .110, s), back = s => JUT * smooth(M_END * 1.1, 0, s);        // how much of the jaw's swing the skin takes; how far the upper jaw stops short
const inside = g => { flip(g); const n = g.attributes.normal; for (let i = 0; i < n.count * 3; i++) n.array[i] *= -1; return g; };
const pair = g => { const m = mirror(g), a = m.attributes.aFish; for (let i = 0; i < a.count; i++) a.setW(i, -1); return [g, m]; };
// aFish: s, height, what it is (.25 skin, 2 eye, 3 mouth, 3.5 lips, 4 teeth), side; aSkin: s and v (or across and up the eye), scales since the nose, where the lateral line is
const dress = (g, kind, jawAt, at) => { attr(g, 'aJaw', 1, jawAt); attr(g, 'aFish', 4, (x, y) => [.5 - x, y, kind, 1]); return attr(g, 'aSkin', 4, (x, y, z, i) => { const [a, b] = at(i); return [a, b, cols(a), kind < 1 ? lineAt(a) : .5]; }); };
const NEAR = (() => { const l = [.00002]; for (let i = 1; i <= 26; i++) l.push(.145 * (i / 26) ** 1.3); for (let i = 1; i <= 11; i++) l.push(lerp(.145, GILL - .012, i / 11)); l.push(GILL - .006, GILL - .0022, GILL - .0002, GILL + .0003, GILL + .004, GILL + .012, GILL + .024); for (let i = 1; i <= 22; i++) l.push(lerp(GILL + .024, END, i / 22)); return l; })();
const FAR = [.00002, .003, .01, .024, .05, .085, .116, .14, .17, .22, .271, .30, .36, .44, .53, .62, .70, .78, .84, END];
const along = (s, v) => { const d = gill(clamp(v, .08, .9)) - GILL, k = s < GILL ? clamp((s - .135) / (GILL - .135)) : clamp(1 - (s - GILL) / .16); return s + d * k; };
function buildBody(rings, around, near) {
  const list = [], n = rings.length - 1, at = t => { const k = clamp(t) * n, i = Math.min(n - 1, Math.floor(k)); return lerp(rings[i], rings[i + 1], k - i); }, chin = s => .0030 * smooth(.05, 0, s);
  for (const lower of [true, false]) {
    const m = Math.round(around * (lower ? .44 : .56)), sv = (t, q) => { const s0 = at(t), v = lower ? seam(s0) * q : lerp(seam(s0), 1, q); return [along(s0, v), v]; }, tq = i => [(i % (n + 1)) / n, Math.floor(i / (n + 1)) / m];
    const g = sheet(n, m, (t, q) => { const [s, v] = sv(t, q), p = skin(s, v); if (!lower) p[0] -= back(s); else p[1] += chin(s); return p; });
    dress(inside(g), .25, (x, y, z, i) => { if (!lower) return 0; const [t, q] = tq(i), s = at(t); return jaw(sv(t, q)[0]) * (s <= M_END ? 1 : lerp(1, smooth(0, .7, 1 - q), smooth(0, .012, s - M_END))); }, i => sv(...tq(i)));
    list.push(...pair(g));
  }
  if (near) {
    for (const lower of [false, true]) { // the lining of the mouth, and the rolls of flesh round both jaws
      const g = sheet(9, 8, (a, b) => { const s = .006 + a * .150, sm = Math.min(s, M_END), lip = skin(sm, seam(sm)), sh = shape(sm), th = b * Math.PI, deep = lower ? .6 * (lip[1] - (sh.mid - sh.h)) : .45 * (sh.mid + sh.h - lip[1]), shut = 1 - .75 * smooth(M_END, .156, s);
        return [.5 - s - (lower ? 0 : back(sm)), lip[1] + (lower ? -.0006 : .0006) + (lower ? -1 : 1) * deep * Math.sin(th) ** .7 * shut, lip[2] * .955 * Math.cos(th) * shut]; });
      if (lower) inside(g); list.push(dress(g, 3, x => lower ? jaw(clamp(.5 - x)) : 0, i => [(i % 10) / 9, 0]));
      const pts = []; for (let i = -14; i <= 14; i++) { const k = Math.abs(i) / 14, s = M_END * 1.01 * k ** 1.5, p = skin(Math.max(s, .0006), seam(Math.min(s, M_END))); pts.push([p[0] - (lower ? 0 : back(s)) - .0010, p[1] + (lower ? chin(s) - .0010 : .0008) * (1 - .4 * k) + (lower ? 0 : .0016 * (1 - k) ** 4), Math.sign(i) * (p[2] - .0006)]); }
      const l = tube(pts, t => { const k = Math.abs(t * 2 - 1); return (lower ? .0019 : .0016) * (1 - .5 * k * k); }, { seg: 7, smooth: 40, flat: .9 }); list.push(dress(l, 3.5, x => lower ? jaw(clamp(.5 - x)) : 0, () => [.5, 0]));
    }
    // teeth: a few long ones apart down each side of the lower jaw, leaning back, and small ones close together in the upper
    const r = mulberry(17), tooth = (s, long, lower) => { const p = skin(s, seam(s)), y0 = p[1] + (lower ? chin(s) - .0016 : .0014), way = lower ? 1 : -1, z = p[2] - (lower ? .0004 : .0010), x = p[0] - (lower ? 0 : back(s)) - .0014, a = r() * .0009;
      const g = tube([[x, y0, z], [x - long * .10, y0 + way * long * .55, z + .0002 + a * .5], [x - long * .34, y0 + way * long, z - .0002 + a]], t => long * .165 * (1 - .93 * t), { seg: 5 }); list.push(...pair(dress(g, 4, () => lower ? jaw(s) : 0, i => [i / g.attributes.position.count, 0]))); };
    for (let i = 0; i < 8; i++) tooth(.0065 + i * .0118 + r() * .003, lerp(.0050, .0082, Math.sin(clamp((i - .5) / 6) * Math.PI)) * (.8 + .35 * r()), true); for (let i = 0; i < 10; i++) tooth(.006 + i * .0088 + r() * .003, .0030 + .0012 * r(), false);
    // the plate behind the upper lip: a long blade, slipped under the cheek, that swings down with the jaw
    const edge = (a, b) => { const s = lerp(.050, .124, a), full = Math.sqrt(Math.max(0, 1 - ((clamp(a, .80, 1) - .80) / .205) ** 2)); return [s, mouthY(Math.min(s, .120)) + lerp(.0022, .0014, a) + (b - .5) * 2 * lerp(.0009, .0050, smooth(0, .95, a)) * lerp(.35, 1, full)]; };
    const g = sheet(13, 6, (a, b) => { const [s, y] = edge(a, b), p = skin(s, vAt(s, y)), rim = Math.min(b, 1 - b, (1 - a) * 2.4) * 2; return [p[0] - back(s), y, p[2] - .0010 + .0024 * smooth(0, .25, rim) * smooth(0, .15, a)]; });
    if (g.attributes.normal.getZ(48) < 0) inside(g); dress(g, .25, (x, y, z, i) => .26 * smooth(.3, 1, (i % 14) / 13), i => { const [s, y] = edge((i % 14) / 13, Math.floor(i / 14) / 6); return [s, vAt(s, y) + .03]; }); list.push(...pair(g));
  }
  // eyes: clear domes standing proud of the head, turned a little forwards and up
  const nu = near ? 26 : 10, nv = near ? 5 : 2, c0 = skin(EYE.s, vAt(EYE.s, EYE.y)), e = .004, px = skin(EYE.s + e, vAt(EYE.s + e, EYE.y)), py = skin(EYE.s, vAt(EYE.s, EYE.y + e)), no = new THREE.Vector3((px[2] - c0[2]) / e + .16, -(py[2] - c0[2]) / e, 1).normalize();
  const eye = sheet(nu, nv, (a, b) => { const r = b * 1.03, t = -a * Math.PI * 2, s = EYE.s + EYE.r * r * Math.cos(t), y = EYE.y + EYE.r * r * Math.sin(t), p = skin(s, vAt(s, y)); return [p[0], y, p[2] + .0050 * Math.sqrt(Math.max(0, 1 - r * r * .92)) - .0014]; }, { closed: true });
  if (eye.attributes.normal.getZ(eye.attributes.normal.count >> 1) < 0) inside(eye); for (let i = 0; i < eye.attributes.normal.count; i++) eye.attributes.normal.setXYZ(i, no.x, no.y, no.z);
  dress(eye, 2, () => 0, i => { const t = (i % (nu + 1)) / nu * -Math.PI * 2, b = Math.floor(i / (nu + 1)) / nv; return [b * Math.cos(t), b * Math.sin(t)]; }); list.push(...pair(eye));
  return join(list);
}

// ---- how it bends, lies and fills out ----
// uBuild: how much deeper and thicker it is amidships, how big its eye is
const HEAD = `attribute float aJaw; uniform vec4 uSwim, uLie; uniform float uStout; uniform vec2 uBuild; float bendAt(float s) { float k = max(0., s - .30); return uSwim.y * (.012 + .11 * s * s) * sin(6. * s - uSwim.x) + uSwim.z * k * k - uLie.x * uLie.y * uLie.w * smoothstep(.50, .95, s); }
  void fill(inout vec3 p) { float s = .5 - p.x, m = uBuild.x * smoothstep(.22, .42, s) * smoothstep(.78, .60, s); p.y *= 1. + m * (p.y < 0. ? 1. : .25); p.z *= 1. + m * .6; }\n`;
const filled = (fat, s) => fat * smooth(.22, .42, s) * smooth(.78, .60, s);
const bent = 'float s = .5 - transformed.x, z0 = bendAt(s), d = (bendAt(s + .01) - z0) / .01, zz = transformed.z; transformed.z += z0 - bendAt(.32) * .4; transformed.x += zz * d;';
const BODY = `{ float ja = uSwim.w * .5 * aJaw; vec2 pv = vec2(${(.5 - MOUTH.hinge[0]).toFixed(4)}, ${MOUTH.hinge[1].toFixed(4)}), q = transformed.xy - pv; transformed.xy = pv + vec2(q.x * cos(ja) + q.y * sin(ja), q.y * cos(ja) - q.x * sin(ja));
  vec2 ey = transformed.xy - vec2(${(.5 - EYE.s).toFixed(4)}, ${EYE.y.toFixed(4)}); transformed.xy += ey * (vec2(uBuild.y, uBuild.y / uStout) - 1.) * smoothstep(${(EYE.r * 2.3).toFixed(4)}, ${(EYE.r * 1.1).toFixed(4)}, length(ey)); fill(transformed); ${bent} `; // the eye stays round however stout it is
const FINS = `{ vec3 base = aBase, o = transformed - base; fill(base); float id = aFin.x, e = aFin.w, down = uLie.x, side = sign(position.z), up = uLie.y; if (id > 2.5) o.z += side * .012 * e * (1. - down) * (1. + sin(uLie.z * 1.7 + id));
  float turn = id < .5 ? 0. : id < 1.5 ? .16 * down : id < 2.5 ? -.14 * down : -.10 * down; o.xy = vec2(o.x * cos(turn) - o.y * sin(turn), o.x * sin(turn) + o.y * cos(turn)); if (id > 2.5 && id < 3.5) o.z *= 1. - .72 * down;
  o.z += e * .006 * sin(uLie.z * 2.6 + position.x * -22.) * (1. - down); transformed = base + o; ${bent}
  transformed.z -= down * up * (id < .5 ? .010 * e : id < 2.5 ? .034 * e * e + .004 * sin(aFin.y * 11. + 1.) * e : id < 3.5 ? 0. : .03 * e * e); float low = -transformed.z * up, bed = uLie.w - .0006; if (low > bed) transformed.z = mix(transformed.z, -bed * up, down); `;
const SLOPE = '#include <beginnormal_vertex>\n{ float s = .5 - position.x, d = (bendAt(s + .01) - bendAt(s - .01)) / .02; objectNormal.x += objectNormal.z * d; }';

// ---- the skin ----
const lin = (r, g, b) => { const c = new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace); return `vec3(${[c.r, c.g, c.b].map(v => v.toFixed(4))})`; };
// uMine: where in the clouds and spots it is cut from, how much gold it has, how dark it is. uKind: how far it is barred rather than spotted, how big its spots are
const COLOUR = `
  float s = vSkin.x, v = vSkin.y, on = 1.; vec3 c; vec2 slope = vec2(0.); vec4 dt = texture2D(tHead, vec2(s / ${HEAD_END.toFixed(2)}, v)); float skinRough = .30, skinMetal = 0.; skinN = vec2(0.);
  if (vFish.z < 1.) {
    float e = v - vSkin.w, shade = dt.b * 1.25; on = dt.a; vec2 cell = vec2(vSkin.z, e * 38.), o = uMine.xy; vec4 sc = texture2D(tScales, cell / ${PATCH.toFixed(1)}); float detail = smoothstep(.85, .20, max(length(dFdx(cell)), length(dFdy(cell))));
    vec4 slow = texture2D(tCloud, vec2(s * .55, v * .16) + o), mid = texture2D(tCloud, vec2(s * 1.7, v * .45) + o.yx), fine = texture2D(tCloud, vec2(s * 5.1, v * 1.3) + o); float n1 = slow.r - .5, n2 = mid.r - .5, n3 = fine.r - .5, body = smoothstep(.245, .285, s), id = (sc.a - .5) * on * detail;
    // olive green, darkest along the back, and creamy white below, the two breaking into each other
    float k = v + n1 * .10 + n2 * .05; vec3 dark = mix(${lin(134, 128, 58)}, ${lin(100, 102, 44)}, smoothstep(.28, .58, k)); dark = mix(dark, ${lin(56, 63, 30)}, smoothstep(.58, .84, k)); dark = mix(dark, ${lin(30, 35, 20)}, smoothstep(.80, .97, k)); dark *= 1. + n3 * .34 + n2 * .22;
    vec3 pale = mix(${lin(226, 220, 196)}, ${lin(208, 196, 136)}, smoothstep(.16, .42, v)); pale = mix(pale, ${lin(178, 170, 92)}, smoothstep(.50, .84, v));
    // the spots, or bars; small ones have more of the bars. Each scale is one or the other, near enough
    vec2 at = vec2(s + o.x + n3 * .010, v + n2 * .030 + n3 * .022 + (o.y - .5) * .05); vec4 sp = texture2D(tSpots, at), sq = texture2D(tSpots, at + vec2(.0021, .006) * (sc.a - .5) * detail); float bars = sq.g, spots = sq.r, f = max(mix(spots, spots * .80, uKind.x), mix(0., bars * 1.08, uKind.x)) + (fine.a - .5) * .07 + id * .05;
    float size = .565 - uKind.y + .13 * smoothstep(.68, .84, s), soft = max(fwidth(f), .025), spot = smoothstep(size - soft, size + soft, f) * mix(.80, 1., sp.b) * mix(1., .66, smoothstep(.62, .95, v)) * smoothstep(.985, .93, v) * smoothstep(.885, .84, s), edge = smoothstep(size - .16, size - .02, f) * (1. - spot);
    float under = smoothstep(.235, .115, v + n1 * .06 + n3 * .10 - (f - .3) * .13 + .030 * smoothstep(.70, .82, s)); vec3 skinC = mix(dark * (1. - .16 * edge), pale, spot * .93);
    c = mix(skinC, ${lin(238, 229, 204)}, under); c = mix(c, ${lin(128, 128, 84)}, .34 * smoothstep(.56, .72, fine.g) * under * smoothstep(.02, .12, v));
    // the head: no spots but pale worm-tracks across the cheek and cover, a dark bar down from the eye, dark speckles on the jaw, cream under the throat
    { vec2 q = vec2(s * 2.0 + v * .34, v * .62 - s * 1.15) + o.yx; vec4 w1 = texture2D(tCloud, q * .62), w2 = texture2D(tCloud, q * 1.9); float w = w1.r + (w2.r - .5) * .34, worm = smoothstep(.075, .022, abs(w - .5)) * smoothstep(.28, .46, w2.a) * smoothstep(.22, .34, v) * smoothstep(.93, .74, v) * smoothstep(.055, .15, s);
      float dash = smoothstep(.030, .010, abs(v - (.60 - .55 * (s - .145)) + (w2.g - .5) * .05)) * smoothstep(.146, .160, s) * smoothstep(.255, .225, s) * (.6 + .6 * w2.a); worm = max(worm, dash);
      vec3 h = mix(${lin(104, 102, 46)}, ${lin(66, 70, 32)}, smoothstep(.42, .70, k)); h = mix(h, ${lin(38, 42, 24)}, smoothstep(.70, .92, k + .03)); h *= 1. + n3 * .5; h = mix(h, ${lin(196, 184, 104)}, worm * mix(.78, .45, smoothstep(.6, .9, v)));
      vec2 b = vec2(s - ${EYE.s.toFixed(3)} - .16 * (.72 - v), v - .56); h *= 1. - .60 * exp(-pow(b.x / .0095, 2.)) * smoothstep(.20, .10, abs(b.y)); 
      float throat = smoothstep(.34, .20, v + n3 * .13 + n2 * .05 ); vec3 t = mix(${lin(234, 226, 200)}, ${lin(120, 118, 70)}, .75 * smoothstep(.55, .66, w2.r) * smoothstep(.05, .20, v)); h = mix(h, t, throat); h = mix(h, ${lin(96, 92, 48)}, .35 * smoothstep(.035, .0, s)); c = mix(h, c, body); spot *= body; }
    c *= mix(vec3(1.), ${lin(196, 190, 172)}, uMine.w * smoothstep(.2, .5, v)); c *= shade;
    float fleck = smoothstep(.76, .92, sc.b) * on * detail; c *= mix(1., min(sc.b, .72) / .62, on * mix(.55, .85, smoothstep(.2, .4, v)) * mix(.45, 1., detail)) * (1. + id * .20); c = mix(c, ${lin(214, 188, 92)}, fleck * uMine.z * mix(.15, 1., smoothstep(.40, .62, fine.a)) * (1. - spot * .6) * smoothstep(.16, .34, v) * smoothstep(.97, .85, v));
    // the lateral line: a notch in one scale after another
    float w = e / .010, ll = exp(-w * w) * smoothstep(${GILL.toFixed(3)}, ${(GILL + .015).toFixed(3)}, s) * smoothstep(.86, .80, s) * smoothstep(-.1, .5, cos(6.2832 * cell.x)) * detail; c *= 1. - .45 * ll; slope.y -= ll * w * .3;
    skinMetal = mix(.06, .20, smoothstep(.12, .34, v)) * mix(1., .55, spot) * smoothstep(0., .8, shade) + fleck * .25; skinRough = .31 + .10 * (fine.b - .5) + .05 * on; skinN = dt.rg * 2. - 1.; skinN *= step(s, ${HEAD_END.toFixed(2)}); skinN += (sc.rg * 2. - 1.) * on * .40 * detail + slope; c *= mix(uTone, vec3(dot(uTone, vec3(.333))), .7 * smoothstep(.36, .18, v));
  } else if (vFish.z < 2.5) { // the eye: yellow gold, smoked over from above and mottled, a thin bright ring, and a black pupil that comes to a point in front
    vec2 p = vSkin.xy; float r = length(p), a = atan(p.y, p.x), pr = .42 + .09 * pow(max(0., -p.x / max(r, .01)), 4.); vec4 q = texture2D(tCloud, vec2(a * .9549, r * .22) + .3), q2 = texture2D(tCloud, p * .30 + .1);
    c = mix(${lin(188, 150, 54)}, ${lin(70, 58, 24)}, smoothstep(-.30, .45, p.y + (q2.r - .5) * .7)); c *= .66 + .70 * q.b; c = mix(c, ${lin(60, 50, 20)}, .60 * smoothstep(.58, .74, q2.g) * smoothstep(pr + .08, pr + .22, r)); c = mix(c, ${lin(238, 200, 96)}, .85 * smoothstep(pr + .095, pr + .035, r)); c = mix(vec3(.0022, .0028, .003), c, smoothstep(pr - .012, pr + .022, r)); c *= 1. - .92 * smoothstep(.78, .96, r);
    skinRough = .20; skinMetal = .45 * step(pr, r) * step(r, .9); on = 0.;
  } else if (vFish.z < 3.25) { c = mix(${lin(222, 208, 186)}, ${lin(84, 48, 40)}, smoothstep(.0, .75, vSkin.x)); on = 0.; skinRough = .25; }
  else if (vFish.z < 3.75) { c = mix(${lin(126, 118, 66)}, ${lin(62, 62, 32)}, smoothstep(.40, .58, texture2D(tCloud, vec2(vFish.x * 3., .2) + uMine.xy).r)) * uTone; on = 0.; skinRough = .27; }
  else { c = ${lin(222, 212, 182)}; on = 0.; skinRough = .16; }
  diffuseColor.rgb = c;`;
const NORMAL = 'vec3 bT = normalize(vBack - normal * dot(normal, vBack)), bB = cross(bT, normal) * vFish.w, plain = normal; normal = normalize(normal + bT * skinN.x + bB * skinN.y);';
const COAT = 'clearcoatNormal = vFish.z > 1. && vFish.z < 2.5 ? normalize(plain + (bT * vSkin.x + bB * vSkin.y) * .85) : normalize(mix(plain, normal, .5));';
function skinMaterial(uniforms, near) {
  const m = near ? new THREE.MeshPhysicalMaterial({ roughness: 1, metalness: 1, clearcoat: .75, clearcoatRoughness: .10 }) : new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1 });
  return extend(murk(m, { vertex: BODY + 'vFish = aFish; vSkin = aSkin; vBack = normalMatrix * vec3(-1., 0., d); }', head: HEAD + 'attribute vec4 aFish, aSkin; varying vec4 vFish, vSkin; varying vec3 vBack;', uniforms }), near ? 'pike' : 'pikefar', s => { s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', SLOPE);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tHead, tScales, tCloud, tSpots; uniform vec3 uTone; uniform vec4 uMine; uniform vec2 uKind; uniform float uWet; varying vec4 vFish, vSkin; varying vec3 vBack; vec2 skinN;').replace('#include <map_fragment>', COLOUR)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(skinRough + (1. - uWet) * .25, .06, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = clamp(skinMetal, 0., 1.);').replace('#include <normal_fragment_maps>', NORMAL).replace('#include <clearcoat_normal_fragment_maps>', near ? COAT : ''); });
}
function finMaterial(map, uniforms, shadow) {
  const o = { map, side: THREE.DoubleSide, alphaTest: shadow ? .3 : .06 }, m = shadow ? new THREE.MeshDepthMaterial({ ...o, depthPacking: THREE.RGBADepthPacking }) : new THREE.MeshStandardMaterial({ ...o, bumpMap: map, bumpScale: .6, roughness: .32, metalness: .03, transparent: true });
  return extend(murk(m, { vertex: FINS + (shadow ? '' : 'vFin = aFin;') + '}', head: HEAD.replace('attribute float aJaw;', 'attribute vec3 aBase; attribute vec4 aFin; varying vec4 vFin;'), uniforms, glow: shadow ? 0 : .5 }), shadow ? 'pikefinshade' : 'pikefin', s => { s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', SLOPE); if (!shadow) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uTone; uniform vec4 uMine; varying vec4 vFin;').replace('#include <map_fragment>', '#include <map_fragment>\n float torn = .5 + .3 * sin(vFin.y * 61. + uMine.x * 40.) + .2 * sin(vFin.y * 143. + uMine.y * 50.); diffuseColor.a *= clamp((1. - .05 * torn * torn - vFin.z) / max(fwidth(vFin.z), 1e-4) + .5, 0., 1.); diffuseColor.rgb *= uTone * mix(vec3(1.), vec3(1.10, .86, .72), uMine.w); '); });
}
const bodyShade = uniforms => murk(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), { vertex: BODY + '}', head: HEAD, uniforms });

let kit = null;
const shareKit = () => kit ||= { ...paintSkin(), fins: paintFins(), near: [buildBody(NEAR, 34, true), buildFins(true)], far: [buildBody(FAR, 13, false), buildFins(false)] };
// as createFish in fishes.js. A small one is slim and barred; a big one deep in the belly, thick, darker, with its eye small for its head
export function createPike(length, seed = 1, { tone = [1, 1, 1], stout = 1 } = {}) {
  const { head, scales, cloud, spots, fins, near, far, finish } = shareKit(), lb = (length / .435) ** 3 / .4536, big = smooth(5, 26, lb), small = smooth(9, 2.5, lb), r = mulberry(Math.round(seed * 7919) + 11), u = value => ({ value }), full = stout * lerp(1, 1.05, big) * lerp(1, .90, small), fat = lerp(-.05, .27, big) + (r() - .5) * .06, REST = shape(.42).w * (1 + .6 * filled(fat, .42));
  const swim = new THREE.Vector4(seed * 2.3, .4, 0, 0), lie = new THREE.Vector4(0, 1, 0, REST), uniforms = { uSwim: u(swim), uLie: u(lie), uStout: u(full), uBuild: u(new THREE.Vector2(fat, lerp(1.12, .84, smooth(3, 28, lb)))), uTone: u(new THREE.Vector3(...tone.map(t => t ** 1.4))), uMine: u(new THREE.Vector4(r(), r(), .45 + .45 * r(), clamp(.65 * big + .35 * r()))), uKind: u(new THREE.Vector2(clamp(small * .85 + .20 * r()), .06 * (r() - .45))), uWet: u(1), tHead: u(head), tScales: u(scales), tCloud: u(cloud), tSpots: u(spots) };
  const finMat = finMaterial(fins, uniforms, false), mats = [skinMaterial(uniforms, true), skinMaterial(uniforms, false), finMat], shade = [bodyShade(uniforms), finMaterial(fins, uniforms, true)], group = new THREE.LOD();
  [near, far].forEach((g, i) => { const b = new THREE.Mesh(g[0], mats[i]), f = new THREE.Mesh(g[1], finMat); [b, f].forEach((m, k) => { m.castShadow = m.receiveShadow = true; m.customDepthMaterial = shade[k]; }); b.add(f); group.addLevel(b, i * 4 * length + i * 1.5); }); group.scale.set(length, length * full, length * full);
  let tail = .4, turn = 0, gape = .08, t = seed % 7, fresh = true;
  return { group, length, name: 'pike', lip: mouthY(.012) * full, set wet(v) { uniforms.uWet.value = v; },
    update(dt, { speed = .5, turn: to = 0, limp = 0, mouth = 0 } = {}) { const e = 1 - Math.exp(-dt * 6), m = group.matrixWorld.elements, up = m[9] / (Math.hypot(m[8], m[9], m[10]) || 1), flat = limp * smooth(.5, .9, Math.abs(up)); t += dt; if (limp) finish(); tail += (clamp(.35 + speed * .5, 0, 1.5) * (1 - limp) - tail) * e; turn += (clamp(to, -1.5, 1.5) - turn) * e; gape += (clamp(mouth + .05 + .08 * limp + .03 * Math.sin(t * 2.2)) - gape) * e;
      swim.x = (swim.x + dt * (2.5 + 8 * speed / Math.sqrt(length))) % 628.318; swim.y = tail; swim.z = turn * .9; swim.w = gape; lie.x = fresh ? flat : lerp(lie.x, flat, e); lie.y = up < 0 ? -1 : 1; lie.z = t; fresh = false; },
    dispose() { for (const m of [...mats, ...shade]) m.dispose(); },
    // how far to the side it is bent, s of the way from the nose, and the slope of that, in lengths: bendAt in the shader. For what it wears
    bend(s) { const at = s => { const k = Math.max(0, s - .30); return tail * (.012 + .11 * s * s) * Math.sin(6 * s - swim.x) + swim.z * k * k - lie.x * lie.y * REST * smooth(.50, .95, s); }; return { z: at(s) - at(.32) * .4, slope: (at(s + .01) - at(s - .01)) / .02 }; },
    // the outline there, in lengths: its middle, half its height and half its width
    eye: [EYE.s, EYE.y * full, EYE.r],
    shape: s => { const { mid, h, w } = shape(s), k = filled(fat, s), a = (mid + h) * (1 + .25 * k), b = (mid - h) * (1 + k); return { mid: (a + b) / 2 * full, h: (a - b) / 2 * full, w: w * (1 + .6 * k) * full }; } };
}
