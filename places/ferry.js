// The Lymington ferries, at Bath Road: where they are at any moment, and what their wash does. No three.js.
// Two of them, turn and turn about, along the real route. One leaves the terminal, the next comes in, and they pass each other further down. t: seconds since the start, the same for everybody
import { clamp, smooth } from '../js/strait.js';
import { FERRY as ROUTE } from './bathmap.js';
export const EVERY = 105, FIRST = 62, SPEED = 6, LONG = 62, WIDE = 16, WARN = 24, FEED = 32; const LAG = 5, LASTS = 9;        // FIRST: when one first goes by. WARN: how long before that you are told. FEED: how long they feed after it. LAG: how long the wash takes to reach you, LASTS how long it goes on
const run = [0]; for (let i = 1; i < ROUTE.length; i++) run.push(run[i - 1] + Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]));
export const END = run.at(-1), BERTH = LONG / 2;
// d metres along the route from the terminal: where on the map
export function along(d) { d = clamp(d, 0, END); let i = 1; while (i < run.length - 1 && run[i] < d) i++; const k = (d - run[i - 1]) / (run[i] - run[i - 1]), a = ROUTE[i - 1], b = ROUTE[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
export const ABEAM = (() => { let best = 1e9, at = 0; for (let d = 0; d < END; d += 2) { const [e, n] = along(d), q = Math.hypot(e - 525.4, n + 452.5); if (q < best) { best = q; at = d; } } return at; })();       // where it is nearest to you
// every one that is in sight, out or in, and how far along it is: at most two each way. One that has come in lies at the terminal until it is time to leave
export const MOST = 4;
export function ferries(t) {
  const out = [], n = Math.floor((t - FIRST) / EVERY), stay = EVERY * SPEED - 2 * (ABEAM - BERTH); for (let j = Math.max(-1, n - 3); j < n + 4; j++) { const way = j % 2 ? -1 : 1, d = ABEAM + way * SPEED * (t - FIRST - j * EVERY); if (d < END && d >= (way > 0 ? BERTH : BERTH - stay)) out.push({ way, d: Math.max(BERTH, d), moving: d > BERTH }); } return out;
}
// how strong the wash is where you are, 0..1, and how long since the last ferry went by (less than nothing: until the next)
export const since = t => { const k = Math.max(0, Math.round((t - FIRST) / EVERY)); return t - FIRST - k * EVERY; };
export const wash = t => { const s = since(t) - LAG; return s < 0 || s > LASTS ? 0 : smooth(0, 1.5, s) * (1 - smooth(LASTS * .45, LASTS, s)); };
export const state = t => { const s = since(t); return s > -WARN && s < 0 ? 'ferry' : s >= LAG && s < LAG + LASTS ? 'wash' : s >= LAG + LASTS && s < LAG + LASTS + FEED ? 'feeding' : ''; };
