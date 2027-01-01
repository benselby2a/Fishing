// node tests/cast.test.mjs : a cast is the same everywhere: reach by lure, the cost of the wrong force, its time in the air, and stopping short of what is in the way
import assert from 'node:assert/strict'; import fs from 'node:fs'; import { REACH, flying, perfect, said, thrown } from '../js/cast.js'; import { GAME } from '../js/gametext.js'; import { LURES } from '../js/bass.js'; import { WORDS } from '../places/words.js';
const mid = () => .5, clear = () => '', at = (power, d = 20, reach = 33, shut = clear, rand = mid) => thrown(power, d, reach, shut, rand);
{ const c = at(.5); assert.deepEqual([c.d, c.turn, c.force, c.off, c.hit], [20, 0, '', null, null]); assert(c.neat > .99 && perfect(c, 1)); assert.equal(said(c, 1)[0], GAME.perfect); assert.deepEqual(said(c, .7, 'x'), [GAME.good, 'x']); }
{ const hard = at(.9), soft = at(.1); assert(hard.d > 26 && soft.d < 14, `${hard.d} ${soft.d}`); assert(said(hard, .1)[1].includes('too far') && said(soft, .1)[1].includes('short')); assert(hard.high > at(.5, hard.d).high, 'a hard one goes up'); assert(Math.abs(at(.9, 20, 33, clear, () => 1).turn) > .05, 'and wide'); }
assert(at(.9, 30).d <= 33 * 1.1); assert(at(.5, 30).lasts > at(.5, 10).lasts + .5, 'longer in the air the further it goes');
{ const c = at(.5, 20, 33, (k, d) => d > 15 && 'reeds'); assert(c.d <= 15 && c.d > 14.6 && c.hit === 'reeds', `stops short: ${c.d} ${c.hit}`); assert.equal(said(c, 1)[0], GAME.blocked.reeds); assert(!perfect(c, 1)); assert.equal(at(.5, 20, 33, (k, d) => d > 12 && d < 15 && 'rock').d, 20, 'over what is on the way'); }
{ const c = at(.5), from = { x: 0, y: 3, z: 2 }, a = flying(c, 0, from, 4, 20), b = flying(c, 1, from, 4, 20, .1); assert.deepEqual([a.x, a.y, a.z], [0, 3, 2]); assert(Math.abs(b.y - .1) < 1e-9 && b.x === 4 && b.z === 20); }
// every lure there is has a reach, and words for whatever can stop it
const ids = { menai: LURES, ...Object.fromEntries(['reef', 'broads', 'lymington'].map(p => [p, WORDS[p].lures])) };
for (const p in ids) assert.deepEqual(ids[p].map(l => l.id).sort(), Object.keys(REACH[p]).sort(), p);
for (const f of ['broads', 'harbour', 'reef']) { const s = fs.readFileSync(new URL(`../places/${f}play.js`, import.meta.url), 'utf8'), [, w] = s.match(/bad: '(\w+)'/); assert(GAME.blocked[w], `${f}: ${w}`); assert(REACH[s.match(/place: '(\w+)'/)[1]]); }
for (const f of ['js/game.js', 'places/aim.js']) assert(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').includes('thrown('), `${f} uses js/cast.js`);
console.log('ok cast');
