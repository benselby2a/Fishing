// node tests/board.test.mjs : the daily challenge, what the score board lets on, and the server itself with a real database behind it
import assert from 'node:assert'; import { DatabaseSync } from 'node:sqlite'; import { register } from 'node:module';
let ticks = Date.parse('2026-12-25T15:00Z'); Date.now = () => ticks++;       // a day the challenge is at the Menai Strait
register('data:text/javascript,' + encodeURIComponent("export async function resolve(s, c, n) { return s === 'cloudflare:workers' ? { url: 'data:text/javascript,export class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }', shortCircuit: true } : n(s, c); }"));
const { swimOf, dayOf, today, SKIES, CASTS } = await import('../js/daily.js'), { validEntry, cleanName, isRude, DAY_CASTS } = await import('../js/boardrules.js');
const { default: worker, Board } = await import('../server/worker.js');
const { SCENARIOS } = await import('../js/scenarios.js'), { createBoard } = await import('../js/board.js');
const { Water } = await import('../js/bass.js'), { SPOTS, landing, mulberry } = await import('../js/strait.js');
const { clearHome } = await import('../js/bass.js'), { tipFor } = await import('../js/tips.js'), { goodSpots } = await import('../js/tips.js');
const kinds = new Set(), who = new Set(); let was, reach = 0;
const { FAMOUS } = await import('../js/bass.js'), lures = new Set();
for (let i = 0; i < 200; i++) { const d = dayOf(Date.UTC(2026, 0, 1 + i)), s = swimOf(d); assert.deepEqual(s, swimOf(d)); assert(FAMOUS.some(f => s.named.includes(f.name) && f.likes === s.lure)); lures.add(s.lure); assert(SKIES[s.time].includes(s.weather)); assert(!was || was.spot !== s.spot); kinds.add(s.spot + s.time); was = s; assert.equal(new Set(s.named).size, 2); s.named.forEach(n => who.add(n));
  const at = SPOTS.find(p => p.id === s.spot), w = new Water(mulberry(s.seed + 8), s.time, { meet: s.named, x: at.x, z: at.z }); assert.deepEqual(w.fish.filter(f => f.name).map(f => f.name), s.named); reach += w.fish.filter(f => f.name && Math.hypot(f.x - at.x, f.z - at.z) < 30).length; }
assert.equal(who.size, 7); for (let i = 0; i < 400; i++) swimOf(dayOf(Date.UTC(2027, 0, 1 + i))).named.forEach((n, _, all) => { who.add(n); assert.equal(new Set(all).size, 3); }); assert.equal(who.size, FAMOUS.length, 'every legend has its day'); assert(FAMOUS.every(f => f.w - (f.by || .35) >= 8), 'legends are lunkers'); assert(reach === 400, `only ${reach} of 400 famous fish within a cast`);
assert(DAY_CASTS >= CASTS); assert(lures.size >= 4, [...lures].join()); assert.equal(kinds.size, 9); assert.equal(today({ daily: { day: '2020-01-01', left: 0 } }).left, CASTS); assert.equal(today({ daily: { day: dayOf(), left: 11 } }).left, CASTS); assert.deepEqual([[5, 1], [1, 7], [2, 1]].map(([left, n]) => today({ daily: { day: dayOf(), left, casts: Array(n).fill({ end: 'none' }) } }).left), [2, 0, 2], 'a day begun with more casts');
const now = Date.now(), good = { name: ' Sian ', oz: 148, lure: 'soft', spot: 'bridge', day: dayOf(now) };
assert.equal(validEntry(good).name, 'Sian'); assert.equal(cleanName('<b>Siân  O\'Neill!'), "bSiân O'Neill"); assert(isRude('sh1t') && !isRude('Penny'));
for (const bad of [null, {}, { ...good, oz: 400 }, { ...good, oz: 40.5 }, { ...good, name: '' }, { ...good, lure: 'maggot' }, { ...good, day: '2020-01-01' }, { ...good, day: 'x' }, { ...good, scenario: 'loch' }, { ...good, scenario: '' }]) assert.equal(validEntry(bad), null);
assert.equal(validEntry(good).scenario, 'menai');

const open = db => new Board({ storage: { sql: { exec(q, ...a) { if (!a.length && /CREATE/.test(q)) { db.exec(q); return; } const r = db.prepare(q).all(...a); return { toArray: () => r, one: () => r[0] }; } } } }, {});
const b = open(new DatabaseSync(':memory:')), env = { ORIGINS: 'https://benselby2a.github.io', ADMIN: 'k', BOARD: { idFromName: () => 0, get: () => b } };
const ask = async (method, body, headers = {}, q = `?day=${good.day}`) => { const r = await worker.fetch(new Request('https://x/scores' + q, { method, body: body && JSON.stringify(body), headers: { Origin: env.ORIGINS, 'CF-Connecting-IP': body?.name || 'a', ...headers } }), env); return { status: r.status, data: await r.json(), cors: r.headers.get('Access-Control-Allow-Origin') }; };
const A = 'a'.repeat(32), B = 'b'.repeat(32);
assert.deepEqual((await ask('POST', { ...good, device: A })).data, { ok: true, rank: 1 }); assert.equal((await ask('POST', { ...good, name: 'Huw', oz: 200, device: B })).data.rank, 1);
assert.equal((await ask('POST', { ...good, oz: 90, device: A })).data.rank, 2); assert.equal((await ask('POST', { ...good, day: null, device: A })).data.rank, 1);
const taken = await ask('POST', { ...good, name: 'sian', device: B }); assert.equal(taken.status, 200, 'the same name is the same player, from any phone');
const t = await ask('GET'); assert.deepEqual(t.data.day.map(r => [r.name, r.oz]), [['Huw', 200], ['sian', 148]]); assert.equal(t.data.all.length, 1); assert.equal(t.cors, env.ORIGINS);
assert.deepEqual([t.data.places.menai.name, t.data.places.menai.oz, t.data.all[0].scenario], ['Huw', 200, 'menai']); assert(t.data.places.menai.ts >= now);
assert.equal((await ask('POST', { ...good, device: A }, { Origin: 'https://evil.test' })).status, 403); assert.equal((await ask('POST', { ...good, oz: 999, device: A })).status, 422); assert.equal((await ask('POST', { ...good, device: 'x' })).status, 422);
assert.equal((await ask('DELETE', null, {}, '?name=Huw')).status, 403); await ask('DELETE', null, { Authorization: 'Bearer k' }, '?name=Huw'); const less = (await ask('GET')).data; assert.equal(less.day.length, 1); assert.equal(less.places.menai.name, 'Sian', 'the next biggest takes over');
let last; for (let i = 0; i < 12; i++) last = await ask('POST', { ...good, device: A }); assert.equal(last.status, 429);

// one name on two phones: a day keeps the latest swim, all time the biggest, and either may start the day again
{ const s = open(new DatabaseSync(':memory:')), put = (oz, at, dev, day = good.day) => s.add(validEntry({ ...good, day, oz, at }), dev, dev + oz, now), day = () => s.table(good.day).map(r => r.oz);
  put(148, now - 9000, 'one'); put(90, now - 5000, 'two'); assert.deepEqual(day(), [90]); put(148, now - 9000, 'one'); assert.deepEqual(day(), [90], 'an older one sent late');
  put(148, now - 9000, 'one', null); put(90, now - 5000, 'two', null); assert.deepEqual(s.table('').map(r => r.oz), [148]); s.drop('Sian', good.day, 'one', 'x', now); assert.deepEqual(day(), []); }
// a second place: its own biggest, even from somebody who has done better elsewhere
const two = open(new DatabaseSync(':memory:')), put = (name, oz, scenario) => two.add(validEntry({ ...good, name, oz, scenario, day: null }), name, name, now);
put('Sian', 150, 'menai'); put('Sian', 60, 'martins'); put('Huw', 40, 'martins'); assert.deepEqual(two.tables('').all.map(r => r.oz), [150], 'the all-time table is bass alone'); assert.deepEqual(Object.values(two.tables('').places).map(r => [r.name, r.oz]), [['Sian', 150], ['Sian', 60]]);
// a day's challenge away from the Menai Strait: only from the place it is at, in points, with no lure or swim, and none of it in the all-time table
{ const day = '2026-12-26', at = Date.parse(day + 'T12:00Z'), e = { name: 'Sian', device: A, oz: 430, lure: '', spot: '', day, scenario: 'martins' }, v = o => validEntry({ ...e, ...o }, at); assert.deepEqual([v().oz, v().lure, v().n], [430, '', 0]); assert.equal(v({ scenario: 'menai', oz: 100, lure: 'soft', spot: 'bridge' }), null); assert.equal(v({ scenario: 'broads' }), null); assert.equal(v({ oz: 5000 }), null);
  const s = open(new DatabaseSync(':memory:')); assert.equal(s.add(v(), 'a', 'a', at).rank, 1); assert.equal(s.add(v({ name: 'Huw', oz: 300 }), 'b', 'b', at).rank, 2); assert.equal(s.add(v({ day: null }), 'a', 'a', at).rank, 1); const t = s.tables(day); assert.deepEqual([t.day.map(r => r.oz), t.all.length, t.places.martins.oz], [[430, 300], 0, 430]); }
// the famous fish go up by name, but only at their own weight
put('Gwen', 243, 'menai'); const louise = { ...good, day: null, oz: 243, fish: 'Fierce Louise' }; assert.equal(validEntry(louise).fish, 'Fierce Louise'); assert.equal(validEntry({ ...louise, oz: 60 }).fish, ''); assert.equal(validEntry({ ...louise, fish: '<b>' }).fish, '');
two.add(validEntry({ ...louise, name: 'Mair', oz: 245 }), 'mair', 'mair', now); assert.deepEqual([two.tables('').all[0].fish, two.tables('').places.menai.fish, two.tables('').all[1].fish], ['Fierce Louise', 'Fierce Louise', '']);
// the day's count and total weight go with its biggest, if they add up
{ const d = { ...good, n: 3, total: 260 }; assert.deepEqual([validEntry(d).n, validEntry(d).total], [3, 260]); for (const bad of [{ n: 9 }, { n: 1 }, { total: 100 }, { total: 999 }, { day: null }]) assert.equal(validEntry({ ...d, ...bad }).n, 0);
  const s = open(new DatabaseSync(':memory:')), go = (e, i) => s.add(validEntry({ ...e, at: now - 100 }), 'x', 'x' + i, now); go(good, 1); assert.equal(s.table(good.day)[0].n, 0); go(d, 2); assert.deepEqual([s.table(good.day)[0].n, s.table(good.day)[0].total], [3, 260]); go(good, 3); assert.equal(s.table(good.day)[0].n, 3); }
// a day's table holds the heaviest totals as well as the biggest fish, each once
{ const s = open(new DatabaseSync(':memory:')); for (let i = 0; i < 40; i++) s.add(validEntry({ ...good, name: 'A' + i, oz: 100 + i, n: 1, total: 100 + i }), 'x', 'k' + i, now); s.add(validEntry({ ...good, name: 'Bagful', oz: 60, n: 8, total: 470 }), 'x', 'bag', now);
  const rows = s.table(good.day), names = rows.map(r => r.name); assert(names.includes('Bagful') && names[0] === 'A39' && new Set(names).size === names.length && names.length <= 50); assert.equal(rows.at(-1).name, 'Bagful'); }
// a database from before there were places is brought up to date, once
const old = new DatabaseSync(':memory:'); old.exec("CREATE TABLE best (key TEXT, day TEXT, name TEXT, oz INTEGER, lure TEXT, spot TEXT, ts INTEGER, PRIMARY KEY (key, day)); INSERT INTO best VALUES ('sian', '', 'Sian', 148, 'soft', 'bridge', 5), ('sian', '2026-01-01', 'Sian', 90, 'soft', 'bridge', 5), ('huw', '', 'Huw', 99, 'shad', 'church', 6)");
for (let i = 0; i < 2; i++) { const s = open(old).tables(''); assert.deepEqual({ ...s.places.menai }, { name: 'Sian', oz: 148, lure: 'soft', spot: 'bridge', ts: 5, fish: '' }); assert.equal(s.all.length, 2); assert.equal(s.all[0].scenario, 'menai'); }

// the browser's side: what is kept to send, place by place
const store = { 'menai-board': JSON.stringify({ device: A, name: 'Sian', sent: { all: 100 }, waiting: [] }) }, sent = []; globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
globalThis.fetch = async (u, o) => { if (o.body) sent.push(JSON.parse(o.body)); return { status: 200, json: async () => o.body ? { ok: true, rank: 3 } : { day: [], all: [], places: {} } }; };
const mine = createBoard('https://x'), fish = { w: 5, lure: 'soft', spot: 'bridge' };
assert.equal(mine.add(fish), false, 'less than the old best'); mine.add({ ...fish, scenario: 'martins' }); mine.add({ ...fish, w: 4, scenario: 'martins' }); assert.equal(mine.waiting, 1);
assert.deepEqual((await mine.send()).rank, {}, 'a best for the place, not of all time'); assert.deepEqual([sent[0].scenario, sent[0].oz], ['martins', 80]);
mine.add({ ...fish, w: 9, day: dayOf() }); assert.equal(mine.waiting, 2); assert.deepEqual((await mine.send()).rank, { day: 3, all: 3 }); assert(sent.slice(1).every(e => e.scenario === 'menai')); assert.equal(mine.waiting, 0);
// starting the day again: the old score comes off before the new one goes up; the all-time one stays
sent.length = 0; mine.restart(dayOf()); assert.equal(mine.waiting, 1); mine.add({ ...fish, w: 3, day: dayOf() }); await mine.send(); assert.equal(sent[0].drop, dayOf()); assert.deepEqual(sent.slice(1).map(e => [e.day, e.oz]), [[dayOf(), 48]]); assert.equal(mine.waiting, 0);
{ const f = open(new DatabaseSync(':memory:')), e = { ...env, BOARD: { idFromName: () => 0, get: () => f } }, go = async b => (await worker.fetch(new Request('https://x/scores', { method: 'POST', body: JSON.stringify(b), headers: { Origin: env.ORIGINS } }), e)).status;
  await go({ ...good, device: A }); await go({ ...good, day: null, device: A }); assert.equal(await go({ name: 'Sian', device: B, drop: good.day }), 200); assert.equal(f.tables(good.day).day.length, 0, 'the same name on another phone may start the day again'); await go({ ...good, device: A }); assert.equal(await go({ name: 'Huw', device: B, drop: good.day }), 200); assert.equal(f.tables(good.day).day.length, 1, 'another name takes nothing off');
  assert.equal(f.tables('').days.length, 1); assert.equal(await go({ name: 'Sian', device: A, drop: '' }), 422); assert.equal(await go({ name: 'Huw', device: B, drop: 'every' }), 200); assert.equal(f.tables('').all.length, 1); assert.equal(await go({ name: 'sian', device: A, drop: good.day }), 200); assert.deepEqual([f.tables(good.day).day.length, f.tables('').all.length], [0, 1]); await go({ ...good, oz: 40, device: A }); assert.equal(f.tables(good.day).day[0].oz, 40); assert.deepEqual(f.tables('').days, [good.day], 'the days with scores on them'); }
// taking all your scores off: they stay off, though the logbook still has the fish, and what is caught afterwards goes up. So does a swim you were part way through
{ delete store['menai-board']; const a = createBoard('https://x'), was = Date.now() - 5000, d = dayOf(); a.setName('Mair'); a.add({ ...fish, w: 5, at: was }); await a.send(); sent.length = 0; assert.equal(await a.remove(d), true); assert.equal(sent[0].drop, 'every'); assert(a.removed('all') && a.removed(d));
  a.add({ ...fish, w: 5, at: was, day: d }); a.add({ ...fish, w: 5, since: 0 }); assert.equal(a.waiting, 0); a.add({ ...fish, w: 2, at: Date.now() + 5 }); assert.equal(a.waiting, 1, 'a smaller one is your best now');
  await a.remove(null); a.restart(d); a.setName('Mair'); a.add({ ...fish, w: 5, at: was, day: d }); assert.equal(a.waiting, 2, 'the new score, and the old one to come off first'); }
{ const s = open(new DatabaseSync(':memory:')); for (const day of [good.day, null]) for (const name of ['Sian', 'Huw']) s.add(validEntry({ ...good, name, day }), 'x', name + day, now); s.drop('Sian', 'every', 'y', 'z', now); assert.deepEqual([s.table(good.day), s.table('')].map(t => t.map(r => r.name)), [['Huw'], ['Huw']]); assert.equal(s.places().menai.name, 'Huw'); }
// the summary of the day says how the score is getting on
{ delete store['menai-board']; const a = createBoard('https://x'), d = dayOf(); assert.equal(a.standing(d).is, ''); a.add({ ...fish, w: 5, day: d }); assert.equal(a.standing(d).is, 'name'); a.setName('Mair'); assert.equal(a.standing(d).is, 'waiting'); await a.send(); assert.equal(a.standing(d).is, 'up'); }
// go fishing: wherever you stand there is a famous fish within a cast, and the locals say where it is
// the green circles: always some, in reach, clear of the rocks and apart
for (const s of SPOTS) for (let i = 0; i < 12; i++) { const w = new Water(mulberry(i + 3), 'dawn'), g = goodSpots(w, s, s, 30); assert(g.length >= 2 && g.length < 4, `${s.id}: ${g.length}`); assert(g.every(o => Math.hypot(o.x - s.x, o.z - s.z) < 30 + o.r && !landing(o.x, o.z)));
  for (const o of g) { const D = Math.hypot(o.x - s.x, o.z - s.z); assert(clearHome({ x: s.x + (o.x - s.x) / D * 2.4, z: s.z + (o.z - s.z) / D * 2.4 }, o.x, o.z, w.tide), `${s.id}: the line catches on the way home from a good place`);
    const off = Math.hypot(o.at.x - o.x, o.at.z - o.z); assert(off < o.r * .7, 'the place is inside its patch'); } }
for (const s of SPOTS) for (let i = 0; i < 40; i++) { const w = new Water(mulberry(i * 31 + 7), ['dawn', 'midday', 'evening'][i % 3]); w.invite(s.x, s.z); const f = w.fish.filter(f => f.haunt); assert.equal(f.length, 1); assert(Math.hypot(f[0].lie.x - s.x, f[0].lie.z - s.z) < 24, s.id); assert(tipFor(w, { yaw: s.yaw }, s)?.named, s.id + ' has nobody famous'); }
// the name is asked for once, whatever the answer, and is still there next time
{ delete store['menai-board']; const a = createBoard('https://x'); assert.deepEqual([a.askNow(), a.askNow(), createBoard('https://x').askNow()], [true, false, false]); a.setName('Mair'); assert.equal(createBoard('https://x').name, 'Mair'); }
// each score carries when the fish was caught, not when it was sent
{ const then = now - 5 * 36e5; assert.deepEqual([then, now + 9e5, now - 90 * 864e5, 'x', undefined].map(at => validEntry({ ...good, at }, now).at), [then, now, now, now, now]); const f = open(new DatabaseSync(':memory:')); f.add(validEntry({ ...good, at: then }, now), A, A, now);
  assert.equal(f.tables(good.day).day[0].ts, then); assert.equal(f.tables('').places.menai.ts, then); assert(Math.abs(sent.at(-1).at - Date.now()) < 6e4); }
console.log('board: ok');
// the museum: every famous bass has a picture and a full label, true to the rules
{ const { legends, pikes, museumPage } = await import('../js/museum.js'), fs = await import('node:fs'), { FAMOUS } = await import('../js/bass.js'), all = legends({ 'Tall Paul': 2 }), more = pikes({ 'Long John': 1 }); assert.equal(all.length, FAMOUS.length); assert.equal(more.length, 13); assert(more.find(p => p.name === 'Long John').had);
  for (const f of more) { for (const k of ['weight', 'age', 'haunt', 'weak', 'about']) assert(f[k] && !/undefined|NaN/.test(f[k]), `${f.name}: ${k}`); assert(fs.statSync(new URL('../' + f.pic, import.meta.url)).size > 5000, f.pic); }
  for (const f of all) { for (const k of ['weight', 'age', 'haunt', 'weak', 'when', 'about']) assert(f[k] && !/undefined|NaN/.test(f[k]), `${f.name}: ${k}`); assert(fs.statSync(new URL('../' + f.pic, import.meta.url)).size > 5000, f.pic); } assert(/twice/.test(museumPage({ 'Tall Paul': 2 }))); }
