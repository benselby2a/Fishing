// The legendary pollack of St Martin's Point, named after people from Only Fools and Horses. No page or three.js here.
// w: lb, give or take .35. haunt: the foot of a reef or the top of it. likes: the pace it wants the lure wound at (PACES), over and above the even one that every pollack wants. face: which markings
// tone, stout: its colouring and build (createFish in fishes.js)
import { mulberry } from '../js/strait.js';
export const PACES = { slow: [.55, 1.0], steady: [.8, 1.3], quick: [1.15, 1.7] };       // metres of line a second
export const REEF_LEGENDS = [
  { name: 'Marlene', w: 11.3, haunt: 'top', likes: 'steady', tone: [1.24, 1.06, .72], stout: 1.06 },
  { name: 'Cassandra', w: 12.2, haunt: 'foot', likes: 'steady', tone: [.88, 1.0, 1.10], stout: .94 },
  { name: 'Mickey Pearce', w: 13.0, haunt: 'top', likes: 'quick', tone: [1.16, 1.0, .74], stout: .92 },
  { name: 'Raquel', w: 14.1, haunt: 'top', likes: 'slow', tone: [1.12, .94, .84], stout: 1.0 },
  { name: 'Rodney', w: 15.2, haunt: 'foot', likes: 'steady', tone: [.80, .90, .74], stout: .88 },
  { name: 'Trigger', w: 16.6, haunt: 'foot', likes: 'slow', tone: [.96, 1.08, 1.12], stout: 1.0 },
  { name: 'Boycie', w: 18.3, haunt: 'top', likes: 'steady', tone: [.80, .74, .62], stout: 1.04 },
  { name: 'Uncle Albert', w: 21.4, haunt: 'foot', likes: 'slow', tone: [1.20, 1.22, 1.24], stout: 1.12 },
  { name: 'Del Boy', w: 24.1, haunt: 'top', likes: 'quick', tone: [1.32, 1.10, .60], stout: 1.10 },
].map((p, i) => ({ ...p, kind: 'pollack', face: 211 + i * 7 }));
// the three that are about, from the seed alone: one of the heaviest three, one from the middle, one of the lightest three
export function reefLegendsOf(seed) { const r = mulberry((seed ^ 0x51ed270b) >>> 0), one = l => l[Math.floor(r() * l.length)]; return [one(REEF_LEGENDS.slice(6)), one(REEF_LEGENDS.slice(3, 6)), one(REEF_LEGENDS.slice(0, 3))]; }
