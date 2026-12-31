// The daily challenge as it moves between the places: which place a day is at, its water, and how it is scored. The same for everybody, new at midnight (UTC). No page or three.js here.
// On Menai days it is the game's own three casts for bass (js/daily.js); the others are played on places/index.html?daily
import { mulberry } from './strait.js';
import { CASTS, dayOf, hash, skyOn, swimOf } from './daily.js';
import { OPEN, HOME } from './scenarios.js'; import { swimAt } from './swims.js'; import { RATINGS } from '../places/ratings.js';
export { dayOf };
// the first day it moved. Every day before was at the Menai Strait
export const FROM = '2026-12-26', PLACES = OPEN.map(s => s.id), FIRST = ['reef', 'broads', 'menai'], ALL = FIRST.length;
const number = day => Math.floor((Date.parse(day) - Date.parse(FROM)) / 864e5); export const dayAfter = (day, n = 1) => dayOf(Date.parse(day) + n * 864e5);
// every so many days go round all the places. A place added to the list changes which place every day is at, days gone by too, so give it a day to start from.
// They go in an order of their own; and never the same place two days running
const order = block => { if (!block) return FIRST; const r = mulberry(hash('round ' + block)), l = [...FIRST]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
// the last of a round is never moved, so each round can look back at the one before without going further
const round = block => { const l = [...order(block)]; if (block && l[0] === order(block - 1)[ALL - 1]) [l[0], l[1]] = [l[1], l[0]]; return l; };
export const placeOf = day => { const n = number(day); return n >= 0 ? round(Math.floor(n / ALL))[n % ALL] : HOME; };
export function challengeOf(day = dayOf()) {
  const place = placeOf(day); if (place === HOME) return { ...swimOf(day), place };
  const seed = hash(`${place} ${day}`), r = mulberry(seed), { time, weather } = skyOn(day, ['dawn', 'midday', 'evening'][Math.floor(r() * 3)], r);
  return { day, place, seed, time, weather, opts: place === 'broads' ? { casts: 3, near: 3.6, day } : place === 'lymington' ? { casts: 3, near: 3.6, day } : place === 'reef' ? { casts: 3, near: 6, day } : place === 'falmouth' ? { fish: Math.round(240 + 420 * r()) } : {} };
}
// a try at a day's challenge beforehand: the same place, light and rules, but not the same fish
export const practiceOf = day => { const c = challengeOf(day), seed = Math.floor(Math.random() * 1e9); return { ...c, seed, practice: true, ...(c.opts?.fish && { opts: { fish: 240 + seed % 420 } }), ...(c.opts?.day && { opts: { ...c.opts, day: 'practice ' + seed } }) }; };
// how you did at the places on this phone, in points (js/scenarios.js): the day's, and your best at each
const KEY = 'cbc-places-daily', read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, write = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { /* private browsing: it is not remembered */ } };
export const bests = () => read().best || {}, forget = () => write({ best: bests() });
// where you are in it, as today() in js/daily.js: { day, place, left, best (lb), casts }. points: a score from before casts were noted down, or a time
export function runOf(c) {
  const k = read(), mine = k.day === c.day && k.place === c.place, casts = mine && k.casts || [], done = mine && k.points !== undefined;
  return { day: c.day, place: c.place, casts, left: done ? 0 : CASTS - casts.length, best: Math.max(0, done ? k.points / 16 : 0, ...casts.map(o => o.oz / 16)), points: done ? k.points : undefined };
}
export const kept = c => { const r = runOf(c); return r.left ? null : { ...r, points: r.points ?? Math.round(r.best * 16) }; };
export const saveRun = (c, casts) => write({ day: c.day, place: c.place, casts, best: bests() });
export function keep(c, points) { const best = bests(); write({ day: c.day, place: c.place, points, best: { ...best, [c.place]: Math.max(best[c.place] || 0, points) } }); }
// what goes on the board once all the casts are made, as on the Menai Strait: the biggest, how many and their weight together, on the place's first lure. Null if there is nothing to send
export function dayEntry(c) {
  const r = runOf(c), got = r.casts.filter(o => o.oz); if (r.left || !got.length) return null; const top = got.reduce((a, b) => (b.oz > a.oz ? b : a));
  return { points: top.oz, big: top.oz, fish: top.name, lure: Object.keys(RATINGS[c.place] || {})[0] || '', spot: swimAt(c.place)?.id || '', day: c.day, scenario: c.place, n: got.length, total: got.reduce((a, o) => a + o.oz, 0) };
}
