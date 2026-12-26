// The little chart in the panel while you wind: the sea bed along your line, any weed on it, and how deep the lure is.
import * as strait from './strait.js';

const FT = 3.281, W = 218, H = 40, N = 44, STEP = .1, EDGE = .45, GREEN = 'rgba(104,196,120,', AMBER = 'rgba(236,178,84,';       // EDGE: metres of nearly right either side
const feet = m => Math.round(m * FT);
// bed: metres of water at N points from `from` out to (x, z) and a little beyond; weed: whether it grows there. In Node too
// sea: { depth(x, z), cover(x, z) }, the Menai Strait's unless you say
export function profile(from, x, z, reach, { depth, cover } = strait) {
  const dx = x - from.x, dz = z - from.z, d = Math.hypot(dx, dz) || .01, far = Math.max(reach, d) + 1, bed = [], weed = [];
  for (let i = 0; i < N; i++) { const k = i / (N - 1) * far / d, px = from.x + dx * k, pz = from.z + dz * k, c = cover(px, pz); bed.push(Math.max(.05, depth(px, pz))); weed.push(c.kind === 'weed' && c.d < 0); }
  return { bed, weed, far, d };
}
export const words = (y, bed, T) => (y < .06 ? T.top : T.down(Math.max(1, feet(y)))) + (bed - y < .16 ? T.on : T.off(Math.max(1, feet(bed - y))));

// how deep it is, to stand beside the chart, which shows the rest
export const brief = (y, T) => T.short(feet(y));

// how far outside the best depths, in metres: 0 within them
export const off = (y, [a, z]) => Math.max(0, a - y, y - z);

export function createDepthChart(root, T, bay = strait) {
  const box = document.createElement('div'), c = document.createElement('canvas'), p = document.createElement('p'), g = c.getContext('2d'), dpr = Math.min(3, devicePixelRatio || 1);
  box.className = 'depthchart'; box.setAttribute('role', 'img'); c.width = W * dpr; c.height = H * dpr; box.append(c, p); root.append(box);
  let due = 0, trail = [], said = '';
  function draw(o) {
    const { bed, weed, far, d } = profile(o.from, o.x, o.z, o.cast, bay), here = Math.max(.05, bay.depth(o.x, o.z)), deep = Math.max(2, ...bed) * 1.12, X = m => 6 + m / far * (W - 12), Y = m => 9 + m / deep * (H - 13);
    trail.push([d, o.y]); if (trail.length > 60) trail.shift();
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const sea = g.createLinearGradient(0, 9, 0, H); sea.addColorStop(0, 'rgba(120,170,190,.34)'); sea.addColorStop(1, 'rgba(20,52,70,.42)'); g.fillStyle = sea; g.fillRect(0, 9, W, H - 9);
    const along = i => X(i / (N - 1) * far), wide = (W - 12) / (N - 1), snap = x => Math.round(x * dpr) / dpr;        // to whole dots, or the joins show
    // where this lure does best just now: green, shading to amber either side
    if (o.best) bed.forEach((b, i) => {
      const band = o.best(b, i / (N - 1) * far); if (!band) return; const [a, z] = band, top = Y(Math.max(0, a - EDGE)), foot = Y(Math.min(b, z + EDGE)), high = foot - top; if (high <= 0) return;
      const at = m => Math.max(0, Math.min(1, (Y(m) - top) / high)), v = g.createLinearGradient(0, top, 0, foot);
      v.addColorStop(0, a > EDGE ? AMBER + '0)' : AMBER + '.5)'); v.addColorStop(at(a) * .7, AMBER + '.55)'); v.addColorStop(at(a), GREEN + '.72)'); v.addColorStop(at(z), GREEN + '.72)'); v.addColorStop(at(z) + (1 - at(z)) * .3, AMBER + '.55)'); v.addColorStop(1, AMBER + '0)');
      g.fillStyle = v; const from = i ? snap(along(i) - wide / 2) : 0; g.fillRect(from, top, (i < N - 1 ? snap(along(i + 1) - wide / 2) : W) - from, high);
    });
    g.beginPath(); g.moveTo(0, H); g.lineTo(0, Y(bed[0])); bed.forEach((b, i) => g.lineTo(along(i), Y(b))); g.lineTo(W, Y(bed[N - 1])); g.lineTo(W, H); g.closePath(); g.fillStyle = '#5b4d3c'; g.fill(); g.strokeStyle = '#c4ab84'; g.lineWidth = 1.4; g.stroke();
    g.strokeStyle = '#86a35c'; g.lineWidth = 1.6; g.beginPath(); weed.forEach((w, i) => { if (w) { g.moveTo(along(i), Y(bed[i])); g.lineTo(along(i) + (i % 2 ? 1.5 : -1.5), Y(Math.max(.1, bed[i] * .45))); } }); g.stroke();
    g.strokeStyle = 'rgba(245,241,232,.85)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 9); g.lineTo(W, 9); g.stroke();
    // where it has been, and how much water is over and under it now
    g.strokeStyle = 'rgba(245,241,232,.4)'; g.beginPath(); trail.forEach(([m, y], i) => g[i ? 'lineTo' : 'moveTo'](X(m), Y(y))); g.stroke();
    const x = X(d), y = Math.min(Y(o.y), Y(here) - 2.5); g.setLineDash([2, 3]); g.strokeStyle = 'rgba(245,241,232,.6)'; g.beginPath(); g.moveTo(x, 9); g.lineTo(x, Y(here)); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#f2b35e'; g.strokeStyle = 'rgba(12,22,28,.9)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, 4, 4, 0, 0, 7); g.fill(); g.stroke();
    const band = o.best?.(here, d), near = band ? off(o.y, band) : 9, fit = near === 0 ? 'good' : near < EDGE ? 'near' : ''; if (box.dataset.fit !== fit) box.dataset.fit = fit;
    const s = words(o.y, here, T); if (s !== said) { said = s; p.textContent = brief(o.y, T); box.setAttribute('aria-label', s); }
  }
  return {
    // o: { from, x, z, y (metres down), cast (metres), best(bed): [from, to], the best depths over a bed that deep, or null; its second argument is how far along the chart }, or null when nothing is out
    show(o, dt) { if (!o) { if (trail.length) trail = []; due = 0; return; } if ((due -= dt) <= 0) { due = STEP; draw(o); } },
  };
}
