// The shared high score board, from the browser's side. If it can't be reached the game carries on, and your catches wait here to be sent.
import { cleanName } from './boardrules.js';
import { dayOf } from './daily.js';
import { HOME, LEGEND } from './scenarios.js';
const API = 'https://menai-bass-scores.benselby2a.workers.dev', KEY = 'menai-board';
const blank = () => ({ device: '', name: '', sent: {}, waiting: [], drop: null, gone: {}, asked: false });
// your best so far is kept for each day and each place. The all-time table takes the best of the places by itself
const legends = s => `${s || HOME}:${LEGEND}`, slot = e => e.day || (e.only ? legends(e.scenario) : e.kind && (e.scenario || HOME) !== HOME ? `${e.scenario}:${e.kind}` : e.scenario || HOME), isDay = k => /^\d/.test(k);

export function createBoard(api = API) {
  let me; try { me = { ...blank(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { me = blank(); }
  if ('all' in me.sent) { me.sent[HOME] = Math.max(me.sent[HOME] || 0, me.sent.all); delete me.sent.all; }      // from before there were places
  if (!me.device) me.device = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch { /* private browsing */ } };
  let tables = null, last = Promise.resolve();
  async function call(path, body) {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 7000);
    try { const r = await fetch(api + path, { signal: stop.signal, ...(body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }) }); return { status: r.status, data: await r.json() }; }
    catch { return null; } finally { clearTimeout(t); }
  }
  const board = {
    get name() { return me.name; }, get online() { return !!tables; }, get tables() { return tables; },
    // fetches the tables: { day: [{ name, oz, lure, spot, scenario }], all: [...], places: { menai: { ..., ts } } }, best first. null if there is no getting through
    async load() { const r = await call(`/scores?day=${dayOf()}`); if (r?.status === 200 && Array.isArray(r.data.all) && Array.isArray(r.data.day)) tables = r.data; return tables; },
    // the table of a day gone by, or null
    async past(day) { const r = await call(`/scores?day=${day}`); return r?.status === 200 && Array.isArray(r.data.day) ? r.data.day : null; },
    // takes all your scores off the board, for good: what was caught before now doesn't go back up. done: the day whose swim is finished, if there is one; a swim part way
    // through can still go up when it ends. False if there is no getting through
    async remove(done) {
      const r = await call('/scores', { drop: 'every', name: me.name, device: me.device }); if (r?.status !== 200) return false;
      me.gone.all = Date.now(); if (done) me.gone[done] = me.gone.all; me.sent = {}; me.waiting = []; me.drop = null; keep(); await board.load(); return true;
    },
    // whether you took your score off that day, or off 'all' time
    removed: k => !!me.gone[k],
    // a catch: kept only if it beats your best for the day, or of its kind at the place, or of those with names there
    add({ w, lure, spot, day, scenario = HOME, fish = '', at = Date.now(), n = 0, total = 0, since = at, points, kind = 'bass', big = 0 }) {      // points: in place of w, for a day's score or a time away from the Menai Strait (js/scenarios.js)
      const oz = points ?? Math.round(w * 16), waits = k => Math.max(me.sent[k] || 0, ...me.waiting.filter(e => slot(e) === k).map(e => e.oz));
      for (const d of day ? (scenario === HOME ? [day, null] : [day]) : [null]) { if (since <= (me.gone[d || 'all'] || 0)) continue;       // you took it off yourself
        const one = d ? {} : { kind }, k = slot({ day: d, scenario, ...one }), bare = d && n && oz === waits(k) && tables?.days && tables.day.some(r => r.name === me.name && r.oz === oz && !r.n);       // sent before the board kept count
        if (oz > waits(k) || bare) me.waiting = me.waiting.filter(e => slot(e) !== k).concat({ oz, lure, spot, day: d, scenario, fish, at, ...one, ...(d && n && { n, total, big }) });
        else if (!d && fish && oz > waits(legends(scenario))) me.waiting = me.waiting.filter(e => slot(e) !== legends(scenario)).concat({ oz, lure, spot, day: null, scenario, fish, at, kind, only: true }); }
      keep(); return me.waiting.length > 0;
    },
    // starting the day's swim again: that day's score goes, here and on the board. The all-time ones stay
    restart(day) { me.waiting = me.waiting.filter(e => e.day !== day); delete me.sent[day]; delete me.gone[day]; me.drop = me.name ? day : null; keep(); },
    get waiting() { return me.waiting.length + (me.drop ? 1 : 0); },
    // how your score for that day stands: is: 'name' (wants one before it can go up), 'waiting', 'up' or ''. rank: its place in today's table, if it is there
    standing(day) {
      if (me.waiting.some(e => e.day === day)) return { is: me.name ? 'waiting' : 'name' };
      return me.sent[day] ? { is: 'up', rank: day === dayOf() ? (tables?.day || []).slice(0, 25).findIndex(r => r.name === me.name) + 1 : 0 } : { is: '' };
    },
    // that day's table, if it is today's and there is getting through
    rows: day => (day === dayOf() && tables?.day) || [],
    // sends what is waiting. { ok, rank: { day, all, place: { scenario, rank } } }, place being away from the Menai Strait, or { taken: a free name } or null
    // one at a time: asked again meanwhile, it goes once more when that is done, for what has come in since
    send() { const run = last.then(() => board.sendNow()); last = run.catch(() => {}); return run; },
    async sendNow() {
      if (!me.name) return null;
      const rank = {}; let ok = false;
      if (me.drop) {           // before anything new goes up, or the old score would still be the best
        const day = me.drop, r = await call('/scores', { drop: day, name: me.name, device: me.device });
        if (!r || r.status === 429 || r.status >= 500) return null;
        if (me.drop === day) me.drop = null; keep(); await board.load();
      }
      for (const e of [...me.waiting]) {
        if (me.drop && e.day === me.drop) continue;
        if (e.day && e.day < dayOf(Date.now() - 864e5)) { me.waiting = me.waiting.filter(x => x !== e); continue; }
        const r = await call('/scores', { ...e, name: me.name, device: me.device });
        if (r?.status === 409) { const taken = r.data.suggestion || ''; me.name = ''; keep(); return { taken }; }
        if (!r || r.status === 429 || r.status >= 500) break;
        me.waiting = me.waiting.filter(x => x !== e);
        if (r.status !== 200) continue;
        const most = (e.scenario || HOME) === HOME ? me.sent[HOME] || 0 : e.only ? Infinity : me.sent[slot(e)] || 0; ok = true; if (!e.day || me.drop !== e.day) { me.sent[slot(e)] = e.oz; if (!e.day && e.fish) me.sent[legends(e.scenario)] = Math.max(me.sent[legends(e.scenario)] || 0, e.oz); }
        if (e.day) rank.day = r.data.rank; else if (e.oz > most) { if ((e.scenario || HOME) === HOME) rank.all = r.data.rank; else rank.place = { scenario: e.scenario, rank: r.data.rank }; }
      }
      for (const d in me.sent) if (isDay(d) && d < dayOf(Date.now() - 1728e5)) delete me.sent[d];
      for (const d in me.gone) if (isDay(d) && d < dayOf(Date.now() - 1728e5)) delete me.gone[d];
      keep(); if (ok) await board.load(); return ok ? { ok, rank } : null;
    },
    // whether to ask for a name now. Only ever once, whatever they answer: it is kept on this device, and the logbook has a button for it. Until there is a name nothing is sent; it all waits here
    askNow() { if (me.name || me.asked) return false; me.asked = true; keep(); return true; },
    setName(s) { me.name = cleanName(s); keep(); return me.name; },
  };
  return board;
}
