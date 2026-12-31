// The places there are to fish, each with its own fish, way of playing and scores. The game and the server (server/) read the same list. No page or three.js here.
// An id is lower case letters, and never changes once there are scores under it. score: 'weight' goes up in ounces; 'time' as tenths of a second left of an hour, so that the most is always the best.
// soon: not finished, so it is on no menu, in no daily challenge and has no table (places/index.html?place=falmouth still opens it).
// least, most: what can be believed. kinds: the fish there, and the most one of them can score
export const SCENARIOS = [{ id: 'menai', name: 'Menai Strait', score: 'weight', least: 12, most: 19.6 * 16, kinds: { bass: 19.6 * 16 } },
  { id: 'broads', name: 'Norfolk Broads', score: 'weight', least: 8, most: 1800, kinds: { pike: 37 * 16 } }, { id: 'falmouth', soon: true, name: 'Off Falmouth', score: 'time', least: 1, most: 35800, kinds: { tuna: 35800 } },
  { id: 'lymington', soon: true, name: 'Lymington harbour', score: 'weight', least: 16, most: 600, kinds: { mullet: 9 * 16 } },
  { id: 'reef', name: 'St Martin\u2019s Point, Guernsey', score: 'weight', least: 16, most: 1600, kinds: { pollack: 26 * 16 } }];
export const OPEN = SCENARIOS.filter(s => !s.soon);
export const HOME = SCENARIOS[0].id;       // where a score with no place on it was made
export const scenarioOf = id => SCENARIOS.find(s => s.id === id) || SCENARIOS[0];
// the all-time tables: one for each kind of fish at each place, and one for the fish with names
export const LEGEND = 'legend', kindsOf = id => Object.keys(scenarioOf(id).kinds);
// a row of a day's table as biggest, how many and their weight together, in oz, and the points it is ranked on (0: not known). On the Strait oz is the biggest; elsewhere it is the points, and big has the biggest
export function tallyOf(r) { const s = scenarioOf(r.scenario || HOME), home = s.id === HOME; return { big: home ? r.oz : r.big || 0, n: r.n || 0, total: home ? r.total || 0 : r.total || (s.score === 'time' ? 0 : r.oz), pts: r.oz }; }
const HOUR = 36000, lbOz = n => `${Math.floor(n / 16)}\u00a0lb\u00a0${n % 16}\u00a0oz`, minutes = n => { const s = Math.round((HOUR - n) / 10); return `${Math.floor(s / 60)}\u00a0min\u00a0${s % 60}\u00a0s`; };
// from pounds or seconds to what goes on the board (0: nothing to show for it), and from that to words
export const pointsOf = (id, v) => !v ? 0 : Math.max(0, Math.round(scenarioOf(id).score === 'time' ? HOUR - v * 10 : v * 16));
export const pointsText = (id, n) => (scenarioOf(id).score === 'time' ? minutes : lbOz)(n);
