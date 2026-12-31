// do the five lures' bars tell the truth?
import assert from 'node:assert'; import { BRIDGE, Fight, IDS, SPOTS, TIDE, TIMES, Water, bank, clear, cover, dt, inWater, landing, lengthOf, mean, mulberry, playing, row, session, show, sum, tipOf, weightText } from './angler.mjs';
{
  // by somebody who never leans, or next to nothing would be lost
  const by = {}; for (const id of IDS) { const S = [0, 1, 2, 3, 4, 5].flatMap(k => SPOTS.flatMap(p => TIMES.map(t => session(k * 31 + p.x * 3 + t.length, p, t, id, 6, { skill: 'straight' })))), F = S.flatMap(s => s.fights); by[id] = { bites: sum(S, s => s.hits), set: F.length / sum(S, s => s.hits), lost: F.filter(f => ['threw', 'pulled', 'tore', 'slack'].includes(f.end)).length / F.length }; }
  if (show) console.log(JSON.stringify(by)); for (const id of ['shad', 'minnow', 'soft']) by[id].bites += sum([6, 7, 8, 9, 10, 11].flatMap(k => SPOTS.flatMap(p => TIMES.map(t => session(k * 31 + p.x * 3 + t.length, p, t, id, 6, { skill: 'straight' })))), s => s.hits); by.surface.bites *= 2; by.metal.bites *= 2;       // twice as many for the three that are nearly level: chance alone can put them out of order in fewer
  const most = (k, d) => IDS.slice().sort((a, b) => d * (by[b][k] - by[a][k]))[0];
  assert.equal(most('bites', 1), 'surface'); assert.equal(most('set', 1), 'minnow'); assert(['surface', 'metal'].every(k => by[k].lost > by.soft.lost), 'the sandeel holds them best'); assert(by.shad.bites > by.minnow.bites && by.shad.bites > by.soft.bites, 'the sandeel or minnow draws more than the shad');
}
