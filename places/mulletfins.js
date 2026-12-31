// A mullet's fins: two short ones far apart on its back, the first on four spines; one under the tail; a forked tail; paired ones high behind the head and under the belly. And their picture.
import * as THREE from '../lib/three.module.min.js';
import { clamp, lerp, smooth, mulberry } from '../js/strait.js';
import { canvasTexture, join, sheet } from '../js/modelkit.js';
import { curve } from './pollackskin.js'; import { attr, mirror } from './pollackfins.js'; import { shape, skin } from './mulletskin.js';

const topAt = s => shape(s).mid + shape(s).h, lowAt = s => shape(s).mid - shape(s).h;
// where each sits in the picture: across along the base, upwards out along the rays
const UV = { tail: [0, 0, .5, .5], spiny: [.5, 0, .25, .5], back: [.75, 0, .25, .5], vent: [0, .5, .5, .5], pec: [.5, .5, .25, .5], pel: [.75, .5, .25, .5] };
// base and tip: fn(u) -> [s, y]. Its number tells the shader how it folds: 0 tail, 1 back, 2 under, 3 pectoral, 4 pelvic
function fin(id, nu, nv, base, tip, tile, { z = () => 0, bow = 0, flare = 1, flex = (u, v) => v } = {}) {
  const at = (u, v) => { const a = base(u), b = tip(u); return [.5 - lerp(a[0], b[0], v + bow * v * (1 - v)), lerp(a[1], b[1], v ** flare), z(u, v)]; };
  const g = sheet(nu, nv, at, { uv: (u, v) => [tile[0] + (.012 + u * .976) * tile[2], tile[1] + (.004 + v * .985) * tile[3]] }), uv = i => [(i % (nu + 1)) / nu, Math.floor(i / (nu + 1)) / nv];
  attr(g, 'aBase', 3, (x, y, zz, i) => at(uv(i)[0], 0)); return attr(g, 'aFin', 4, (x, y, zz, i) => { const [u, v] = uv(i); return [id, u, v, flex(u, v)]; });
}
// one along the back or belly: its base from s0 to s1, how high it stands along that, how far the rays lean
const row = (id, dir, s0, s1, heights, lean, tile, fine) => { const H = curve(heights), edge = dir > 0 ? topAt : lowAt; return fin(id, fine ? 22 : 9, fine ? 7 : 3, u => { const s = lerp(s0, s1, u); return [s, edge(s) - dir * .005]; }, u => { const s = lerp(s0, s1, u), h = H(u), q = s + h * lerp(lean[0], lean[1], u); return [q, edge(s) + dir * h]; }, tile, { z: (u, v) => .0035 * v * Math.sin(u * 13 + s0 * 40 + v * 2), bow: -.25 }); };
export function buildFins(fine) {
  const n = fine ? 2 : 1, list = [
    row(1, 1, .428, .512, [[0, .070], [.10, .090], [.34, .080], [.66, .052], [.92, .020], [1, .004]], [.42, .9], UV.spiny, fine),
    row(1, 1, .664, .752, [[0, .040], [.14, .074], [.28, .068], [.60, .036], [1, .017]], [.58, .95], UV.back, fine),
    row(2, -1, .640, .748, [[0, .036], [.14, .068], [.28, .062], [.60, .034], [1, .016]], [.58, .95], UV.vent, fine)];
  // the tail: rooted over the end of the body on both sides, forked
  const tail = fin(0, 14 * n, 7 * n, u => { const e = 2 * u - 1; return [.806 + .024 * (1 - e * e), shape(.82).mid + shape(.82).h * .985 * e]; }, u => { const e = 2 * u - 1, a = Math.abs(e); return [lerp(.918, 1.0, a ** 1.35) - .012 * smooth(.93, 1, a), .128 * Math.sign(e) * a ** .92]; }, UV.tail, { z: (u, v) => { const e = 2 * u - 1, s = lerp(.806 + .024 * (1 - e * e), lerp(.918, 1, Math.abs(e) ** 1.35), v); return .0007 + (s < .885 ? shape(Math.min(s, .88)).w * Math.max(0, 1 - (e * .97) ** 2) ** .45 * 1.06 : 0) * smooth(.80, .44, v); }, flare: 1.35, flex: (u, v) => 3 * Math.max(0, v - .45) ** 2 });
  // set high, just behind the gill cover, and pointed at the top
  const pec = fin(3, 7 * n, 5 * n, u => [.236 + .004 * u + .004 * (2 * u - 1) ** 2, lerp(.034, .010, u)], u => { const a = lerp(.10, -.62, u), r = lerp(.140, .050, u ** .9) * (1 - .16 * smooth(.14, 0, u)); return [.240 + r * Math.cos(a), .024 + r * Math.sin(a)]; }, UV.pec, { z: (u, v) => lerp(skin(.242, .60)[2] - .0022, skin(.270, .58)[2] + .022, v ** .8) + .004 * Math.sin(v * 3) * (1 - u), flex: (u, v) => v * 1.6 });
  const root = .335, pel = fin(4, 6 * n, 5 * n, u => [root + .024 * u, lowAt(root) + .012 - .004 * u], u => [root + .100 - .040 * u, lowAt(root) - lerp(.046, .006, u)], UV.pel, { z: (u, v) => .024 - .010 * u + .016 * v * (1 - .5 * u), flex: (u, v) => v * .7 });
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
    const K = { dark: '34,42,50' };
    tile(UV.tail, (w, h) => rays(w, h, 24, { ...K, root: '92,102,108,0', web: '96,106,111,.92', tip: '58,67,74,.90', ray: '120,129,132', split: [.30, .55], fade: .20, blots: 5 }));
    // four stiff spines, with clear skin slung between their tips
    tile(UV.spiny, (w, h) => { const m = g.createLinearGradient(0, 0, 0, h); m.addColorStop(0, 'rgba(110,119,122,.95)'); m.addColorStop(1, 'rgba(84,94,100,.74)'); g.fillStyle = m; const X = [.05, .30, .56, .82].map(v => v * w); g.beginPath(); g.moveTo(0, 0); g.lineTo(X[0], h * .97); for (let i = 1; i < 4; i++) g.quadraticCurveTo((X[i - 1] + X[i]) / 2, h * .66, X[i], h * .96); g.quadraticCurveTo(w * .93, h * .6, w, h * .3); g.lineTo(w, 0); g.fill();
      g.globalCompositeOperation = 'source-atop'; for (let k = 0; k < 260; k++) { g.fillStyle = `rgba(${r() < .6 ? K.dark : '190,198,198'},${.05 + r() * .09})`; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 4, 6 + r() * 14, 0, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over';
      for (const x of X) { for (const [c, k, dx] of [['178,184,182', 1, 0], [K.dark, .28, .5]]) { g.fillStyle = `rgba(${c},.95)`; const q = w * .030 * k; g.beginPath(); g.moveTo(x - q + dx * w * .03, 0); g.lineTo(x + dx * w * .012, h * .975); g.lineTo(x + q + dx * w * .03, 0); g.fill(); } } });
    tile(UV.back, (w, h) => rays(w, h, 9, { ...K, root: '104,113,117,1', web: '108,117,121,.84', tip: '76,86,92,.78', ray: '136,144,146' }));
    tile(UV.vent, (w, h) => rays(w, h, 12, { ...K, root: '196,200,196,1', web: '176,181,179,.80', tip: '122,130,133,.74', ray: '196,200,197' }));
    tile(UV.pec, (w, h) => { rays(w, h, 15, { ...K, root: '128,136,138,1', web: '146,152,150,.80', tip: '132,140,141,.66', ray: '168,173,170', split: [.4, .7] }); const b = g.createLinearGradient(0, 0, 0, h * .2); b.addColorStop(0, 'rgba(30,38,56,.75)'); b.addColorStop(1, 'rgba(30,38,56,0)'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = b; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; });
    tile(UV.pel, (w, h) => rays(w, h, 6, { ...K, root: '222,222,214,1', web: '212,212,204,.84', tip: '190,192,186,.72', ray: '230,230,222', split: [.4, .7], thick: .28 }));
  });
}
