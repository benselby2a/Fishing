// What you have caught, kept on this device.
import { GOALS, LUNKER } from './ranks.js';
import { HOME } from './scenarios.js';
const KEY = 'menai-bass';
const blank = () => ({ count: 0, best: 0, bestName: '', lunkers: 0, last: [], known: {}, lure: 'shad', spot: 'church', tutored: false,
  daily: null, top: [], goals: {}, spots: {}, lures: {}, away: 0, aways: {}, places: {}, trips: {} });      // places: your best at each, lb
export function load() {
  let log; try { log = { ...blank(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return blank(); }
  if (log.best && !Object.keys(log.places).length) log.places[HOME] = log.best;       // from when there was only one
  return log;
}
export function store(log) { try { localStorage.setItem(KEY, JSON.stringify(log)); } catch { /* private browsing: play on without */ } }
// the biggest you have hooked and lost. Returns true if this is it
// the heaviest ever hooked and lost, for each kind of fish
export function awayFrom(log, kind, w) { const most = w > (log.aways[kind] || 0); if (most) { log.aways[kind] = w; store(log); } return most; }
export function gotAway(log, w) { const most = w > log.away; if (most) { log.away = w; store(log); } return most; }
// a fish from anywhere but the Strait. Kept apart, so that your best bass, your rank and the goals are still about bass. trips: by place, { count, best, big, last }. big: a lunker there
export function recordAway(log, place, fish, lure, big) {
  const t = log.trips[place] ||= { count: 0, best: 0, big: 0, last: [] }, old = t.best, best = fish.w > old; t.count++; if (big) t.big++; if (best) { t.best = fish.w; t.name = fish.name || ''; }
  log.places[place] = Math.max(log.places[place] || 0, fish.w); if (fish.name) log.known[fish.name] = (log.known[fish.name] || 0) + 1;
  t.last.unshift({ weight: fish.w, length: fish.len, name: fish.name || '', kind: fish.kind, place, lure, when: Date.now() }); t.last.length = Math.min(t.last.length, 20);
  store(log); return { best, by: old ? fish.w - old : 0, count: t.count };
}
// returns { best: a new best?, by: how much over the old best (or under it, less than 0), goals: ids of those just reached }
export function record(log, fish, where, lure, scenario = HOME, lesson = false) {      // lesson: caught in the tutorial, so not one for the high scores
  const old = log.best, best = fish.w > old, kept = { weight: fish.w, name: fish.name || '', when: Date.now(), ...(lesson && { lesson }) };
  log.count++; if (fish.w >= LUNKER) log.lunkers++;
  if (best) { log.best = fish.w; log.bestName = fish.name || ''; }
  log.places[scenario] = Math.max(log.places[scenario] || 0, fish.w);
  if (fish.name) log.known[fish.name] = (log.known[fish.name] || 0) + 1;
  log.spots[where] = (log.spots[where] || 0) + 1; log.lures[lure] = (log.lures[lure] || 0) + 1;
  log.top.push(kept); log.top.sort((a, b) => b.weight - a.weight); log.top.length = Math.min(log.top.length, 10);
  const goals = GOALS.filter(g => !log.goals[g.id] && g.done(log, fish)).map(g => g.id); for (const id of goals) log.goals[id] = Date.now();
  log.last.unshift({ weight: fish.w, length: fish.len, name: fish.name || '', spot: where, lure, when: Date.now(), ...(lesson && { lesson }) });
  log.last.length = Math.min(log.last.length, 20);
  store(log); return { best, by: old ? fish.w - old : 0, goals };
}
