// A pollack's fins: three along the back, two under the tail, all of soft rays, the first of the lower pair long; a square tail; small ones under the throat. And their picture.
import * as THREE from '../lib/three.module.min.js';
import { clamp, lerp, smooth, mulberry } from '../js/strait.js';
import { canvasTexture, flip, join, sheet } from '../js/modelkit.js';
import { curve, shape, skin } from './pollackskin.js';

export const attr = (g, name, size, fn) => { const p = g.attributes.position, a = new Float32Array(p.count * size); for (let i = 0; i < p.count; i++) { const v = fn(p.getX(i), p.getY(i), p.getZ(i), i); size > 1 ? a.set(v, i * size) : a[i] = v; } g.setAttribute(name, new THREE.BufferAttribute(a, size)); return g; };
export const mirror = g => { const m = g.clone(); for (const k of ['position', 'normal', 'aBase']) if (m.attributes[k]) { const p = m.attributes[k]; for (let i = 0; i < p.count; i++) p.setZ(i, -p.getZ(i)); } return flip(m); };
const topAt = s => shape(s).mid + shape(s).h, lowAt = s => shape(s).mid - shape(s).h;
// where each sits in the picture: across along the base, upwards out along the rays
const UV = { tail: [0, 0, .5, .5], back: [.5, 0, .5, .5], vent: [0, .5, .5, .5], pec: [.5, .5, .25, .5], pel: [.75, .5, .25, .5] };
// base and tip: fn(u) -> [s, y]. Its number tells the shader how it folds: 0 tail, 1 back, 2 under, 3 pectoral, 4 pelvic
function fin(id, nu, nv, base, tip, tile, { z = () => 0, bow = 0, flare = 1, flex = (u, v) => v } = {}) {
  const at = (u, v) => { const a = base(u), b = tip(u); return [.5 - lerp(a[0], b[0], v + bow * v * (1 - v)), lerp(a[1], b[1], v ** flare), z(u, v)]; };
  const g = sheet(nu, nv, at, { uv: (u, v) => [tile[0] + (.012 + u * .976) * tile[2], tile[1] + (.004 + v * .985) * tile[3]] }), uv = i => [(i % (nu + 1)) / nu, Math.floor(i / (nu + 1)) / nv];
  attr(g, 'aBase', 3, (x, y, zz, i) => at(uv(i)[0], 0)); return attr(g, 'aFin', 4, (x, y, zz, i) => { const [u, v] = uv(i); return [id, u, v, flex(u, v)]; });
}
// one along the back or belly: its base from s0 to s1, how high it stands along that, how far the rays lean
const row = (id, dir, s0, s1, heights, lean, tile, fine) => { const H = curve(heights), edge = dir > 0 ? topAt : lowAt; return fin(id, fine ? 22 : 9, fine ? 7 : 3, u => { const s = lerp(s0, s1, u); return [s, edge(s) - dir * .005]; }, u => { const s = lerp(s0, s1, u), h = H(u), q = s + h * lerp(lean[0], lean[1], u); return [q, edge(s) + dir * h]; }, tile, { z: (u, v) => .0035 * v * Math.sin(u * 13 + s0 * 40 + v * 2), bow: -.25 }); };
export function buildFins(fine) {
  const n = fine ? 2 : 1, part = (t, a, b) => [t[0] + a * t[2], t[1], (b - a) * t[2], t[3]], list = [
    row(1, 1, .300, .402, [[0, .018], [.10, .072], [.20, .087], [.34, .075], [.65, .036], [1, .009]], [.66, .9], part(UV.back, 0, .62), fine),
    row(1, 1, .424, .606, [[0, .016], [.07, .052], [.14, .063], [.34, .049], [.70, .026], [1, .009]], [.72, 1.1], UV.back, fine),
    row(1, 1, .630, .790, [[0, .012], [.09, .037], [.19, .045], [.45, .036], [.80, .022], [1, .012]], [.75, 1.1], part(UV.back, .1, 1), fine),
    row(2, -1, .368, .614, [[0, .010], [.08, .030], [.20, .047], [.38, .044], [.72, .025], [1, .009]], [.72, 1.1], UV.vent, fine),
    row(2, -1, .636, .790, [[0, .012], [.09, .034], [.20, .042], [.45, .034], [.80, .021], [1, .012]], [.75, 1.1], part(UV.vent, .3, 1), fine)];
  // the tail: rooted over the end of the body on both sides, its edge all but straight
  const tail = fin(0, 12 * n, 7 * n, u => { const e = 2 * u - 1; return [.812 + .022 * (1 - e * e), shape(.82).mid + shape(.82).h * .985 * e]; }, u => { const e = Math.abs(2 * u - 1); return [.973 + .029 * e ** 1.7 - .018 * smooth(.88, 1, e), lerp(-.088, .089, u)]; }, UV.tail, { z: (u, v) => { const e = 2 * u - 1, s = lerp(.812 + .022 * (1 - e * e), .966 + .028 * Math.abs(e) ** 1.7, v); return .0007 + (s < .885 ? shape(Math.min(s, .88)).w * Math.max(0, 1 - (e * .97) ** 2) ** .45 * 1.06 : 0) * smooth(.80, .44, v); }, flare: 1.9, flex: (u, v) => 3 * Math.max(0, v - .45) ** 2 });
  const pec = fin(3, 7 * n, 5 * n, u => [.268 + .006 * u + .006 * (2 * u - 1) ** 2, lerp(-.008, -.031, u)], u => { const a = lerp(.03, -.66, u), r = lerp(.128, .062, u ** 1.3) * (1 - .22 * smooth(.16, 0, u)); return [.272 + r * Math.cos(a), -.018 + r * Math.sin(a)]; }, UV.pec, { z: (u, v) => lerp(skin(.274, .44)[2] - .0022, skin(.300, .42)[2] + .021, v ** .8) + .004 * Math.sin(v * 3) * (1 - u), flex: (u, v) => v * 1.6 });
  // small ones under the throat, ahead of the others, the second ray drawn out
  const root = .226, pel = fin(4, 5 * n, 4 * n, u => [root + .016 * u, lowAt(root) + .008 - .002 * u], u => [root + .066 - .034 * u + .012 * Math.exp(-(((u - .2) / .12) ** 2)), lowAt(root) - lerp(.030, .005, u)], UV.pel, { z: (u, v) => .015 + .012 * v * (1 - .5 * u), flex: (u, v) => v * .7 });
  for (const g of [tail, pec, pel]) list.push(g, mirror(g)); return join(list);
}
export function paintFins() {
  return canvasTexture(1024, 1024, (g, S) => {
    const r = mulberry(29), tile = ([x, y, w, h], fn) => { g.save(); g.translate(x * S, (1 - y) * S); g.scale(1, -1); g.beginPath(); g.rect(2, 0, w * S - 4, h * S - 2); g.clip(); fn(w * S, h * S); g.restore(); };
    // soft rays that split in two, and again, jointed towards their ends; between them thin skin, cloudy with dark specks, thickest at the root
    const rays = (w, h, n, { root, web, tip, ray, dark = '26,24,14', split = [.34, .66], thick = .34, ragged = .028, fade = 0, blots = 0 }) => {
      const step = w / n, rough = Array.from({ length: n * 6 + 2 }, (_, i) => 1 - ragged * (r() * .6 + (i % 6 ? 0 : .8 * r()))), at = x => { const k = clamp(x / w) * n * 6, i = Math.floor(k); return h * .985 * lerp(rough[i], rough[i + 1], k - i); };
      const m = g.createLinearGradient(0, 0, 0, h); [[0, root], [.13, root], [fade ? .30 : .55, web], [1, tip]].forEach(([t, c]) => m.addColorStop(t, `rgba(${c})`)); g.fillStyle = m; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= w; x += 4) g.lineTo(x, at(x)); g.lineTo(w, 0); g.fill();
      g.globalCompositeOperation = 'source-atop'; for (let k = 0; k < 170; k++) { const q = 2 + r() * 9; g.fillStyle = `rgba(${r() < .62 ? dark : '196,176,112'},${.04 + r() * .08})`; g.beginPath(); g.ellipse(r() * w, r() * h, q * .5, q * 1.7, 0, 0, 7); g.fill(); }
      for (let k = 0; k < blots; k++) { const x = r() * w, y = h * (.15 + .8 * r()), q = 12 + r() * 26, b = g.createRadialGradient(x, y, 1, x, y, q); b.addColorStop(0, `rgba(${dark},.30)`); b.addColorStop(1, `rgba(${dark},0)`); g.fillStyle = b; g.fillRect(x - q, y - q, q * 2, q * 2); } g.globalCompositeOperation = 'source-over';
      for (let i = 0; i < n; i++) { const x0 = (i + .5) * step, s1 = split[0] * (.8 + r() * .4), s2 = split[1] * (.9 + r() * .2), sway = (r() - .5) * step * .2;
        const X = (b, t) => x0 + sway * Math.sin(t * 3.1) + (b < 2 ? -1 : 1) * step * .25 * smooth(s1, 1.05, t) + (b % 2 ? 1 : -1) * step * .115 * smooth(s2, 1.1, t), run = (b, t0, t1, wide, c, dx) => { g.strokeStyle = c; g.lineWidth = wide; g.beginPath(); for (let k = 0; k <= 5; k++) { const t = lerp(t0, t1, k / 5), x = X(b, t); k ? g.lineTo(x + dx, t * at(x)) : g.moveTo(x + dx, t * at(x)); } g.stroke(); };
        for (const [bs, t0, t1, k] of [[[0], fade, s1, 1], [[0, 2], s1, s2, .60], [[0, 1, 2, 3], s2, 1, .36]]) for (const b of bs) { const wd = Math.max(1, step * thick * k); run(b, t0, t1, wd, `rgba(${ray},${k > .5 ? .92 : .74})`, 0); run(b, t0, t1, Math.max(.8, wd * .3), `rgba(${dark},.42)`, wd * .5); }
        g.fillStyle = `rgba(${dark},.30)`; for (let t = .26; t < 1; t += .034) { const x = X(0, t), q = step * (t > s1 ? .36 : .2); g.fillRect(x - q * .5, t * h, q * (t > s1 ? 2 : 1), 1); } }
      const e = g.createLinearGradient(0, h * .72, 0, h); e.addColorStop(0, `rgba(${dark},0)`); e.addColorStop(1, `rgba(${dark},.42)`); g.globalCompositeOperation = 'source-atop'; g.fillStyle = e; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
    };
    tile(UV.tail, (w, h) => rays(w, h, 22, { root: '68,62,34,0', web: '62,57,34,.96', tip: '48,45,30,.92', ray: '88,78,46', split: [.30, .55], fade: .20, blots: 8 }));
    tile(UV.back, (w, h) => rays(w, h, 17, { root: '74,67,38,1', web: '78,70,42,.82', tip: '54,50,33,.78', ray: '98,87,52', blots: 12 }));
    tile(UV.vent, (w, h) => rays(w, h, 24, { root: '160,146,106,1', web: '104,93,60,.82', tip: '62,56,38,.78', ray: '124,111,72', blots: 8 }));
    tile(UV.pec, (w, h) => rays(w, h, 15, { root: '118,103,62,1', web: '100,88,54,.84', tip: '84,75,49,.70', ray: '118,102,60', split: [.4, .7] }));
    tile(UV.pel, (w, h) => rays(w, h, 6, { root: '204,188,146,1', web: '196,178,130,.86', tip: '180,160,112,.74', ray: '216,200,154', split: [.4, .7], thick: .28 }));
  });
}
