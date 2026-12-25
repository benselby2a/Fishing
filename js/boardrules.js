// What may go on the high score board. The game cleans a name with this before sending; the server (server/) checks with the same file.
import { SCENARIOS, HOME } from './scenarios.js';
import { placeOf } from './challenge.js';
import { FAMOUS } from './bass.js';
// a day is three casts, but it was up to eight until Christmas Day 2026, and phones may still have such days to send
export const DAY_CASTS = 8, NAME_MAX = 14, MOST = SCENARIOS[0].most;
const BAD = ['fuck', 'shit', 'cunt', 'nigg', 'bitch', 'whore', 'slut', 'twat', 'wank', 'paedo', 'rapist'];
const LURES = ['shad', 'surface', 'minnow', 'metal', 'soft'], SPOTS = ['church', 'swellies', 'bridge'];
export const cleanName = s => String(s ?? '').normalize('NFC').replace(/[^\p{L}\p{N} '.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX).trim();
export function isRude(name) {
  const flat = name.toLowerCase().replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/[^a-z]/g, '');
  return BAD.some(w => flat.includes(w));
}
// one of the famous fish, if it is really that heavy; '' for any other
export const famous = (fish, oz) => FAMOUS.some(f => f.name === fish && Math.abs(oz / 16 - f.w) <= (f.by || .35) + .1) ? fish : '';
// { name, oz, lure, spot, day: 'YYYY-MM-DD' or null, scenario, fish, at, n, total } or null if it can't be right. n, total: how many bass a day's casts brought and their weight together in oz, or 0 if that doesn't add up. now: the server's clock
export function validEntry(e, now = Date.now()) {
  if (!e || typeof e !== 'object') return null;
  const name = cleanName(e.name), day = e.day ?? null, scenario = e.scenario ?? HOME, rule = SCENARIOS.find(s => s.id === scenario), bass = scenario === HOME;      // only bass have a lure and a swim to them
  if (!name || isRude(name) || !rule || !Number.isInteger(e.oz) || e.oz < rule.least || e.oz > rule.most || bass && (!LURES.includes(e.lure) || !SPOTS.includes(e.spot))) return null;
  if (day !== null && !(/^\d{4}-\d\d-\d\d$/.test(day) && Math.abs(Date.parse(day) + 432e5 - now) < 1296e5 && placeOf(day) === scenario)) return null;     // today, give or take a clock, and where that day's challenge was
  // when it was caught: the phone's word for it, as it may have waited to be sent, unless that is ahead of now or over two months old
  const at = Number.isInteger(e.at) && e.at <= now && e.at > now - 60 * 864e5 ? e.at : now;
  const n = bass && day && Number.isInteger(e.n) && e.n >= 1 && e.n <= DAY_CASTS && Number.isInteger(e.total) && e.total >= e.oz && e.total <= e.oz * e.n && (e.n === 1 || e.total > e.oz) ? e.n : 0;
  return { name, oz: e.oz, lure: bass ? e.lure : '', spot: bass ? e.spot : '', day, scenario, fish: bass ? famous(e.fish, e.oz) : '', at, n, total: n ? e.total : 0 };
}
