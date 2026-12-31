// What may go on the high score board. The game cleans a name with this before sending; the server (server/) checks with the same file.
import { SWIMS } from './swims.js'; import { SCENARIOS, HOME, kindsOf } from './scenarios.js';
import { placeOf } from './challenge.js';
import { FAMOUS } from './bass.js'; import { PIKES } from '../places/pikelegends.js'; import { REEF_LEGENDS } from '../places/reeflegends.js'; import { MULLETS } from '../places/mulletlegends.js'; import { RATINGS } from '../places/ratings.js';
const NAMED = { menai: FAMOUS, broads: PIKES, reef: REEF_LEGENDS, lymington: MULLETS };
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
export const famous = (fish, oz, place = HOME) => (NAMED[place] || []).find(f => (f.name === fish || f.was?.includes(fish)) && Math.abs(oz / 16 - f.w) <= (f.by || .35) + .1)?.name || '';
// lure: away from the Strait, one the place has, or '' (older phones send none). { name, oz, lure, spot, day: 'YYYY-MM-DD' or null, scenario, fish, kind, at, n, total, big } or null if it can't be right. kind: which fish it was, for one fish on its own; '' for a day's score. big: the biggest of a day away from the Strait. n, total: how many bass a day's casts brought and their weight together in oz, or 0 if that doesn't add up. now: the server's clock
export function validEntry(e, now = Date.now()) {
  if (!e || typeof e !== 'object') return null;
  const name = cleanName(e.name), day = e.day ?? null, scenario = e.scenario ?? HOME, rule = SCENARIOS.find(s => s.id === scenario), bass = scenario === HOME;      // bass must have a lure and a swim to them
  if (!name || isRude(name) || !rule || !Number.isInteger(e.oz) || e.oz < rule.least || e.oz > rule.most || bass && (!LURES.includes(e.lure) || !SPOTS.includes(e.spot))) return null;
  if (day !== null && !(/^\d{4}-\d\d-\d\d$/.test(day) && Math.abs(Date.parse(day) + 432e5 - now) < 1296e5 && placeOf(day) === scenario)) return null;     // today, give or take a clock, and where that day's challenge was
  const one = day === null && (e.kind ?? (bass ? 'bass' : '')), kind = one && kindsOf(scenario).includes(one) ? one : ''; if (one && (!kind || e.oz > rule.kinds[kind])) return null;
  // when it was caught: the phone's word for it, as it may have waited to be sent, unless that is ahead of now or over two months old
  const at = Number.isInteger(e.at) && e.at <= now && e.at > now - 60 * 864e5 ? e.at : now;
  const n = bass && day && Number.isInteger(e.n) && e.n >= 1 && e.n <= DAY_CASTS && Number.isInteger(e.total) && e.total >= e.oz && e.total <= e.oz * e.n && (e.n === 1 || e.total > e.oz) ? e.n : 0;
  const whole = v => Number.isInteger(v) && v > 0, timed = rule.score === 'time', tally = !bass && day && whole(e.n) && e.n <= DAY_CASTS && whole(e.big) && whole(e.total) && e.big <= e.total && e.total <= e.big * e.n && (timed ? e.n === 1 && e.total <= 16000 : e.oz === e.big || Math.abs(e.total - e.oz) <= e.n);       // its points are its biggest fish. Older phones send the weight of them all
  return { name, oz: e.oz, lure: bass || Object.keys(RATINGS[scenario] || {}).includes(e.lure) ? e.lure : '', spot: bass || (SWIMS[scenario] || []).some(s => s.id === e.spot) ? e.spot : '', day, scenario, fish: bass || kind || tally ? famous(e.fish, tally ? e.big : e.oz, scenario) : '', kind, at, n: tally ? e.n : n, total: tally || n ? e.total : 0, big: tally ? e.big : 0 };
}
