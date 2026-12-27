// The shape of the water at each of the Broads' swims (js/swims.js has their names). The rules only, no three.js. You always stand at the same spot, on a staging looking along +z, and the water changes round you.
// water(x, z): metres to the bank, + in the water, near enough true near the edge. isle: the one reedy island. posts: a fish lies by the first, third and fourth. weed: beds of lilies. clear: [x, z, r], where no reeds grow
// near: how far fish come to a lure, against the staging, so that small waters are no easier. gap: metres between the places along the reeds. pads: how many old leaves to a bed. The rest is for the view: the middle of the water, where the mill and boathouse stand, and how near the trees come
import { clamp } from '../js/strait.js';
export const staging = a => 47 + 5 * Math.sin(3 * a + 1.1) + 2.6 * Math.sin(7 * a + 2) + 1.3 * Math.sin(13 * a);
export const MID = { z: 46 }, BANK = MID.z - staging(0);          // z of the bank behind you
const round = (ring, z) => (x, z1) => { const dz = z1 - z; return ring(Math.atan2(x, -dz)) - Math.hypot(x, dz); };
// the same, but allowing for a bank that slants
const slant = ring => { const z = BANK + ring(0), out = round(ring, z); return { z, water: (x, z1) => { const a = Math.atan2(x, z - z1), k = (ring(a + .01) - ring(a - .01)) / .02 / Math.max(8, ring(a)); return out(x, z1) / Math.hypot(1, k); },
  at: (a, gap = 0) => [Math.sin(a) * (ring(a) - gap), z - Math.cos(a) * (ring(a) - gap)] }; };
const less = (a, b, k) => Math.min(a, b) - Math.max(k - Math.abs(a - b), 0) ** 2 / k / 4, more = (a, b, k) => -less(-a, -b, k), hump = (a, at, w) => Math.exp(-((Math.atan2(Math.sin(a - at), Math.cos(a - at)) / w) ** 2));
const toYou = (x, z) => Math.atan2(x, z - BANK - 4.6);

// a channel with a bend or two in it, and a pool at the end
const POOL = { x: 1.2, z: 27 }, bend = z => .9 * Math.sin(Math.max(0, z) * .24), half = z => 6.6 + .4 * Math.sin(z * .42 + 1);
const dyke = (x, z) => { const a = Math.atan2(x - POOL.x, z - POOL.z), pool = 10.6 + .7 * Math.sin(3 * a + 1) + .4 * Math.sin(7 * a) - Math.hypot(x - POOL.x, z - POOL.z), neck = less(less(half(z) - Math.abs(x - bend(z)), z - BANK, 3), POOL.z - z, 3); return more(neck, pool, 2.5); };
const bay = slant(a => 18.6 + 1.6 * Math.sin(2 * a + 2.4) + 1.1 * Math.sin(5 * a + 1.2) - 5.5 * hump(a, -2.4, .42)), HOUSE = bay.at(-2.4, .9);

export const WATERS = {
  staging: { water: round(staging, MID.z), isle: { x: 17, z: 25, r: 5.5 }, posts: [[-6.5, 15], [-7.6, 16.2], [-6.2, 17.4], [5.5, 33], [6.4, 34.2]], weed: [{ x: -15, z: 13, r: 3.4 }, { x: 9, z: 13, r: 2.6 }, { x: -9, z: 31, r: 4 }] },
  dyke: { water: dyke, isle: { x: 2.4, z: 28, r: 2.3 }, posts: [[5.2, 8.2], [5.5, 9.8], [5.2, 11.4], [-4.9, 15.2], [-5.1, 16.6]], weed: [{ x: -3.8, z: 6.5, r: 1.6 }, { x: 4.4, z: 15.4, r: 1.4 }, { x: -5, z: 25, r: 2 }],
    near: .54, gap: 4, pads: 30, clear: [], mid: 14, mill: [-10, 120], boathouse: null, trees: { from: 38, gap: [3.05, .25], lone: 1 } },
  boathouse: { water: bay.water, isle: { x: 8.5, z: 17.5, r: 2.8 }, posts: [[-9.6, 20.2], [-10.8, 19.4], [-6.2, 24], [3.4, 26.5], [4.4, 27.3]], weed: [{ x: -4.5, z: 9.5, r: 2.6 }, { x: 4, z: 9, r: 1.9 }, { x: -11, z: 11, r: 3 }, { x: 1.2, z: 19.5, r: 2.9 }, { x: 13, z: 9.5, r: 2.4 }, { x: 9.5, z: 25, r: 2.2 }],
    near: .72, gap: 4, pads: 100, clear: [[...HOUSE, 4.2]], mid: bay.z, mill: [58, 190], boathouse: [...HOUSE, toYou(...HOUSE)], trees: { from: 27, gap: [2.75, .1], lone: 1.6 } },
};
// all the way round the bank, starting behind you: [x, z, and which way is out of the water], a step apart
export function outline(water, step) {
  const out = [], e = .02, h = .2, way = (x, z) => { const gx = water(x - e, z) - water(x + e, z), gz = water(x, z - e) - water(x, z + e), g = Math.hypot(gx, gz) || 1; return [gx / g, gz / g, g / (2 * e)]; }; let x = 0, z = BANK, run = 0;
  for (let i = 0; i < 4000; i++) { let [nx, nz, g] = way(x, z); if (run <= 0) { out.push([x, z, nx, nz]); run += step; } x += nz * h; z -= nx * h; run -= h; [nx, nz, g] = way(x, z); const s = clamp(water(x, z) / Math.max(.5, g), -.5, .5); x += nx * s; z += nz * s; if (i > 20 && Math.hypot(x, z - BANK) < h) break; }
  return out;
}
