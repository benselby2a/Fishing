// The places there are to fish, each with its own fish, way of playing and scores. The game and the server (server/) read the same list. No page or three.js here.
// An id is lower case letters, and never changes once there are scores under it. score: 'weight' goes up in ounces; 'time' as tenths of a second left of an hour, so that the most is always the best.
// least, most: what can be believed. past: no longer fished, though its scores stand
export const SCENARIOS = [{ id: 'menai', name: 'Menai Strait', score: 'weight', least: 12, most: 19.6 * 16 }, { id: 'martins', name: 'Guernsey mackerel', score: 'weight', least: 4, most: 1600, past: true },
  { id: 'broads', name: 'Norfolk Broads', score: 'weight', least: 8, most: 1800 }, { id: 'falmouth', name: 'Off Falmouth', score: 'time', least: 1, most: 35800 },
  { id: 'reef', name: 'St Martin\u2019s Point, Guernsey', score: 'weight', least: 16, most: 1600 }];
export const HOME = SCENARIOS[0].id;       // where a score with no place on it was made
export const scenarioOf = id => SCENARIOS.find(s => s.id === id) || SCENARIOS[0];
const HOUR = 36000, lbOz = n => `${Math.floor(n / 16)}\u00a0lb\u00a0${n % 16}\u00a0oz`, minutes = n => { const s = Math.round((HOUR - n) / 10); return `${Math.floor(s / 60)}\u00a0min\u00a0${s % 60}\u00a0s`; };
// from pounds or seconds to what goes on the board (0: nothing to show for it), and from that to words
export const pointsOf = (id, v) => !v ? 0 : Math.max(0, Math.round(scenarioOf(id).score === 'time' ? HOUR - v * 10 : v * 16));
export const pointsText = (id, n) => (scenarioOf(id).score === 'time' ? minutes : lbOz)(n);
