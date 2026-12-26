// The museum in the logbook: a little local history, and the famous bass, pike and pollack in their glass cases, each with a label. The pictures are made by tools/legends.mjs. No three.js here
import { FAMOUS, lengthOf } from './bass.js';
import { PIKES } from '../places/pikelegends.js'; import { REEF_LEGENDS } from '../places/reeflegends.js';
import { MUSEUM as M } from './museumtext.js';
import { T } from './text.js';
import { HOME, OPEN } from './scenarios.js';

// roughly how old a bass of this length is: they grow slowly, and slower as they go
const AGES = [[.25, 3], [.36, 5], [.42, 7], [.5, 9], [.6, 12], [.7, 16], [.8, 20], [.9, 25]];
export function ageOf(len) {
  const i = Math.max(1, AGES.findIndex(a => a[0] >= len)), [a, b] = AGES.at(-1)[0] < len ? AGES.slice(-2) : [AGES[i - 1], AGES[i]];
  return Math.max(2, Math.round(a[1] + (b[1] - a[1]) * (len - a[0]) / (b[0] - a[0])));
}
export const picOf = name => `pics/${name.toLowerCase().replace(/ /g, '-')}.webp`;
// known: { name: how many times you have landed it }
export const legends = (known = {}) => [...FAMOUS].sort((a, b) => a.w - b.w).map(f => ({ name: f.name, pic: picOf(f.name), weight: M.about(Math.round(f.w)), age: M.years(ageOf(lengthOf(f.w))), haunt: M.haunts[f.area], weak: T.lureNames[f.likes], when: M.when[f.likes], about: M.profiles[f.name], had: known[f.name] || 0 }));

export const pikeAge = lb => Math.round(2 + lb * .42), pollackAge = lb => Math.round(3 + lb * .5);
export const pikes = (known = {}) => PIKES.map(p => ({ name: p.name, pic: picOf(p.name), weight: M.about(Math.round(p.w)), age: M.years(pikeAge(p.w)), haunt: M.pikeHaunts[p.haunt], weak: M.beats[p.beat], about: M.profiles[p.name], had: [p.name, ...p.was].reduce((a, n) => a + (known[n] || 0), 0) }));
export const reefs = (known = {}) => REEF_LEGENDS.map(p => ({ name: p.name, pic: picOf(p.name), weight: M.about(Math.round(p.w)), age: M.years(pollackAge(p.w)), haunt: M.reefHaunts[p.haunt], weak: M.paces[p.likes], about: M.profiles[p.name], had: known[p.name] || 0 }));

// all the pictures at once, as soon as the logbook is open, so that they are there when the museum is. (Not loading="lazy": an iPhone may never get round to one inside a panel that scrolls)
const got = {};
export function fetchPics() { for (const f of [...FAMOUS, ...PIKES, ...REEF_LEGENDS]) if (!got[f.name]) { const i = got[f.name] = new Image(); again(i); i.src = picOf(f.name); } }
// one that doesn't come is asked for again, a little later each time
export function again(img) { let n = 0; img.addEventListener('error', () => { if (++n < 7) setTimeout(() => { img.src = img.src.split('?')[0] + '?again=' + n; }, 400 * n * n); }); }

// area: whose legends to show (js/scenarios.js). The Strait has its places too
export function museumPage(known, area = HOME) {
  let n = 0; const no = () => `<small class="no">${M.exhibit(++n)}</small>`;
  const cases = (list, rows) => list.map(f => `<article class="exhibit"><div class="case"><img src="${f.pic}" width="880" height="460" alt=""><b class="plate">${f.name}</b></div>
      <div class="label">${no()}<p>${f.about}</p><dl>${rows.map(k => `<div><dt>${M.labels[k]}</dt><dd>${f[k]}</dd></div>`).join('')}</dl><p class="had ${f.had ? 'yes' : ''}">${f.had ? M.landed(f.had) : M.notYet}</p></div></article>`).join('');
  const rooms = {
    menai: () => `<h3>${M.strait}</h3>${M.places.map(([name, sub, about]) => `<article class="label">${no()}<h4>${name}</h4><p class="sub">${sub}</p><p>${about}</p></article>`).join('')}<h3>${M.legends}</h3><p class="intro">${M.legendsMore}</p>${cases(legends(known), ['weight', 'age', 'haunt', 'weak', 'when'])}`,
    broads: () => `<h3>${M.broads}</h3><p class="intro">${M.broadsMore}</p>${cases(pikes(known), ['weight', 'age', 'haunt', 'weak'])}`,
    reef: () => `<h3>${M.guernsey}</h3><p class="intro">${M.guernseyMore}</p>${cases(reefs(known), ['weight', 'age', 'haunt', 'weak'])}`,
  };
  return `<p class="intro">${M.intro}</p><div class="order" role="group" aria-label="${M.regions}">${OPEN.map(s => `<button data-region="${s.id}" aria-pressed="${s.id === area}">${T.menu.areaNames[s.id]}</button>`).join('')}</div>${rooms[area]()}
    <button class="how" data-log>${M.back}</button>`;
}
