// What a local would tell you before you start: which lure is hot, and where the biggest fish within reach is lying. It is true: it reads the
// very water you are about to fish. No page or three.js here, so it can be tested in Node.
import { depth, clamp, landing, smooth, TIP, wrap } from './strait.js';
import { LURES, WORK, SKY, clearHome } from './bass.js';

export const FAR = 26;       // metres: about as far as you can cast
// how well each lure should do for a big fish lying at (x, z)
export function hot(water, x, z, kind, likes) {
  if (likes) return likes;
  const deep = smooth(1.8, 3.2, depth(x, z)), worth = l => { const W = WORK[l.id]; return W.time[water.time] * (1 + (W.deep - 1) * deep) * (kind === 'weed' ? W.cover : 1) * (SKY[water.sky]?.[l.id] ?? 1) * (.7 + l.draw * .06); };
  return LURES.reduce((a, b) => (worth(b) > worth(a) ? b : a)).id;
}
// had: names of the famous fish caught already, which are passed over; the others come before any fish without a name. spot: { x, z, yaw }; from: the water below the rod's tip. { lure, kind, side: -1 left, 0 ahead, 1 right, away (metres), depth (metres), named }
export function tipFor(water, spot, from, had = []) {
  const near = water.fish.filter(f => !f.name || !had.includes(f.name)).map(f => { const at = f.lie || f; return { f, at, d: Math.hypot(at.x - from.x, at.z - from.z) }; }).filter(o => o.d < FAR && o.d > 4).sort((a, b) => !!b.f.name - !!a.f.name || b.f.w - a.f.w).map(o => ({ ...o, ok: () => way(o.at.x, o.at.z, spot, water.tide) })), first = near.find(o => o.ok()) || near[0];
  if (!first) return null;
  const { f, at, d } = first, turn = wrap(Math.atan2(-(at.x - from.x), -(at.z - from.z)) - spot.yaw), kind = at.kind || 'shallow';
  return { lure: hot(water, at.x, at.z, kind, f.likes), kind, side: Math.abs(turn) < .3 ? 0 : turn > 0 ? -1 : 1, away: d, depth: clamp(depth(at.x, at.z), 0, 20), named: f.name || null, x: at.x, z: at.z };
}

// up to three good places to aim for, to mark on the water: the one in the tip first, then the best in front of you, looking along facing, then the best cover in reach, well apart. They say where bass lie, not where one is now
// the patch shown on the water: x, z, its radius r, and the place itself (at) anywhere inside, so the middle is no better than the rest. Always the same for the
// same place, so that looking again gives nothing away
function patch(o, me, tide) {
  const r = .95 + Math.hypot(o.x - me.x, o.z - me.z) * .042, h = n => { const v = Math.sin(o.x * 12.9898 + o.z * 78.233 + n) * 43758.5453; return v - Math.floor(v); }, a = h(1) * 2 * Math.PI, k = r * .68 * Math.sqrt(h(2));
  for (const q of [k, r * .66]) for (let i = 0; i < 8; i++) { const x = o.x + Math.cos(a + i * Math.PI / 4) * q, z = o.z + Math.sin(a + i * Math.PI / 4) * q; if (easy(x, z, r, me, tide)) return { x, z, r, at: { x: o.x, z: o.z } }; }
  return null;
}
// wherever in it you cast, bar the odd corner, the lure lands in water and the line comes home clear of the rocks
const ROUND = [[0, 0], ...[.5, .92].flatMap(k => Array.from({ length: 8 }, (_, i) => [k * Math.cos(i * Math.PI / 4), k * Math.sin(i * Math.PI / 4)]))];
const way = (x, z, me, tide) => { const d = Math.hypot(x - me.x, z - me.z) || 1; return !landing(x, z) && clearHome({ x: me.x + (x - me.x) / d * TIP, z: me.z + (z - me.z) / d * TIP }, x, z, tide); };
const easy = (x, z, r, me, tide) => { let bad = 0; return ROUND.every(([a, b]) => way(x + a * r, z + b * r, me, tide) || ++bad < 3); };
export function goodSpots(water, spot, from, reach, had = [], facing = spot.yaw) {
  const ahead = o => Math.abs(wrap(Math.atan2(-(o.x - spot.x), -(o.z - spot.z)) - facing)) < .26 ? 1 : 0, tip = tipFor(water, spot, from, had), seen = o => { const d = Math.hypot(o.x - spot.x, o.z - spot.z), turn = Math.abs(wrap(Math.atan2(-(o.x - spot.x), -(o.z - spot.z)) - spot.yaw)); return d > 7 && d < reach - 1 && turn < 1 && !landing(o.x, o.z); };
  const all = water.lies.filter(seen).sort((a, b) => ahead(b) - ahead(a) || b.q - a.q); if (tip && seen(tip)) all.unshift(tip);
  const out = []; for (const o of all) { if (out.length > 2) break; const p = patch(o, spot, water.tide); if (p && out.every(q => Math.hypot(p.x - q.x, p.z - q.z) > p.r + q.r)) out.push(p); }
  return out;
}
