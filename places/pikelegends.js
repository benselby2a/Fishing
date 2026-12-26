// The legendary pike of the Broads: the same thirteen characters as the bass (FAMOUS in js/bass.js), moved to Norfolk. No page or three.js here.
// w: lb, give or take .35. haunt: where it lies: reeds, posts, island or lilies. beat: how it likes the figure of eight, which is the only way it will ever take.
// tone, stout: its colouring and build (createFish in fishes.js)
import { mulberry } from '../js/strait.js';
export const BEATS = { slow: { good: [.75, 1.60], best: [1.00, 1.32] }, steady: { good: [.55, 1.35], best: [.78, 1.08] }, quick: { good: [.40, 1.10], best: [.58, .86] } };
export const PIKES = [
  { name: 'Great-Aunty Soup', w: 18.2, haunt: 'lilies', beat: 'slow', tone: [1.12, .98, .72], stout: 1.14 },
  { name: 'Cruising Katie', w: 19.1, haunt: 'reeds', beat: 'quick', tone: [1.18, .92, .66], stout: 0.95 },
  { name: 'Stealthy Sofie', w: 20.3, haunt: 'reeds', beat: 'steady', tone: [.82, 1.02, 1.12], stout: 0.93 },
  { name: 'Crafty Charlie', w: 21.2, haunt: 'posts', beat: 'steady', tone: [.72, .86, 1.05], stout: 0.97 },
  { name: 'Midnight Matt', w: 22.1, haunt: 'island', beat: 'slow', tone: [.50, .52, .56], stout: 1.0 },
  { name: 'Juggernaut Jojo', w: 23.4, haunt: 'lilies', beat: 'quick', tone: [1.30, 1.12, .62], stout: 1.15 },
  { name: 'Patient Paul', w: 24.6, haunt: 'reeds', beat: 'slow', tone: [1.0, 1.12, .78], stout: 0.9 },
  { name: 'Relentless Keena', w: 25.8, haunt: 'island', beat: 'steady', tone: [.92, .80, .62], stout: 1.12 },
  { name: 'Judge Jude', w: 27.2, haunt: 'posts', beat: 'slow', tone: [.78, .92, .60], stout: 1.08 },
  { name: 'Toothy Trevor', w: 28.5, haunt: 'reeds', beat: 'quick', tone: [.84, .72, .58], stout: 1.0 },
  { name: 'Lurking Louise', w: 30.1, haunt: 'lilies', beat: 'quick', tone: [.70, 1.0, .92], stout: 1.05 },
  { name: 'Long John', w: 32.3, haunt: 'reeds', beat: 'steady', tone: [1.10, .90, .74], stout: 0.84 },
  { name: 'Broadland Ben', w: 35.4, haunt: 'island', beat: 'slow', tone: [1.28, 1.26, 1.16], stout: 1.17 },
].map((p, i) => ({ ...p, face: 31 + i * 7 }));
// the three that are about, from the seed alone: one of the heaviest five, one from the middle, one of the lightest four
export function legendsOf(seed) { const r = mulberry((seed ^ 0x3c6ef372) >>> 0), one = l => l[Math.floor(r() * l.length)]; return [one(PIKES.slice(8)), one(PIKES.slice(4, 8)), one(PIKES.slice(0, 4))]; }
