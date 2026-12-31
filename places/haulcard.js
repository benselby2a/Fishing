// What the card says about a pike, a pollack or a mullet. No page or three.js here.
import { mulletAge, pikeAge, pollackAge } from '../js/museum.js';
import { WORDS } from './words.js';
export const LUNKER = { pike: 20, pollack: 14, mullet: 6 };        // lb
// f: { kind, w, len, name, t: seconds it fought, from: metres off when hooked }
export function fishCard(f, { best, by, lure, time, count = 1, name }) {
  const H = WORDS.haul[f.kind];
  return { weight: f.w, length: f.len, name: f.name, title: H.title(f.w), species: H.species, latin: H.latin, best, by, lunker: f.w >= LUNKER[f.kind], lure, spot: WORDS[name].title, tide: WORDS.haul.when[time], hooked: f.from, fight: f.t, age: ({ pike: pikeAge, mullet: mulletAge }[f.kind] || pollackAge)(f.w), fact: H.facts[(count - 1) % H.facts.length] };
}
