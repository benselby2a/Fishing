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

// nine days in ten the water is kind: at least one of the three casts gets a bite, the last if neither of the others has. The same days for everybody. casts: as above, with the one just
// made last. True if that one is owed a bite
export const kind = day => hash('kindly ' + day) % 1000 < 900;
export function owed(day, casts, left) { const had = casts.filter(c => c.bit || c.end === 'caught' || c.end === 'lost').length; return kind(day) && !had && left <= 0; }
