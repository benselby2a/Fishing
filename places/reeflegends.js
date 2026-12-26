// The legendary pollack and bass of St Martin's Point, named after people from Only Fools and Horses. No page or three.js here.
// w: lb, give or take .35. haunt: the foot of a reef or the top of it. likes: the pace it wants the lure wound at (PACES), over and above what all of its kind want. face: which markings
// tone, stout: a pollack's colouring and build (createFish in fishes.js)
import { mulberry } from '../js/strait.js';
export const PACES = { slow: [.55, 1.0], steady: [.8, 1.3], quick: [1.15, 1.7] };       // metres of line a second
export const REEF_LEGENDS = [
  { name: 'Sid', kind: 'bass', w: 9.1, haunt: 'top', likes: 'slow' },
  { name: 'Damien', kind: 'bass', w: 10.2, haunt: 'top', likes: 'quick' },
  { name: 'Marlene', kind: 'bass', w: 11.3, haunt: 'top', likes: 'steady' },
  { name: 'Cassandra', kind: 'bass', w: 12.2, haunt: 'foot', likes: 'steady' },
  { name: 'Mickey Pearce', kind: 'pollack', w: 13.0, haunt: 'top', likes: 'quick', tone: [1.16, 1.0, .74], stout: .92 },
  { name: 'Raquel', kind: 'bass', w: 13.4, haunt: 'top', likes: 'slow' },
  { name: 'Rodney', kind: 'bass', w: 14.3, haunt: 'foot', likes: 'steady' },
  { name: 'Denzil', kind: 'pollack', w: 14.8, haunt: 'foot', likes: 'steady', tone: [.72, .74, .70], stout: 1.06 },
  { name: 'Trigger', kind: 'pollack', w: 16.2, haunt: 'foot', likes: 'slow', tone: [.96, 1.08, 1.12], stout: 1.0 },
  { name: 'Boycie', kind: 'pollack', w: 17.5, haunt: 'top', likes: 'steady', tone: [.80, .74, .62], stout: 1.04 },
  { name: 'Grandad', kind: 'pollack', w: 19.2, haunt: 'foot', likes: 'slow', tone: [1.14, 1.12, 1.04], stout: .94 },
  { name: 'Uncle Albert', kind: 'pollack', w: 21.4, haunt: 'foot', likes: 'steady', tone: [1.20, 1.22, 1.24], stout: 1.12 },
  { name: 'Del Boy', kind: 'pollack', w: 24.1, haunt: 'top', likes: 'quick', tone: [1.32, 1.10, .60], stout: 1.10 },
].map((p, i) => ({ ...p, face: 211 + i * 7 }));
// the three that are about, from the seed alone: one of the heaviest four, one from the middle, one of the lightest four
export function reefLegendsOf(seed) { const r = mulberry((seed ^ 0x51ed270b) >>> 0), one = l => l[Math.floor(r() * l.length)]; return [one(REEF_LEGENDS.slice(9)), one(REEF_LEGENDS.slice(4, 9)), one(REEF_LEGENDS.slice(0, 4))]; }
