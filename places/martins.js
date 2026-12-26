// St Martin's Point, Guernsey: where you stand aboard, and how the shore lies. No three.js. Metres; the water is y = 0, +x east, +z south, out to sea.
import { clamp, smooth } from '../js/strait.js';

export const DECK = .85, YOU = { x: .79, z: -.35, yaw: -Math.PI / 2 }, EYE = 1.62;           // aboard, in the boat's own frame: at the rail, facing out over the side
export const ISLET = { x: 18, z: 9, r: 7 };          // the rock the lighthouse stands on
export const edge = x => .45 * Math.sin(x * .6 + 1) + .25 * Math.sin(x * 1.3) + (x < -4 ? (x + 4) * .5 : 0) - (x > 6 ? (x - 6) * .25 : 0);
export const shore = (x, z) => SWIM !== 'lighthouse' ? 60 : Math.min(z - edge(x), Math.hypot((x - ISLET.x) / 1.15, z - ISLET.z) - ISLET.r);       // + in the water
export const depth = (x, z) => { const d = shore(x, z); return d <= 0 ? 0 : 4.6 * smooth(0, 5, d) + 17 * (1 - Math.exp(-d / 45)) + .5 * Math.sin(x * .13) * Math.sin(z * .11 + 1); };
export const TIMES = ['dawn', 'midday', 'evening'], OFF = 62, MID = 13;        // where the boat lies: OFF south of the point, and MID along it, abreast of the lighthouse
// the rocks near enough to fish against: x, z, how wide, how high. Deep water comes right up to them, and there is a good place at the foot of each (reef.js)
const NEAR = {
  lighthouse: [[4.7, 36.7, 2.5, 1.5], [29, 44.4, 2.2, 1.1]],
  telegraph: [[26.5, 39, 3, 1.2], [1, 46, 2.3, 1.2]],
  peastacks: [[2, 39.5, 2.8, 4.2]],
};
// what the bottom is like: floor, how deep the open bed is beyond the first 4.6 m; roll, how much that rises and falls; step, how high its ledges stand; foot, how far out a rock that shows slopes. And the reefs on it,
// each as [least, spread]: along, metres from one to the next; r, how wide; up, how high; flat, how level on top; spur, how far off its outlier
const BEDS = {
  lighthouse: { floor: 8.4, roll: 1, step: 0, foot: 1.6, along: 13, r: [3.8, 2.4], up: [2.4, 5], flat: [.08, .75], spur: [3.5, 4] },
  telegraph: { floor: 6.6, roll: .7, step: 1.3, foot: 1.8, along: 13, r: [4.4, 2.4], up: [1.8, 2.8], flat: [.4, .5], spur: [4, 4] },
  peastacks: { floor: 11.4, roll: 1.3, step: 0, foot: .8, along: 13, r: [3.8, 2.2], up: [3, 5.2], flat: [.05, .4], spur: [3, 3.5] },
};
// metres off the nearest of them, + in the water, and which it is
export const rockOff = (x, z) => { let d = 99, rock = null; for (const r of ROCKS) { const q = Math.hypot(x - r[0], z - r[1]) - r[2] * 1.12; if (q < d) { d = q; rock = r; } } return { d, rock }; };
// somewhere to swim that is gap metres clear of the rocks. to: { x, z } it is making for, step metres a time: it slides round towards that rather than stopping dead
export function clearOf(x, z, gap = .4, to, step = 0) {
  const { d, rock } = rockOff(x, z); if (d >= gap) return [x, z]; const [a, c, r] = rock, R = r * 1.12 + gap; let q = Math.atan2(z - c, x - a);
  if (to) { const w = Math.atan2(to.z - c, to.x - a) - q, turn = Math.atan2(Math.sin(w), Math.cos(w)); q += clamp(turn, -step / R, step / R); } return [a + Math.cos(q) * R, c + Math.sin(q) * R];
}
// which swim it is (js/swims.js), set before anything is made; its rocks, and its bed
export let SWIM = 'lighthouse', ROCKS = NEAR[SWIM], BED = BEDS[SWIM]; export const setSwim = (id = 'lighthouse') => { SWIM = NEAR[id] ? id : 'lighthouse'; ROCKS = NEAR[SWIM]; BED = BEDS[SWIM]; };
