// The three cast daily challenge, once the swim of the day (and still `swim` in the code): one spot, time, weather, lure and set of fish, the same for everybody, new at midnight (UTC). No page or three.js here.
import { SPOTS, mulberry } from './strait.js';
import { FAMOUS, SKY, WORK } from './bass.js'; import { aboutAt, drawn } from './about.js';
export const CASTS = 3;
export const dayOf = (ms = Date.now()) => new Date(ms).toISOString().slice(0, 10);
export function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
// what the weather can be at each time. Mist needs low sun
export const SKIES = { dawn: ['mist', 'snow', 'fair', 'still', 'rain', 'grey', 'windy'], midday: ['snow', 'fair', 'still', 'rain', 'grey', 'windy'], evening: ['fair', 'snow', 'still', 'mist', 'rain', 'grey', 'windy'] };
// A day's challenge: until 2027 its weather was picked blind from four kinds, and days gone by must keep theirs. Since then every kind comes round once in seven days, in an order of its own each time,
// and never the same two days running. Mist moves a midday to dawn. r: the day's own random numbers
const BEFORE = { dawn: ['mist', 'snow', 'fair', 'still'], midday: ['snow', 'fair', 'still'], evening: ['fair', 'snow', 'still'] }, DEALT = '2027-01-01', KINDS = SKIES.dawn, WEEK = KINDS.length;
const deal = week => { const r = mulberry(hash('weather ' + week)), l = [...KINDS]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
// the last of a week is never moved, so each can look back at the one before without going further
const week = n => { const l = deal(n); if (n && l[0] === deal(n - 1)[WEEK - 1]) [l[0], l[1]] = [l[1], l[0]]; return l; };
export function skyOn(day, time, r) {
  const pick = r(); if (day < DEALT) return { time, weather: BEFORE[time][Math.floor(pick * BEFORE[time].length)] };
  const n = Math.round((Date.parse(day) - Date.parse(DEALT)) / 864e5), weather = week(Math.floor(n / WEEK))[n % WEEK]; return { time: SKIES[time].includes(weather) ? time : 'dawn', weather };
}
// everybody meets the same water, however many bass they have had before
export const ANGLER = { ease: .3, craft: .6 };
// at: the spot, where the days are shared between places (js/challenge.js)
export function swimOf(day = dayOf(), at) {
  const seed = hash('menai ' + day), n = Math.floor(Date.parse(day) / 864e5), r = mulberry(seed), times = ['dawn', 'evening', 'midday'];
  // spots and times take turns, out of step with each other, so that two days running never look the same
  const spot = at || SPOTS[n % SPOTS.length].id, { time, weather } = skyOn(day, times[(n + Math.floor(n / 3)) % 3], r);
  // three of the famous fish are about, by the swim, time and weather (js/about.js). Before that it went by the day: a very big one, a big one, and one of either. Big Ben himself, now and then, in low light. Until Boxing Day 2026 there were two
  const suits = id => WORK[id].time[time] * (SKY[weather]?.[id] ?? 1);
  const one = tier => { const some = FAMOUS.filter(f => f.tier === tier); return some[Math.floor(r() * some.length)]; }, old = drawn(day), here = !old ? aboutAt('menai', { swim: spot, time, sky: weather }) : [one(time !== 'midday' && r() < .2 ? 2 : 1), one(0)];
  if (old && day >= '2026-12-26') { const rest = FAMOUS.filter(f => f.tier < 2 && !here.includes(f)); here.push(rest[Math.floor(r() * rest.length)]); }
  // and everybody fishes with the same lure: one that one of those likes, whichever does better in this light and weather
  const lure = here.map(f => f.likes).reduce((a, b) => (suits(b) > suits(a) ? b : a));
  return { day, seed, spot, time, weather, casts: CASTS, named: here.map(f => f.name), lure };
}
// where you are in today's: { day, left, best (lb), count, casts: [{ ft, oz, name, end }] }, one for each cast made: end is 'none', 'missed', 'lost', 'snapped' or 'caught'.
// Yesterday's is dropped
export function today(log, day = dayOf()) { return log.daily?.day === day ? { ...log.daily, left: Math.max(0, Math.min(log.daily.left, CASTS - (log.daily.casts?.length || 0))), casts: log.daily.casts || [] } : { day, left: CASTS, best: 0, count: 0, casts: [] }; }

// How many of the three casts are sure of a bite: the day's luck is the same for everybody, and the neater the casting the further it goes. Only a fish that is hooked counts
// towards it, landed or not, and what comes of its own accord can go past it. Together they let somebody average (neat .6) hook one on about 90 days in 100, two on 50 and three on 25; the skilled get more. LUCK: [the chance at .6, how much it grows with neat], for each place as each has its own share of bites that come unasked (tools/compare.mjs)
export const LUCK = { menai: [[.46, .25], [.27, .65], [.27, .60]], reef: [[.76, .25], [.38, .65], [.32, .60]], broads: [[.78, .25], [.38, .65], [.29, .60]], lymington: [[.78, .25], [.38, .65], [.29, .60]] }, AVERAGE = .6;
export function sureOf(day, neat = AVERAGE, place = 'menai') { const luck = hash('kindly ' + day) % 1000 / 1000; return LUCK[place].filter(([at, more]) => luck < at + more * (neat - AVERAGE)).length; }
// casts: as above, each with how neat it was, with the one just made last; left: how many are still to come. True if this one is owed a bite
export function owed(day, casts, left, place) {
  const had = casts.filter(c => c.end === 'caught' || c.end === 'lost').length, neat = casts.reduce((a, c) => a + (c.neat ?? AVERAGE), 0) / (casts.length || 1);
  return sureOf(day, neat, place) - had > left;
}
