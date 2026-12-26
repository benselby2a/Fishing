// The legendary pike of the Broads: thirteen, named after people from Harry Potter. No page or three.js here.
// was: what it used to be called, so that one you have landed still counts. w: lb, give or take .35. haunt: where it lies: reeds, posts, island or lilies. beat: how it likes the figure of eight, which is the only way it will ever take.
// tone, stout: its colouring and build (createFish in fishes.js)
import { mulberry } from '../js/strait.js';
export const BEATS = { slow: { good: [.75, 1.60], best: [1.00, 1.32] }, steady: { good: [.55, 1.35], best: [.78, 1.08] }, quick: { good: [.40, 1.10], best: [.58, .86] } };
export const PIKES = [
  { name: 'Moaning Myrtle', was: 'Great-Aunty Soup', w: 18.2, haunt: 'lilies', beat: 'slow', tone: [1.12, .98, .72], stout: 1.14 },
  { name: 'Ginny Weasley', was: 'Cruising Katie', w: 19.1, haunt: 'reeds', beat: 'quick', tone: [1.30, .88, .58], stout: .95 },
  { name: 'Luna Lovegood', was: 'Stealthy Sofie', w: 20.3, haunt: 'reeds', beat: 'steady', tone: [.82, 1.02, 1.12], stout: 0.93 },
  { name: 'Draco Malfoy', was: 'Crafty Charlie', w: 21.2, haunt: 'posts', beat: 'steady', tone: [1.16, 1.18, 1.10], stout: .93 },
  { name: 'Severus Snape', was: 'Midnight Matt', w: 22.1, haunt: 'island', beat: 'slow', tone: [.44, .46, .50], stout: .94 },
  { name: 'Dolores Umbridge', was: 'Juggernaut Jojo', w: 23.4, haunt: 'lilies', beat: 'quick', tone: [1.34, .98, .98], stout: 1.17 },
  { name: 'Sirius Black', was: 'Patient Paul', w: 24.6, haunt: 'reeds', beat: 'slow', tone: [.56, .56, .60], stout: .96 },
  { name: 'Mad-Eye Moody', was: 'Relentless Keena', w: 25.8, haunt: 'island', beat: 'steady', tone: [.92, .80, .62], stout: 1.12 },
  { name: 'Professor McGonagall', was: 'Judge Jude', w: 27.2, haunt: 'posts', beat: 'slow', tone: [.78, .92, .60], stout: 1.08 },
  { name: 'Bellatrix Lestrange', was: 'Toothy Trevor', w: 28.5, haunt: 'reeds', beat: 'quick', tone: [.84, .72, .58], stout: 1.0 },
  { name: 'Albus Dumbledore', was: 'Lurking Louise', w: 30.1, haunt: 'lilies', beat: 'quick', tone: [.70, 1.0, .92], stout: 1.05 },
  { name: 'Rubeus Hagrid', was: 'Long John', w: 32.3, haunt: 'reeds', beat: 'steady', tone: [.82, .72, .60], stout: 1.18 },
  { name: 'Lord Voldemort', was: 'Broadland Ben', w: 35.4, haunt: 'island', beat: 'slow', tone: [1.30, 1.34, 1.26], stout: .96 },
].map((p, i) => ({ ...p, face: 31 + i * 7 }));
// the three that are about, from the seed alone: one of the heaviest five, one from the middle, one of the lightest four
export function legendsOf(seed) { const r = mulberry((seed ^ 0x3c6ef372) >>> 0), one = l => l[Math.floor(r() * l.length)]; return [one(PIKES.slice(8)), one(PIKES.slice(4, 8)), one(PIKES.slice(0, 4))]; }
