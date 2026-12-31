// The bass itself: body with a lipped gill cover and a mouth that opens, eyes, fins with spines. The shape and pictures are shared by every fish;
// its own build, colours and wear come from bassdetail.js as numbers for the shaders.
import * as THREE from '../lib/three.module.min.js';
import { clamp, lerp, smooth, mulberry } from './strait.js';
import { flip, join, sheet, tube } from './modelkit.js';
import { COLS, END, EYE, EYE_UV, GILL, H, LIP_UV, MOUTH, MOUTH_UV, PLATE, W, gill, lineAt, mouthY, paintSkin, plateAt, shape, skin, uvBody, vAt } from './bassskin.js';
import { FIN_UV, finMaterial, lookOf, paintFins, skinMaterial, skinShadow, uniformsOf } from './bassdetail.js';

const seam = s => s <= MOUTH.end ? vAt(s, mouthY(s)) : lerp(vAt(MOUTH.end, mouthY(MOUTH.end)), .42, smooth(0, .12, s - MOUTH.end));
const jaw = s => smooth(.170, .080, s);                    // how much of the lower jaw's swing the skin takes
const under = s => .0052 * smooth(.09, 0, s);              // the lower jaw sticks out a little
const attr = (g, name, size, fn) => { const p = g.attributes.position, a = new Float32Array(p.count * size); for (let i = 0; i < p.count; i++) { const v = fn(p.getX(i), p.getY(i), p.getZ(i), i); size > 1 ? a.set(v, i * size) : a[i] = v; } g.setAttribute(name, new THREE.BufferAttribute(a, size)); return g; };
const inside = g => { flip(g); const n = g.attributes.normal; for (let i = 0; i < n.count * 3; i++) n.array[i] *= -1; return g; };
const mirror = g => { const m = g.clone(); for (const k of ['position', 'normal', 'aBase']) if (m.attributes[k]) { const p = m.attributes[k]; for (let i = 0; i < p.count; i++) p.setZ(i, -p.getZ(i)); } if (m.attributes.aSkin) for (let i = 0; i < m.attributes.aSkin.count; i++) m.attributes.aSkin.setW(i, -1); return flip(m); };
// what the skin's shader wants to know at each point: s, v, kind (0 skin, 1 eye, 2 mouth and lips), side; and scales since the nose, where the lateral line is
const dress = (g, kind, jawAt, at, cell) => { attr(g, 'aJaw', 1, jawAt); attr(g, 'aBase', 3, (x, y, z) => [x, y, z]); attr(g, 'aSkin', 4, (x, y, z, i) => { const [s, v] = at ? at(i) : [.5 - x, .5]; return [s, v, kind, 1]; }); return attr(g, 'aCell', 2, (x, y, z, i) => cell ? cell(i) : [COLS(at(i)[0]), lineAt(at(i)[0])]); };

// rings of points: close together round the mouth, and at the gill cover's edge in step with it, so that it stands off the body
const NEAR = (() => { const l = [.00002]; for (let i = 1; i <= 34; i++) l.push(.118 * (i / 34) ** 1.35); for (let i = 1; i <= 19; i++) l.push(lerp(.118, GILL - .0065, i / 19)); l.push(GILL - .0035, GILL - .0012, GILL - .0002, GILL + .0003, GILL + .004, GILL + .011, GILL + .022); for (let i = 1; i <= 32; i++) l.push(lerp(GILL + .022, END, i / 32)); return l; })();
const FAR = [.00002, .003, .01, .02, .04, .065, .096, .14, .19, .235, .262, .268, .284, .31, .35, .41, .48, .55, .62, .69, .75, .80, END];
const along = (s, v) => { const d = gill(clamp(v, .06, .9)) - GILL, k = s < GILL ? smooth(0, 1, 0) + clamp((s - .108) / (GILL - .108)) : clamp(1 - (s - GILL) / .16); return s + d * k; };
function buildBody(rings, around, near) {
  const list = [], n = rings.length - 1, at = t => { const k = clamp(t) * n, i = Math.min(n - 1, Math.floor(k)); return lerp(rings[i], rings[i + 1], k - i); };
  for (const lower of [true, false]) {
    const m = Math.round(around * (lower ? .42 : .58)), sv = (t, q) => { const s0 = at(t), v = lower ? seam(s0) * q : lerp(seam(s0), 1, q); return [along(s0, v), v]; };
    const g = sheet(n, m, (t, q) => { const [s, v] = sv(t, q), p = skin(s, v); if (lower) { p[0] += under(s) * (1 - .4 * q); p[1] += under(s) * .36; } return p; }, { uv: (t, q) => uvBody(...sv(t, q)) }), tq = i => [(i % (n + 1)) / n, Math.floor(i / (n + 1)) / m];
    dress(inside(g), 0, (x, y, z, i) => { if (!lower) return 0; const [t, q] = tq(i), s = at(t); return jaw(sv(t, q)[0]) * (s <= MOUTH.end ? 1 : lerp(1, smooth(0, .7, 1 - q), smooth(0, .012, s - MOUTH.end))); }, i => sv(...tq(i)));
    list.push(g, mirror(g));
  }
  const patch = (P, a, b) => [(P.x + 6 + a * (P.w - 12)) / W, (P.y + (.02 + b * .96) * P.h) / H];
  // the lining of the mouth: a roof and a floor
  for (const lower of near ? [false, true] : []) {
    const g = sheet(9, 10, (a, b) => { const s = .006 + a * .135, sm = Math.min(s, MOUTH.end), lip = skin(sm, seam(sm)), sh = shape(sm), th = b * Math.PI, deep = lower ? .62 * (lip[1] - (sh.mid - sh.h)) * (1 - .42 * Math.exp(-(((b - .5) / .15) ** 2)) * smooth(.14, .34, a) * smooth(1, .7, a)) : .45 * (sh.mid + sh.h - lip[1]), shut = a > .99 ? 0 : 1 - .7 * smooth(.106, .141, s);
      return [.5 - s + (lower ? under(sm) : 0), lip[1] + (lower ? under(sm) * .36 - .0006 : .0006) + (lower ? -1 : 1) * deep * Math.sin(th) ** .7 * shut, lip[2] * .935 * Math.cos(th) * shut]; }, { uv: (a, b) => patch(MOUTH_UV, b, a) });
    if (lower) inside(g); list.push(dress(g, 2, x => lower ? jaw(clamp(.5 - x)) * smooth(.141, .112, .5 - x) : 0, null, () => [0, .5]));
  }
  if (near) {
    // lips: rolls of flesh round both jaws, meeting at the corners
    for (const lower of [false, true]) { const pts = []; for (let i = -14; i <= 14; i++) { const s = MOUTH.end * 1.01 * (Math.abs(i) / 14) ** 1.5, p = skin(Math.max(s, .0006), seam(Math.min(s, MOUTH.end))), k = Math.abs(i) / 14; pts.push([p[0] + (lower ? under(s) * .98 - .0016 : 0) - .0012, p[1] + (lower ? under(s) * .36 - .0014 : .0006) * (1 - .4 * k), Math.sign(i) * (p[2] - .0003)]); }
      const g = tube(pts, t => { const k = Math.abs(t * 2 - 1); return (lower ? .0027 : .0024) * (1 - .5 * k * k); }, { seg: 8, smooth: 44, flat: .92 }), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, ...patch(LIP_UV, uv.getY(i), .5 - .5 * Math.sin(uv.getX(i) * 6.283)));
      list.push(dress(g, 2, x => lower ? jaw(clamp(.5 - x)) : 0, null, () => [0, .5])); }
    // the broad plate behind the upper lip, which slides over the corner of the mouth and swings down with the jaw
    const edge = (a, b) => { const s = lerp(PLATE.from, PLATE.to - .00002, 1 - (1 - a) ** 1.7), [mid, hw] = plateAt(s); return [s, mid + (b - .5) * 2 * hw]; };
    const g = sheet(20, 8, (a, b) => { const [s, y] = edge(a, b), p = skin(s, vAt(s, y)), rim = Math.min(b, 1 - b, (1 - a) * 2.0) * 2; return [p[0], y, p[2] - .0010 + .0030 * smooth(0, .20, rim) * smooth(0, .15, a) + .0008 * smooth(.1, 1, rim)]; }, { uv: (a, b) => { const [s, y] = edge(a, b); return uvBody(s, vAt(s, y)); } });
    if (g.attributes.normal.getZ(4 * 21 + 10) < 0) inside(g); dress(g, 0, (x, y, z, i) => .3 * smooth(.3, 1, (i % 21) / 20), i => { const [s, y] = edge((i % 21) / 20, Math.floor(i / 21) / 8); return [s, vAt(s, y)]; }); list.push(g, mirror(g));
    // and the thin skin at the corner that stretches between the jaws as they open
    const web = sheet(8, 6, (a, b) => { const s = lerp(.068 + .014 * Math.sin(b * Math.PI), .136, a), sm = Math.min(s, MOUTH.end), p = skin(sm, seam(sm)); return [.5 - s + under(s) * b, p[1] + under(s) * .36 * b, p[2] + .0004]; }, { uv: (a, b) => patch(MOUTH_UV, b, lerp(.10, .30, Math.sin(b * Math.PI))) });
    dress(web, 2, (x, y, z, i) => jaw(clamp(.5 - x)) * smooth(0, 1, Math.floor(i / 9) / 6), null, () => [0, .5]); const back = inside(web.clone()); list.push(web, back, mirror(web), mirror(back));
  }
  // eyes: a clear dome standing just proud of the head
  const nu = near ? 26 : 10, nv = near ? 5 : 2, ring = i => [(i % (nu + 1)) / nu * -Math.PI * 2, Math.floor(i / (nu + 1)) / nv], c0 = skin(EYE.s, vAt(EYE.s, EYE.y));
  const eye = sheet(nu, nv, (a, b) => { const r = b * 1.03, t = -a * Math.PI * 2, s = EYE.s + EYE.r * r * Math.cos(t), y = EYE.y + EYE.r * r * Math.sin(t), p = skin(s, vAt(s, y)); return [p[0], y, lerp(p[2], c0[2] - .6 * (y - c0[1]) - .24 * (s - EYE.s), .0) + .0052 * Math.sqrt(Math.max(0, 1 - r * r * .92)) - .0019]; },
    { uv: (a, b) => { const t = -a * Math.PI * 2, d = EYE_UV.d / 2 * .985; return [(EYE_UV.x + EYE_UV.d / 2 + d * b * Math.cos(t)) / W, (EYE_UV.y + EYE_UV.d / 2 + d * b * Math.sin(t)) / H]; }, closed: true });
  if (eye.attributes.normal.getZ(eye.attributes.normal.count >> 1) < 0) inside(eye);
  { const e = .004, px = skin(EYE.s + e, vAt(EYE.s + e, EYE.y)), py = skin(EYE.s, vAt(EYE.s, EYE.y + e)), no = new THREE.Vector3((px[2] - c0[2]) / e, -(py[2] - c0[2]) / e, 1).normalize(); for (let i = 0; i < eye.attributes.normal.count; i++) eye.attributes.normal.setXYZ(i, no.x, no.y, no.z); }
  dress(eye, 1, () => 0, null, i => { const [t, b] = ring(i); return [b * Math.cos(t), b * Math.sin(t)]; }); list.push(eye, mirror(eye));
  return join(list);
}

// base and tip: fn(u) -> [s, y]; z: fn(u, v); a fin's number tells the shader how it folds and where it is torn
function fin(id, nu, nv, base, tip, tile, { z = () => 0, bow = 0, flex = (u, v) => v } = {}) {
  const at = (u, v) => { const a = base(u), b = tip(u), k = v + bow * v * (1 - v); return [.5 - lerp(a[0], b[0], v), lerp(a[1], b[1], k), z(u, v)]; };
  const g = sheet(nu, nv, at, { uv: (u, v) => [tile[0] + (.012 + u * .976) * tile[2], tile[1] + (.004 + v * .985) * tile[3]] }), uv = i => [(i % (nu + 1)) / nu, Math.floor(i / (nu + 1)) / nv];
  attr(g, 'aJaw', 1, () => 0); attr(g, 'aBase', 3, (x, y, zz, i) => at(uv(i)[0], 0)); return attr(g, 'aFin', 4, (x, y, zz, i) => { const [u, v] = uv(i); return [id, u, v, flex(u, v)]; });
}
// a hard spine from a to b, thinner to its point
function spike(id, a, b, u, thick) {
  const m = [lerp(a[0], b[0], .5) - .0006, lerp(a[1], b[1], .5) + .0003 * Math.sign(b[1] - a[1])], g = tube([a, m, b].map(p => [.5 - p[0], p[1], 0]), t => thick * (1 - t * .88), { seg: 5, smooth: 6 }), uv = g.attributes.uv, T = FIN_UV.spiny, len = Math.abs(b[1] - a[1]);
  for (let k = 0; k < uv.count; k++) uv.setXY(k, T[0] + .0145 * T[2], T[1] + .5 * T[3]);
  attr(g, 'aJaw', 1, () => 0); attr(g, 'aBase', 3, () => [.5 - a[0], a[1], 0]); return attr(g, 'aFin', 4, (x, y) => { const v = clamp(Math.abs(y - a[1]) / len); return [id, u, v * .97, v]; });
}
const topAt = s => shape(s).mid + shape(s).h, lowAt = s => shape(s).mid - shape(s).h;
const SPINES = [.024, .050, .075, .088, .088, .081, .069, .054, .038];
function buildFins(fine) {
  const list = [], n = fine ? 2 : 1, wave = (a, f) => (u, v) => a * v * Math.sin(u * f + v * 2);
  const tail = fin(0, 12 * n, 7 * n, u => { const e = 2 * u - 1; return [.800 + .022 * (1 - e * e), shape(.81).mid + shape(.81).h * .985 * e]; }, u => { const e = Math.abs(2 * u - 1); return [.930 + .070 * e ** 1.5 - .020 * smooth(.88, 1, e), lerp(-.112, .114, u)]; }, FIN_UV.tail, { z: (u, v) => { const e0 = Math.abs(2 * u - 1), s = lerp(.800 + .022 * (1 - e0 * e0), .930 + .058 * e0 ** 1.25, v), w = shape(Math.min(s, .88)).w, e = 2 * u - 1; return .0007 + (s < .878 ? w * Math.sqrt(Math.max(0, 1 - (e * .97) ** 2)) ** .9 * 1.04 : 0) * smooth(.80, .44, v); }, bow: -.16, flex: (u, v) => 3 * Math.max(0, v - .5) ** 2 });
  list.push(tail, mirror(tail));
  // first dorsal: nine stiff spines, and between each pair a skin that hangs from the point of the one in front and meets the next lower down
  const sx = i => .322 + i * .0218, spine = i => { const s = sx(i), b = topAt(s) - .004; return [[s, b], [s + .016 + SPINES[i] * .40, b + SPINES[i]]]; };
  for (let i = 0; i < 8; i++) { const [a, c] = spine(i), [b, d] = spine(i + 1), T = FIN_UV.spiny, N = fine ? 6 : 3;
    const g = fin(1, N, 2 * n, f => [lerp(a[0], b[0], f), topAt(lerp(a[0], b[0], f)) - .004], f => { const t = .95 - .24 * smooth(0, .8, f) - .10 * Math.sin(f * Math.PI); return [lerp(lerp(a[0], c[0], t), lerp(b[0], d[0], t), f), lerp(lerp(a[1], c[1], t), lerp(b[1], d[1], t), f)]; }, [T[0] + T[2] * (.030 + i * .119), T[1], T[2] * .119, T[3]], { z: (f, v) => .0016 * v * Math.sin(f * Math.PI) * (i % 2 ? 1 : -1) });
    const q = g.attributes.aFin; for (let k = 0; k < q.count; k++) q.setY(k, (i + q.getY(k)) / 8); list.push(g); }
  if (fine) for (let i = 0; i < 9; i++) list.push(spike(1, ...spine(i), i / 8, .0021));
  // the soft fins: highest just behind their own spines, hollow along the edge, drawn out a little at the back
  const soft = (s0, s1, h0, h1, lean, dir, edge, ramp, start) => [u => { const s = lerp(s0, s1, u); return [s, dir * -.004 + edge(s)]; }, u => { const s = lerp(s0, s1, u), h = lerp(h0, h1, u ** .62) * lerp(start, 1, Math.sin(clamp(u / ramp) * Math.PI / 2)) * (1 + .22 * smooth(.8, 1, u)); return [s + lean * (.36 + .64 * h / h0), edge(s) + dir * h]; }];
  const back = soft(.536, .700, .084, .027, .050, 1, topAt, .13, .56), vent = soft(.590, .706, .080, .027, .046, -1, lowAt, .30, .22);
  list.push(fin(2, 14 * n, 4 * n, ...back, FIN_UV.soft, { z: wave(.005, 9), bow: .12 }), fin(3, 12 * n, 4 * n, ...vent, FIN_UV.anal, { z: wave(.004, 8), bow: .12 }));
  if (fine) for (const [id, f, u, w] of [[2, back, 0, .0017], [3, vent, 0, .0020], [3, vent, .085, .0021], [3, vent, .17, .0020]]) { const a = f[0](u), b = f[1](u); list.push(spike(id, a, [lerp(a[0], b[0], 1.04), lerp(a[1], b[1], 1.04)], u, w)); }
  // paired fins: the pectoral folded back along the flank, the pelvic under the belly with its one spine in front
  const pec = fin(4, 8 * n, 5 * n, u => [.270 + .005 * u, lerp(-.016, -.038, u)], u => { const a = lerp(.02, -.80, u), r = lerp(.124, .058, smooth(.18, 1, u)) * (1 - .20 * (1 - Math.sin(clamp(u / .24) * Math.PI / 2))); return [.273 + r * Math.cos(a), -.025 + r * Math.sin(a)]; }, FIN_UV.pec, { z: (u, v) => skin(.300, .4)[2] - .0030 + .024 * v ** .8 + .005 * Math.sin(v * 3) * (1 - u), flex: (u, v) => v * 1.6 });
  const root = .318, pel = fin(5, 7 * n, 4 * n, u => [root + .020 * u, lowAt(root) + .006 + .003 * u], u => [root + .094 + .004 * u - .036 * u * u, lowAt(root) - lerp(.050, .004, u)], FIN_UV.pale, { z: (u, v) => .018 + .016 * v * (1 - .5 * u), flex: (u, v) => v * .7 });
  for (const g of [pec, pel]) list.push(g, mirror(g));
  return join(list);
}

const kit = {}, KIT = { skins: paintSkin, fins: paintFins, near: () => [buildBody(NEAR, 46, true), buildFins(true)], far: () => [buildBody(FAR, 15, false), buildFins(false)] };
function shareKit() { for (const k in KIT) kit[k] ||= KIT[k](); return kit; }
// what every bass shares, made a piece at a time behind the loading screen. tick: called between them, and waited for
export async function prepareBass(tick) { for (const [i, k] of Object.keys(KIT).entries()) { kit[k] ||= KIT[k](); await tick((i + 1) / Object.keys(KIT).length); } }
export const lengthOf = lb => .35 * Math.cbrt(lb);
export function createBass(lb, { id = 0, name = '' } = {}) {
  const { skins, fins, near, far } = shareKit(), length = lengthOf(lb), group = new THREE.Group(), look = lookOf(lb, id, name), uniforms = uniformsOf(look, lb), swim = uniforms.uSwim.value, lie = uniforms.uLie.value, rand = mulberry(Math.round(lb * 977) + 3);
  swim.x = rand() * 6; const finMat = finMaterial(fins, uniforms, false), mats = [skinMaterial(skins, uniforms, true), skinMaterial(skins, uniforms, false), finMat], shade = [skinShadow(uniforms), finMaterial(fins, uniforms, true)];
  const lod = new THREE.LOD();
  [[near, mats[0], 0], [far, mats[1], 3.4]].forEach(([geo, mat, d]) => { const g = new THREE.Group(), b = new THREE.Mesh(geo[0], mat), f = new THREE.Mesh(geo[1], finMat); f.renderOrder = -1;
    [b, f].forEach((m, i) => { m.castShadow = true; m.customDepthMaterial = shade[i]; }); b.receiveShadow = f.receiveShadow = true; g.add(b, f); lod.addLevel(g, d); });
  lod.scale.setScalar(length); group.add(lod);
  let t = rand() * 9, tail = 0, turn = 0, mouth = 0, beat = 0;
  return {
    group, length, name, lip: mouthY(.012),
    // how far to the side the body is bent at s, short of the middle, and how steeply: bassBend in bassdetail.js, for what it wears
    bend(s) { const a = swim.y, k = s - .38, w = .010 + .095 * s * s, p = 6.2 * s - swim.x, l = lie.y * lie.z; return { z: a * w * Math.sin(p) + swim.z * .336 * k * k + l * 1.05 * k * k, slope: a * (w * 6.2 * Math.cos(p) + .19 * s * Math.sin(p)) + swim.z * .672 * k + l * 2.1 * k }; },
    update(dt, { speed = 0, turn: turning = 0, mouth: open = 0, limp = 0, flap = 0 } = {}) {
      dt = Math.min(dt, .1); t += dt; const ease = k => 1 - Math.exp(-dt * k);
      tail += (clamp(.32 + speed * .55, 0, 1.5) * (1 - limp) - tail) * ease(6); turn += (clamp(turning, -1.5, 1.5) * (1 - limp) - turn) * ease(5); mouth += (open * (1 - .55 * limp) - mouth) * ease(18);
      swim.x = (swim.x + dt * (2.4 + 9 * speed / Math.sqrt(length))) % (Math.PI * 200);
      beat += dt * 15; const lift = flap * Math.max(0, Math.sin(beat)) ** 1.5;
      swim.y = tail; swim.z = turn; swim.w = clamp(mouth + (1 - mouth) * .012 * (1 + Math.sin(t * 2.2)), 0, 1);
      lie.set(limp, lift, group.matrixWorld.elements[9] >= 0 ? 1 : -1, t);
    },
    dispose() { for (const m of [...mats, ...shade]) m.dispose(); },
  };
}
