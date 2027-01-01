// node tests/boats.test.mjs : no two pieces of a moored boat lie in the same plane, where they would fight for the same pixels and flicker (places/motorkinds.js, sailkinds.js). SHOW=1 lists them all
import assert from 'node:assert/strict';
import { Craft, Heap } from '../places/boatshape.js'; import { classic, modern } from '../places/sailkinds.js'; import { cruiser, cuddy, fisher, flybridge, rib } from '../places/motorkinds.js';
const KINDS = { modern: [modern, 9], classic: [classic, 8], flybridge: [flybridge, 10.5], fisher: [fisher, 6.5], cruiser: [cruiser, 7], cuddy: [cuddy, 5.5], rib: [rib, 5] }, sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// triangles of a colour, which overlap when points of one, moved on to the other, are inside it
function fights(h, near) {
  const P = i => h.p.slice(i * 3, i * 3 + 3), C = i => h.c.slice(i * 3, i * 3 + 3), T = [], found = new Map();
  for (let i = 0; i < h.i.length; i += 3) { const [a, b, c] = h.i.slice(i, i + 3), A = P(a), B = P(b), D = P(c), N = cross(sub(B, A), sub(D, A)), L = Math.hypot(...N); if (L < .004) continue; const n = N.map(v => v / L), col = C(a); T.push({ A, B, D, n, L, col, d: dot(n, A), lo: A.map((v, k) => Math.min(v, B[k], D[k]) - near), hi: A.map((v, k) => Math.max(v, B[k], D[k]) + near), pts: [[.33, .33], [.6, .2], [.2, .6], [.2, .2], [.1, .45], [.45, .1], [.45, .45]].map(([u, v]) => A.map((q, k) => q + (B[k] - q) * u + (D[k] - q) * v)) }); }
  for (const s of T) for (const t of T) { if (s === t || dot(s.n, t.n) < .995 || Math.abs(s.col[0] - t.col[0]) + Math.abs(s.col[1] - t.col[1]) + Math.abs(s.col[2] - t.col[2]) < .06 || [0, 1, 2].some(k => s.lo[k] > t.hi[k] || t.lo[k] > s.hi[k])) continue;
    const at = s.pts.filter(p => Math.abs(dot(t.n, p) - t.d) < near && [[t.A, t.B], [t.B, t.D], [t.D, t.A]].every(([a, b]) => dot(cross(sub(b, a), sub(p, a)), t.n) > 0)); if (at.length) { const k = [s.col, t.col].map(c => c.map(v => v.toFixed(2)).join(' ')).sort().join(' | '), f = found.get(k) || { area: 0, at: at[0].map(v => +v.toFixed(2)), n: s.n.map(v => +v.toFixed(1)) }; f.area += s.L / 2 * at.length / 7; found.set(k, f); } }
  return [...found].filter(([, f]) => f.area > .015);
}
const bad = [];
for (const D of [12, 40]) for (const [name, [make, long]] of Object.entries(KINDS)) for (const on of [0, 1]) {
  const h = new Heap(), c = new Craft(h, new Heap(), [0, D, long, 0], 0, () => .5, new Heap()), yes = !!on; c.z = 0; make(c, { hull: [.72, .72, .7], boot: [.02, .04, .1], stripe: [.03, .05, .12], foul: [.15, .035, .028], cover: [.19, .028, .035], tube: [.3, .32, .33], band: [.05, .05, .055], round: yes, hood: yes, wood: yes, teak: yes, jib: yes, slots: yes, strip: yes, radar: yes, top: [.7, .68, .6], sprit: on * .7, forward: yes, pots: yes, outboard: yes, light: 0, engine: [.028, .03, .034] });
  for (const [k, f] of fights(h, c.off * .4)) { const say = `${name}${on ? ' (fitted out)' : ''} at ${D} m: ${k}, ${f.area.toFixed(2)} sq m at ${f.at}, facing ${f.n}`; if (process.env.SHOW) console.log(say); bad.push(say); } }
assert.equal(bad.length, 0, bad.slice(0, 4).join('\n')); console.log('ok boats');
