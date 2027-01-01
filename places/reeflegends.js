// The legendary pollack of St Martin's Point, named after people from Only Fools and Horses. No page or three.js here.
// w: lb, give or take .35. haunt: the foot of a reef or the top of it. likes: the pace it wants the lure wound at (PACES), over and above the even one that every pollack wants. face: which markings
// fave: its favourite lure, which brings it to look a little oftener (favours in ratings.js); told on the card before a free trip, and in the logbook
// tone, stout: its colouring and build (createFish in fishes.js)
import { mulberry } from '../js/strait.js';
export const PACES = { slow: [.55, 1.0], steady: [.8, 1.3], quick: [1.15, 1.7] };       // metres of line a second
export const REEF_LEGENDS = [
  { name: 'Mickey Pearce', fave: 'metal', w: 13.0, haunt: 'top', likes: 'quick', tone: [1.16, 1.0, .74], stout: .92 },
  { name: 'Raquel', fave: 'shad', w: 14.1, haunt: 'top', likes: 'slow', tone: [1.12, .94, .84], stout: 1.0 },
  { name: 'Rodney', fave: 'soft', w: 15.2, haunt: 'foot', likes: 'steady', tone: [.80, .90, .74], stout: .88 },
  { name: 'Trigger', fave: 'soft', w: 16.6, haunt: 'foot', likes: 'slow', tone: [.96, 1.08, 1.12], stout: 1.0 },
  { name: 'Boycie', fave: 'soft', w: 18.3, haunt: 'top', likes: 'steady', tone: [.80, .74, .62], stout: 1.04 },
  { name: 'Uncle Albert', fave: 'shad', w: 21.4, haunt: 'foot', likes: 'slow', tone: [1.20, 1.22, 1.24], stout: 1.12 },
  { name: 'Del Boy', fave: 'metal', w: 24.1, haunt: 'top', likes: 'quick', tone: [1.32, 1.10, .60], stout: 1.10 },
].map((p, i) => ({ ...p, kind: 'pollack', face: 225 + i * 7 }));
// the three that are about, from the seed alone: one of the heaviest three, one of the middle two, one of the lightest two
export function reefLegendsOf(seed) { const r = mulberry((seed ^ 0x51ed270b) >>> 0), one = l => l[Math.floor(r() * l.length)]; return [one(REEF_LEGENDS.slice(4)), one(REEF_LEGENDS.slice(2, 4)), one(REEF_LEGENDS.slice(0, 2))]; }
