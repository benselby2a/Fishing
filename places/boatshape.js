// What a moored boat is put together from: a faired hull, decks, cabins with panes in them, covers, pipes and wires. Each is built where she lies, as fine as she is near:
// you fish from one spot, so how big a pixel is on her is known (c.px, metres). Nothing solid is made thinner than that; wires and masts are lines with soft edges, blended by how much of each pixel they cover (SOFTLINE), or they would flicker as you turn and she rocks.
// Along a boat z runs forward from her middle, x across, y up from the water, all in metres
import { PX } from './houses.js';
import { clamp, lerp } from '../js/strait.js';

// gathers triangles for many boats at once. Each corner also knows its boat (where she lies, which way, and how out of step she rocks) and what it is made of (shine, light, still, snow)
export class Heap {
  constructor() { this.p = []; this.n = []; this.c = []; this.b = []; this.k = []; this.i = []; this.l = []; }
  get count() { return this.p.length / 3; }
  build(THREE) {
    const g = new THREE.BufferGeometry(), N = this.count, q = (T, a, by) => { const o = new T(a.length); for (let i = 0; i < a.length; i++) o[i] = Math.round(clamp(a[i], -1, 1) * by); return o; }, many = this.c.length / N;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(q(Int8Array, this.n, 127), 4, true)); g.setAttribute('color', new THREE.BufferAttribute(q(Uint16Array, this.c, 65535), many, true));
    if (this.l.length) g.setAttribute('aLine', new THREE.BufferAttribute(new Float32Array(this.l), 4));
    g.setAttribute('aBoat', new THREE.BufferAttribute(new Float32Array(this.b), 4)); g.setAttribute('aKind', new THREE.BufferAttribute(q(Uint8Array, this.k, 255), 4, true)); g.setIndex(new THREE.BufferAttribute(N > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); return g;
  }
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

// for what Craft.thin and Craft.spar make: a line as wide as it really is on the screen, and its edges spread over a pixel and a half. vLine: pixels from the middle, and half its width in them
export const SOFTLINE = {
  head: 'attribute vec4 aLine; uniform vec2 uHalf; varying vec2 vLine;',
  vertex: `{ vec4 on = projectionMatrix * viewMatrix * vec4(transformed + aLine.xyz * .1, 1.); float w = max(gl_Position.w, .05); vec2 d = (on.xy / max(on.w, .05) - gl_Position.xy / w) * uHalf; d = length(d) < 1e-5 ? vec2(0., 1.) : normalize(d);
    float r = abs(aLine.w) * projectionMatrix[1][1] / w * uHalf.y; if (r < .5) r = .5 * pow(r * 2., .75); float s = sign(aLine.w) * (r + .75); vLine = vec2(s, r); gl_Position.xy += vec2(-d.y, d.x) * s / uHalf * w; }`,
  alpha: 'diffuseColor.a *= clamp((min(abs(vLine.x) + .75, vLine.y) - max(abs(vLine.x) - .75, -vLine.y)) / 1.5, 0., 1.);' };

export class Craft {
  constructor(solid, wire, [x, z, long, yaw], odd, r, below = solid) {       // below: what only the water sees
    Object.assign(this, { solid, wire, below, x, z, L: long, yaw, odd, r, D: Math.hypot(x, z), sin: Math.sin(yaw), cos: Math.cos(yaw), shine: .5, light: 0, snow: 1, still: 0 }); this.px = PX * Math.max(8, this.D - long * .3); this.off = .012 + .0007 * this.D;
  }
  // how many steps to cut a length into, for the steps to be no finer than they need be
  steps(size, least, most) { return Math.round(clamp(size / (this.px * 5), least, most)); }
  sees(size) { return size > this.px * 1.2; }
  // from the boat to the world, and the other way
  out([x, y, z]) { return [this.x + x * this.cos + z * this.sin, y, this.z - x * this.sin + z * this.cos]; }
  within(x, z) { const a = x - this.x, b = z - this.z; return [a * this.cos - b * this.sin, a * this.sin + b * this.cos]; }
  v(p, n, c, heap = this.solid) { const w = this.out(p); heap.p.push(...w); heap.n.push(n[0] * this.cos + n[2] * this.sin, n[1], n[2] * this.cos - n[0] * this.sin, 0); heap.c.push(...c); heap.b.push(this.x, this.z, this.yaw, this.odd); heap.k.push(this.shine, this.light, this.still, this.snow); return heap.count - 1; }
  // a flat piece of four corners in order round it, facing the way `to` points
  quad(a, b, c, d, col, to) {
    let n = cross(sub(c, a), sub(d, b)); if (Math.hypot(...n) < 1e-7) return; n = unit(n); const back = dot(n, to) < 0; if (back) n = n.map(v => -v);
    const k = this.v(a, n, col); this.v(b, n, col); this.v(c, n, col); this.v(d, n, col); this.solid.i.push(...(back ? [k, k + 2, k + 1, k, k + 3, k + 2] : [k, k + 1, k + 2, k, k + 2, k + 3]));
  }
  // a curved piece: at(i / m, j / n) gives its points, smooth all over; `to(p)` points roughly out of it
  sheet(at, m, n, col, to) {
    const P = []; for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) P.push(at(i / m, j / n)); const g = (i, j) => P[clamp(i, 0, m) * (n + 1) + clamp(j, 0, n)], base = this.solid.count;
    for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) { const p = g(i, j); let N = cross(sub(g(i + 1, j), g(i - 1, j)), sub(g(i, j + 1), g(i, j - 1))); if (Math.hypot(...N) < 1e-9) N = to(p); if (dot(N, to(p)) < 0) N = N.map(v => -v); this.v(p, unit(N), typeof col === 'function' ? col(i / m, j / n) : col); }
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const a = g(i, j), b = g(i + 1, j + 1), N = cross(sub(b, a), sub(g(i, j + 1), g(i + 1, j))), k = base + i * (n + 1) + j; if (Math.hypot(...N) < 1e-9) continue; if (dot(N, to(a)) > 0) this.solid.i.push(k, k + n + 1, k + n + 2, k, k + n + 2, k + 1); else this.solid.i.push(k, k + n + 2, k + n + 1, k, k + 1, k + n + 2); }
  }
  // a pipe through [x, y, z, radius]; a pixel thick at least
  pipe(pts, col, sides = 6, heap = this.solid, least = this.px * .5) {
    const R = Math.max(...pts.map(p => p[3])), n = Math.round(clamp(R / this.px * 2.2 + 2, 3, sides)), base = heap.count;
    pts.forEach((p, k) => { const t = unit(sub(pts[Math.min(k + 1, pts.length - 1)], pts[Math.max(k - 1, 0)])), a = unit(cross(Math.abs(t[1]) > .8 ? [1, 0, 0] : [0, 1, 0], t)), b = cross(t, a), rad = p[3] < R * .5 ? p[3] : Math.max(p[3], least);
      for (let s = 0; s <= n; s++) { const q = s / n * 6.28319, c = Math.cos(q), d = Math.sin(q), N = [a[0] * c + b[0] * d, a[1] * c + b[1] * d, a[2] * c + b[2] * d]; this.still = p[4] || 0; this.v([p[0] + N[0] * rad, p[1] + N[1] * rad, p[2] + N[2] * rad], N, col, heap); this.still = 0; }
      if (k) for (let s = 0; s < n; s++) { const i = base + (k - 1) * (n + 1) + s, j = i + n + 1; heap.i.push(i, i + 1, j, i + 1, j + 1, j); } });
  }
  // a wire, rope or thin rail: two corners at each point of it, pushed apart on the screen (SOFTLINE). Too faint to see, it is left out
  thin(pts, rad, col, faint = .16) { if (Math.min(1, (rad / (this.px * .5)) ** .75) < faint) return; this.spar(pts.map(p => [p[0], p[1], p[2], rad, p[3]]), col); }
  // the same for a mast, through [x, y, z, radius, still], and a solid one for the water to reflect. lit: a flat line faces you, and would catch more of the light than something round
  spar(pts, col, sides) {
    const heap = this.wire, base = heap.count, lit = col.map(v => v * .58), eye = this.within(0, 0); if (sides) this.pipe(pts, col, sides, this.below);
    pts.forEach((p, k) => { const t = unit(sub(pts[Math.min(k + 1, pts.length - 1)], pts[Math.max(k - 1, 0)])), e = [eye[0] - p[0], 2 - p[1], eye[1] - p[2]], d = dot(e, t), n = unit(e.map((v, i) => v - t[i] * d)), a = cross(t, n), w = [t[0] * this.cos + t[2] * this.sin, t[1], t[2] * this.cos - t[0] * this.sin];
      for (const s of [-1, 1]) { this.still = p[4] || 0; this.v(p, unit(n.map((v, i) => v + .9 * s * a[i])), lit, heap); heap.l.push(...w, s * p[3]); this.still = 0; } if (k) { const i = base + k * 2; heap.i.push(i - 2, i - 1, i, i - 1, i + 1, i); } });
  }
  // a block with its corners cut, narrowing as it rises. levels: { y, a: z at the back, f: z at the front, wa, wf: half its width there }, from the bottom up
  block(levels, col, { cut = .06, top = col, lid = true } = {}) {
    const ring = ({ y, a, f, wa, wf }) => { const c = Math.min(cut, wa * .5, wf * .5, (f - a) * .3); return [[wa - c, y, a], [wa, y, a + c], [wf, y, f - c], [wf - c, y, f], [-wf + c, y, f], [-wf, y, f - c], [-wa, y, a + c], [-wa + c, y, a]]; }, R = levels.map(ring), mid = (levels[0].a + levels[0].f) / 2;
    for (let k = 1; k < R.length; k++) for (let i = 0; i < 8; i++) { const j = (i + 1) % 8, a = R[k - 1][i], b = R[k - 1][j]; this.quad(a, b, R[k][j], R[k][i], Array.isArray(col[0]) ? col[k - 1] : col, [a[0] + b[0], .001, (a[2] + b[2]) / 2 - mid]); }
    if (lid) { const t = R.at(-1), c = Array.isArray(top[0]) ? top[0] : top, up = [0, 1, 0]; this.quad(t[0], t[1], t[6], t[7], c, up); this.quad(t[1], t[2], t[5], t[6], c, up); this.quad(t[2], t[3], t[4], t[5], c, up); }
  }
  // a pane on one side of a block, between two of its levels: s along it and h up it, 0..1. side: 1 and -1 the sides, 'f' the front, 'a' the back
  pane(lo, hi, side, s0, s1, h0, h1, col, o = this.off, cut = .06) {
    const at = (s, h) => { const m = k => lerp(lo[k], hi[k], h), a = m('a') + cut, f = m('f') - cut; if (side === 'f' || side === 'a') { const w = m(side === 'f' ? 'wf' : 'wa') - cut; return [lerp(-w, w, s), m('y'), side === 'f' ? m('f') + o : m('a') - o]; } return [side * (lerp(m('wa'), m('wf'), s) + o), m('y'), lerp(a, f, s)]; };
    this.quad(at(s0, h0), at(s1, h0), at(s1, h1), at(s0, h1), col, side === 'f' ? [0, 0, 1] : side === 'a' ? [0, 0, -1] : [side, 0, 0]);
  }
  box(x0, x1, y0, y1, z0, z1, col) { const P = (x, y, z) => [x, y, z]; this.quad(P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1), col, [0, 1, 0]); this.quad(P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0), col, [0, 0, -1]); this.quad(P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1), col, [0, 0, 1]); for (const [x, k] of [[x0, -1], [x1, 1]]) this.quad(P(x, y0, z0), P(x, y0, z1), P(x, y1, z1), P(x, y1, z0), col, [k, 0, 0]); }

  // ---- the hull. h: beam (half of it), sheer(u) height of the deck, stem(y) and stern(y) how far forward and aft she reaches at each height, wide: her transom, full: where she is widest (0..1),
  // low: how much narrower at the water, fine: how sharp at the bow, at the water and at the deck, chine: how hard the turn in a motor boat's side
  lines(h) { this.h = { low: .84, full: .45, wide: .8, fine: [1.7, 2.5], chine: 0, ...h }; }
  half(u, y) {
    const h = this.h, f = clamp(y / h.sheer(u), 0, 1.1), { full: m } = h, low = h.chine ? (f < .22 ? lerp(h.low - h.chine, h.low, f / .22) : lerp(h.low, 1, ((f - .22) / .78) ** .8)) : lerp(h.low, 1, 1 - (1 - Math.min(1, f)) ** 1.9), dip = y < 0 ? Math.sqrt(Math.max(0, 1 - (y / .62) ** 2)) : 1;
    const plan = u > m ? 1 - ((u - m) / (1 - m)) ** lerp(h.fine[0], h.fine[1], f) : lerp(h.wide * lerp(h.tuck ?? .9, 1, f), 1, 1 - ((m - u) / m) ** 2); return Math.max(.025, h.beam * plan * lerp(1, low, clamp((1.15 - u) * 2)) * dip);
  }
  side(u, y, q, o = 0) { return [q * (this.half(u, y) + o), y, lerp(this.h.stern(y), this.h.stem(y), u)]; }
  rim(u, q, { up = 0, in: o = 0 } = {}) { const p = this.side(u, this.h.sheer(u), q, -o); return [p[0], p[1] + up, p[2]]; }
  // the paint: bands from the keel up, each [height at the foot of it, colour]; a height may be counted down from the deck's edge (a function of the edge's height)
  hull(bands) {
    const { h } = this, m = this.steps(this.L, 7, 30), edge = (b, u) => b ? typeof b[0] === 'function' ? b[0](h.sheer(u)) : b[0] : h.sheer(u); this.shine = .22; this.snow = 0;
    bands.forEach((b, k) => { const next = bands[k + 1], tall = edge(next, .5) - edge(b, .5), n = tall > .25 ? this.steps(tall * 2, 2, 5) : 1, c = b[1]; if (tall <= 0) return;
      for (const q of [-1, 1]) this.sheet((i, j) => { const u = 1 - (1 - i) ** 1.35; return this.side(u, lerp(edge(b, u), edge(next, u), j), q, b[2] || 0); }, m, n, c, p => [q, -.1, p[2] > this.L * .44 ? .4 : 0]);
      this.sheet((i, j) => { const y = lerp(edge(b, 0), edge(next, 0), j), w = this.half(0, y); return [lerp(-w, w, i), y, h.stern(y) - .05 * this.h.beam * (1 - (2 * i - 1) ** 2)]; }, 4, n, c, () => [0, .1, -1]); });
  }
  // the strake that takes the rubs, and the toe rail or capping along the deck's edge
  strake(down, rad, col, from = 0) { const m = this.steps(this.L, 6, 20); this.shine = .5; this.snow = .7; for (const q of [-1, 1]) this.pipe(Array.from({ length: m + 1 }, (_, i) => { const u = lerp(from, 1, i / m), y = this.h.sheer(u) - down; return [...this.side(u, y, q), rad]; }), col, 5); if (from === 0) { const y = this.h.sheer(0) - down, w = this.half(0, y); this.pipe([[-w, y, this.h.stern(y), rad], [w, y, this.h.stern(y), rad]], col, 5); } }
  // the deck from u0 to u1, all across, or only its two sides if `hole` (half the width of a well) is given
  deck(u0, u1, col, { hole = 0, down = .03, rise = .05 } = {}) { const m = this.steps((u1 - u0) * this.L, 2, 14), up = () => [0, 1, 0], at = (u, x) => { const y = this.h.sheer(u) - down, w = Math.max(.03, this.half(u, y) - .01), e = clamp(x, -w, w); return [e, y + rise * (1 - (e / w) ** 2), lerp(this.h.stern(y), this.h.stem(y), u)]; }; this.shine = .8; this.snow = 1;
    if (hole) for (const q of [-1, 1]) this.sheet((i, j) => at(lerp(u0, u1, i), q * lerp(hole, 9, j ? 1 : 0)), m, 1, col, up); else this.sheet((i, j) => { const u = lerp(u0, u1, i); return at(u, (2 * j - 1) * this.half(u, this.h.sheer(u))); }, m, 4, col, up); }
  // an open well let into the deck: sides, ends and floor
  well(u0, u1, w, floor, col, sole = col) { const z = u => lerp(this.h.stern(1), this.h.stem(1), u), a = z(u0), b = z(u1), t = u => this.h.sheer(u) - .02; this.shine = .8; this.snow = .6; this.quad([-w, floor, a], [w, floor, a], [w, floor, b], [-w, floor, b], sole, [0, 1, 0]); for (const q of [-1, 1]) this.quad([q * w, floor, a], [q * w, t(u0), a], [q * w, t(u1), b], [q * w, floor, b], col, [-q, 0, 0]); this.quad([-w, floor, a], [w, floor, a], [w, t(u0), a], [-w, t(u0), a], col, [0, 0, 1]); this.quad([-w, floor, b], [w, floor, b], [w, t(u1), b], [-w, t(u1), b], col, [0, 0, -1]); }
  zAt(u, y = 1) { return lerp(this.h.stern(y), this.h.stem(y), u); }
}
