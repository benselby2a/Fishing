// The museum in the logbook: the famous bass, pike, pollack and mullet in their glass cases, each with a label. The pictures are made by tools/legends.mjs. No three.js here
import { FAMOUS, lengthOf } from './bass.js';
import { PIKES } from '../places/pikelegends.js'; import { REEF_LEGENDS } from '../places/reeflegends.js'; import { MULLETS } from '../places/mulletlegends.js';
import { MUSEUM as M } from './museumtext.js';
import { T } from './text.js'; import { LIKES } from './about.js'; import { swimAt } from './swims.js';
import { HOME, OPEN } from './scenarios.js';

// roughly how old a bass of this length is: they grow slowly, and slower as they go
const AGES = [[.25, 3], [.36, 5], [.42, 7], [.5, 9], [.6, 12], [.7, 16], [.8, 20], [.9, 25]];
export function ageOf(len) {
  const i = Math.max(1, AGES.findIndex(a => a[0] >= len)), [a, b] = AGES.at(-1)[0] < len ? AGES.slice(-2) : [AGES[i - 1], AGES[i]];
  return Math.max(2, Math.round(a[1] + (b[1] - a[1]) * (len - a[0]) / (b[0] - a[0])));
}
export const picOf = name => `pics/${name.toLowerCase().replace(/ /g, '-')}.webp`;
// where, when and in what weather one is likeliest to be about, as js/about.js has it
const seenOf = (name, area) => { const [swims, times, skies] = LIKES[name]; return M.seen(swims.map(id => swimAt(area, id).name), times, skies); };
// known: { name: how many times you have landed it }
export const legends = (known = {}) => [...FAMOUS].sort((a, b) => a.w - b.w).map(f => ({ name: f.name, pic: picOf(f.name), weight: M.about(Math.round(f.w)), age: M.years(ageOf(lengthOf(f.w))), fave: T.lureNames[f.likes], seen: seenOf(f.name, HOME), about: M.profiles[f.name], had: known[f.name] || 0 }));

export const pikeAge = lb => Math.round(2 + lb * .42), pollackAge = lb => Math.round(3 + lb * .5), mulletAge = lb => Math.round(4 + lb * 2);
const faveOf = (p, area) => T.lureNamesAt[area]?.[p.fave] || T.lureNames[p.fave];
export const pikes = (known = {}) => PIKES.map(p => ({ name: p.name, pic: picOf(p.name), weight: M.about(Math.round(p.w)), age: M.years(pikeAge(p.w)), haunt: M.pikeHaunts[p.haunt], fave: faveOf(p, 'broads'), seen: seenOf(p.name, 'broads'), weak: M.beats[p.beat], about: M.profiles[p.name], had: [p.name, ...p.was].reduce((a, n) => a + (known[n] || 0), 0) }));
export const reefs = (known = {}) => REEF_LEGENDS.map(p => ({ name: p.name, pic: picOf(p.name), weight: M.about(Math.round(p.w)), age: M.years(pollackAge(p.w)), haunt: M.reefHaunts[p.haunt], fave: faveOf(p, 'reef'), seen: seenOf(p.name, 'reef'), weak: M.paces[p.likes], about: M.profiles[p.name], had: known[p.name] || 0 }));
export const harbour = (known = {}) => MULLETS.map(p => ({ name: p.name, pic: picOf(p.name), weight: M.about(Math.round(p.w)), age: M.years(mulletAge(p.w)), haunt: M.harbourHaunts[p.haunt], fave: faveOf(p, 'lymington'), seen: seenOf(p.name, 'lymington'), weak: M.ways[p.likes], about: M.profiles[p.name], had: known[p.name] || 0 }));

// all the pictures at once, as soon as the logbook is open, so that they are there when the museum is. Each is fetched with a time limit, as on a phone that has been away a request can hang for good without ever
// failing, and asked for again, a little later each time. It goes on the page once it is ready to paint: an iPhone may never get round to one that finishes loading inside a panel that scrolls
const got = {}, wait = ms => new Promise(r => setTimeout(r, ms));
async function fetchOne(src) {
  for (let n = 0; ; n++) {
    const stop = new AbortController(), late = setTimeout(() => stop.abort(), 5000 + n * 3000);
    try {
      const r = await fetch(n ? `${src}?again=${n}` : src, { signal: stop.signal, priority: 'high' }); if (!r.ok) throw new Error(r.status);
      const img = new Image(880, 460), url = URL.createObjectURL(await r.blob()); img.alt = ''; img.decoding = 'sync'; img.src = url;
      await new Promise((yes, no) => { img.onload = yes; img.onerror = no; }); await Promise.race([img.decode?.().catch(() => {}), wait(1500)]); return img;
    } catch (e) { if (n > 6) throw e; } finally { clearTimeout(late); }
    await wait(300 * (n + 1));
  }
}
const pic = src => (got[src] ||= fetchOne(src).catch(() => { delete got[src]; return null; }));      // given up: the next look at the page starts afresh
export function fetchPics() { for (const f of [...FAMOUS, ...PIKES, ...REEF_LEGENDS, ...MULLETS]) pic(picOf(f.name)); }
// puts them in their cases on the page, each as it is ready
export function hangPics(root) { for (const box of root.querySelectorAll('[data-pic]')) pic(box.dataset.pic).then(img => { if (img && box.isConnected) box.replaceChildren(img); else if (box.isConnected) box.textContent = M.noPic; }); }

// area: whose legends to show (js/scenarios.js)
export function museumPage(known, area = HOME) {
  let n = 0; const no = () => `<small class="no">${M.exhibit(++n)}</small>`;
  const cases = (list, rows) => list.map(f => `<article class="exhibit"><div class="case"><div class="hang" data-pic="${f.pic}"></div><b class="plate">${f.name}</b></div>
      <div class="label">${no()}<p>${f.about}</p><dl>${rows.map(k => `<div><dt>${M.labels[k]}</dt><dd>${f[k]}</dd></div>`).join('')}</dl><p class="had ${f.had ? 'yes' : ''}">${f.had ? M.landed(f.had) : M.notYet}</p></div></article>`).join('');
  const rooms = {
    menai: () => `<h3>${M.strait}</h3><p class="intro">${M.legendsMore}</p>${cases(legends(known), ['weight', 'age', 'seen', 'fave'])}`,
    broads: () => `<h3>${M.broads}</h3><p class="intro">${M.broadsMore}</p>${cases(pikes(known), ['weight', 'age', 'seen', 'haunt', 'fave', 'weak'])}`,
    reef: () => `<h3>${M.guernsey}</h3><p class="intro">${M.guernseyMore}</p>${cases(reefs(known), ['weight', 'age', 'seen', 'haunt', 'fave', 'weak'])}`,
    lymington: () => `<h3>${M.harbour}</h3><p class="intro">${M.harbourMore}</p>${cases(harbour(known), ['weight', 'age', 'seen', 'haunt', 'fave', 'weak'])}`,
  };
  return `<p class="intro">${M.intro}</p><div class="order" role="group" aria-label="${M.regions}">${OPEN.map(s => `<button data-region="${s.id}" aria-pressed="${s.id === area}">${T.menu.areaNames[s.id]}</button>`).join('')}</div>${rooms[area]()}
    <button class="how" data-log>${M.back}</button>`;
}
