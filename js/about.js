// Who is about: three of the legends, decided by the swim, the time of day and the weather. The same conditions always bring the same three. No page or three.js here.
import { FAMOUS } from './bass.js';
import { PIKES, legendsOf } from '../places/pikelegends.js'; import { REEF_LEGENDS, reefLegendsOf } from '../places/reeflegends.js'; import { MULLETS, haunts, mulletLegendsOf } from '../places/mulletlegends.js';
// what each likes: [swims, times, weathers], told in the logbook. Every one is to be met somewhere: tests/about.test.mjs
export const LIKES = {
  'Cheeky Charlie': [['church', 'bridge'], ['dawn'], ['mist', 'rain']], 'Jumping Jojo': [['swellies'], ['midday'], ['windy', 'grey']], 'Tall Paul': [['bridge'], ['evening'], ['snow', 'windy']],
  'Mighty Jude': [['church', 'bridge'], ['midday'], ['fair', 'snow']], 'Terrible Trevor': [['bridge'], ['evening'], ['windy', 'rain']], 'Fierce Louise': [['church', 'swellies'], ['dawn'], ['still', 'mist']], 'Big Ben': [['swellies'], ['dawn', 'evening'], ['mist', 'still', 'grey']],
  'Draco Malfoy': [['dyke'], ['midday'], ['fair', 'windy']], 'Severus Snape': [['staging'], ['evening'], ['grey', 'mist']], 'Sirius Black': [['boathouse'], ['dawn'], ['still', 'rain']],
  'Mad-Eye Moody': [['staging', 'dyke'], ['midday'], ['windy', 'snow']], 'Professor McGonagall': [['boathouse'], ['dawn'], ['still', 'fair']],
  'Albus Dumbledore': [['boathouse'], ['midday'], ['snow', 'fair']], 'Hagrid': [['dyke'], ['dawn'], ['rain', 'windy']], 'Lord Voldemort': [['staging'], ['evening'], ['mist', 'grey']],
  'Mickey Pearce': [['telegraph'], ['midday'], ['windy', 'fair']], 'Raquel': [['lighthouse', 'peastacks'], ['evening'], ['still', 'grey']], 'Rodney': [['lighthouse'], ['midday'], ['grey', 'rain']], 'Trigger': [['telegraph', 'peastacks'], ['dawn'], ['fair', 'snow']],
  'Boycie': [['telegraph'], ['midday'], ['still', 'fair']], 'Uncle Albert': [['peastacks'], ['dawn'], ['mist', 'rain']], 'Del Boy': [['lighthouse'], ['evening'], ['windy', 'snow']],
  'Private Pike': [['quay'], ['midday'], ['fair', 'still']], 'Private Godfrey': [['outlet'], ['midday'], ['still', 'fair']], 'Private Walker': [['bath', 'quay'], ['evening'], ['mist', 'grey']], 'Private Frazer': [['outlet', 'bath'], ['dawn'], ['mist', 'rain']],
  'Corporal Jones': [['quay'], ['midday'], ['windy', 'snow']], 'Sergeant Wilson': [['bath'], ['dawn'], ['still', 'fair']], 'Warden Hodges': [['outlet'], ['evening'], ['grey', 'rain']], 'Captain Mainwaring': [['quay'], ['midday'], ['snow', 'windy']],
};
// until this day a challenge's three came from the day alone, and days gone by must keep theirs
export const SINCE = '2027-01-02', drawn = day => !!day && day < SINCE;
// one from each of these: the heaviest, the middling, the lightest
const SETS = { broads: [PIKES.slice(5), PIKES.slice(3, 5), PIKES.slice(0, 3)], reef: [REEF_LEGENDS.slice(4), REEF_LEGENDS.slice(2, 4), REEF_LEGENDS.slice(0, 2)], lymington: [MULLETS.slice(5), MULLETS.slice(3, 5), MULLETS.slice(0, 3)] };
// the same toss every time between two who like it equally well
const toss = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h = Math.imul(h ^ h >>> 15, 2246822507); return ((h ^ h >>> 13) >>> 0) / 4294967296; };
const likes = (p, swim, time, sky) => { const [s, t, w] = LIKES[p.name]; return s.includes(swim) * 1.6 + t.includes(time) * 1.3 + w.includes(sky) * 1.3 + toss([p.name, swim, time, sky].join()) * 1.2; };
// the three, heaviest set first. o: { swim, time, sky }
export function aboutAt(place, { swim, time, sky }) {
  const first = l => l.reduce((a, b) => (likes(b, swim, time, sky) > likes(a, swim, time, sky) ? b : a));
  if (place !== 'menai') { const has = place === 'lymington' ? haunts(swim) : () => true; return SETS[place].map(l => first(l.filter(p => has(p.haunt)))); }
  // Big Ben only when everything suits him: low light, and the weather he likes
  const ben = FAMOUS.find(f => f.tier === 2), all = LIKES[ben.name].every((l, i) => l.includes([swim, time, sky][i])), here = [all ? ben : first(FAMOUS.filter(f => f.tier === 1)), first(FAMOUS.filter(f => !f.tier))];
  return [...here, first(FAMOUS.filter(f => f.tier < 2 && !here.includes(f)))];
}
// the same for the places away from the Strait, with a challenge of a day gone by as it was
export const whoIs = (place, { swim, time, sky, seed, day }) => drawn(day) ? { reef: reefLegendsOf, broads: legendsOf, lymington: s => mulletLegendsOf(s, haunts(swim)) }[place](seed) : aboutAt(place, { swim, time, sky: sky || 'fair' });
