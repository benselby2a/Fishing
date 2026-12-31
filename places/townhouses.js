// The rest of the town: houses built on the plots of the real map, each in one of a dozen ways, so that no two next to each other match, and a long plot is a row of several.
import { frame, slab } from './houses.js';
import { local, rise } from './lymington.js';
import { CLAY, SLATE, WHITE, bow, clear, dormer, front, house, pane, stack, thick } from './quayhouses.js';

// a plot off the map: the side of it that faces you, and how deep it goes behind; turn: the other side
export function plot([e, n, l, w, a], turn) { const c = Math.cos(a), s = Math.sin(a), P = (u, v) => [e + c * u - s * v, n + s * u + c * v], y = Math.max(1.35, rise(...local(e, n))), sides = [[P(-l, w), P(l, w), 2 * w], [P(l, -w), P(-l, -w), 2 * w], [P(l, w), P(l, -w), 2 * l], [P(-l, -w), P(-l, w), 2 * l]].map(([p, q, D]) => { const m = local((p[0] + q[0]) / 2, (p[1] + q[1]) / 2), o = local(e, n), h = [m[0] - o[0], m[1] - o[1]], k = Math.hypot(...h); return { p, q, D, on: -(h[0] * m[0] + h[1] * m[1]) / k / Math.hypot(...m) }; }).sort((x, z) => z.on - x.on), S = sides[turn ? 1 : 0];
  const [x0, z0] = local(...S.p), [x1, z1] = local(...S.q), left = Math.atan2(-x0, z0) < Math.atan2(-x1, z1); return [left ? front(S.p, S.q, y) : front(S.q, S.p, y), S.D, S.on]; }
export const sashes = (M, F, far, xs, hs, w, t, o = {}) => hs.forEach((h, j) => xs.forEach((x, i) => pane(M, F, far, x, h, w, t, { rail: 1, sill: 1, ...o, on: (i * 5 + j * 3 + xs.length) % 4 === 1 ? .85 : 0 })));
export const door = (M, F, far, x, col, porch) => { slab(M.plain, F, x - .75, x + .75, 0, 2.5, 0, .06 + clear(far), WHITE); slab(M.plain, F, x - .5, x + .5, 0, 2.1, 0, .06 + 2 * clear(far), col); if (porch) { slab(M.plain, F, x - 1.1, x + 1.1, 2.5, 2.5 + thick(far, .2), 0, 1.2, porch); for (const k of [-1, 1]) slab(M.plain, F, x + k * .95 - thick(far, .14) / 2, x + k * .95 + thick(far, .14) / 2, 0, 2.5, 1.02, 1.02 + thick(far, .14), porch); } };


const RED = [.33, .125, .075], ORANGE = [.40, .17, .09], DARK = [.22, .09, .06], BAND = [.70, .66, .54];
// wall, brick or not, how high to the eaves and how much roof on that, its shape, its tiles, how its windows go (g ground, u upper: width and height), and what else it has
const KINDS = [
  { wall: RED, brick: 1, h: 5.4, up: 3.2, g: [1.2, 1.5], u: [1, 1.4], head: BAND, door: [.05, .12, .09] }, { wall: [.75, .74, .70], h: 5, up: 3, g: [1.7, 1.3], u: [1.2, 1.3], tile: CLAY, door: [.10, .16, .24] },
  { wall: ORANGE, brick: 1, h: 7.6, up: 2.2, kind: 'parapet', g: [1, 1.8], u: [1, 1.6], floors: 3, door: [.04, .04, .045] }, { wall: [.66, .58, .38], h: 5.3, up: 3.1, g: [1.1, 1.6], u: [1.1, 1.4], bow: 1, door: [.20, .05, .04] },
  { wall: [.45, .52, .55], h: 4.8, up: 3.4, g: [1.3, 1.3], u: [1.3, 1.2], dormer: 1, door: WHITE }, { wall: DARK, brick: 1, h: 5.6, up: 3, kind: 'hip', g: [1.5, 1.5], u: [1.5, 1.3], tile: CLAY, porch: 1, door: [.45, .32, .10] },
  { wall: [.72, .62, .52], h: 7.7, up: 2.6, g: [1.1, 1.6], u: [1, 1.4], floors: 3, door: [.12, .14, .16] }, { wall: [.76, .75, .73], h: 5.2, up: 3.4, kind: 'front', g: [1.9, 1.4], u: [1.4, 1.3], edge: .35, door: [.30, .06, .05] },
  { wall: ORANGE, brick: 1, h: 5, up: 3.6, g: [1.4, 1.4], u: [1.2, 1.2], hung: [.47, .20, .11], tile: CLAY, porch: 1, door: [.08, .10, .16] },
];
function build(M, P, D, K, mirror) { const { far } = P, tall = K.floors || 2; house(M, P, D, { wall: K.wall, brick: K.brick, h: K.h, H: K.h + K.up, kind: K.kind, tile: K.tile || SLATE, edge: K.edge, more: (F, W) => {
  const bays = Math.max(1, Math.min(4, Math.round(W / 3))), xs = Array.from({ length: bays }, (_, i) => W * (i + .5) / bays), at = mirror ? bays - 1 : bays > 2 ? 1 : 0, step = (K.h - .3) / tall; if (K.hung) slab(M.plain, F, 0, W, step + .3, K.h - .05, 0, .1, K.hung);
  for (let k = 1; k < tall; k++) sashes(M, F, far, xs, [step * k + .75], K.u[0], K.u[1], { d: K.hung ? .1 : 0, head: K.head, n: K.u[0] > 1.2 ? 2 : 1 }); const low = xs.filter((_, i) => bays === 1 || i !== at); if (K.bow && low.length) bow(M, F, far, low.at(-1), .95, 2.4, 1.5, { on: .8 }); sashes(M, F, far, K.bow ? low.slice(0, -1) : low, [.8], K.g[0], K.g[1], { head: K.head, n: K.g[0] > 1.2 ? 2 : 1 }); if (bays > 1) door(M, F, far, xs[at], K.door, K.porch && WHITE); if (K.dormer) for (const x of xs.length > 2 ? [xs[0], xs.at(-1)] : [W / 2]) dormer(M, F, far, x, K.h + .5, -1, { on: x > W / 2 ? .8 : 0 }); } });
  if (K.kind !== 'front' || D > 8) stack(M, P.F, far, mirror ? .7 : P.W - .7, -D / 2, K.h + K.up - 1.2, K.h + K.up + 1.5, { w: 1.1, pots: 2 + (tall > 2), col: K.brick ? K.wall : RED }); }
// the end or the side of a house, where that shows too: fewer windows, not in line
function side(M, { F, W, far }, K, i) { const tall = K.floors || 2, step = (K.h - .3) / tall, xs = W > 9 ? [W * .22, W * .6] : [W * (i % 2 ? .35 : .62)]; for (let k = 0; k < tall; k++) sashes(M, F, far, k ? xs : xs.slice(0, 1), [step * k + .75], K.u[0], K.u[1], { head: K.head }); }
// every plot in the list, long ones as rows; they are taken in order round you, so that each gets a different kind from the last
export function townHouses(M, homes) { let i = 0; const list = homes.map(h => { const [x, z] = local(h[0], h[1]); return [Math.atan2(x, z), h]; }).sort((a, b) => a[0] - b[0]); for (const [, h] of list) { const [P, D] = plot(h), many = P.W > 13 ? Math.round(P.W / 7) : 1, W = P.W / many; for (let k = 0; k < many; k++, i++) build(M, { F: frame(P.F.at(W * k, 0, 0), P.F.t, P.F.m), W, far: P.far }, D, KINDS[i * 4 % KINDS.length], i % 2); const [E, , on] = plot(h, 1); if (on > .2 && E.W > 3) side(M, E, KINDS[(i - 1) * 4 % KINDS.length], i); } }
