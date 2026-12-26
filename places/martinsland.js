// How the land lies at St Martin's Point, for the drawing only: the real head from height data (EU-DEM, by OpenTopoData), the point itself from photographs.
// You look north-west from the boat, so -z is north-west and +x north-east. at(E, N): metres east and north of the lighthouse, in the game's own x and z.
import { MID, OFF, ROCKS, SWIM } from './martins.js'; import { VIEWS } from './martinsswims.js';
import { fbm, noise } from '../js/air.js';
import { clamp, lerp, smooth } from '../js/strait.js';
export const LIGHT = { x: 18, z: 9 }, R2 = Math.SQRT1_2;
const fixed = (E, N) => [LIGHT.x + (E + N) * R2, LIGHT.z - (N - E) * R2], real = (x, z) => { const a = x - LIGHT.x, b = LIGHT.z - z; return [(a - b) * R2, (a + b) * R2]; };
// The land is laid out about the lighthouse as it is seen from the first swim. At the others (martinsswims.js) the boat is still at MID, OFF and still faces -z, and the land is turned about her instead
export const view = () => VIEWS[SWIM]; const turn = v => [Math.sin(v.face / 57.2958), Math.cos(v.face / 57.2958)];
export const at = (E, N) => { const v = view(); if (!v) return fixed(E, N); const [s, c] = turn(v), e = E - v.at[0], n = N - v.at[1]; return [MID + e * c - n * s, OFF - e * s - n * c]; };
const laid = (x, z) => { const v = view(); if (!v) return [x, z]; const [s, c] = turn(v), r = x - MID, f = OFF - z; return fixed(v.at[0] + f * s + r * c, v.at[1] + f * c - r * s); };       // from the game's x and z to those
// half the height in metres, one letter for each 67 m by 68 m, from the south up and west to east
const A = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', E0 = -1428, N0 = -582.7, DE = 67.24, DN = 68.43;
const H = `00000000000000000000000000000 00000000000000000000000000000 00000002022000000000000000000 00000000020000000000000000000 00000000000020000000000000000 00000000049854220000000000000 000000002adlibd00000000000000 0000000008ozCrgb6000000000000
 000000000arDHDzyp900000000000 000000000blzIIEGzm60000000000 0000000028fxFJGHEk00000000000 0000000002hsILJIJzg2000000000 0000000000awGFIJHFzme00000000 00000000007myEIJHGAka00000000 00000000024huFKKGFyh200000000 20002200007irEKLIEwd200000000
 3000303d49ftyIKKHEAh200000000 93079djrAvBDGHKIFBrb200000000 leaewzACGHFGGFGIEwi2000000000 FDrCEEFDGIHGGFBunj40000000000 LFBEIIFGGIGIGEzuia00000000000 HCyGIJJMMLLLIFCxm820000000000 GyEIHOMKMLLLJIzqj200000000000 JGEGFLKGGIIHFCAp9000000000000
 MMJJMNJHGFFFBzzi4000000000000 NNLLLLMMGFEGGByh0000000000000 PNLNHJLMKIFFDAse0000000000000`.split(/\s+/).map(r => [...r].map(c => A.indexOf(c) * 2)), NX = 29, NY = H.length;
const cub = (a, b, c, d, t) => b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
function head(x, z) {
  const [E, N] = real(x, z), u = (E - E0) / DE + (noise(x * .012, 3, z * .012) - .5) * .5, v = (N - N0) / DN + (noise(x * .012, 8, z * .012) - .5) * .5; if (u < 1 || v < 1 || u > NX - 3 || v > NY - 3) return -8;
  const i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, row = k => { const r = H[k]; return cub(r[i - 1], r[i], r[i + 1], r[i + 2], f); }; const h = cub(row(j - 1), row(j), row(j + 1), row(j + 2), g);
  const y = h - 5 + (fbm(x * .02, 2, z * .02, 4) - .5) * 9 * smooth(1, 12, h); if (y < 0) return Math.max(-8, y * 1.6);
  // sheer for the first ten metres or so, then a slope with buttresses of rock standing out of it
  const gully = Math.abs(fbm(x * .021, 9, z * .021, 4) - .5) * 2;
  return y - 26 * smooth(.10, .5, gully) * smooth(0, 16, y) * (1 - smooth(45, 78, y)) + 11 * smooth(0, 6, y) * (1 - smooth(60, 85, y)) * (.6 + .8 * fbm(x * .035, 6, z * .035, 3)) + 3.4 * Math.max(0, fbm(x * .05, 4, z * .05, 4) - .5) * smooth(4, 14, y) * 4;
}
// the point: its spine from the rocks awash at the seaward end to the neck. [x, z, height, half its width, how much of it is grass]
const SPINE = [[1, 20, .9, 3.5, 0], [8, 14.5, 5, 4.5, 0], [11.2, 11.6, 13.6, 4.8, 0], [14.6, 9.8, 14.2, 5.2, 0], [19.4, 8.6, 11.4, 6.4, 0], [30, -2, 9.8, 6.4, 0], [43, -16, 7.6, 7, 0], [53, -28, 3.6, 5.6, 0], [60, -40, 12, 10, .15], [63, -66, 27, 14, .7], [69, -92, 22, 20, 1], [76, -125, 18, 29, 1], [80, -165, 21, 42, 1], [70, -215, 36, 60, 1]];
// rocks awash and reefs that show, off either side: x, z, how wide, how high
const SEEN = [[4.7, 36.7, 2.5, 1.5], [29, 44.4, 2.2, 1.1], [-9, 3, 2.6, 1.3], [2, -21, 5.2, 3.2], [13, -36, 3.2, 1.8], [22, -57, 8.5, 5.2], [6, -62, 4.6, 2.6], [38, 10, 2.4, 1.1], [47, 2, 1.7, .6], [92, -52, 8.5, 4.2], [104, -66, 10, 5.4], [84, -34, 3, 1.2], [-24, -30, 3.4, 1.6], [-20, 12, 1.4, .4],
  // reefs breaking the surface towards the boat, all but ROCKS a little further off than you can cast (tests/reef.test.mjs)
  [-9, 27, 2.6, 1.1], [-13, 24, 1.7, .6], [-23, 40, 3.6, 2.1], [-27, 46, 2, .7], [2, 23, 1.3, .35], [36, 26, 3, 1.5], [45, 38, 1.8, .5], [58, 38, 4.6, 2.8], [52, 52, 1.7, .5]];
export const strays = () => view() ? [...ROCKS, ...view().strays] : SEEN;
// the nearest of the spine: how far off, by its own width there, and which side (+ the north-east one, which is grassy)
function spine(x, z) {
  let best = 9, h = 0, w = 1, green = 0, side = 0;
  for (let i = 0; i < SPINE.length - 1; i++) { const a = SPINE[i], b = SPINE[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)), px = x - a[0] - dx * t, pz = z - a[1] - dz * t, q = lerp(a[3], b[3], t), s = px * -dz + pz * dx > 0 ? 1 : -1, d = Math.hypot(px, pz) / (q * (s > 0 ? 1.35 : 1)); if (d < best) { best = d; h = lerp(a[2], b[2], t); w = q; green = lerp(a[4], b[4], t); side = s; } }
  return { d: best, h, w, green, side };
}
// metres from the water's edge, near enough for foam and shallows: + in the water
export function off(x, z) { if (view()) { const y = land(x, z, false)[0]; let d = y > -7.9 ? Math.max(0, -y * .8) : 99; for (const [a, c, q] of strays()) d = Math.min(d, Math.hypot(x - a, (z - c) * 1.15) - q); return d; } const s = spine(x, z); let d = (s.d - 1.25) * s.w; for (const [a, c, q] of SEEN) d = Math.min(d, Math.hypot(x - a, (z - c) * 1.15) - q); return d; }
// near: with the rocks about the boat too. Gives the height, and how green it is
export function land(x, z, near = true) {
  const v = view(); if (!v) return lie(x, z, SEEN); const [X, Z] = laid(x, z), d = Math.hypot(x - MID, z - OFF), l = lie(X, Z, SEEN, v, 1 - smooth(110, 300, d)); if (!near) return l;
  const y = lie(x, z, strays(), null, 1, true); return y[0] > l[0] ? y : l;
}
const teeth = v => v.points ||= v.teeth.map(([E, N, q, h]) => [...fixed(E, N), q, h]);
// gneiss breaks along its joints, into blocks and slabs: every point takes after the middle of the block it is in, so that the land goes up in steps and edges and not in folds. size: metres across; k: how much
const chance = (i, j, n) => { const v = Math.sin(i * 127.1 + j * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v); };
function block(x, z, size, k) {
  const c = .86, s = .51, u = (x * c + z * s) / (size * 1.6), w = (z * c - x * s) / size, i = Math.floor(u), j = Math.floor(w); let best = 9, U = u, V = w;
  for (let a = i - 1; a < i + 2; a++) for (let b = j - 1; b < j + 2; b++) { const p = a + .15 + .7 * chance(a, b, 1), q = b + .15 + .7 * chance(a, b, 2), d = Math.max(Math.abs(p - u), Math.abs(q - w)) + .35 * Math.min(Math.abs(p - u), Math.abs(q - w)); if (d < best) { best = d; U = p; V = q; } }
  const e = (U - u) * size * 1.6 * k, f = (V - w) * size * k; return [x + e * c - f * s, z + e * s + f * c];
}
// v: the swim, if not the first. fine: how much of the breaking up into beds and blocks is wanted. only: nothing but the rocks
function lie(x0, z0, rocks, v, fine = 1, only) {
  const firm = only ? 1 : smooth(3, 7, Math.hypot(x0 - 20.6, z0 - 8.2)), [x1, z1] = block(x0, z0, only ? 1.2 : 3.6, .5 * firm), [x2, z2] = block(x1 + 40, z1 + 9, only ? .5 : 1.5, .5 * firm), x = x2 - 40, z = z2 - 9;
  const s = only ? { d: 9, h: 0, w: 1, green: 0, side: 0 } : spine(x, z), rough = fbm(x * .16 + 5, 2, z * .16, 4) - .5, rib = Math.abs(fbm(x * .23 + z * .11, 7, z * .19 - x * .06, 4) - .5) * 2, hut = only ? 0 : 1 - smooth(2.6, 5, Math.hypot(x - 20.6, z - 8.2)), big = v ? Math.min(1, 9 / s.w) : 1, d = s.d + (rough * .9 + (rib - .22) * .8) * (1 - .8 * hut) * big, top = s.h * (1 + (rough * .34 - rib * .26) * (1 - hut) * big);
  let y = d < 1.35 ? top * (1 - smooth(s.side > 0 ? .1 : .32, 1.35, d) ** (s.side > 0 ? .85 : .72)) : -6 * smooth(1.35, 2.2, d);
  for (const [a, c, q, h] of rocks) { const e = Math.max(0, Math.hypot(x - a, (z - c) * 1.15) / q + rough * .7); if (e < 1.7) y = Math.max(y, e < 1 ? h * (1 - e ** 2.4) : -6 * smooth(1, 1.7, e)); }
  let turf = 0; if (v?.teeth) for (const [a, c, q, h] of teeth(v)) { const e = Math.max(0, Math.hypot(x - a, z - c) / q + (rough * .9 + (rib - .22) * .8) * Math.min(1, 7 / q)); if (e < 2.2) { const k = e < 1.35 ? h * (1 + rough * .34 - rib * .26) * (1 - smooth(.04, 1.35, e) ** .8) : -6 * smooth(1.35, 2.2, e); if (k > y) { y = k; turf = .5 * smooth(12, 22, k); } } }
  // and no two blocks have weathered alike: some stand up as teeth, some have gone
  if (y > 1) { const a = block(x0, z0, only ? 1.2 : 3.6, 1), n = fbm(a[0] * .9, 3, a[1] * .9, 2) - .5, up = Math.abs(fbm(x0 * .30, 11, z0 * .30, 3) - .5) * 2; y += firm * (only ? .35 : s.d < 2 && x0 > 24 && z0 > -60 ? .3 : 1) * Math.min(1, (y - 1) / 5) * Math.min(1, y / 14) * (n * 7 + (.22 - up) * 9); y = Math.max(.6, y); }
  const far = !only && (v || z < -120 || x < -60 || x > 130) ? head(x, z) : -8; const green = far > y ? smooth(8, 20, far + (fbm(x * .024, 1, z * .024, 4) - .5) * 46) : turf || (v && s.w > 12 ? s.green * smooth(8, 18, y + (fbm(x * .04, 1, z * .04, 4) - .5) * 30) : 0) || s.green * smooth(-.25, .35, s.side * d) * smooth(3, 8, y); y = Math.max(y, far);
  if (y < -5) return [y, 0];
  // beds of dark gneiss standing nearly on end, broken into blocks: less of it under the grass
  const k = smooth(-3, .6, y) * (1 - .75 * green * smooth(6, 14, y)) * (far > 0 && y === far ? .8 : 1), T = 1.7, tilt = x * .85 + z * .42, q = (y + tilt + 1.6 * noise(x * .32, 4, z * .32)) / T, f = Math.floor(q), lift = (f + smooth(.55, .95, q - f)) * T - tilt - .5 - 1.6 * noise(x * .32, 4, z * .32) + .5; 
  if (v || only) { const f = k * fine * (1 - hut) * (y === far ? .45 : lerp(.3, 1, smooth(-125, -70, z))); y = lerp(y, lift, .72 * f) + ((fbm(x * .55, 6, z * .55, 4) - .5) * 1.9 + (fbm(x * 1.6, 3, z * 1.6, 3) - .5) * .8) * f; } else if (z > -230) y = lerp(y, lift, .72 * k * (1 - hut)) + ((fbm(x * .55, 6, z * .55, 4) - .5) * 1.9 + (fbm(x * 1.6, 3, z * 1.6, 3) - .5) * .8) * k * (1 - hut); if (hut) y = lerp(y, 11.1, hut); return [y, green];
}
export const height = (x, z) => land(x, z)[0];
