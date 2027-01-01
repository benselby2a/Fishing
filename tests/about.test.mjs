// who is about: the same three for the same swim, time and weather; everybody to be met somewhere; and the water agrees with the card
import assert from 'node:assert'; import { LIKES, SINCE, aboutAt, whoIs } from '../js/about.js'; import { SKIES, dayOf } from '../js/daily.js'; import { OPEN } from '../js/scenarios.js'; import { swimsAt } from '../js/swims.js';
import { FAMOUS } from '../js/bass.js'; import { PIKES } from '../places/pikelegends.js'; import { REEF_LEGENDS } from '../places/reeflegends.js'; import { MULLETS, haunts } from '../places/mulletlegends.js'; import { challengeOf } from '../js/challenge.js'; import { posterOf } from '../js/daycard.js';
const ALL = { menai: FAMOUS, broads: PIKES, reef: REEF_LEGENDS, lymington: MULLETS }, show = process.env.SHOW;
for (const { id } of OPEN) {
  const met = {}, sets = new Set(); let n = 0;
  for (const s of swimsAt(id)) for (const time of Object.keys(SKIES)) for (const sky of SKIES[time]) {
    const l = aboutAt(id, { swim: s.id, time, sky }), names = l.map(f => f.name); n++; sets.add([...names].sort().join()); assert.deepEqual(aboutAt(id, { swim: s.id, time, sky }), l); assert.equal(new Set(names).size, 3, `${id} ${s.id} ${time} ${sky}: ${names}`);
    for (const f of l) { met[f.name] = (met[f.name] || 0) + 1; if (id === 'lymington') assert(haunts(s.id)(f.haunt), `${f.name} has nowhere to be at ${s.id}`); if (f.name === 'Big Ben') assert(time !== 'midday'); }
  }
  for (const f of ALL[id]) { const [swims, times, skies] = LIKES[f.name]; assert(met[f.name] >= 5, `${f.name} turns up ${met[f.name]} times in ${n}`); for (const s of swims) { assert(swimsAt(id).some(o => o.id === s), `${f.name}: ${s}`); if (id === 'lymington') assert(haunts(s)(f.haunt), `${f.name} at ${s}`); } assert(times.some(t => skies.some(k => SKIES[t].includes(k))));
    assert(swims.some(swim => times.some(time => skies.some(sky => SKIES[time].includes(sky) && aboutAt(id, { swim, time, sky }).some(o => o.name === f.name)))), `${f.name} is not where the logbook says`); }
  assert(sets.size >= 6, `${id}: only ${sets.size} different threes`); if (show) console.log(id, n, sets.size, met);
}
// a day gone by keeps the three it had, whatever its weather; and every legend has its day before long
{ const o = { swim: 'staging', time: 'dawn', seed: 7 }, names = x => whoIs('broads', { ...o, ...x }).map(f => f.name).join(); assert.equal(names({ sky: 'rain', day: '2026-12-31' }), names({ sky: 'mist', day: '2026-12-31' })); assert.equal(names({ sky: 'rain', day: SINCE }), names({ sky: 'rain', day: SINCE, seed: 99 })); }
const met = new Set(); for (let i = 0; i < 500; i++) { const day = dayOf(Date.parse(SINCE) + i * 864e5); if (challengeOf(day).place === 'falmouth') continue; const { who } = posterOf(day); assert.equal(who.length, 3); who.forEach(f => met.add(f.name)); }
const never = Object.values(ALL).flat().filter(f => !met.has(f.name)).map(f => f.name); assert.deepEqual(never, [], 'never in a challenge: ' + never);
// a day's table: the biggest fish, then the heavier total
{ const { ranked } = await import('../js/scoreboard.js'), r = (name, big, total, ts) => ({ name, oz: big, big, total, n: 2, ts }); assert.equal(ranked([r('a', 90, 90, 1), r('b', 90, 150, 3), r('c', 80, 300, 2), r('d', 95, 95, 4)], 'big').map(o => o.name).join(''), 'dbac'); }
console.log('about: ok');
