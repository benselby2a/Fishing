// What a local would tell you before you start: which lure is hot, and where the biggest fish within reach is lying. It is true: it reads the
// very water you are about to fish. No page or three.js here, so it can be tested in Node.
import { depth, clamp, landing, smooth, wrap } from './strait.js';
import { LURES, WORK, SKY } from './bass.js';

export const FAR = 26;       // metres: about as far as you can cast
// how well each lure should do for a big fish lying at (x, z)
export function hot(water, x, z, kind, likes) {
  if (likes) return likes;
  const deep = smooth(1.8, 3.2, depth(x, z)), worth = l => { const W = WORK[l.id]; return W.time[water.time] * (1 + (W.deep - 1) * deep) * (kind === 'weed' ? W.cover : 1) * (SKY[water.sky]?.[l.id] ?? 1) * (.7 + l.draw * .06); };
  return LURES.reduce((a, b) => (worth(b) > worth(a) ? b : a)).id;
}
// had: names of the famous fish caught already, which are passed over. spot: { x, z, yaw }; from: the water below the rod's tip. { lure, kind, side: -1 left, 0 ahead, 1 right, away (metres), depth (metres), named }
export function tipFor(water, spot, from, had = []) {
  const near = water.fish.filter(f => !f.name || !had.includes(f.name)).map(f => { const at = f.lie || f; return { f, at, d: Math.hypot(at.x - from.x, at.z - from.z) }; }).filter(o => o.d < FAR && o.d > 4).sort((a, b) => b.f.w - a.f.w)[0];
  if (!near) return null;
  const { f, at, d } = near, turn = wrap(Math.atan2(-(at.x - from.x), -(at.z - from.z)) - spot.yaw), kind = at.kind || 'shallow';
  return { lure: hot(water, at.x, at.z, kind, f.likes), kind, side: Math.abs(turn) < .3 ? 0 : turn > 0 ? -1 : 1, away: d, depth: clamp(depth(at.x, at.z), 0, 20), named: f.name || null, x: at.x, z: at.z };
}

// up to three good places to aim for, to mark on the water: the one in the tip first, then the best in front of you, looking along facing, then the best cover in reach, well apart. They say where bass lie, not where one is now
export function goodSpots(water, spot, from, reach, had = [], facing = spot.yaw) {
  const ahead = o => Math.abs(wrap(Math.atan2(-(o.x - spot.x), -(o.z - spot.z)) - facing)) < .26 ? 1 : 0, tip = tipFor(water, spot, from, had), seen = o => { const d = Math.hypot(o.x - spot.x, o.z - spot.z), turn = Math.abs(wrap(Math.atan2(-(o.x - spot.x), -(o.z - spot.z)) - spot.yaw)); return d > 7 && d < reach - 1 && turn < 1 && !landing(o.x, o.z); };
  const all = water.lies.filter(seen).sort((a, b) => ahead(b) - ahead(a) || b.q - a.q); if (tip && seen(tip)) all.unshift(tip);
  const out = []; for (const o of all) if (out.length < 3 && out.every(p => Math.hypot(p.x - o.x, p.z - o.z) > 4.5)) out.push({ x: o.x, z: o.z });
  return out;
}
