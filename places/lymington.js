// Lymington harbour: how it lies. You stand at the end of the pontoon by Town Quay, on the west bank, looking down the river to the Solent. No three.js.
// +z is down the river, +x the east bank. Metres.
import { clamp, smooth } from '../js/strait.js';

export const DECK = .52, EYE = 1.62, YOU = { x: 0, z: 0, yaw: Math.PI }, TIMES = ['dawn', 'midday', 'evening'];
export const LOOK = [.10, -.10];
// the two banks: the quay runs straight, then the river swings to the east and opens
export const west = z => -15 - 5 * smooth(-30, -8, -z) + 46 * smooth(70, 260, z) - 60 * smooth(300, 620, z), east = z => 58 + 12 * smooth(20, 90, z) + 70 * smooth(110, 300, z) + 900 * smooth(300, 900, z);
export const shore = (x, z) => Math.min(x - west(z), east(z) - x);        // metres from the nearer bank; less than nothing ashore
export const depth = (x, z) => { const s = shore(x, z); return s <= 0 ? .25 * s : 3.4 * (1 - Math.exp(-s / 8)); };
// the yachts on their moorings, in two rows down the river: x, z, how long, which way she lies, which sort, whether she has lights in her rigging
export const YACHTS = [[9, 21, 8.6, .10, 0, 1], [10.5, 34, 9.6, -.05, 1, 0], [9, 48, 9, .07, 0, 1], [11, 63, 10.4, .02, 1, 1], [10, 79, 9.2, -.06, 0, 0], [12, 96, 10, .05, 1, 1], [27, 27, 10, .05, 1, 0], [28, 43, 9, -.07, 0, 1], [27.5, 59, 10.6, .04, 1, 0], [29, 76, 9.2, 0, 0, 0], [30, 94, 10.2, .06, 1, 1],
  [-10.5, 13, 9.4, .02, 1, 1], [-10.7, 25, 8.4, .03, 0, 0], [-10.6, 37, 9.8, .01, 1, 1], [-10.8, 50, 8.8, .02, 0, 1], [-10.4, 63, 10.2, 0, 1, 0]];
