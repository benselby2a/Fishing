// The Christmas Fish Challenge high score board: one Durable Object holding a few small tables. Rules for what may go in are the game's own (js/boardrules.js).
//   GET  /scores?day=2026-12-24  ->  { day: [{ name, oz, lure, spot, scenario, fish, ts, n, total }], all: [...], places: { menai: { ..., ts } }, days: ['2026-12-24', ...], top: { reef: { pollack: [...], bass: [...], legend: [...] } } }
//        days: every day with a score on it, oldest first. day and all: the best of each name, heaviest first. places: the biggest ever at each place in js/scenarios.js that has had one
//        away from the Menai Strait oz is points, as js/scenarios.js has it, and there is no all-time table, only the biggest at the place
//        top: every place's all-time tables, one for each kind of fish and one for those with names. big: in a day's scores away from the Strait, the biggest fish
//        ts: when it was caught, in ms. n, total: how many bass the day's casts brought, and their weight together in oz (0: not known)
//   POST /scores { name, device, oz, lure, spot, day|null, scenario, fish, at, n, total }  ->  { ok, rank }, or 409 { suggestion } if the name is somebody else's (not while SHARED).
//        All time keeps a name's biggest; a day keeps its latest swim, whatever it weighed
//   POST /scores { name, device, drop: '2026-12-24' }  ->  { ok }: takes your own score off that day; 'every' in place of the day takes off all of them, every day's and the all-time ones
//   DELETE /scores?name=Someone  with the header Authorization: Bearer <the ADMIN secret>, to take somebody off
import { DurableObject } from 'cloudflare:workers';
import { NAME_MAX, cleanName, validEntry } from '../js/boardrules.js';
import { SCENARIOS, HOME, LEGEND, kindsOf } from '../js/scenarios.js';
// for now anybody using a name is the same player, whichever phone they are on. false: a name belongs to the first phone to use it, and others are offered the next free one
const SHARED = true;
const TOP = 25, json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', ...headers } });

export class Board extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql; this.last = new Map();
    this.sql.exec(`CREATE TABLE IF NOT EXISTS best (key TEXT, day TEXT, name TEXT, oz INTEGER, lure TEXT, spot TEXT, ts INTEGER, scenario TEXT NOT NULL DEFAULT '${HOME}', fish TEXT NOT NULL DEFAULT '', n INTEGER NOT NULL DEFAULT 0, total INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (key, day));
      CREATE INDEX IF NOT EXISTS heavy ON best (day, oz DESC, ts); CREATE TABLE IF NOT EXISTS names (key TEXT PRIMARY KEY, owner TEXT);
      CREATE TABLE IF NOT EXISTS places (scenario TEXT, key TEXT, name TEXT, oz INTEGER, lure TEXT, spot TEXT, ts INTEGER, fish TEXT NOT NULL DEFAULT '', PRIMARY KEY (scenario, key));
      CREATE INDEX IF NOT EXISTS biggest ON places (scenario, oz DESC, ts);`);
    for (const t of ['best', 'places']) if (!this.sql.exec(`PRAGMA table_info(${t})`).toArray().some(c => c.name === 'fish')) this.sql.exec(`ALTER TABLE ${t} ADD COLUMN fish TEXT NOT NULL DEFAULT ''`);      // from before the famous fish were named
    for (const k of ['n', 'total']) if (!this.sql.exec('PRAGMA table_info(best)').toArray().some(c => c.name === k)) this.sql.exec(`ALTER TABLE best ADD COLUMN ${k} INTEGER NOT NULL DEFAULT 0`);      // from before the day's bass were counted
    if (!this.sql.exec('PRAGMA table_info(best)').toArray().some(c => c.name === 'big')) this.sql.exec('ALTER TABLE best ADD COLUMN big INTEGER NOT NULL DEFAULT 0');
    // a table from before there were places: all of it was caught at the first
    if (!this.sql.exec('PRAGMA table_info(best)').toArray().some(c => c.name === 'scenario')) {
      this.sql.exec(`ALTER TABLE best ADD COLUMN scenario TEXT NOT NULL DEFAULT '${HOME}'`);
      this.sql.exec('INSERT OR IGNORE INTO places (scenario, key, name, oz, lure, spot, ts) SELECT scenario, key, name, oz, lure, spot, ts FROM best ORDER BY oz DESC, ts');
    }
    this.ever();
  }
  // everybody's best of each kind of fish at each place. It starts with the bass there were before it
  ever() {
    if (this.sql.exec("SELECT name FROM sqlite_master WHERE name = 'fish'").toArray().length) return;
    this.sql.exec("CREATE TABLE IF NOT EXISTS fish (scenario TEXT, kind TEXT, key TEXT, name TEXT, oz INTEGER, lure TEXT, spot TEXT, ts INTEGER, fish TEXT NOT NULL DEFAULT '', PRIMARY KEY (scenario, kind, key))");
    for (const r of this.sql.exec("SELECT * FROM best WHERE day = ''").toArray()) this.catch({ ...r, kind: 'bass', scenario: HOME, at: r.ts }, r.key);
  }
  catch(e, key) {
    for (const kind of [e.kind, ...(e.fish ? [LEGEND] : [])]) if (e.oz > (this.sql.exec('SELECT oz FROM fish WHERE scenario = ? AND kind = ? AND key = ?', e.scenario, kind, key).toArray()[0]?.oz || 0))
      this.sql.exec('INSERT OR REPLACE INTO fish (scenario, kind, key, name, oz, lure, spot, ts, fish) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', e.scenario, kind, key, e.name, e.oz, e.lure, e.spot, e.at, e.fish);
  }
  top() { return Object.fromEntries(SCENARIOS.map(s => [s.id, Object.fromEntries([...kindsOf(s.id), ...(s.soon ? [] : [LEGEND])].map(k => [k, this.sql.exec('SELECT name, oz, lure, spot, ts, fish, kind FROM fish WHERE scenario = ? AND kind = ? ORDER BY oz DESC, ts LIMIT ?', s.id, k, TOP).toArray()]))])); }
  // biggest first, and in a day's table the heavier total of two the same. A day's also holds the heaviest totals, for the menu's toast
  table(day) {
    const by = what => `key IN (SELECT key FROM best WHERE day = ? ORDER BY ${what} DESC, ts LIMIT ?)`;
    return this.sql.exec(`SELECT name, oz, lure, spot, scenario, fish, ts, n, total, big FROM best WHERE day = ? AND (${by('oz')}${day ? ` OR ${by('total')} OR ${by('big')}` : ''}) ORDER BY oz DESC${day ? ', total DESC' : ''}, ts`, day, day, TOP, ...(day ? [day, TOP, day, TOP] : [])).toArray();
  }
  tables(day) { return { day: day ? this.table(day) : [], all: this.table(''), places: this.places(), top: this.top(), days: this.sql.exec("SELECT DISTINCT day FROM best WHERE day != '' ORDER BY day").toArray().map(r => r.day) }; }
  places() {
    const top = id => this.sql.exec('SELECT name, oz, lure, spot, ts, fish FROM places WHERE scenario = ? ORDER BY oz DESC, ts LIMIT 1', id).toArray()[0];
    return Object.fromEntries(SCENARIOS.map(s => [s.id, top(s.id)]).filter(p => p[1]));
  }
  owner(key) { return this.sql.exec('SELECT owner FROM names WHERE key = ?', key).toArray()[0]?.owner; }
  busy(ip, now) {
    const seen = (this.last.get(ip) || []).filter(t => now - t < 36e5);         // at most 8 in ten seconds and 120 an hour from one place
    if (seen.length >= 120 || seen.filter(t => now - t < 1e4).length >= 8) return true;
    seen.push(now); this.last.set(ip, seen); if (this.last.size > 5000) this.last.clear();
    return false;
  }
  drop(name, day, device, ip, now) {
    if (this.busy(ip, now)) return { status: 429, error: 'slow down' };
    const key = name.toLowerCase(); if (SHARED || this.owner(key) === device) {
      if (day === 'every') this.remove(name); else this.sql.exec('DELETE FROM best WHERE key = ? AND day = ?', key, day);
    }
    return { status: 200, ok: true };
  }
  add(e, device, ip, now) {
    if (this.busy(ip, now)) return { status: 429, error: 'slow down' };
    const key = e.name.toLowerCase(), own = this.owner(key);
    if (!SHARED && own && own !== device) {
      const base = e.name.replace(/\d+$/, '').slice(0, NAME_MAX - 2).trim() || 'Angler'; let i = 2; while (i < 99 && this.owner(`${base}${i}`.toLowerCase())) i++;
      return { status: 409, error: 'name taken', suggestion: `${base}${i}` };
    }
    if (!own) this.sql.exec('INSERT INTO names (key, owner) VALUES (?, ?)', key, device);
    if (e.kind) this.catch(e, key);
    if (e.kind && e.scenario !== HOME) return { status: 200, ok: true, rank: 1 + this.sql.exec('SELECT COUNT(*) AS n FROM fish WHERE scenario = ? AND kind = ? AND oz > ?', e.scenario, e.kind, e.oz).one().n };
    const day = e.day || '', had = this.sql.exec('SELECT oz, total, ts FROM best WHERE key = ? AND day = ?', key, day).toArray()[0], old = had?.oz || 0;
    const goes = !day && e.scenario !== HOME ? false : !had || (day && e.at !== had.ts ? e.at > had.ts : e.oz > old || e.oz === old && e.total > had.total);
    if (goes) this.sql.exec('INSERT OR REPLACE INTO best (key, day, name, oz, lure, spot, ts, scenario, fish, n, total, big) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', key, day, e.name, e.oz, e.lure, e.spot, e.at, e.scenario, e.fish, e.n, e.total, e.big);
    const here = this.sql.exec('SELECT oz FROM places WHERE scenario = ? AND key = ?', e.scenario, key).toArray()[0]?.oz || 0;      // everybody's best at each place, so that if one is taken off the next is there
    if (e.oz > here) this.sql.exec('INSERT OR REPLACE INTO places (scenario, key, name, oz, lure, spot, ts, fish) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', e.scenario, key, e.name, e.oz, e.lure, e.spot, e.at, e.fish);
    this.sql.exec("DELETE FROM best WHERE day != '' AND ts < ?", now - 60 * 864e5);
    if (!day && e.scenario !== HOME) return { status: 200, ok: true, rank: 1 + this.sql.exec('SELECT COUNT(*) AS n FROM places WHERE scenario = ? AND oz > ?', e.scenario, Math.max(e.oz, here)).one().n };
    const oz = goes ? e.oz : old, total = goes ? e.total : had?.total || 0;       // a day's two the same are parted by their weight together, as the page does
    return { status: 200, ok: true, rank: 1 + this.sql.exec('SELECT COUNT(*) AS n FROM best WHERE day = ? AND (oz > ? OR day != \'\' AND oz = ? AND total > ?)', day, oz, oz, total).one().n };
  }
  remove(name) { const key = name.toLowerCase(); for (const t of ['best', 'places', 'fish']) this.sql.exec(`DELETE FROM ${t} WHERE key = ?`, key); return { ok: true }; }
}

const hex = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
export default {
  async fetch(request, env) {
    const url = new URL(request.url), origin = request.headers.get('Origin') || '', allowed = env.ORIGINS.split(',').includes(origin);
    const cors = { 'Cache-Control': 'no-store', Vary: 'Origin', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', ...(allowed && { 'Access-Control-Allow-Origin': origin }) };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (url.pathname === '/') return json({ ok: true, service: 'menai-bass-scores' }, 200, cors);
    if (url.pathname !== '/scores') return json({ error: 'not found' }, 404, cors);
    const board = env.BOARD.get(env.BOARD.idFromName('board'));
    if (request.method === 'GET') { const day = url.searchParams.get('day') || ''; return json(await board.tables(/^\d{4}-\d\d-\d\d$/.test(day) ? day : ''), 200, cors); }
    if (request.method === 'DELETE') {
      if (!env.ADMIN || request.headers.get('Authorization') !== `Bearer ${env.ADMIN}`) return json({ error: 'no' }, 403, cors);
      return json(await board.remove(cleanName(url.searchParams.get('name'))), 200, cors);
    }
    if (request.method !== 'POST') return json({ error: 'no' }, 405, cors);
    if (!allowed) return json({ error: 'origin not allowed' }, 403, cors);
    const body = await request.text(); let data; if (body.length > 600) return json({ error: 'too big' }, 413, cors);
    try { data = JSON.parse(body); } catch { return json({ error: 'bad json' }, 400, cors); }
    const drop = data?.drop !== undefined, e = drop ? /^(\d{4}-\d\d-\d\d|every)$/.test(data.drop) && cleanName(data.name) : validEntry(data); if (!e || !/^[0-9a-f]{32}$/.test(data.device || '')) return json({ error: 'rejected' }, 422, cors);
    const who = [await hex('menai|' + data.device), await hex('ip|' + (request.headers.get('CF-Connecting-IP') || '')), Date.now()];
    const { status, ...out } = await (drop ? board.drop(e, data.drop, ...who) : board.add(e, ...who));
    return json(out, status, cors);
  },
};
