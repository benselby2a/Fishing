// The legendary pike of the Broads: eight, named after people from Harry Potter. No page or three.js here.
// was: what it used to be called, so that one you have landed still counts. w: lb, give or take .35. haunt: where it lies: reeds, posts, island or lilies. beat: how it likes the figure of eight, for when it has followed you all the way in.
// fave: its favourite lure, which brings it to look a little oftener (favours in ratings.js); told on the card before a free trip, and in the logbook
// tone, stout: its colouring and build (createFish in fishes.js)
import { mulberry } from '../js/strait.js';
export const BEATS = { slow: { good: [.75, 1.95], best: [1.00, 1.45] }, steady: { good: [.55, 1.70], best: [.78, 1.22] }, quick: { good: [.40, 1.45], best: [.58, 1.00] } };
export const PIKES = [
  { name: 'Draco Malfoy', fave: 'metal', was: ['Crafty Charlie'], w: 18.4, haunt: 'posts', beat: 'quick', tone: [1.16, 1.18, 1.10], stout: .93 },
  { name: 'Severus Snape', fave: 'shad', was: ['Midnight Matt'], w: 20.2, haunt: 'island', beat: 'slow', tone: [.44, .46, .50], stout: .94 },
  { name: 'Sirius Black', fave: 'surface', was: ['Patient Paul'], w: 22.7, haunt: 'reeds', beat: 'slow', tone: [.56, .56, .60], stout: .96 },
  { name: 'Mad-Eye Moody', fave: 'metal', was: ['Relentless Keena'], w: 25.1, haunt: 'island', beat: 'steady', tone: [.92, .80, .62], stout: 1.12 },
  { name: 'Professor McGonagall', fave: 'surface', was: ['Judge Jude'], w: 27.2, haunt: 'posts', beat: 'slow', tone: [.78, .92, .60], stout: 1.08 },
  { name: 'Albus Dumbledore', fave: 'metal', was: ['Lurking Louise'], w: 30.1, haunt: 'lilies', beat: 'quick', tone: [.70, 1.0, .92], stout: 1.05 },
  { name: 'Hagrid', fave: 'shad', was: ['Long John', 'Rubeus Hagrid'], w: 32.3, haunt: 'reeds', beat: 'steady', tone: [.82, .72, .60], stout: 1.18 },
  { name: 'Lord Voldemort', fave: 'surface', was: ['Broadland Ben'], w: 35.4, haunt: 'island', beat: 'slow', tone: [1.30, 1.34, 1.26], stout: .96 },
].map((p, i) => ({ ...p, face: 31 + i * 7 }));
// the three that are about, from the seed alone: one of the heaviest three, one from the middle, one of the lightest three
export function legendsOf(seed) { const r = mulberry((seed ^ 0x3c6ef372) >>> 0), one = l => l[Math.floor(r() * l.length)]; return [one(PIKES.slice(5)), one(PIKES.slice(3, 5)), one(PIKES.slice(0, 3))]; }
