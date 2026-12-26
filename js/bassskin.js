// A sea bass's outline and its skin: the head's plates and edges, eye, mouth and one patch of scales, painted once and shared by every fish.
// What makes one fish different from another (colour, build, wear) is in bassdetail.js. The fish is 1 long: s runs 0 at the nose to 1 at the
// tail's tips; v runs 0 along the belly to 1 along the back.
import { mulberry, clamp, lerp, smooth } from './strait.js';
import { dataTexture, noise } from './modelkit.js';

export const END = .865;        // where the body stops, inside the tail fin
const S = [0, .008, .02, .05, .1, .15, .2, .27, .35, .45, .55, .65, .72, .78, .82, .88];
const curve = Y => { // a smooth line through the points, never overshooting
  const n = S.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((Y[i + 1] - Y[i]) / (S[i + 1] - S[i]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return s => { let i = 0; while (i < n - 2 && s > S[i + 1]) i++; const h = S[i + 1] - S[i], t = clamp((s - S[i]) / h), a = t * t, b = a * t;
    return Y[i] * (2 * b - 3 * a + 1) + m[i] * h * (b - 2 * a + t) + Y[i + 1] * (3 * a - 2 * b) + m[i + 1] * h * (b - a); };
};
const top = curve([.006, .0165, .0240, .0385, .0590, .0755, .0885, .1010, .1070, .1035, .0905, .072, .058, .0475, .0425, .0415]);
const low = curve([-.0165, -.0250, -.0325, -.0465, -.0630, -.0755, -.0865, -.0990, -.1070, -.1060, -.0930, -.071, -.055, -.0455, -.042, -.0415]);
const wide = curve([.011, .0195, .0250, .0335, .0430, .0500, .055, .0595, .0615, .0575, .0480, .0350, .0255, .0175, .0110, .0012]);
// equal steps of v are equal steps round the skin
const ROUND = (() => { const n = 400, len = [0]; for (let i = 1; i <= n; i++) { const a = (i - .5) / n * Math.PI; len.push(len[i - 1] + Math.hypot(Math.cos(a) * .55, Math.sin(a))); }
  const inv = []; let j = 0; for (let i = 0; i <= n; i++) { const w = i / n * len[n]; while (j < n - 1 && len[j + 1] < w) j++; inv.push(((j + (w - len[j]) / (len[j + 1] - len[j])) / n - .5) * Math.PI); } return inv; })();
const round = v => { const k = clamp(v) * 400, i = Math.min(399, Math.floor(k)); return lerp(ROUND[i], ROUND[i + 1], k - i); };
export const MOUTH = { end: .096, hinge: [.108, -.040] };
export const mouthY = s => -.0045 - .27 * s - 1.0 * s * Math.max(0, s - .03);
export function shape(s) {     // half its height and width here, the snout rounded off on to the lips
  let a = top(s), b = low(s), w = wide(s); if (s < .014) { const k = Math.sqrt(1 - (1 - s / .014) ** 2), m = mouthY(s); a = m + (a - m) * k; b = m + (b - m) * k; w *= k; }
  return { mid: (a + b) / 2, h: (a - b) / 2, w };
}
// the gill cover's free edge, furthest back a little above the middle, and how proud of the body it stands
export const GILL = .264;
export const gill = v => v > .57 ? GILL - .50 * (v - .57) ** 1.9 : GILL - .50 * (.57 - v) ** 2.1;
const gillFade = v => smooth(.90, .80, v) * smooth(.02, .10, v);
const plate = (s, v) => { const d = s - gill(v); return gillFade(v) * (d <= 0 ? .0036 * smooth(-.055, -.003, d) : -.0010 * smooth(.022, 0, d)); };
export function skin(s, v) {   // a point on the left side, z > 0
  const { mid, h, w } = shape(s), a = round(v), c = Math.max(0, Math.cos(a)), sn = Math.sin(a);
  const cheek = .0034 * Math.exp(-(((s - .165) / .045) ** 2)) * Math.exp(-(((v - .45) / .2) ** 2)), up = s > .05 && s < .34 ? plate(s, v) : 0;
  return [.5 - s, mid + (h + up * .6) * sn, w * Math.pow(c, .92) * (1 + .05 * sn * (sn < 0 ? 1 : 0)) + cheek + up * Math.sqrt(c)];
}
export function vAt(s, y) { const { mid, h } = shape(s), a = Math.asin(clamp((y - mid) / h, -1, 1)); let lo = 0, hi = 1; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; round(m) < a ? lo = m : hi = m; } return (lo + hi) / 2; }
export const EYE = { s: .088, y: .0235, r: .0192 };
// scales: how many since the nose, and where (in v) the lateral line runs. There are about 74 along that line, smaller towards head and tail
export const lineAt = s => vAt(Math.max(s, .25), lerp(.050, .002, smooth(.22, .64, s)));
export const COLS = (() => { const gap = s => s < .27 ? lerp(.50, 1, smooth(.20, .275, s)) : .40 + .60 * clamp((shape(s).h - .02) / .082), n = 900, a = [0]; for (let i = 1; i <= n; i++) a.push(a[i - 1] + 1 / gap((i - .5) / n));
  const at = s => { const k = clamp(s) * n, i = Math.min(n - 1, Math.floor(k)); return lerp(a[i], a[i + 1], k - i); }, k = 74 / (at(.82) - at(GILL)); return s => at(s) * k; })();

// where things sit in the picture: the head has half of it, the rest of the body a quarter, the eye and the mouth's lining a strip on the right
export const W = 2048, H = 1024, HEAD_END = .30; const HP = 1024, BP = 1808;
const uOf = s => s < HEAD_END ? s / HEAD_END * HP : HP + (s - HEAD_END) / (END - HEAD_END) * (BP - HP);
export const uvBody = (s, v) => [uOf(s) / W, clamp(v, .002, .998)];
export const EYE_UV = { x: 1816, y: 6, d: 228 }, MOUTH_UV = { x: 1820, y: 260, w: 220, h: 600 }, LIP_UV = { x: 1820, y: 890, w: 220, h: 120 };

// the plate behind the upper lip (maxilla): a paddle, narrow in front, broad and round behind. Its middle and half its breadth at s
export const PLATE = { from: .020, to: .1035 };
export const plateAt = s => { const a = clamp((s - PLATE.from) / (PLATE.to - PLATE.from)), e = Math.max(0, a - .84) / .16; return [mouthY(Math.min(s, .098)) + lerp(.0026, .0034, a), lerp(.0013, .0090, smooth(.05, .92, a)) * Math.sqrt(Math.max(0, 1 - e * e))]; };
const cheekEdge = v => .203 - .16 * (v - .62) ** 2 - .66 * Math.max(0, .42 - v) ** 1.5;
export const PLAIN = 206;       // the grey that leaves the fish's own colour as it is
export function paintSkin() {
  const col = new Uint8Array(W * H * 4), dat = new Uint8Array(W * H * 4), hgt = new Float32Array(W * H);
  const n1 = noise(3), n2 = noise(8), n3 = noise(21), sin = [], G = [], P = [], fadeG = [], preF = [];
  for (let y = 0; y < H; y++) { const v = (y + .5) / H; sin.push(Math.sin(round(v))); G.push(gill(v)); P.push(cheekEdge(v)); fadeG.push(gillFade(v)); preF.push(smooth(.14, .24, v) * smooth(.84, .72, v)); }
  const bump = (x, w) => { x /= w; return x > 3 || x < -3 ? 0 : Math.exp(-x * x); };
  for (let x = 0; x < BP; x++) {
    if (x > HP && (x - HP) % 4) { for (let q = x * 4, n = 0; n < H; n++, q += W * 4) for (let k = 0; k < 4; k++) { col[q + k] = col[q + k - 4]; dat[q + k] = dat[q + k - 4]; } continue; } // nothing fine on the body: every fourth column will do
    const s = x < HP ? (x + .5) / HP * HEAD_END : HEAD_END + (x + .5 - HP) / (BP - HP) * (END - HEAD_END), sh = shape(s), head = s < HEAD_END, tail = smooth(.80, .85, s);
    const kx = x < HP ? HP / HEAD_END : (BP - HP) / (END - HEAD_END), atMouth = s < MOUTH.end + .02, my = mouthY(s), nearEye = Math.abs(s - EYE.s) < .045, crown = smooth(.10, .17, s), tip = smooth(.004, .024, s), [pm, pw] = plateAt(s);
    for (let y = 0; y < H; y++) {
      const v = (y + .5) / H, i = y * W + x, q = i * 4, hy = sh.h * sin[y] + sh.mid, a = n1(s * 36, v * 11), b = n2(s * 150, v * 46);
      let r = 1, g = 1, bl = 1, dark = 1 + (a * .035 + b * .03) * tip, h = 0, rough = .33 + .03 * a, metal = 1, scales = 1;
      if (head) {
        const d = s - G[y], e = s - P[y], f = fadeG[y], pf = preF[y], onCover = d <= 0 ? f : 0;
        // smooth skin on the snout, jaws and round the eye; small scales on the cheek and the gill cover, and over the crown of the head
        const bare = d < 0 || v > .85 ? 1 : 0, c = bare ? n3(s * 420, hy * 420 + 20) : 0, b1 = bare ? n2(s * 130, v * 20 + 20) : 0, cheek = smooth(.115, .135, s) * smooth(.30, .37, v), plateGap = 1 - .75 * bump(e - .004, .010) * pf * (e > -.004 ? 1 : .3);
        scales = bare ? Math.max(cheek * lerp(.46, .60, smooth(-.02, .01, e)) * plateGap * smooth(-.004, -.022, d), crown * smooth(.74, .82, v) * .8) * (1 - .6 * bump(d, .006)) : 1; const smoothSkin = bare * (1 - scales);
        r *= 1 + .03 * smoothSkin; bl *= 1 - .10 * smoothSkin; if (smoothSkin > 0 && v > .55) dark *= 1 - smoothSkin * smooth(.25, .8, n2(s * 520, v * 75 + 30) * .6 + b1 * .6) * smooth(.55, .78, v) * .26 * tip; h += smoothSkin * tip * (.00004 * c + .00005 * b1); rough = lerp(rough, .27 + .05 * b1, smoothSkin); metal *= 1 - .16 * smoothSkin;
        if (d > -.05 && d < .05) { // the free edge of the gill cover: thin skin along it, and the soft shadow it throws on the shoulder
          const skinEdge = smooth(-.0065, -.0035, d) * (d <= 0 ? 1 : 0) * f; dark *= 1 - .20 * skinEdge; rough += .05 * skinEdge; metal *= 1 - .55 * skinEdge; h -= .0004 * skinEdge;
          if (d > 0) { const sh1 = Math.exp(-((d / .0042) ** 2)) * f, sh2 = Math.exp(-d / .013) * f; dark *= (1 - .88 * sh1) * (1 - .30 * sh2); metal *= 1 - .8 * sh1; r *= 1 + .10 * sh1; scales *= 1 - sh1; rough += .2 * sh1; }
        }
        if (bare && v < .36 && s > .07) { // folded skin with its bony rays under the throat
          const t = smooth(.34, .20, v) * smooth(.09, .135, s) * smooth(-.085, -.050, d) * smooth(-.002, -.010, d); if (t > 0) { const w = Math.cos((d + .010 * v) / .0105 * Math.PI * 2); h += .00020 * t * w; dark *= 1 - .07 * t * (1 - w) * .5; r *= 1 + .03 * t; bl *= 1 - .03 * t; metal *= 1 - .5 * t; }
        }
        if (pf > 0 && e > -.05 && e < .03) { // the cheek plate: a raised rim with fine teeth behind, and forward-pointing spines along the lower edge
          const lower = smooth(.42, .36, v), saw = lower * .0034 * smooth(.42, .02, Math.abs(((v * 21) % 1) - .5)) + (1 - lower) * .0011 * Math.abs(((v * 120) % 1) * 2 - 1), t = e - saw;
          const rim = smooth(-.012, -.001, e) * smooth(.0003, -.0003, t); h += .0007 * rim * pf; dark *= 1 + .10 * rim * pf; metal *= 1 - .25 * rim * pf; dark *= 1 - (.52 * Math.exp(-Math.max(0, t) / .0030) * (t >= 0 ? 1 : 0)) * pf;
          const inner = bump(e + .0165, .0016) * pf; dark *= 1 - .20 * inner; h -= .00034 * inner;
        }
        if (d < 0 && d > -.075 && v > .26 && v < .84) { // the gill cover: seam to the lower plate, faint grooves, two flat spines, the smoky blotch
          const seam = bump((v - .40) * .27 - (s - .235) * .55, .0014) * smooth(.205, .215, s) * smooth(0, -.006, d); dark *= 1 - .24 * seam; h -= .0004 * seam; const bone = smooth(.215, .235, s) * smooth(-.003, -.012, d); r *= 1 + .03 * bone; bl *= 1 - .05 * bone;
          if (s > GILL - .028) for (let n = 0; n < 2; n++) { const y0 = n ? .0050 : .0225, len = n ? .017 : .021, t = (s - (GILL - .006)) / len, wd = .0032 * clamp(-t * 1.6) + .0012, w = (hy - y0 + (s - GILL) * .22) / wd; if (t > -1 && t < .1) { const on = Math.exp(-w * w * w * w) * smooth(-1, -.55, t); h += .00040 * on; dark *= 1 + .26 * on; scales *= 1 - .8 * on; dark *= 1 - .10 * bump(Math.abs(w) - 1.25, .4) * smooth(-.9, -.4, t); } }
          const sx = (s - .246) / .0165, sy = (hy - .0225) / .0155, sm = smooth(.05, .92, Math.exp(-(sx * sx + sy * sy)) * (1 + .40 * b + .3 * a)); dark *= 1 - .66 * sm; metal *= 1 - .6 * sm;
        }
        if (atMouth) { // the lips' flesh, the groove above them and the line along the lower jaw
          const w = hy - my, lip = bump(w, .0042) * smooth(MOUTH.end + .006, MOUTH.end - .004, s); r *= 1 + .05 * lip; bl *= 1 - .03 * lip; metal *= 1 - .7 * lip; h += .0004 * lip;
          const pore = bump(w + .0135, .0017) * smooth(.012, .03, s); h -= .0004 * pore; dark *= 1 - .13 * pore; const past = Math.max(0, s - PLATE.to), out = Math.hypot(Math.max(0, Math.abs(hy - pm) - pw), past), over = hy > pm - pw ? smooth(.018, .034, s) : 0;
          if (out > 0) { const gr = Math.exp(-out / .0016) * over; dark *= 1 - .55 * gr; metal *= 1 - .5 * gr; h -= .0004 * gr; } else if (s > PLATE.from) { const k = Math.abs(hy - pm) / pw; r *= 1.015; bl *= .955; metal *= .75; dark *= 1.05 - .10 * smooth(.75, 1, k) - .05 * Math.abs(c); h -= .0003 * bump((hy - pm) / pw - .25, .16); }
          dark *= 1 - .45 * bump(w, .0009) * smooth(MOUTH.end + .003, MOUTH.end - .002, s);
        }
        if (nearEye) { const o = Math.hypot(s - EYE.s, hy - EYE.y) / EYE.r, rim = bump(o - 1.03, .075); dark *= 1 - .66 * rim; metal *= 1 - .7 * rim; h += .0006 * bump(o - 1.17, .10) - .0003 * bump(o - 1.42, .14); dark *= 1 - .07 * bump(o - 1.40, .12); scales *= smooth(1.2, 1.7, o); }
        if (s > .04 && s < .064 && hy > .02 && hy < .036) for (let n = 0; n < 2; n++) { const ns = n ? .0555 : .0465, ny = n ? .0292 : .0270, sz = n ? .0021 : .0015, o = Math.hypot((s - ns) * .75, hy - ny) / sz; if (o < 3) { dark *= 1 - .82 * smooth(1.15, .6, o); metal *= smooth(.6, 1.6, o); h += .00022 * bump(o - 1.5, .45) * (s < ns ? 1.6 : .5) - .0010 * smooth(1.1, .3, o); } }
        const bone = bump(hy - (EYE.y - EYE.r * 1.62 - (s - .1) * .10), .0011) * smooth(.05, .065, s) * smooth(.16, .14, s); dark *= 1 - .09 * bone; h -= .00022 * bone;
        if (v > .8 && s < .16) { h += .0002 * tip * smooth(.80, .88, v) * n1(s * 90, v * 30); dark *= 1 - .10 * bump(v - .93, .012) * smooth(.04, .07, s); }
      }
      if (tail > 0) { metal *= 1 - .75 * tail; rough = lerp(rough, .40, tail); scales *= 1 - .55 * tail; dark *= 1 - .12 * tail; }
      const l = PLAIN * dark; col[q] = clamp(l * r, 0, 255); col[q + 1] = clamp(l * g, 0, 255); col[q + 2] = clamp(l * bl, 0, 255); col[q + 3] = clamp(scales) * 255;
      dat[q + 2] = clamp(rough + b * .02, .08, 1) * 255; dat[q + 3] = clamp(metal) * 255; hgt[i] = h * kx;
    }
    if (head) { // slopes, true to the size of the fish
      const ky = H / (Math.PI * Math.sqrt((sh.h ** 2 + sh.w ** 2) / 2)) / kx; if (x > 1) for (let y = 1; y < H - 1; y++) { const i = y * W + x - 1; let nx = (hgt[i - 1] - hgt[i + 1]) * .8, ny = (hgt[i - W] - hgt[i + W]) * .8 * ky; const l = 127.5 / Math.sqrt(nx * nx + ny * ny + 1); dat[i * 4] = 127.5 + nx * l; dat[i * 4 + 1] = 127.5 + ny * l; }
    } else for (let y = 0; y < H; y++) { const q = (y * W + x) * 4; dat[q] = dat[q + 1] = 127; if (x === HP) dat[q - 4] = dat[q - 3] = 127; }
  }
  const E = EYE_UV, M = MOUTH_UV, L = LIP_UV, mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  for (let y = 0; y < H; y++) for (let x = BP; x < W; x++) {
    const q = (y * W + x) * 4; let p, rough = .3, metal = 0;
    if (y < E.y + E.d + 10) { // the eye: a round black pupil just drawn out in front, a thin gold ring, a silver iris shaded over from above
      const ex = (x + .5 - E.x) / E.d * 2 - 1, ey = (y + .5 - E.y) / E.d * 2 - 1, rr = Math.hypot(ex, ey), an = Math.atan2(ey, ex), pr = .53 + .05 * Math.max(0, -Math.cos(an)) ** 10;
      const streak = .5 + .5 * n1(an * 9 + 50, rr * 2.4), fleck = n2(ex * 9 + 30, ey * 9 + 30), fine = n3(an * 30 + 70, rr * 9), gold = smooth(pr + .13, pr + .02, rr);
      p = mix([146, 148, 136], [58, 64, 62], smooth(-.05, .70, ey + fleck * .22)); p = mix(p, [186, 185, 172], .45 * streak * smooth(.4, -.5, ey)); p = mix(p, [150, 134, 90], .40 * smooth(.1, .8, fleck)); p = p.map(v => v * (1 + .10 * fine));
      p = mix(p, [196, 164, 92], .75 * gold); metal = rr > pr && rr < .90 ? .45 : 0; p = mix(p, [3, 4, 6], smooth(pr + .016, pr - .016, rr)); p = mix(p, [18, 21, 22], smooth(.80, .93, rr)); rough = .48;
    } else if (y < L.y - 12) { const t = clamp((y - M.y) / M.h), k = 1 - .97 * smooth(.20, .88, t), f = 1 + .07 * n2(x * .1, y * .1); p = mix([206, 200, 188], [214 * k * f, 184 * k ** 1.6 * f, 170 * k ** 1.6 * f], smooth(.10, .42, t)); rough = lerp(.38, .85, smooth(.3, .8, t)); }
    else { const f = 1 + .05 * n2(x * .09, y * .05); p = mix([184 * f, 179 * f, 163 * f], [146 * f, 144 * f, 128 * f], smooth(L.y, L.y + L.h, y)); rough = .28; metal = .1; }
    col[q] = clamp(p[0], 0, 255); col[q + 1] = clamp(p[1], 0, 255); col[q + 2] = clamp(p[2], 0, 255); col[q + 3] = 0; dat[q] = dat[q + 1] = 127; dat[q + 2] = rough * 255; dat[q + 3] = metal * 255;
  }
  const o = { map: dataTexture(col, W, H, { srgb: true }), data: dataTexture(dat, W, H), scales: paintScales() }; o.map.anisotropy = 8; return o;
}
// a patch of 20 by 20 scales that repeats, each overlapping the one behind it. red, green: which way it faces; blue: its shade; alpha: a number of its own
export const PATCH = 20;
function paintScales(T = 1024) {
  const r = mulberry(5), N = PATCH, id = Float32Array.from({ length: N * N }, r), jx = id.map(() => r() - .5), jy = id.map(() => r() - .5), h = new Float32Array(T * T), d = new Uint8Array(T * T * 4), fine = noise(31, 128);
  for (let y = 0; y < T; y++) { const cv = (y + .5) / T * N, j0 = Math.round(cv);
    for (let x = 0; x < T; x++) {
      const cu = (x + .5) / T * N; let bx = 1e9, bd = 0, k = 0, by = 0;
      for (let j = j0 - 1; j <= j0 + 1; j++) { const off = (j & 1) * .5, row = ((j + N) % N) * N, i0 = Math.floor(cu - off); for (let c = i0 - 1; c <= i0 + 1; c++) {
        const n = row + (c + N) % N, X = c + off + jx[n] * .12, dx = cu - X; if (X >= bx) continue; const dy = cv - j - jy[n] * .10, e = (dx < 0 ? dx * dx * .3 : dx * dx * .62) + dy * dy * 1.0 + Math.abs(dx * dy) * .34; if (e < .66) { bx = X; bd = e / .66; k = n; by = dy; } } }
      const dx = cu - bx, rim = smooth(.64, .98, bd), i = y * T + x, q = i * 4, rays = Math.cos(Math.atan2(by, dx + .45) * 34) * smooth(.25, .8, bd), g = fine(x * .125, y * .125);
      h[i] = .36 * dx - .34 * by * by - .30 * rim * rim + .010 * rays + .010 * g; d[q + 2] = 255 * clamp(.72 - .52 * rim + .16 * smooth(.35, .75, bd) * (1 - rim) + .05 * rays + .05 * g); d[q + 3] = 255 * id[k];
    } }
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const i = y * T + x, k = T / N * .30, nx = (h[y * T + (x + T - 1) % T] - h[y * T + (x + 1) % T]) * k, ny = (h[((y + T - 1) % T) * T + x] - h[((y + 1) % T) * T + x]) * k, l = 127.5 / Math.sqrt(nx * nx + ny * ny + 1); d[i * 4] = 127.5 + nx * l; d[i * 4 + 1] = 127.5 + ny * l; }
  const t = dataTexture(d, T, T, { wrap: true }); t.anisotropy = 8; return t;
}
