// Reeds, for the Broads and the far side of the road at the Outlet: one picture, stood up many times on crossed cards 2.3 m wide.
import { Shape } from '../js/air.js';
import { lerp, clamp, mulberry } from '../js/strait.js';
import { canvas, cards, cut } from './cards.js';
// two pictures side by side: a thick stand, and a thin one for the edges. Straw-coloured stems, leaves hanging down the wind, feathery heads
function reedPicture(fine) {
  const W = 2048, H = 1024, [c, g] = canvas(W * fine, H * fine), r = mulberry(3), R = (a, b) => a + (b - a) * r();
  const stem = (x, top, tone, back) => { const lean = R(-34, 60), at = t => [x + lean * t * t, top * t], v = tone * (back ? .55 : 1), col = (a, b, d, k = 1) => `rgb(${a * v * k | 0},${b * v * k | 0},${d * v * k | 0})`;
    for (let i = 0; i < 10; i++) { const [x0, y0] = at(i / 10), [x1, y1] = at((i + 1) / 10); g.strokeStyle = col(206, 174, 116, .55 + .5 * i / 10); g.lineWidth = lerp(6.2, 2.6, i / 10); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
    for (let i = 0; i < 7; i++) { const t = R(.18, .92), [lx, ly] = at(t), way = r() < .78 ? 1 : -1, L = R(80, 190), droop = R(.2, 1.1); g.fillStyle = col(R(188, 226), R(158, 190), R(98, 128), .62 + .4 * t); g.beginPath(); g.moveTo(lx, ly - 3); g.quadraticCurveTo(lx + way * L * .45, ly + 46 - droop * 14, lx + way * L, ly + 30 - droop * L * .55); g.quadraticCurveTo(lx + way * L * .42, ly + 30 - droop * 18, lx, ly + 5); g.fill(); }
    if (r() < .74) { const [px, py] = at(.985), n = back ? 26 : 60; for (let i = 0; i < n; i++) { const t = i / n, a = R(.2, 1.15) * (r() < .75 ? 1 : -1), L = R(16, 46) * Math.sin(clamp(t * .9 + .12) * Math.PI) ** .6, y = py - 14 + t * 86, X = px + lean * .06 * t * 10; g.strokeStyle = col(R(122, 176), R(96, 142), R(82, 118), 1); g.lineWidth = R(1.6, 3.4); g.beginPath(); g.moveTo(X, y); g.quadraticCurveTo(X + Math.sin(a) * L * .6, y + L * .5, X + Math.sin(a) * L * 1.1, y + Math.cos(a) * L * .55); g.stroke(); } } };
  g.scale(fine, fine); for (const [ox, n] of [[0, 78], [1024, 26]]) { g.save(); g.beginPath(); g.rect(ox, 0, 1024, H); g.clip(); for (let i = 0; i < n; i++) { const k = i / n; stem(ox + R(70, 930), R(610, 900) * (k < .4 ? .92 : 1), R(.72, 1.1), k < .45); }
    for (let i = 0; i < n * 2; i++) { const x = ox + R(20, 1000), h = R(40, 230); g.strokeStyle = `rgba(${R(120, 170) | 0},${R(98, 132) | 0},${R(58, 82) | 0},.95)`; g.lineWidth = R(2, 6); g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + R(-20, 20), h * .6, x + R(-70, 70), h); g.stroke(); } g.restore(); }
  return cut(c, W * fine, H * fine, [150, 124, 80]);
}

// three cards crossed. u0, u1: which part of the picture: THICK or THIN
export const THICK = [.002, .498], THIN = [.502, .998];
export const panel = (u0, u1) => { const s = new Shape(); for (const a of [0, 1.05, 2.1]) { const c = Math.cos(a) * 1.15, z = Math.sin(a) * 1.15, k = s.count; for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) s.v(x * c, y * 2.55, x * z, x * .25, .82, .5, x < 0 ? u0 : u1, y ? .995 : .005, [1, 1, 1]); s.i.push(k, k + 1, k + 2, k, k + 2, k + 3); } return s.build(); };
// fine: how much of the picture's full size to draw it at
export const reedLook = (fine = 1) => cards(reedPicture(fine), { glow: .55, sway: .010, surf: 'float low = smoothstep(.0, .85, vMapUv.y); diffuseColor.rgb *= mix(.20, 1.06, low) * vec3(1., .97, .90);' }, { snow: .22, frost: .16, above: 1.2, edge: .86, scale: .5 });
