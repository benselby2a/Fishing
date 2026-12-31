// Playing Lymington harbour: what is the harbour's own, for bankplay.js.
import { DECK, EYE, SWIM, TIP, YOU, lengthOf, weightText } from './lymington.js';
import { Harbour, LONG, SHORT, cover, depth, goodDepth, shore } from './harbour.js';
import { playWith } from './bankplay.js';
import { createShoal } from './shoalview.js';
import { WORDS } from './words.js';
const W = WORDS.lymington;
export const playHarbour = playWith({ R: { get DECK() { return DECK; }, EYE, TIP, YOU, cover, depth, goodDepth, lengthOf, weightText }, W, kind: 'mullet', first: 'spinner', BIG: 5.6, SHORT, LONG, lure: 2.8, rules: (seed, o) => new Harbour(seed, o), spots: g => g.spots(), track: (g, l) => g.track(l), sight: createShoal,
  over: p => { const s = shore(p.x, p.z); return s < -.2 ? { bad: true, text: W.solid[SWIM] } : { text: s < 1.6 ? W.beside[SWIM] : '' }; } });
