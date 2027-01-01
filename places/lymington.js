// Lymington harbour: how it lies, from the real map (lymingtonmap.js). You stand at the end of the Town Quay pontoon and look back at the quay. No three.js.
// The map is in metres east and north of Town Quay; the game's x and z are turned so that +z is the way you look and +x is to your left.
import { clamp, lerp, smooth } from '../js/strait.js';
import { HOMES, PIERS, RAIL, SPAN, WATER } from './lymingtonmap.js';

// stand: where you are on the map; way: which way you look, degrees from north; deck: how high you stand
const SWIMS = { quay: { stand: [17.2, 31.6], way: 303, deck: .52 }, outlet: { stand: [-43.9, 484.6], way: 180, deck: .9 }, bath: { stand: [525.4, -452.5], way: 92, deck: .52 } };
let STAND, S, C; export let SWIM, DECK, BANK, PONTOONS, RAILWAY; const again = [];
export const local = (e, n) => [-((e - STAND[0]) * C - (n - STAND[1]) * S), (e - STAND[0]) * S + (n - STAND[1]) * C], onMap = (x, z) => [STAND[0] - x * C + z * S, STAND[1] + x * S + z * C], turned = (de, dn) => [-(de * C - dn * S), de * S + dn * C];
export function setSwim(id) { SWIM = SWIMS[id] ? id : 'quay'; const w = SWIMS[SWIM]; STAND = w.stand; DECK = w.deck; S = Math.sin(w.way / 57.2958); C = Math.cos(w.way / 57.2958); BANK = WATER.map(p => local(...p)); PONTOONS = PIERS.map(l => l.map(p => local(...p))); RAILWAY = RAIL.map(p => local(...p)); for (const f of again) f(); }
export const EYE = 1.62, QUAY = 1.35, YOU = { x: 0, z: 0, yaw: Math.PI }, TIMES = ['dawn', 'midday', 'evening'], LOOK = [Math.PI, -.10];
export { HOMES, SPAN };
// metres from the nearest bank; less than nothing ashore
export function shore(x, z) { let d = 1e9, wet = false; for (let i = 0, j = BANK.length - 1; i < BANK.length; j = i++) { const [ax, az] = BANK[j], [bx, bz] = BANK[i], ux = bx - ax, uz = bz - az; if ((az > z) !== (bz > z) && x < ax + (z - az) / uz * ux) wet = !wet; if (!i) continue; const k = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1)), px = x - ax - ux * k, pz = z - az - uz * k; d = Math.min(d, px * px + pz * pz); } d = Math.sqrt(d); return wet ? d : -d; }
export const depth = (x, z) => { const s = shore(x, z); return s <= 0 ? .25 * s : .5 + 2.6 * (1 - Math.exp(-s / 9)); };
// how high the town stands: EU-DEM heights, smoothed
const E1 = [-400, -300, -200, -140, -90, -50, 120, 250, 400, 600], N1 = [-50, 40, 130, 250, 400], H1 = [[22, 21, 16, 11.8, 8.2, 3, 1.2, 1, 1, 3.7], [21.7, 18.4, 12.7, 8.5, 5, 1.4, .9, 1, 4, 7.9], [19, 14.6, 8.5, 5.5, 3.1, 1.3, .9, 3, 7.4, 12.7], [14.4, 9.3, 5.4, 3.2, 2.5, 1.6, .7, 6.2, 16, 17.6], [9.4, 5.5, 2.8, 1.7, 1, .7, .3, 9.1, 17, 19.3]];
const span = (l, v) => { let i = 0; while (i < l.length - 2 && v > l[i + 1]) i++; return [i, clamp((v - l[i]) / (l[i + 1] - l[i]))]; };
// and round Bath Road
const E2 = [300, 400, 500, 620, 700, 800, 900, 1000, 1150, 1300], N2 = [-700, -560, -420, -300, -180, -60, 80], H2 = [[4.2, 3.4, 1.6, 0, 0, 0, 0, 0, 0, 0], [3.4, 2.7, 1, 0, 0, 0, 0, 0, 0, 0], [2.3, .6, 0, 0, 0, 0, 0, 0, 3.6, 5.1], [.5, .1, 0, 0, 0, 0, 3.9, 7.6, 7.9, 9.4], [.4, .1, .3, 1.2, 2.6, 5.7, 8.4, 11.2, 11.6, 11.7], [.1, 0, 1.7, 4.2, 5.7, 8.9, 10.8, 11.1, 12.9, 12.9], [3.2, 5.3, 8.1, 10.1, 9.4, 7.9, 8.9, 9.4, 11.7, 12.7]];
export function rise(x, z) { const [e, n] = onMap(x, z), bath = SWIM === 'bath', E = bath ? E2 : E1, N = bath ? N2 : N1, H = bath ? H2 : H1, [i, a] = span(E, e), [j, b] = span(N, n), h = lerp(lerp(H[j][i], H[j][i + 1], a), lerp(H[j + 1][i], H[j + 1][i + 1], a), b); return Math.max(QUAY - .02, h); }
// walled, or a natural bank: the town's side is quay as far as the railway bridge
export const walled = (x, z) => { const [e, n] = onMap(x, z); return SWIM === 'bath' ? e < 640 && n < -428 && e > 440 || e < 540 && n > -330 : n < 128 ? e < 70 && n > -75 : e < -40 && n < 440; };
// boats: x, z, how long, which way she lies, which sort (0, 1 yachts, 2 a small motor boat), whether she has lights in her rigging
export const BOATS = []; again.push(() => { BOATS.length = 0; if (SWIM === 'bath') return moored(); const along = (a, b, from, step, list) => { const [x0, z0] = local(...a), [x1, z1] = local(...b), L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L; list.forEach(([side, sort, long, lit], i) => { const d = from + i * step, o = side * (long * .165 + 1.45); BOATS.push([x0 + ux * d - uz * o, z0 + uz * d + ux * o, long, Math.atan2(ux, uz) + (i % 3 === 1 ? Math.PI : 0), sort, lit]); }); };
  along([5, 55.1], [29.8, 88.9], 5, 5.3, [[1, 2, 6.6, 0], [-1, 2, 5.8, 0], [1, 2, 7, 0], [-1, 1, 8.6, 1], [1, 2, 6.2, 0], [-1, 2, 6.8, 0], [1, 0, 8, 0]]); along([-10, 66.2], [14.8, 100.1], 4, 5.1, [[1, 2, 6, 0], [-1, 2, 6.8, 0], [1, 0, 7.8, 1], [-1, 2, 6.4, 0], [1, 2, 7, 0], [-1, 0, 8.2, 0], [1, 2, 6, 0]]); along([-20.7, 88.3], [-.6, 110.1], 4, 5, [[1, 2, 6, 0], [-1, 2, 6.4, 0], [1, 2, 6.8, 0], [-1, 0, 7.6, 1], [1, 2, 6, 0]]);
  along([17.8, 30.9], [82.5, -27.6], 9, 11.2, [[1, 1, 10, 1], [-1, 0, 9, 0], [1, 1, 9.6, 0], [-1, 1, 10.4, 1], [1, 0, 9, 0], [-1, 1, 10, 0]]); along([47.5, 66], [113.7, 10.8], 6, 11.5, [[-1, 1, 10, 0], [-1, 0, 9.2, 1], [-1, 1, 10.6, 0], [-1, 0, 9, 0], [1, 1, 10.2, 1], [-1, 1, 10, 0]]);
  for (const [e, n, long, way, sort, lit] of [[-19.6, 35.2, 7.4, -.30, 2, 0], [-22.9, 43.2, 6.6, -.12, 2, 0], [-36.6, 47, 6.8, -.45, 2, 0]]) { const [x, z] = local(e, n), [dx, dz] = turned(Math.sin(way), Math.cos(way)); BOATS.push([x, z, long, Math.atan2(dx, dz), sort, lit]); } });
// at Bath Road: visitors along your own pontoon, small boats at the yacht club's, and the masts of the Yacht Haven down the river
function moored() {
  const row = (a, b, from, step, side, many, size) => { const [x0, z0] = local(...a), [x1, z1] = local(...b), L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L; for (let i = 0; i < many; i++) { const d = from + i * step; if (d > L - 2) break; const long = size * (.88 + .24 * ((i * .618) % 1)), o = side * (long * .165 + 1.45); BOATS.push([x0 + ux * d - uz * o, z0 + uz * d + ux * o, long, Math.atan2(ux, uz) + (i % 3 === 1 ? Math.PI : 0), size < 7.5 ? 2 : i % 2, size > 8 && i % 3 === 0 ? 1 : 0]); } };
  row([524.5, -452.5], [436.9, -358.7], 20, 12.5, 1, 7, 10); row([524.5, -452.5], [436.9, -358.7], 27, 12.5, -1, 6, 9.4); row([472.8, -420.1], [427.1, -368.3], 5, 9, -1, 6, 7);
  row([548.6, -462.7], [560.1, -471], 5.5, 8, 1, 1, 6.2); row([565, -481.4], [573.3, -499.9], 6, 8, 1, 2, 6.4); row([540, -464.8], [549.2, -487.3], 8, 7.5, 1, 2, 5.6); row([531.3, -471.4], [538.7, -491.2], 8, 7.5, -1, 2, 5.6);
  row([589.8, -529.5], [634.7, -591.4], 6, 11.5, 1, 6, 9.8); row([589.8, -529.5], [634.7, -591.4], 11, 11.5, -1, 5, 10.4); row([569.5, -550.9], [620.6, -616.3], 8, 11, 1, 7, 9.4); row([644.7, -619], [692.9, -670.9], 6, 12, 1, 5, 11); row([644.7, -619], [692.9, -670.9], 12, 12, -1, 5, 10.6); row([693, -671], [785, -750], 8, 12.5, 1, 8, 11);
}
setSwim('quay');
// the two openings the river comes out of, under the road, on the map; and what the fishing needs (harbour.js): how far in front of you the rod tip is, a mullet's length in metres, and how a weight reads
export const MOUTHS = [[-70.5, 464], [-51, 478.6]], TIP = 2.3, lengthOf = f => .426 * Math.cbrt((f.w ?? f) * .4536), weightText = w => { const oz = Math.round(w * 16); return `${Math.floor(oz / 16)} lb ${oz % 16} oz`; };
