// A pollack's outline and its skin: the head's plates, pores and edges, small smooth scales, and the clouds its markings are cut from. Painted once, shared by every pollack.
// The fish is 1 long: s runs 0 at the tip of the lower jaw to 1 at the tail's; v runs 0 along the belly to 1 along the back.
import { clamp, lerp } from '../js/strait.js';
import { dataTexture, noise } from '../js/modelkit.js';

const smooth = (a, b, v) => { v = (v - a) / (b - a); return v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v); };        // as in strait.js, but quicker, for so many dots
export const END = .872;        // where the body stops, inside the tail fin
const curve = pts => { const n = pts.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0])); for (let i = 0; i < n; i++) m.push(!i ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]));
  return s => { let i = 0; while (i < n - 2 && s > pts[i + 1][0]) i++; const [a, y0] = pts[i], [b, y1] = pts[i + 1], h = b - a, t = clamp((s - a) / h), t2 = t * t, t3 = t2 * t; return y0 * (2 * t3 - 3 * t2 + 1) + m[i] * h * (t3 - 2 * t2 + t) + y1 * (3 * t2 - 2 * t3) + m[i + 1] * h * (t3 - t2); }; };
export { curve };
const top = curve([[0, .0085], [.02, .0175], [.05, .0310], [.10, .0510], [.15, .0670], [.20, .0800], [.28, .0945], [.36, .0985], [.45, .0920], [.55, .0755], [.65, .0550], [.75, .0355], [.82, .0255], [.88, .0235]]);
const low = curve([[0, -.0150], [.02, -.0315], [.05, -.0445], [.10, -.0600], [.15, -.0730], [.20, -.0845], [.28, -.0985], [.36, -.1050], [.45, -.1000], [.55, -.0790], [.65, -.0545], [.75, -.0345], [.82, -.0250], [.88, -.0235]]);
const wide = curve([[0, .0090], [.02, .0190], [.05, .0285], [.10, .0405], [.15, .0480], [.20, .0530], [.28, .0580], [.38, .0575], [.48, .0500], [.58, .0385], [.68, .0265], [.78, .0150], [.88, .0014]]);
// equal steps of v are equal steps round the skin
const ROUND = (() => { const n = 400, len = [0]; for (let i = 1; i <= n; i++) { const a = (i - .5) / n * Math.PI; len.push(len[i - 1] + Math.hypot(Math.cos(a) * .56, Math.sin(a))); }
  const inv = []; let j = 0; for (let i = 0; i <= n; i++) { const w = i / n * len[n]; while (j < n - 1 && len[j + 1] < w) j++; inv.push(((j + (w - len[j]) / (len[j + 1] - len[j])) / n - .5) * Math.PI); } return inv; })();
const round = v => { const k = clamp(v) * 400, i = Math.min(399, Math.floor(k)); return lerp(ROUND[i], ROUND[i + 1], k - i); };
// a big mouth, tilted up, its corner under the front of the eye
export const MOUTH = { end: .088, hinge: [.104, -.040] }, EYE = { s: .1005, y: .0205, r: .0198 }, JUT = .0135;
export const mouthY = s => .0015 - .40 * s + .5 * s * s;
export function shape(s) {     // half its height and width here, both jaws rounded off
  let a = top(s), b = low(s), w = wide(s); if (s < .016) { const k = Math.sqrt(1 - (1 - s / .016) ** 2), m = mouthY(s); a = m + (a - m) * k; b = m + (b - m) * k; w *= k; }
  return { mid: (a + b) / 2, h: (a - b) / 2, w };
}
// the gill cover's free edge, furthest back a little above the middle, and how proud of the body it stands
export const GILL = .256;
export const gill = v => v > .56 ? GILL - .62 * (v - .56) ** 1.9 : GILL - .56 * (.56 - v) ** 2;
const gillFade = v => smooth(.88, .78, v) * smooth(.02, .10, v);
export function skin(s, v) {   // a point on the left side, z > 0
  const { mid, h, w } = shape(s), a = round(v), c = Math.max(0, Math.cos(a)), sn = Math.sin(a); let up = 0, cheek = 0;
  if (s > .04 && s < .32) { const d = s - gill(v), f = gillFade(v); up = f * (d <= 0 ? .0040 * smooth(-.060, -.002, d) : -.0012 * smooth(.022, 0, d)); cheek = .0030 * Math.exp(-(((s - .165) / .045) ** 2) - ((v - .42) / .2) ** 2) - .0016 * Math.exp(-(((s - .062) / .022) ** 2) - ((v - .60) / .13) ** 2); }
  return [.5 - s, mid + (h + up * .6) * sn, w * Math.pow(c, .90) * (sn < 0 ? 1 + .05 * sn : 1) + cheek + up * Math.sqrt(c)];
}
export function vAt(s, y) { const { mid, h } = shape(s), a = Math.asin(clamp((y - mid) / h, -1, 1)); let lo = 0, hi = 1; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; round(m) < a ? lo = m : hi = m; } return (lo + hi) / 2; }
// the lateral line: high over the pectoral fin, then down in a steep curve to the middle, and straight to the tail
const LINE = curve([[.23, .046], [.27, .0525], [.31, .0535], [.35, .0480], [.39, .0350], [.43, .0190], [.47, .0075], [.52, .0020], [.60, .0005], [.9, 0]]);
export const lineAt = s => vAt(Math.max(s, .23), LINE(Math.max(s, .23)));
// scales since the nose: about 165 along the lateral line, smaller towards the tail
export const cols = s => s < .5 ? s * 230 : 115 + (s - .5) * (230 + 210 * (s - .5));

// clouds that repeat: soft patches, streaks along the fish, fine grains, and coarse ones
const CLOUD = 256;
export function paintSkin() {
  const a = noise(5, 16), b = noise(12, 16), c = noise(21), N = CLOUD, cloud = new Uint8ClampedArray(N * N * 4), to = x => 127.5 + x * 127.5;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, wob = 1.1 * b(x / 16, y / 16);
    cloud[i] = to((a(x / 16, y / 16) + .55 * b(x / 8, y / 8) + .30 * c(x / 4, y / 4)) * .85); cloud[i + 1] = to((a(x / 16 + wob * .5, y / 4 + wob + 32) + .6 * b(x / 8 + wob, y / 4 + wob * 1.7)) * .95); cloud[i + 2] = to(c(x / 4 + 17, y / 4)); cloud[i + 3] = to(a(x / 8, y / 8 + 7) + .4 * wob); }
  return { cloud: dataTexture(new Uint8Array(cloud.buffer), N, N, { wrap: true }), scales: paintScales(), ...paintHead(cloud) };
}
// the head: red, green: which way the skin faces; blue: its shade, 204 being its own colour; alpha: how far it is scaled
export const HEAD_END = .30; const W = 576, H = 480;
export const pre = v => .196 - .10 * (v - .60) ** 2 - .80 * Math.max(0, .40 - v) ** 1.6;      // the cheek plate's edge
function paintHead(cloud) {
  const d = new Uint8Array(W * H * 4), hgt = new Float32Array(W * H), [sin, G, P, F, Q] = Array.from({ length: 5 }, () => new Float32Array(H)), kx = W / HEAD_END, grain = (x, y, c) => cloud[(((y | 0) & 255) * 256 + ((x | 0) & 255)) * 4 + c] / 127.5 - 1;
  for (let y = 0; y < H; y++) { const v = (y + .5) / H; sin[y] = Math.sin(round(v)); G[y] = gill(v); P[y] = pre(v); F[y] = gillFade(v); Q[y] = smooth(.10, .22, v) * smooth(.80, .66, v); }
  const far = (x, y) => Math.sqrt(x * x + y * y), bump = (x, w) => { x = 1 - x * x / (w * w * 4); return x <= 0 ? 0 : x * x * x * x; }, pores = []; for (let i = 0; i < 7; i++) pores.push([.020 + i * .0125, -1]); for (let i = 0; i < 6; i++) pores.push([.036 + i * .020, 1]);
  const column = x => { // a function of its own, so that the browser soon learns to do it fast
    const s = (x + .5) / kx, { mid, h } = shape(s), my = mouthY(s), sc0 = smooth(.085, .135, s), mouthy = smooth(MOUTH.end + .010, MOUTH.end - .004, s), nearEye = Math.abs(s - EYE.s) < .048, porous = pores.filter(p => Math.abs(p[0] - s) < .004);
    for (let y = 0; y < H; y++) {
      const v = (y + .5) / H, hy = h * sin[y] + mid, e = s - G[y], i = y * W + x, c = grain(x * .9, y * .9, 2); let dark = 1 + .05 * grain(x * .23, y * .23, 0) + .025 * c, z = .00005 * c, scaled = e > 0 ? 1 : Math.max(sc0 * .75, smooth(.80, .88, v) * sc0);
      if (e > -.075 && e < .045) { const f = F[y]; // the free edge of the gill cover: a soft rim of skin, and the slit's shadow behind it
        if (e > 0) { const near = Math.exp(-e / .0030) * f; dark *= (1 - .80 * near) * (1 - .26 * f * Math.exp(-e / .012)); scaled *= 1 - near; }
        else { const rim = smooth(-.0100, -.0065, e) * f; dark *= (1 - .22 * rim) * (1 + .20 * bump(e + .0115, .0022) * f); scaled *= 1 - .9 * rim; z += .0006 * bump(e + .0125, .0040) * f;
          // the plates in it: a seam down to the lower one, and faint ribs fanning out over the upper
          if (v > .16 && v < .82) { const seam = bump((v - .335) * .27 - (s - .225) * .62, .0013) * smooth(.198, .208, s) * smooth(-.004, -.012, e); dark *= 1 - .30 * seam; z -= .0005 * seam; if (v > .36 && s > .198) { const rib = Math.cos((hy - .030) / (s - .150) * 30 + .4 * c) * smooth(.198, .215, s) * smooth(-.010, -.022, e); z += .00006 * rib; dark *= 1 + .022 * rib; } } } }
      const p = s - P[y], pf = Q[y]; if (pf > 0 && p > -.040 && p < .022) { // the cheek plate: smooth, no teeth, with a groove behind it and a soft ridge in front
        const groove = bump(p - .0012, .0019) * pf, rim = smooth(-.016, -.002, p) * smooth(.0008, -.0008, p) * pf, inner = bump(p + .0225, .0024) * pf; z += .0009 * rim - .0004 * inner; dark *= (1 - .42 * groove) * (1 + .09 * rim) * (1 - .17 * inner); scaled *= 1 - .8 * groove; }
      if (v < .34 && s > .06 && e < 0) { const t = smooth(.33, .20, v) * smooth(.075, .125, s) * smooth(-.002, -.010, e); if (t > 0) { const w = Math.cos((e + .02 * v) / .0125 * 6.2832); z += .00055 * t * w; dark *= 1 - .14 * t * (.5 - .5 * w); scaled *= 1 - t; } }       // folded skin on its rays under the throat
      if (mouthy) { const w = hy - my, groove = bump(w - lerp(.0085, .0125, s / MOUTH.end), .0015) * smooth(.004, .02, s) * mouthy, under = bump(w + .0120, .0018) * smooth(.008, .03, s) * mouthy; dark *= (1 - .38 * groove) * (1 - .24 * under); z -= .0006 * groove + .0004 * under; dark *= 1 - .6 * bump(w, .0011) * mouthy; }
      if (nearEye) { const o = far(s - EYE.s, hy - EYE.y) / EYE.r; if (o < 2) { dark *= (1 - .55 * bump(o - 1.02, .07)) * (1 + .10 * bump(o - 1.20, .07)) * (1 - .16 * bump(o - 1.40, .08)); z += .0009 * bump(o - 1.17, .10) - .0006 * bump(o - 1.40, .10); scaled *= smooth(1.4, 1.8, o); } }
      if (s > .055 && s < .080 && hy > .019 && hy < .038) for (let n = 0; n < 2; n++) { const o = far((s - (n ? .0725 : .0640)) * .8, hy - (n ? .0305 : .0280)) / (n ? .0021 : .0016); if (o < 3) { dark *= 1 - .85 * smooth(1.2, .6, o); z += .0005 * bump(o - 1.55, .45) - .0010 * smooth(1.1, .3, o); } }
      for (let n = 0; n < porous.length; n++) { const ps = porous[n][0], side = porous[n][1]; const o = far(s - ps, hy - (side < 0 ? mouthY(ps) - .0165 - ps * .10 : EYE.y - .029 - (ps - .1) * .18)) / .00095; if (o < 2.5 && (side < 0 || Math.abs(ps - .06) > .03)) { dark *= 1 - .28 * smooth(1.6, .4, o); z -= .0003 * smooth(1.2, .2, o); } }
      if (s > .06 && v > .84) dark *= 1 - .16 * bump(v - .955 + .3 * (s - .1), .008) * smooth(.06, .09, s) * smooth(.24, .18, s);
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
// a patch of small scales that repeats, sunk in the skin, each over the one behind. red, green: which way it faces; blue: its shade; alpha: a number of its own
export const PATCH = 16;
function paintScales(T = 320) {
  const N = PATCH, id = Float32Array.from({ length: N * N }, (_, i) => (Math.imul(i + 11, 2654435761) >>> 0) / 4294967296), h = new Float32Array(T * T), d = new Uint8Array(T * T * 4);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const cu = (x + .5) / T * N, cv = (y + .5) / T * N, j0 = Math.floor(cv); let bx = 1e9, bd = 0, k = 0, by = 0;
    for (let j = j0; j <= j0 + 1; j++) { const off = (j & 1) * .5, i0 = Math.floor(cu - off); for (let c = i0; c <= i0 + 1; c++) { const n = ((j + N) % N) * N + (c + N) % N, X = c + off + (id[n] - .5) * .10, dx = cu - X, dy = cv - j, e = dx * dx * (dx < 0 ? .35 : .60) + dy * dy * 1.05; if (e < .66 && X < bx) { bx = X; bd = e / .66; k = n; by = dy; } } }
    const rim = smooth(.55, 1, bd), i = y * T + x; h[i] = .30 * (bx > 1e8 ? 0 : cu - bx) - .30 * by * by - .24 * rim * rim; d[i * 4 + 2] = 255 * (.70 - .30 * rim); d[i * 4 + 3] = 255 * id[k]; }
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const i = y * T + x, k = T / N * .30, nx = (h[y * T + (x + T - 1) % T] - h[y * T + (x + 1) % T]) * k, ny = (h[((y + T - 1) % T) * T + x] - h[((y + 1) % T) * T + x]) * k, l = 127.5 / Math.sqrt(nx * nx + ny * ny + 1); d[i * 4] = 127.5 + nx * l; d[i * 4 + 1] = 127.5 + ny * l; }
  const t = dataTexture(d, T, T, { wrap: true }); t.anisotropy = 8; return t;
}
