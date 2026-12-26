// What the card says about a pike or a pollack. No page or three.js here.
import { pikeAge, pollackAge } from '../js/museum.js';
import { WORDS } from './words.js';
export const LUNKER = { pike: 20, pollack: 14 };        // lb
// f: { kind, w, len, name, t: seconds it fought, from: metres off when hooked }
export function fishCard(f, { best, by, lure, time, count = 1, name }) {
  const H = WORDS.haul[f.kind];
  return { weight: f.w, length: f.len, name: f.name, title: H.title(f.w), species: H.species, latin: H.latin, best, by, lunker: f.w >= LUNKER[f.kind], lure, spot: WORDS[name].title, tide: WORDS.haul.when[time], hooked: f.from, fight: f.t, age: (f.kind === 'pike' ? pikeAge : pollackAge)(f.w), fact: H.facts[(count - 1) % H.facts.length] };
}
