// A pike's fins: one along the back, far behind and right over the one below it, both rounded; a broad forked tail with round lobes; pectorals low behind the gills, pelvics half way along. And their picture: orange-brown skin on soft rays, blotched dark.
import * as THREE from '../lib/three.module.min.js';
import { clamp, lerp, smooth, mulberry } from '../js/strait.js';
import { canvasTexture, flip, join, sheet } from '../js/modelkit.js';
import { curve, shape, skin, vAt } from './pikeskin.js';

export const attr = (g, name, size, fn) => { const p = g.attributes.position, a = new Float32Array(p.count * size); for (let i = 0; i < p.count; i++) { const v = fn(p.getX(i), p.getY(i), p.getZ(i), i); size > 1 ? a.set(v, i * size) : a[i] = v; } g.setAttribute(name, new THREE.BufferAttribute(a, size)); return g; };
export const mirror = g => { const m = g.clone(); for (const k of ['position', 'normal', 'aBase']) if (m.attributes[k]) { const p = m.attributes[k]; for (let i = 0; i < p.count; i++) p.setZ(i, -p.getZ(i)); } return flip(m); };
const topAt = s => shape(s).mid + shape(s).h, lowAt = s => shape(s).mid - shape(s).h;
// where each sits in the picture: across along the base, upwards out along the rays
const UV = { tail: [0, 0, .5, .5], back: [.5, 0, .5, .5], vent: [0, .5, .5, .5], pec: [.5, .5, .25, .5], pel: [.75, .5, .25, .5] };
// base and tip: fn(u) -> [s, y]. Its number tells the shader how it folds: 0 tail, 1 back, 2 under, 3 pectoral, 4 pelvic
function fin(id, nu, nv, base, tip, tile, { z = () => 0, bow = 0, flex = (u, v) => v } = {}) {
  const at = (u, v) => { const a = base(u), b = tip(u); return [.5 - lerp(a[0], b[0], v + bow * v * (1 - v)), lerp(a[1], b[1], v), z(u, v)]; };
  const g = sheet(nu, nv, at, { uv: (u, v) => [tile[0] + (.012 + u * .976) * tile[2], tile[1] + (.004 + v * .985) * tile[3]] }), uv = i => [(i % (nu + 1)) / nu, Math.floor(i / (nu + 1)) / nv];
  attr(g, 'aBase', 3, (x, y, zz, i) => at(uv(i)[0], 0)); return attr(g, 'aFin', 4, (x, y, zz, i) => { const [u, v] = uv(i); return [id, u, v, flex(u, v)]; });
}
// one along the back or belly: its base from s0 to s1, how high it stands along that, how far the rays lean
const row = (id, dir, s0, s1, heights, lean, tile, fine) => { const H = curve(heights), edge = dir > 0 ? topAt : lowAt; return fin(id, fine ? 26 : 9, fine ? 8 : 3, u => { const s = lerp(s0, s1, u); return [s, edge(s) - dir * .005]; }, u => { const s = lerp(s0, s1, u), h = H(u), q = s + h * lerp(lean[0], lean[1], u); return [q, edge(s) + dir * h]; }, tile, { z: (u, v) => .0032 * v * Math.sin(u * 11 + s0 * 40 + v * 2), bow: -.22 }); };
export function buildFins(fine) {
  const n = fine ? 2 : 1, list = [
    row(1, 1, .700, .822, [[0, .010], [.07, .035], [.20, .062], [.40, .082], [.62, .088], [.82, .079], [.94, .061], [1, .038]], [.42, .92], UV.back, fine),
    row(2, -1, .722, .828, [[0, .010], [.08, .033], [.22, .056], [.42, .073], [.64, .077], [.84, .066], [.95, .048], [1, .030]], [.46, .95], UV.vent, fine)];
  // the tail: rooted over the end of the body on both sides, forked, its lobes round
  const tail = fin(0, 15 * n, 7 * n, u => { const e = 2 * u - 1; return [.818 + .022 * (1 - e * e), shape(.83).mid + shape(.83).h * .90 * e]; }, u => { const e = 2 * u - 1, a = Math.abs(e); return [.938 + .062 * smooth(-.12, .80, a) ** 1.25 - .034 * smooth(.76, 1.02, a), Math.sign(e) * .101 * (a * 1.18 - .18 * a ** 3)]; }, UV.tail, { z: (u, v) => { const e = 2 * u - 1, s = lerp(.818 + .022 * (1 - e * e), .94 + .05 * Math.abs(e), v); return .0007 + (s < .885 ? shape(Math.min(s, .88)).w * Math.max(0, 1 - (e * .97) ** 2) ** .45 * 1.06 : 0) * smooth(.80, .44, v); }, flex: (u, v) => 3 * Math.max(0, v - .45) ** 2 });
  // paddles: low down just behind the gills, and under the belly half way along
  const zp = skin(.300, vAt(.300, -.047))[2], pec = fin(3, 8 * n, 5 * n, u => [.279 + .012 * u, lerp(-.0405, -.0535, u)], u => { const a = lerp(-.16, -.92, u), r = .098 * (1 - .50 * u ** 2.2) * (1 - .26 * smooth(.22, 0, u)); return [.284 + r * Math.cos(a), -.047 + r * Math.sin(a)]; }, UV.pec, { z: (u, v) => zp - .0030 + .022 * v ** .8 + .004 * Math.sin(v * 3) * (1 - u), flex: (u, v) => v * 1.6 });
  const root = .505, pel = fin(4, 8 * n, 5 * n, u => [root + .018 * u, lowAt(root) + .014 - .006 * u], u => { const a = lerp(-.30, -1.02, u), r = .080 * (1 - .46 * u ** 2) * (1 - .26 * smooth(.22, 0, u)); return [root + .008 + r * Math.cos(a), lowAt(root) + .010 + r * Math.sin(a)]; }, UV.pel, { z: (u, v) => skin(root, vAt(root, lowAt(root) + .011))[2] - .003 + .014 * v * (1 - .5 * u), flex: (u, v) => v * .7 });
  for (const g of [tail, pec, pel]) list.push(g, mirror(g)); return join(list);
}
export function paintFins() {
  return canvasTexture(1024, 1024, (g, S) => {
    const r = mulberry(83), tile = ([x, y, w, h], fn) => { g.save(); g.translate(x * S, (1 - y) * S); g.scale(1, -1); g.beginPath(); g.rect(2, 0, w * S - 4, h * S - 2); g.clip(); fn(w * S, h * S); g.restore(); };
    // soft rays that split in two, and again, jointed towards their ends; between them thin skin. blots: [across, out, half as wide, half as long] of each dark blotch, broken up along the rays
    const rays = (w, h, n, { root, solid = root, web, tip, ray, dark = '44,36,19', split = [.34, .66], thick = .30, ragged = .030, fade = 0, blots = [] }) => {
      const step = w / n, rough = Array.from({ length: n * 6 + 2 }, (_, i) => 1 - ragged * (r() * .6 + (i % 6 ? 0 : .8 * r()))), at = x => { const k = clamp(x / w) * n * 6, i = Math.floor(k); return h * .985 * lerp(rough[i], rough[i + 1], k - i); };
      const m = g.createLinearGradient(0, 0, 0, h); [[0, root], [.09, root], [.20, solid], [.5, web], [1, tip]].forEach(([t, c]) => m.addColorStop(t, `rgba(${c})`)); g.fillStyle = m; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= w; x += 4) g.lineTo(x, at(x)); g.lineTo(w, 0); g.fill();
      g.globalCompositeOperation = 'source-atop'; for (let k = 0; k < 220; k++) { const q = 2 + r() * 8; g.fillStyle = `rgba(${r() < .5 ? dark : '190,136,74'},${.04 + r() * .08})`; g.beginPath(); g.ellipse(r() * w, r() * h, q * .5, q * 1.9, 0, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over';
      for (let i = 0; i < n; i++) { const x0 = (i + .5) * step, s1 = split[0] * (.8 + r() * .4), s2 = split[1] * (.9 + r() * .2), sway = (r() - .5) * step * .2;
        const X = (b, t) => x0 + sway * Math.sin(t * 3.1) + (b < 2 ? -1 : 1) * step * .25 * smooth(s1, 1.05, t) + (b % 2 ? 1 : -1) * step * .115 * smooth(s2, 1.1, t), run = (b, t0, t1, wide, c, dx) => { g.strokeStyle = c; g.lineWidth = wide; g.beginPath(); for (let k = 0; k <= 5; k++) { const t = lerp(t0, t1, k / 5), x = X(b, t); k ? g.lineTo(x + dx, t * at(x)) : g.moveTo(x + dx, t * at(x)); } g.stroke(); };
        for (const [bs, t0, t1, k] of [[[0], fade, s1, 1], [[0, 2], s1, s2, .60], [[0, 1, 2, 3], s2, 1, .36]]) for (const b of bs) { const wd = Math.max(1, step * thick * k); run(b, t0, t1, wd, `rgba(${ray},${k > .5 ? .92 : .74})`, 0); run(b, t0, t1, Math.max(.8, wd * .3), `rgba(${dark},.40)`, wd * .5); }
        g.fillStyle = `rgba(${dark},.26)`; for (let t = .26; t < 1; t += .034) { const x = X(0, t), q = step * (t > s1 ? .36 : .2); g.fillRect(x - q * .5, t * h, q * (t > s1 ? 2 : 1), 1); } }
      // the blotches: short strokes between the rays, thick in the middle of each and straggling along them, so that some run together
      g.globalCompositeOperation = 'source-atop'; for (const [bx, by, bw, bh] of blots) { const skew = (r() - .5) * 1.2, gone = r() * .25;
        for (let k = 0; k < 150; k++) { const p = (r() + r() + r()) / 1.5 - 1, q = (r() + r() + r()) / 1.5 - 1, x = (Math.floor((bx + p * bw * 1.6) * n) + .5 + (r() - .5) * .8) * step, l = bh * h * (.16 + .40 * r()) * (1.1 - Math.abs(p) * .6); if (r() < gone) continue; g.fillStyle = `rgba(${dark},${.08 + .20 * r()})`; g.beginPath(); g.ellipse(x, (by + (q + skew * p) * bh * 1.45) * h, step * (.16 + .30 * r()), l, 0, 0, 7); g.fill(); } }
      const e = g.createLinearGradient(0, h * .84, 0, h); e.addColorStop(0, `rgba(${dark},0)`); e.addColorStop(1, `rgba(${dark},.30)`); g.fillStyle = e; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
    };
    const O = { root: '112,98,48,1', web: '122,90,46,.84', tip: '142,80,42,.82', ray: '148,114,66' };
    tile(UV.tail, (w, h) => rays(w, h, 20, { ...O, root: '104,92,44,0', solid: '98,90,44,1', split: [.32, .58], fade: .14, blots: [[.10, .62, .07, .13], [.25, .50, .07, .12], [.21, .80, .09, .10], [.38, .68, .06, .12], [.52, .56, .07, .10], [.50, .84, .06, .08], [.63, .72, .06, .12], [.77, .52, .07, .12], [.80, .80, .09, .10], [.91, .64, .06, .13], [.36, .42, .05, .08], [.66, .42, .05, .08]] }));
    tile(UV.back, (w, h) => rays(w, h, 18, { ...O, blots: [[.13, .48, .06, .16], [.28, .30, .06, .12], [.29, .72, .07, .14], [.45, .50, .07, .13], [.50, .83, .07, .09], [.60, .28, .06, .11], [.66, .64, .07, .13], [.82, .42, .06, .13], [.84, .80, .06, .10], [.93, .58, .04, .12]] }));
    tile(UV.vent, (w, h) => rays(w, h, 17, { ...O, root: '158,134,82,1', web: '140,96,50,.84', blots: [[.15, .56, .06, .16], [.32, .36, .06, .11], [.38, .74, .08, .13], [.56, .50, .07, .12], [.70, .76, .07, .12], [.78, .38, .06, .12], [.92, .62, .05, .13]] }));
    tile(UV.pec, (w, h) => rays(w, h, 15, { root: '166,126,66,1', web: '156,108,58,.84', tip: '154,90,50,.76', ray: '172,124,72', split: [.4, .7], blots: [[.30, .62, .11, .08], [.66, .50, .10, .07], [.62, .80, .11, .06]] }));
    tile(UV.pel, (w, h) => rays(w, h, 11, { root: '188,146,84,1', web: '162,112,62,.84', tip: '156,88,48,.78', ray: '178,128,74', split: [.4, .7], blots: [[.36, .52, .12, .08], [.60, .78, .13, .07]] }));
  });
}
