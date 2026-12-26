// A pike's outline and its skin: the head's plates, pores and edges, scales with a fleck of gold on them, the spots and bars, and the clouds that break them up. Painted once, shared by every pike.
// The fish is 1 long: s runs 0 at the tip of the lower jaw to 1 at the tail's; v runs 0 along the belly to 1 along the back.
import { clamp, lerp, mulberry, smooth } from '../js/strait.js';
import { dataTexture, noise } from '../js/modelkit.js';

export const END = .872;        // where the body stops, inside the tail fin
export const curve = pts => { const n = pts.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0])); for (let i = 0; i < n; i++) m.push(!i ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]));
  return s => { let i = 0; while (i < n - 2 && s > pts[i + 1][0]) i++; const [a, y0] = pts[i], [b, y1] = pts[i + 1], h = b - a, t = clamp((s - a) / h), t2 = t * t, t3 = t2 * t; return y0 * (2 * t3 - 3 * t2 + 1) + m[i] * h * (t3 - 2 * t2 + t) + y1 * (3 * t2 - 2 * t3) + m[i + 1] * h * (t3 - t2); }; };
// a duck's bill, then nearly the same depth all the way to the last fins
const top = curve([[0, .0062], [.02, .0134], [.05, .0170], [.09, .0226], [.125, .0325], [.16, .0425], [.20, .0510], [.27, .0615], [.36, .0690], [.46, .0730], [.58, .0725], [.68, .0655], [.74, .0550], [.80, .0400], [.85, .0305], [.89, .0290]]);
const low = curve([[0, -.0120], [.02, -.0225], [.05, -.0315], [.09, -.0410], [.125, -.0490], [.16, -.0560], [.20, -.0620], [.27, -.0680], [.36, -.0730], [.46, -.0765], [.58, -.0740], [.68, -.0650], [.74, -.0540], [.80, -.0390], [.85, -.0300], [.89, -.0285]]);
const wide = curve([[0, .0170], [.02, .0258], [.05, .0305], [.09, .0318], [.125, .0360], [.16, .0425], [.20, .0490], [.27, .0545], [.36, .0565], [.50, .0565], [.62, .0495], [.72, .0365], [.80, .0215], [.85, .0115], [.89, .0014]]);
// equal steps of v are equal steps round the skin
const ROUND = (() => { const n = 400, len = [0]; for (let i = 1; i <= n; i++) { const a = (i - .5) / n * Math.PI; len.push(len[i - 1] + Math.hypot(Math.cos(a) * .72, Math.sin(a))); }
  const inv = []; let j = 0; for (let i = 0; i <= n; i++) { const w = i / n * len[n]; while (j < n - 1 && len[j + 1] < w) j++; inv.push(((j + (w - len[j]) / (len[j + 1] - len[j])) / n - .5) * Math.PI); } return inv; })();
const round = v => { const k = clamp(v) * 400, i = Math.min(399, Math.floor(k)); return lerp(ROUND[i], ROUND[i + 1], k - i); };
// a long mouth, its corner under the front of the eye, and the lower jaw out in front
export const MOUTH = { end: .116, hinge: [.150, -.034] }, EYE = { s: .1330, y: .0195, r: .0132 }, JUT = .0110;
export const mouthY = s => -.0030 - .13 * s - .70 * s * s;
export function shape(s) {     // half its height and width here, both jaws rounded off
  let a = top(s), b = low(s), w = wide(s); if (s < .016) { const k = Math.sqrt(1 - (1 - s / .016) ** 2), m = mouthY(s); a = m + (a - m) * k; b = m + (b - m) * k; w *= k; }
  return { mid: (a + b) / 2, h: (a - b) / 2, w };
}
// the gill cover's free edge, furthest back a little above the middle, and how proud of the body it stands
export const GILL = .272;
export const gill = v => v > .56 ? GILL - .62 * (v - .56) ** 1.9 : GILL - .56 * (.56 - v) ** 2;
const gillFade = v => smooth(.88, .78, v) * smooth(.02, .10, v);
export function skin(s, v) {   // a point on the left side, z > 0
  const { mid, h, w } = shape(s), a = round(v), c = Math.max(0, Math.cos(a)), sn = Math.sin(a), head = smooth(.012, .05, s) * smooth(.31, .20, s); let up = 0, cheek = 0;
  if (s > .03 && s < .33) { const d = s - gill(v), f = gillFade(v); up = f * (d <= 0 ? .0042 * smooth(-.060, -.002, d) : -.0012 * smooth(.022, 0, d));
    // full cheeks, a hollow along the snout in front of the eye, and a brow over it
    cheek = .0042 * Math.exp(-(((s - .195) / .036) ** 2) - ((v - .44) / .2) ** 2) - .0026 * Math.exp(-(((s - .088) / .030) ** 2) - ((v - .69) / .10) ** 2) + .0016 * Math.exp(-(((s - EYE.s) / .022) ** 2) - ((v - .88) / .05) ** 2); }
  return [.5 - s, mid + (h + up * .6) * sn, w * Math.pow(c, .90 - head * (sn > 0 ? .36 : .20)) * (sn < 0 ? 1 + .05 * sn : 1) + cheek + up * Math.sqrt(c)];   // the head is flat on top, and nearly so below
}
export function vAt(s, y) { const { mid, h } = shape(s), a = Math.asin(clamp((y - mid) / h, -1, 1)); let lo = 0, hi = 1; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; round(m) < a ? lo = m : hi = m; } return (lo + hi) / 2; }
// the lateral line: all but straight, a little above the middle, and easily missed
const LINE = curve([[.23, .0220], [.32, .0180], [.45, .0110], [.60, .0050], [.75, .0015], [.9, 0]]);
const LINES = Float32Array.from({ length: 141 }, (_, i) => vAt(.23 + i * .005, LINE(.23 + i * .005)));
export const lineAt = s => { const k = clamp((s - .23) / .005, 0, 139.99), i = Math.floor(k); return lerp(LINES[i], LINES[i + 1], k - i); };
// scales since the nose: about 125 along the lateral line
export const cols = s => s < .6 ? s * 196 : 117.6 + (s - .6) * (196 + 190 * (s - .6));

// clouds that repeat: soft patches, streaks along the fish, fine grains, and coarse ones
const CLOUD = 256;
export function paintSkin() {
  const a = noise(7), b = noise(15), N = CLOUD, cloud = new Uint8Array(N * N * 4), to = x => clamp(127.5 + x * 127.5, 0, 255);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, wob = 1.1 * b(x / 16, y / 16);
    cloud[i] = to((a(x / 16, y / 16) + .55 * b(x / 8, y / 8) + .30 * a(x / 4, y / 4)) * .85); cloud[i + 1] = to((a(x / 16 + wob * .5, y / 4 + wob + 32) + .6 * b(x / 8 + wob, y / 4 + wob * 1.7)) * .95); cloud[i + 2] = to(b(x / 4 + 17, y / 4)); cloud[i + 3] = to(a(x / 8, y / 8 + 7) + .4 * wob); }
  return { cloud: dataTexture(cloud, N, N, { wrap: true }), scales: paintScales(), spots: paintSpots(), ...paintHead(cloud) };
}
// the spots, one fish long and going round for ever, so that each fish has its own stretch of them. red: rows of beans, half way up at their edges; green: the bars of a small one; blue: a shade for each spot
function paintSpots(W = 768, H = 192) {
  const r = mulberry(41), d = new Uint8Array(W * H * 4), f = new Float32Array(W * H), g = new Float32Array(W * H), id = new Uint8Array(W * H).fill(128);
  const bean = (to, s, v, a, b, tilt, bend, shade) => { // half as long as a, half as high as b
    const X = Math.round(s * W), Y = v * H, m = Math.ceil((a + b) * 1.6 * W), n = Math.ceil((b * 2 + a * Math.abs(tilt)) * 1.8 * H);
    for (let j = -n; j <= n; j++) { const y = Math.round(Y + j); if (y < 0 || y >= H) continue; for (let i = -m; i <= m; i++) { const p = i / W, q = (y - Y) / H, x = p / a, z = (q - tilt * p - bend * (x * x - .4) * b) / b, e = 1 - .5 * Math.sqrt(x * x + z * z); if (e <= 0) continue; const k = y * W + ((X + i) % W + W) % W; if (e > to[k]) { to[k] = e; if (shade !== undefined) id[k] = shade * 255; } } } };
  const ROWS = [[.17, 24, .0125, .034], [.265, 27, .0140, .030], [.36, 28, .0140, .027], [.455, 30, .0130, .025], [.545, 31, .0120, .023], [.635, 33, .0105, .021], [.72, 35, .0090, .019], [.80, 38, .0075, .016], [.875, 40, .0060, .013]];
  ROWS.forEach(([v, n, a, b], k) => { for (let i = 0; i < n; i++) { if (r() < .07) continue; const s = (i + .5 * (k % 2) + (r() - .5) * .62) / n, y = v + (r() - .5) * .050, big = .66 + .62 * r(), t = (r() - .5) * 1.7, c = r(); bean(f, s, y, a * big * (.72 + .46 * r()), b * (.88 + .4 * r()), t, (r() - .5) * 1.1, c); if (r() < .16) bean(f, s + a * 1.25, y + (r() - .5) * .05, a * .7, b * .8, -t, 0, c); if (r() < .22) bean(f, s + .5 / n, y + .045 * (r() < .5 ? 1 : -1), a * .32, b * .42, 0, 0, c); } });
  for (let i = 0; i < 19; i++) { const s0 = (i + (r() - .5) * .45) / 19, lean = (r() - .5) * .022, sway = r() * 6; for (let k = 0; k < 13; k++) { const v = .10 + k * .062; if (r() < .12 + .10 * (k > 8)) continue; const s = s0 + lean * (v - .5) + .0052 * Math.sin(v * 9 + sway) + (r() - .5) * .004; bean(g, s, v, lerp(.0095, .0050, v) * (.7 + .6 * r()), .046, 0, 0); } }
  for (let i = 0; i < W * H; i++) { d[i * 4] = clamp(f[i]) * 255; d[i * 4 + 1] = clamp(g[i]) * 255; d[i * 4 + 2] = id[i]; d[i * 4 + 3] = 255; }
  const t = dataTexture(d, W, H, { wrap: true }); t.anisotropy = 8; return t;
}
// the head: red, green: which way the skin faces; blue: its shade, 204 being its own colour; alpha: how far it is scaled
export const HEAD_END = .31; const W = 768, H = 576;
export const pre = v => .212 - .10 * (v - .60) ** 2 - .72 * Math.max(0, .42 - v) ** 1.6;      // the cheek plate's edge
function paintHead(cloud) {
  const d = new Uint8Array(W * H * 4), hgt = new Float32Array(W * H), [sin, G, P, F, Q] = Array.from({ length: 5 }, () => new Float32Array(H)), kx = W / HEAD_END, grain = (x, y, c) => cloud[(((y | 0) & 255) * 256 + ((x | 0) & 255)) * 4 + c] / 127.5 - 1;
  for (let y = 0; y < H; y++) { const v = (y + .5) / H; sin[y] = Math.sin(round(v)); G[y] = gill(v); P[y] = pre(v); F[y] = gillFade(v); Q[y] = smooth(.08, .20, v) * smooth(.80, .66, v); }
  const far = (x, y) => Math.sqrt(x * x + y * y), bump = (x, w) => { x = 1 - x * x / (w * w * 4); return x <= 0 ? 0 : x * x * x * x; }, pores = [];
  // pores: five big ones along each side of the lower jaw, down the cheek plate, and over the snout and brow
  for (let i = 0; i < 5; i++) { const s = .022 + i * .0215; pores.push([s, lerp(low(s), mouthY(s), .44), .00170]); } for (let i = 0; i < 5; i++) { const v = .15 + i * .088, s = pre(v) - .0100; pores.push([s, shape(s).mid + shape(s).h * Math.sin(round(v)), .00125]); }
  for (const [s, k] of [[.030, .60], [.052, .72], [.078, .80], [.108, .92], [.158, .86], [.182, .80]]) pores.push([s, lerp(mouthY(s), top(s), k), .00115]); for (const s of [.112, .124, .137, .150]) pores.push([s, EYE.y - .0215 - Math.abs(s - .133) * -.10, .00100]);
  const column = x => { // a function of its own, so that the browser soon learns to do it fast
    const s = (x + .5) / kx, { mid, h } = shape(s), my = mouthY(s), sc0 = smooth(.142, .160, s), mouthy = smooth(MOUTH.end + .012, MOUTH.end - .004, s), nearEye = Math.abs(s - EYE.s) < .040, porous = pores.filter(p => Math.abs(p[0] - s) < .005);
    for (let y = 0; y < H; y++) {
      const v = (y + .5) / H, hy = h * sin[y] + mid, e = s - G[y], i = y * W + x, c = grain(x * .9, y * .9, 2); let dark = 1 + .06 * grain(x * .23, y * .23, 0) + .035 * c, z = .00002 * c;
      // scales on the cheek and the upper half of the gill cover; the snout, jaws, crown and the lower half of the cover bare
      const bare = s < P[y] ? smooth(.30, .37, v) * smooth(.80, .72, v) : smooth(.47, .56, v) * smooth(.86, .78, v); let scaled = e > 0 ? 1 : sc0 * bare * .85; scaled = Math.max(scaled, smooth(.235, .262, s) * smooth(.78, .86, v));
      if (e > -.075 && e < .045) { const f = F[y]; // the free edge of the gill cover: a soft rim of skin, and the slit's shadow behind it
        if (e > 0) { const near = Math.exp(-e / .0048) * f; dark *= (1 - .92 * near) * (1 - .34 * f * Math.exp(-e / .012)); scaled *= 1 - near; }
        else { const rim = smooth(-.0105, -.0065, e) * f; dark *= (1 - .20 * rim) * (1 + .20 * bump(e + .0120, .0022) * f); scaled *= 1 - .9 * rim; z += .0007 * bump(e + .0130, .0040) * f;
          // the plates in it: a seam down to the lower one, and faint ribs fanning out over the upper
          if (v > .12 && v < .82) { const seam = bump((v - .33) * .27 - (s - .240) * .62, .0014) * smooth(.212, .222, s) * smooth(-.004, -.012, e); dark *= 1 - .40 * seam; z -= .0007 * seam; if (v > .3 && s > .214) { const rib = Math.cos((hy - .030) / (s - .160) * 24 + .4 * c) * smooth(.214, .230, s) * smooth(-.010, -.022, e) * (1 - scaled * .7); z += .00008 * rib; dark *= 1 + .035 * rib; } } } }
      const p = s - P[y], pf = Q[y]; if (pf > 0 && p > -.040 && p < .022) { // the cheek plate: a long smooth crescent, with a groove behind it and another in front
        const groove = bump(p - .0012, .0019) * pf, rim = smooth(-.016, -.002, p) * smooth(.0030, -.0030, p) * pf, inner = bump(p + .0205, .0022) * pf; z += .0006 * rim - .0006 * inner; dark *= (1 - .46 * groove) * (1 + .10 * rim) * (1 - .24 * inner); scaled *= 1 - .85 * Math.max(groove, smooth(-.021, -.017, p) * smooth(.001, -.001, p) * pf); }
      if (v < .31 && s > .055 && e < 0) { const t = smooth(.29, .17, v) * smooth(.080, .125, s) * smooth(-.002, -.010, e); if (t > 0) { const w = Math.cos((e + .16 * v) / .0100 * 6.2832); z += .00020 * t * w; dark *= 1 - .12 * t * (.5 - .5 * w); scaled *= 1 - t; } // folded skin on its rays under the throat, and its free edge
        const edge = bump(v - .315 + .34 * (s - .15), .0065) * smooth(.095, .13, s) * smooth(-.004, -.02, e); dark *= 1 - .34 * edge; z -= .0007 * edge; }
      if (mouthy) { const w = hy - my, groove = bump(w - lerp(.0050, .0075, s / MOUTH.end), .0012) * smooth(.004, .02, s) * mouthy, under = bump(w + lerp(.0050, .0085, s / MOUTH.end), .0014) * smooth(.008, .03, s) * mouthy; dark *= (1 - .50 * groove) * (1 - .30 * under); z -= .0006 * groove + .0005 * under; dark *= 1 - .6 * bump(w, .0010) * mouthy; }
      if (s > .02 && s < .12) { const w = hy - lerp(my, top(s), .62), l = smooth(.02, .05, s) * smooth(.12, .10, s); z -= .0007 * bump(w, .0022) * l; dark *= 1 - .16 * bump(w, .0018) * l; }     // the groove it sights along
      if (nearEye) { const o = far(s - EYE.s, hy - EYE.y) / EYE.r; if (o < 2.2) { dark *= (1 - .68 * bump(o - 1.02, .08)) * (1 + .10 * bump(o - 1.22, .08)) * (1 - .20 * bump(o - 1.45, .09)); z += .0004 * bump(o - 1.19, .12) - .0003 * bump(o - 1.45, .12); scaled *= smooth(1.5, 1.9, o); } }
      if (s > .092 && s < .118 && hy > .010 && hy < .030) for (let n = 0; n < 2; n++) { const ns = n ? .1085 : .1005, o = far((s - ns) * .8, hy - lerp(my, top(ns), .84)) / (n ? .0021 : .0016); if (o < 3) { dark *= 1 - .88 * smooth(1.2, .6, o); z += .0002 * bump(o - 1.55, .45) - .0004 * smooth(1.1, .3, o); } }
      for (let n = 0; n < porous.length; n++) { const [ps, py, r] = porous[n], o = far((s - ps) * .72, hy - py) / r; if (o < 3) { dark *= 1 - .66 * smooth(1.35, .45, o); z -= .00022 * smooth(1.3, .2, o); } }
      hgt[i] = z * kx; const q = i * 4; d[q + 2] = clamp(204 * dark, 0, 255); d[q + 3] = 255 * clamp(scaled);
    }
    const ky = H / (Math.PI * Math.sqrt((h * h + wide(s) ** 2) / 2)) / kx; if (x > 1) for (let y = 1; y < H - 1; y++) { const i = y * W + x - 1, nx = (hgt[i - 1] - hgt[i + 1]) * .8, ny = (hgt[i - W] - hgt[i + W]) * .8 * ky, l = 127.5 / Math.sqrt(nx * nx + ny * ny + 1); d[i * 4] = 127.5 + nx * l; d[i * 4 + 1] = 127.5 + ny * l; }
  };
  // a few columns at a time while the first one swims, so that the game doesn't stumble; all the rest at once when it is wanted close to
  const t = dataTexture(d, W, H), flat = q => { d[q] = d[q + 1] = 127; }; t.anisotropy = 8; let x = 0;
  const paint = ms => { const end = performance.now() + ms; while (x < W && performance.now() < end) column(x++); if (x < W) return void setTimeout(paint, 20, 5); if (x > W) return; x++;
    for (let y = 0; y < H; y++) { const q = (y * W + W - 1) * 4; flat(y * W * 4); flat(q); d[q + 2] = 204; d[q + 3] = 255; } for (let x = 0; x < W; x++) { flat(x * 4); flat(((H - 1) * W + x) * 4); } t.needsUpdate = true; };
  for (let i = 0; i < d.length; i += 4) { flat(i); d[i + 2] = 204; d[i + 3] = 255; } setTimeout(paint, 20, 5); return { head: t, finish: () => paint(1e9) };
}
// a patch of scales that repeats, each over the one behind. red, green: which way it faces; blue: its shade, and above .75 the gold fleck on its edge; alpha: a number of its own
export const PATCH = 16;
function paintScales(T = 320) {
  const N = PATCH, id = Float32Array.from({ length: N * N }, (_, i) => (Math.imul(i + 11, 2654435761) >>> 0) / 4294967296), h = new Float32Array(T * T), d = new Uint8Array(T * T * 4);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const cu = (x + .5) / T * N, cv = (y + .5) / T * N, j0 = Math.floor(cv); let bx = 1e9, bd = 0, k = 0, by = 0;
    for (let j = j0; j <= j0 + 1; j++) { const off = (j & 1) * .5, i0 = Math.floor(cu - off); for (let c = i0; c <= i0 + 1; c++) { const n = ((j + N) % N) * N + (c + N) % N, X = c + off + (id[n] - .5) * .10, dx = cu - X, dy = cv - j, e = dx * dx * (dx < 0 ? .35 : .60) + dy * dy * 1.05; if (e < .66 && X < bx) { bx = X; bd = e / .66; k = n; by = dy; } } }
    const rim = smooth(.55, 1, bd), i = y * T + x, dx = bx > 1e8 ? 0 : cu - bx, wd = .5 + ((id[k] * 7) % 1), fl = smooth(1.15, .55, Math.hypot((dx - .62) / .15, by / (.30 * wd))) * smooth(.25, .95, (id[k] * 13) % 1);
    h[i] = .30 * dx - .30 * by * by - .24 * rim * rim; d[i * 4 + 2] = 255 * lerp(.70 - .32 * rim, 1, fl); d[i * 4 + 3] = 255 * id[k]; }
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const i = y * T + x, k = T / N * .30, nx = (h[y * T + (x + T - 1) % T] - h[y * T + (x + 1) % T]) * k, ny = (h[((y + T - 1) % T) * T + x] - h[((y + 1) % T) * T + x]) * k, l = 127.5 / Math.sqrt(nx * nx + ny * ny + 1); d[i * 4] = 127.5 + nx * l; d[i * 4 + 1] = 127.5 + ny * l; }
  const t = dataTexture(d, T, T, { wrap: true }); t.anisotropy = 8; return t;
}
