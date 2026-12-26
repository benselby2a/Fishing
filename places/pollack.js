// The pollack itself: its body with a jutting lower jaw and gill covers that stand off it, big eyes, and the shaders that colour it. The shape and pictures are shared by every
// pollack (pollackskin.js, pollackfins.js); its size, its seed and its tone make one unlike the next.
import * as THREE from '../lib/three.module.min.js';
import { murk } from '../js/murk.js';
import { clamp, lerp, smooth, mulberry } from '../js/strait.js';
import { extend, flip, join, sheet, tube } from '../js/modelkit.js';
import { END, EYE, GILL, HEAD_END, JUT, MOUTH, PATCH, cols, gill, lineAt, mouthY, paintSkin, shape, skin, vAt } from './pollackskin.js';
import { attr, buildFins, mirror, paintFins } from './pollackfins.js';

const seam = s => s <= MOUTH.end ? vAt(s, mouthY(s)) : lerp(vAt(MOUTH.end, mouthY(MOUTH.end)), .42, smooth(0, .12, s - MOUTH.end));
const jaw = s => smooth(.165, .075, s), back = s => JUT * smooth(MOUTH.end * 1.1, 0, s);        // how much of the jaw's swing the skin takes; how far the upper jaw stops short
const inside = g => { flip(g); const n = g.attributes.normal; for (let i = 0; i < n.count * 3; i++) n.array[i] *= -1; return g; };
const pair = g => { const m = mirror(g), a = m.attributes.aFish; for (let i = 0; i < a.count; i++) a.setW(i, -1); return [g, m]; };
// aFish: s, height, what it is (.25 skin, 2 eye, 3 mouth), side; aSkin: s and v (or across and up the eye), scales since the nose, where the lateral line is
const dress = (g, kind, jawAt, at) => { attr(g, 'aJaw', 1, jawAt); attr(g, 'aFish', 4, (x, y) => [.5 - x, y, kind, 1]); return attr(g, 'aSkin', 4, (x, y, z, i) => { const [a, b] = at(i); return [a, b, cols(a), kind < 1 ? lineAt(a) : .5]; }); };
const NEAR = (() => { const l = [.00002]; for (let i = 1; i <= 24; i++) l.push(.115 * (i / 24) ** 1.4); for (let i = 1; i <= 12; i++) l.push(lerp(.115, GILL - .012, i / 12)); l.push(GILL - .006, GILL - .0022, GILL - .0002, GILL + .0003, GILL + .004, GILL + .012, GILL + .024); for (let i = 1; i <= 22; i++) l.push(lerp(GILL + .024, END, i / 22)); return l; })();
const FAR = [.00002, .003, .01, .024, .045, .075, .115, .16, .21, .255, .30, .36, .43, .51, .60, .69, .78, END];
const along = (s, v) => { const d = gill(clamp(v, .06, .9)) - GILL, k = s < GILL ? clamp((s - .115) / (GILL - .115)) : clamp(1 - (s - GILL) / .16); return s + d * k; };
function buildBody(rings, around, near) {
  const list = [], n = rings.length - 1, at = t => { const k = clamp(t) * n, i = Math.min(n - 1, Math.floor(k)); return lerp(rings[i], rings[i + 1], k - i); };
  for (const lower of [true, false]) {
    const m = Math.round(around * (lower ? .44 : .56)), sv = (t, q) => { const s0 = at(t), v = lower ? seam(s0) * q : lerp(seam(s0), 1, q); return [along(s0, v), v]; }, tq = i => [(i % (n + 1)) / n, Math.floor(i / (n + 1)) / m];
    const g = sheet(n, m, (t, q) => { const [s, v] = sv(t, q), p = skin(s, v); if (!lower) p[0] -= back(s); else p[1] += .0035 * smooth(.04, 0, s); return p; });
    dress(inside(g), .25, (x, y, z, i) => { if (!lower) return 0; const [t, q] = tq(i), s = at(t); return jaw(sv(t, q)[0]) * (s <= MOUTH.end ? 1 : lerp(1, smooth(0, .7, 1 - q), smooth(0, .012, s - MOUTH.end))); }, i => sv(...tq(i)));
    list.push(...pair(g));
  }
  if (near) {
    for (const lower of [false, true]) { // the lining of the mouth, and the rolls of flesh round both jaws
      const g = sheet(8, 8, (a, b) => { const s = .006 + a * .125, sm = Math.min(s, MOUTH.end), lip = skin(sm, seam(sm)), sh = shape(sm), th = b * Math.PI, deep = lower ? .6 * (lip[1] - (sh.mid - sh.h)) : .45 * (sh.mid + sh.h - lip[1]), shut = 1 - .75 * smooth(MOUTH.end, .131, s);
        return [.5 - s - (lower ? 0 : back(sm)), lip[1] + (lower ? -.0006 : .0006) + (lower ? -1 : 1) * deep * Math.sin(th) ** .7 * shut, lip[2] * .955 * Math.cos(th) * shut]; });
      if (lower) inside(g); list.push(dress(g, 3, x => lower ? jaw(clamp(.5 - x)) : 0, i => [(i % 9) / 8, 0]));
      const pts = []; for (let i = -14; i <= 14; i++) { const k = Math.abs(i) / 14, s = MOUTH.end * 1.02 * k ** 1.5, p = skin(Math.max(s, .0006), seam(clamp(s, .0006, MOUTH.end))); pts.push([p[0] - (lower ? 0 : back(s)) - .0012, p[1] + (lower ? .0035 * smooth(.04, 0, s) - .0012 : .0010) * (1 - .4 * k), Math.sign(i) * (p[2] - .0004)]); }
      const l = tube(pts, t => { const k = Math.abs(t * 2 - 1); return (lower ? .0029 : .0026) * (1 - .6 * k * k); }, { seg: 7, smooth: 36, flat: .9 }); list.push(dress(l, 3.5, x => lower ? jaw(clamp(.5 - x)) : 0, i => [lower ? 0 : 1, 0]));
    }
    // the plate behind the upper lip, slipped under the cheek, that swings down with the jaw
    const edge = (a, b) => { const s = lerp(.018, .094, a), full = Math.sqrt(Math.max(0, 1 - ((clamp(a, .82, 1) - .82) / .185) ** 2)); return [s, mouthY(Math.min(s, .092)) + lerp(.0030, .0028, a) + (b - .5) * 2 * lerp(.0014, .0066, smooth(0, .95, a)) * lerp(.4, 1, full)]; };
    const g = sheet(13, 6, (a, b) => { const [s, y] = edge(a, b), p = skin(s, vAt(s, y)), rim = Math.min(b, 1 - b, (1 - a) * 2.4) * 2; return [p[0] - back(s), y, p[2] - .0010 + .0028 * smooth(0, .25, rim) * smooth(0, .15, a)]; });
    if (g.attributes.normal.getZ(48) < 0) inside(g); dress(g, .25, (x, y, z, i) => .3 * smooth(.3, 1, (i % 14) / 13), i => { const [s, y] = edge((i % 14) / 13, Math.floor(i / 14) / 6); return [s, vAt(s, y) + .012]; }); list.push(...pair(g));
  }
  // eyes: clear domes standing proud of the head
  const nu = near ? 26 : 10, nv = near ? 5 : 2, c0 = skin(EYE.s, vAt(EYE.s, EYE.y)), e = .004, px = skin(EYE.s + e, vAt(EYE.s + e, EYE.y)), py = skin(EYE.s, vAt(EYE.s, EYE.y + e)), no = new THREE.Vector3((px[2] - c0[2]) / e, -(py[2] - c0[2]) / e, 1).normalize();
  const eye = sheet(nu, nv, (a, b) => { const r = b * 1.03, t = -a * Math.PI * 2, s = EYE.s + EYE.r * r * Math.cos(t), y = EYE.y + EYE.r * r * Math.sin(t), p = skin(s, vAt(s, y)); return [p[0], y, p[2] + .0062 * Math.sqrt(Math.max(0, 1 - r * r * .92)) - .0019]; }, { closed: true });
  if (eye.attributes.normal.getZ(eye.attributes.normal.count >> 1) < 0) inside(eye); for (let i = 0; i < eye.attributes.normal.count; i++) eye.attributes.normal.setXYZ(i, no.x, no.y, no.z);
  dress(eye, 2, () => 0, i => { const t = (i % (nu + 1)) / nu * -Math.PI * 2, b = Math.floor(i / (nu + 1)) / nv; return [b * Math.cos(t), b * Math.sin(t)]; }); list.push(...pair(eye));
  // three loose points to a ring that nothing draws: what the museum measures it by (legendprops2.mjs)
  const g = new THREE.BufferGeometry(), P = [], out = join(list); for (let i = 1; i <= 60; i++) { const s = i / 60 * END, { mid, h } = shape(s); P.push(.5 - s, mid + h, 0, .5 - s, mid - h, 0, .5 - s, mid, Math.max(...[.4, .5, .6].map(v => skin(s, v)[2]))); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => +(i % 3 === 1)), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); dress(g, 0, () => 0, () => [0, 0]); g.setIndex([]); return join([out, g]);
}

// ---- how it bends, and lies ----
const HEAD = 'attribute float aJaw; uniform vec4 uSwim, uLie; uniform float uStout; float bendAt(float s) { float k = max(0., s - .30); return uSwim.y * (.012 + .09 * s * s) * sin(6. * s - uSwim.x) + uSwim.z * k * k - uLie.x * uLie.y * uLie.w * smoothstep(.50, .95, s); }\n';
const bent = 'float s = .5 - transformed.x, z0 = bendAt(s), d = (bendAt(s + .01) - z0) / .01, zz = transformed.z; transformed.z += z0 - bendAt(.32) * .4; transformed.x += zz * d;';
const BODY = `{ float ja = uSwim.w * .5 * aJaw; vec2 pv = vec2(${(.5 - MOUTH.hinge[0]).toFixed(4)}, ${MOUTH.hinge[1].toFixed(4)}), q = transformed.xy - pv; transformed.xy = pv + vec2(q.x * cos(ja) + q.y * sin(ja), q.y * cos(ja) - q.x * sin(ja));
  vec2 ey = transformed.xy - vec2(${(.5 - EYE.s).toFixed(4)}, ${EYE.y.toFixed(4)}); transformed.y += ey.y * (1. / uStout - 1.) * smoothstep(${(EYE.r * 2.2).toFixed(4)}, ${(EYE.r * 1.1).toFixed(4)}, length(ey)); ${bent} `; // the eye stays round however stout it is
const FINS = `{ vec3 o = transformed - aBase; float id = aFin.x, e = aFin.w, down = uLie.x, side = sign(position.z), up = uLie.y; if (id > 2.5) o.z += side * .012 * e * (1. - down) * (1. + sin(uLie.z * 1.7 + id));
  float turn = id < .5 ? 0. : id < 1.5 ? .26 * down : id < 2.5 ? -.22 * down : -.10 * down; o.xy = vec2(o.x * cos(turn) - o.y * sin(turn), o.x * sin(turn) + o.y * cos(turn)); if (id > 2.5 && id < 3.5) o.z *= 1. - .72 * down;
  o.z += e * .006 * sin(uLie.z * 2.6 + position.x * -22.) * (1. - down); transformed = aBase + o; ${bent}
  transformed.z -= down * up * (id < .5 ? .010 * e : id < 2.5 ? .040 * e * e + .004 * sin(aFin.y * 11. + 1.) * e : id < 3.5 ? 0. : .03 * e * e); float low = -transformed.z * up, bed = uLie.w - .0006; if (low > bed) transformed.z = mix(transformed.z, -bed * up, down); `;
const SLOPE = '#include <beginnormal_vertex>\n{ float s = .5 - position.x, d = (bendAt(s + .01) - bendAt(s - .01)) / .02; objectNormal.x += objectNormal.z * d; }';

// ---- the skin ----
const lin = (r, g, b) => { const c = new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace); return `vec3(${[c.r, c.g, c.b].map(v => v.toFixed(4))})`; };
const COLOUR = near => `
  float s = vSkin.x, v = vSkin.y, on = 1.; vec3 c; vec2 slope = vec2(0.); vec4 dt = texture2D(tHead, vec2(s / ${HEAD_END.toFixed(2)}, v)); float skinRough = .30, skinMetal = 0., grain = 0.; skinN = vec2(0.);
  if (vFish.z < 1.) {
    float line = vSkin.w, e = v - line, shade = dt.b * 1.25; on = dt.a; vec2 cell = vec2(vSkin.z, e * 62.), o = uMine.xy; vec4 sc = texture2D(tScales, cell / ${PATCH.toFixed(1)}); float detail = smoothstep(.85, .20, max(length(dFdx(cell)), length(dFdy(cell))));
    vec4 slow = texture2D(tCloud, vec2(s * .55, v * .16) + o), mid = texture2D(tCloud, vec2(s * 1.7, v * .45) + o.yx), fine = texture2D(tCloud, vec2(s * 5.1, v * 1.3) + o); float n1 = slow.r - .5, n2 = mid.r - .5, body = smoothstep(.17, .29, s);
    // cream below, dull gold up the flank, then dark olive from about the lateral line, in no straight edge
    float k = v + n1 * .10 + n2 * .06 + (sc.a - .5) * .03 * on * detail, over = smoothstep(-.075, .055, e + n2 * .17 + n1 * .06 + (fine.r - .5) * .10), high = smoothstep(.72, .93, k); over = mix(smoothstep(.50, .74, k + .02), over, body);
    c = mix(${lin(226, 223, 212)}, ${lin(198, 188, 156)}, smoothstep(.10, .34, k)); c = mix(c, ${lin(150, 131, 78)}, smoothstep(.30, .56, k) * .85); vec3 pale = c; c = mix(c, ${lin(76, 70, 36)}, over); c = mix(c, ${lin(38, 38, 24)}, high); float dusk = uMine.w;
    // streaks and patches of old gold over the line, smoky ones hanging below it
    float gold = smoothstep(.40, .82, mid.g + (fine.b - .5) * .22 + (fine.g - .5) * .20) * smoothstep(-.10, .02, e + n1 * .1) * smoothstep(.95, .74, v) * body, smoke = smoothstep(.56, .74, slow.g * .5 + mid.a * .5) * smoothstep(-.30, -.04, e) * smoothstep(.03, -.03, e) * body;
    c = mix(c, ${lin(152, 124, 56)}, gold * uMine.z * .60); c = mix(c, ${lin(96, 84, 48)}, smoke * .55); c = mix(c, ${lin(112, 90, 42)}, smoothstep(.60, .78, fine.r) * .30 * smoothstep(.28, .5, v)); c = mix(c, ${lin(74, 63, 34)}, .55 * smoothstep(.80, .87, s));
    // the head: bronze on the cheek, the snout and lower jaw dusky
    float hd = 1. - body; c = mix(c, ${lin(150, 122, 60)}, hd * .45 * smoothstep(.22, .42, v) * smoothstep(.72, .55, v)); c = mix(c, ${lin(92, 80, 48)}, .55 * smoothstep(.055, .005, s)); c = mix(c, ${lin(104, 90, 54)}, .5 * smoothstep(.12, .05, s) * smoothstep(.12, .34, v));
    c = mix(c, c * ${lin(150, 142, 134)}, dusk * smoothstep(.25, .55, v)); c *= shade; c *= mix(1., sc.b / .62, on * mix(.25, .55, over) * mix(.6, 1., detail)) * (1. + on * detail * (sc.a - .5) * .16);
    // the lateral line: dark, and drawn a scale at a time
    float w = e / .0125, ll = exp(-w * w) * smoothstep(${(GILL - .010).toFixed(3)}, ${(GILL + .008).toFixed(3)}, s) * smoothstep(.90, .86, s); c = mix(c, ${lin(30, 27, 15)}, ll * (.74 + .07 * cos(6.2832 * cell.x) * detail)); slope.y -= ll * w * .35 * detail;
    skinMetal = mix(.10, .52, smoothstep(.05, .30, k)) * mix(1., .30, over) * smoothstep(0., .8, shade); skinRough = .30 + .10 * (fine.b - .5) + .07 * over - .04 * hd; skinN = dt.rg * 2. - 1.; skinN *= step(s, ${HEAD_END.toFixed(2)}); skinN += (sc.rg * 2. - 1.) * on * .22 * detail + slope; grain = sc.a * on * detail; c *= uTone;
  } else if (vFish.z < 2.5) { // the eye: a big black pupil drawn out a little in front, ringed with bright gold; the iris dark gold, darker above
    vec2 p = vSkin.xy; float r = length(p), a = atan(p.y, p.x), pr = .54 + .05 * pow(max(0., -p.x / max(r, .01)), 6.); vec4 q = texture2D(tCloud, vec2(a * .9549, r * .22) + .3), q2 = texture2D(tCloud, p * .35);
    c = mix(${lin(158, 122, 58)}, ${lin(58, 45, 22)}, smoothstep(-.35, .55, p.y + (q2.r - .5) * .5)); c *= .70 + .65 * q.b; c = mix(c, ${lin(208, 176, 104)}, .35 * smoothstep(.55, .75, q2.g) * smoothstep(.2, -.5, p.y)); c = mix(c, ${lin(214, 180, 108)}, .85 * smoothstep(pr + .085, pr + .03, r)); c = mix(vec3(.0025, .003, .004), c, smoothstep(pr - .012, pr + .022, r)); c *= 1. - .92 * smoothstep(.80, .97, r);
    skinRough = .22; skinMetal = .5 * step(pr, r) * step(r, .9); on = 0.;
  } else if (vFish.z < 3.25) { c = mix(${lin(214, 196, 178)}, ${lin(70, 40, 34)}, smoothstep(.0, .75, vSkin.x)); on = 0.; skinRough = .25; }
  else { c = mix(${lin(126, 113, 78)}, ${lin(90, 77, 45)}, vSkin.x) * mix(1., .7, uMine.w) * uTone; on = 0.; skinRough = .27; skinMetal = .05; }
  diffuseColor.rgb = c;`;
const NORMAL = 'vec3 bT = normalize(vBack - normal * dot(normal, vBack)), bB = cross(bT, normal) * vFish.w, plain = normal; normal = normalize(normal + bT * skinN.x + bB * skinN.y);';
const COAT = 'clearcoatNormal = vFish.z > 1. && vFish.z < 2.5 ? normalize(plain + (bT * vSkin.x + bB * vSkin.y) * .85) : normalize(mix(plain, normal, .5));';
// the clear water here shows its own colours, not just the dark shape of a bass off the Menai (shallows.js)
const clear = s => { s.fragmentShader = s.fragmentShader.replace('under(outgoingLight, vMurkPos, uTime, false, true)', 'under(outgoingLight * (vMurkPos.y < 0. ? 1.6 : 1.), vMurkPos, uTime, false, false)'); };
function skinMaterial(kit, uniforms, near) {
  const m = near ? new THREE.MeshPhysicalMaterial({ roughness: 1, metalness: 1, clearcoat: .75, clearcoatRoughness: .10 }) : new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1 });
  return extend(murk(m, { vertex: BODY + 'vFish = aFish; vSkin = aSkin; vBack = normalMatrix * vec3(-1., 0., d); }', head: HEAD + 'attribute vec4 aFish, aSkin; varying vec4 vFish, vSkin; varying vec3 vBack;', uniforms }), near ? 'pollack' : 'pollackfar', s => { clear(s); s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', SLOPE);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tHead, tScales, tCloud; uniform vec3 uTone; uniform vec4 uMine; uniform float uWet; varying vec4 vFish, vSkin; varying vec3 vBack; vec2 skinN;').replace('#include <map_fragment>', COLOUR(near))
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(skinRough + (1. - uWet) * .25, .06, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = clamp(skinMetal, 0., 1.);').replace('#include <normal_fragment_maps>', NORMAL).replace('#include <clearcoat_normal_fragment_maps>', near ? COAT : ''); });
}
function finMaterial(map, uniforms, shadow) {
  const o = { map, side: THREE.DoubleSide, alphaTest: shadow ? .3 : .06 }, m = shadow ? new THREE.MeshDepthMaterial({ ...o, depthPacking: THREE.RGBADepthPacking }) : new THREE.MeshStandardMaterial({ ...o, bumpMap: map, bumpScale: .6, roughness: .32, metalness: .03, transparent: true });
  return extend(murk(m, { vertex: FINS + (shadow ? '' : 'vFin = aFin;') + '}', head: HEAD.replace('attribute float aJaw;', 'attribute vec3 aBase; attribute vec4 aFin; varying vec4 vFin;'), uniforms, glow: shadow ? 0 : .5 }), shadow ? 'pollackfinshade' : 'pollackfin', s => { clear(s); s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', SLOPE); if (!shadow) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uTone; uniform vec4 uMine; varying vec4 vFin;').replace('#include <map_fragment>', '#include <map_fragment>\n float torn = .5 + .3 * sin(vFin.y * 61. + uMine.x * 40.) + .2 * sin(vFin.y * 143. + uMine.y * 50.); diffuseColor.a *= clamp((1. - .05 * torn * torn - vFin.z) / max(fwidth(vFin.z), 1e-4) + .5, 0., 1.); diffuseColor.rgb *= uTone * (1. - .30 * uMine.w);'); });
}
const bodyShade = uniforms => murk(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), { vertex: BODY + '}', head: HEAD, uniforms });

let kit = null;
const shareKit = () => kit ||= { ...paintSkin(), fins: paintFins(), near: [buildBody(NEAR, 34, true), buildFins(true)], far: [buildBody(FAR, 13, false), buildFins(false)] };
// as createFish in fishes.js. A big one is deeper and darker
export function createPollack(length, seed, { tone, stout }) {
  const { head, finish, scales, cloud, fins, near, far } = shareKit(), lb = (length / .345) ** 3, big = smooth(4, 18, lb), r = mulberry(Math.round(seed * 7919) + 11), u = value => ({ value }), full = stout * lerp(.95, 1.10, big), REST = shape(.40).w * Math.min(1, full);
  const swim = new THREE.Vector4(seed * 2.3, .4, 0, 0), lie = new THREE.Vector4(0, 1, 0, REST), uniforms = { uSwim: u(swim), uLie: u(lie), uStout: u(full), uTone: u(new THREE.Vector3(...tone)), uMine: u(new THREE.Vector4(r(), r(), (.45 + .75 * r()) * lerp(1.1, .75, big), clamp(.72 * big + .32 * r()))), uWet: u(1), tHead: u(head), tScales: u(scales), tCloud: u(cloud) };
  const finMat = finMaterial(fins, uniforms, false), mats = [skinMaterial({}, uniforms, true), skinMaterial({}, uniforms, false), finMat], shade = [bodyShade(uniforms), finMaterial(fins, uniforms, true)], group = new THREE.LOD();
  [near, far].forEach((g, i) => { const b = new THREE.Mesh(g[0], mats[i]), f = new THREE.Mesh(g[1], finMat); [b, f].forEach((m, k) => { m.castShadow = m.receiveShadow = true; m.customDepthMaterial = shade[k]; }); b.add(f); group.addLevel(b, i * 4 * length + i * 1.5); }); group.scale.set(length, length * full, length * full);
  let tail = .4, turn = 0, gape = .05, t = seed % 7, fresh = true;
  return { group, length, name: 'pollack', lip: mouthY(.012) * full, set wet(v) { uniforms.uWet.value = v; },
    update(dt, { speed = .5, turn: to = 0, limp = 0, mouth = 0 } = {}) { const e = 1 - Math.exp(-dt * 6), m = group.matrixWorld.elements, up = m[9] / (Math.hypot(m[8], m[9], m[10]) || 1), flat = limp * smooth(.5, .9, Math.abs(up)); t += dt; if (limp) finish(); tail += (clamp(.35 + speed * .5, 0, 1.5) * (1 - limp) - tail) * e; turn += (clamp(to, -1.5, 1.5) - turn) * e; gape += (clamp(mouth + .035 + .05 * limp + .03 * Math.sin(t * 2.2)) - gape) * e;
      swim.x = (swim.x + dt * (2.5 + 8 * speed / Math.sqrt(length))) % 628.318; swim.y = tail; swim.z = turn * .9; swim.w = gape; lie.x = fresh ? flat : lerp(lie.x, flat, e); lie.y = up < 0 ? -1 : 1; lie.z = t; fresh = false; },
    dispose() { for (const m of [...mats, ...shade]) m.dispose(); },
    bend(s) { const at = s => { const k = Math.max(0, s - .30); return tail * (.012 + .09 * s * s) * Math.sin(6 * s - swim.x) + swim.z * k * k - lie.x * lie.y * REST * smooth(.50, .95, s); }; return { z: at(s) - at(.32) * .4, slope: (at(s + .01) - at(s - .01)) / .02 }; },
    shape: s => { const { mid, h, w } = shape(s); return { mid: mid * full, h: h * full, w: w * full }; } };
}
