// The three cast daily challenge, once the swim of the day (and still `swim` in the code): one spot, time, weather, lure and set of fish, the same for everybody, new at midnight (UTC). No page or three.js here.
import { SPOTS, mulberry } from './strait.js';
import { FAMOUS, SEVEN, SKY, WORK } from './bass.js';
export const CASTS = 3;
export const dayOf = (ms = Date.now()) => new Date(ms).toISOString().slice(0, 10);
export function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
// what the weather can be at each time. Mist needs low sun
export const SKIES = { dawn: ['mist', 'snow', 'fair', 'still'], midday: ['snow', 'fair', 'still'], evening: ['fair', 'snow', 'still'] };
// everybody meets the same water, however many bass they have had before
export const ANGLER = { ease: .3, craft: .6, lady: .12 };
export function swimOf(day = dayOf()) {
  const seed = hash('menai ' + day), n = Math.floor(Date.parse(day) / 864e5), r = mulberry(seed), times = ['dawn', 'evening', 'midday'];
  // spots and times take turns, out of step with each other, so that two days running never look the same
  const spot = SPOTS[n % SPOTS.length].id, time = times[(n + Math.floor(n / 3)) % 3], skies = SKIES[time];
  // three of the famous fish are about: a very big one, a big one, and one of either. Big Ben himself, now and then, in low light. Until Boxing Day 2026 there were two, of seven
  const weather = skies[Math.floor(r() * skies.length)], known = day < '2026-12-26' ? FAMOUS.slice(0, SEVEN) : FAMOUS;
  const one = tier => { const some = known.filter(f => f.tier === tier); return some[Math.floor(r() * some.length)]; }, here = [one(time !== 'midday' && r() < .2 ? 2 : 1), one(0)];
  if (known === FAMOUS) { const rest = known.filter(f => f.tier < 2 && !here.includes(f)); here.push(rest[Math.floor(r() * rest.length)]); }
  // and everybody fishes with the same lure: one that one of those likes, whichever does better in this light and weather
  const suits = id => WORK[id].time[time] * (SKY[weather]?.[id] ?? 1), lure = here.map(f => f.likes).reduce((a, b) => (suits(b) > suits(a) ? b : a));
  return { day, seed, spot, time, weather, casts: CASTS, named: here.map(f => f.name), lure };
}
// where you are in today's: { day, left, best (lb), count, casts: [{ ft, oz, name, end }] }, one for each cast made: end is 'none', 'missed', 'lost', 'snapped' or 'caught'.
// Yesterday's is dropped
export function today(log, day = dayOf()) { return log.daily?.day === day ? { ...log.daily, left: Math.max(0, Math.min(log.daily.left, CASTS - (log.daily.casts?.length || 0))), casts: log.daily.casts || [] } : { day, left: CASTS, best: 0, count: 0, casts: [] }; }

// How many of the three casts are sure of a bite: the day's luck is the same for everybody, and the neater the casting the further it goes. What bites of its own accord counts towards it
// and can go past it. Together they give somebody average (neat .6) one bite on about 90 days in 100, two on 50 and three on 25; the skilled get more. LUCK: [the chance at .6, how much it grows with neat]
export const LUCK = [[.67, .25], [.34, .65], [.225, .60]], AVERAGE = .6;
export function sureOf(day, neat = AVERAGE) { const luck = hash('kindly ' + day) % 1000 / 1000; return LUCK.filter(([at, more]) => luck < at + more * (neat - AVERAGE)).length; }
// casts: as above, each with how neat it was, with the one just made last; left: how many are still to come. True if this one is owed a bite
export function owed(day, casts, left) {
  const had = casts.filter(c => c.bit || c.end === 'caught' || c.end === 'lost').length, neat = casts.reduce((a, c) => a + (c.neat ?? AVERAGE), 0) / (casts.length || 1);
  return sureOf(day, neat) - had > left;
}
