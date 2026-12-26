// node tests/update.test.mjs : picking up a new version, and that js/version.js is up to date
import assert from 'node:assert'; import { createHash } from 'node:crypto'; import { fresh } from '../tools/stamp.mjs'; import { createUpdates, parse, CHECK } from '../js/update.js'; import { BUILD, FILES } from '../js/version.js';
const sha = s => createHash('sha256').update(s).digest('hex').slice(0, 16), site = { 'js/a.js': 'new a', 'lib/three.js': 'same', 'index.html': 'page' };
const files = Object.fromEntries(Object.entries(site).map(([f, s]) => [f, sha(s)])), text = b => `export const BUILD = '${b}';\nexport const FILES = ${JSON.stringify(files, null, 1)};\n`;
let t = 1e6, live = 'new', free = false, went = 0, asked = [], down = false; const kept = {}, store = { getItem: k => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; } };
const get = async (f, o) => { asked.push([f, o.cache]); if (down) throw new Error('no signal'); return new Response(f.startsWith('js/version.js') ? text(live) : f === './' ? 'page' : site[f]); };
const make = build => createUpdates({ free: late => free === 'late' ? late : free, go: () => went++, get, now: () => t, store, mine: { build, files: { ...files, 'js/a.js': 'old' } } });
let u = make('new'); await u.look(); assert.equal(u.ready, null);                                  // nothing new
u = make('old'); down = true; await u.look(); assert.equal(u.ready, null); down = false;           // no signal
t += CHECK.soonest; site['js/a.js'] = 'half way'; await u.look(); assert.equal(u.ready, null); site['js/a.js'] = 'new a';      // the site is still changing over
t += CHECK.soonest; asked = []; await u.look(); assert.equal(u.ready, 'new'); assert.equal(went, 0); assert(!asked.some(a => a[0] === 'lib/three.js')); assert(asked.some(a => a[0] === 'js/a.js' && a[1] === 'reload'));
assert(u.offered); u.dismiss(); assert(!u.offered); free = 'late'; t += CHECK.patience + 1; u.step(); assert.equal(went, 0, 'turned down'); await u.look(); assert(!u.offered);
free = false; u = make('old'); await u.look(); assert(u.offered); free = 'late'; u.step(); assert.equal(went, 0); t += CHECK.patience + 1; u.step(); u.step(); assert.equal(went, 1);            // waits, then goes, once
free = true; u = make('old'); await u.look(); assert.equal(went, 1); t += CHECK.again + 1; await u.look(); assert.equal(went, 2);        // came back old: no going round and round
free = false; t += CHECK.again + 1; u = make('old'); await u.look(); u.restart(); u.restart(); assert.equal(went, 3, 'the button, whatever else is going on');
assert.equal(parse('nonsense'), null); assert(BUILD && Object.keys(FILES).length > 20); assert(fresh(), 'js/version.js is out of date: run node tools/stamp.mjs');
assert(!Object.keys(FILES).some(f => !/^(js|lib|places|sounds)\/|^(index\.html|style\.css|manifest\.webmanifest)$/.test(f)), 'only what the game loads may bring up the update message');
{ const { NEEDS, SIZES } = await import('../js/version.js'); for (const place of ['reef', 'broads']) assert([...NEEDS.all, ...NEEDS[place]].every(f => SIZES[f] > 0) && NEEDS[place].some(f => f.includes('view')), 'the loading screen knows what ' + place + ' downloads'); }
console.log('update: ok');
