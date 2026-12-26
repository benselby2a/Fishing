// St Martin's Point, Guernsey: where you stand aboard, and how the shore lies. No three.js. Metres; the water is y = 0, +x east, +z south, out to sea.
import { smooth } from '../js/strait.js';

export const DECK = .85, YOU = { x: .79, z: -.35, yaw: -Math.PI / 2 }, EYE = 1.62;           // aboard, in the boat's own frame: at the rail, facing out over the side
export const ISLET = { x: 18, z: 9, r: 7 };          // the rock the lighthouse stands on
export const edge = x => .45 * Math.sin(x * .6 + 1) + .25 * Math.sin(x * 1.3) + (x < -4 ? (x + 4) * .5 : 0) - (x > 6 ? (x - 6) * .25 : 0);
export const shore = (x, z) => Math.min(z - edge(x), Math.hypot((x - ISLET.x) / 1.15, z - ISLET.z) - ISLET.r);       // + in the water
export const depth = (x, z) => { const d = shore(x, z); return d <= 0 ? 0 : 4.6 * smooth(0, 5, d) + 17 * (1 - Math.exp(-d / 45)) + .5 * Math.sin(x * .13) * Math.sin(z * .11 + 1); };
export const TIMES = ['dawn', 'midday', 'evening'], OFF = 62, MID = 13;        // where the boat lies: OFF south of the point, and MID along it, abreast of the lighthouse
