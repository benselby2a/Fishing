// Playing Lymington harbour: what is the harbour's own, for swimplay.js.
import { DECK, EYE, SWIM, TIP, YOU, lengthOf, weightText } from './lymington.js';
import { Harbour, cover, depth, goodDepth, shore } from './harbour.js';
import { playWith } from './swimplay.js';
import { createShoal } from './shoalview.js';
import { PIKE } from './pikefight.js';
import { WORDS } from './words.js';
const W = WORDS.lymington;
export const playHarbour = playWith({ R: { get DECK() { return DECK; }, EYE, TIP, YOU, cover, depth, goodDepth, lengthOf, weightText, shore }, W, kind: 'mullet', first: 'spinner', BIG: 5.6, place: 'lymington', lure: 2.8, home: TIP + 2.1, limit: PIKE.limit, model: f => lengthOf(f.w), best: (g, bed, time) => goodDepth(bed, time), tell: (g, a) => W.twitch[a],
  from: F => (F.mood === 'run' && Math.abs(F.right || 0) > .3 ? -Math.sign(F.right) : 0), shakes: F => (F.mood === 'sulk' ? .6 : 0), rules: (seed, o) => new Harbour(seed, o), spots: g => g.spots(), track: (g, l) => g.track(l), sight: createShoal,
  over: p => { const s = shore(p.x, p.z); return s < -.2 ? { bad: 'edge', text: W.solid[SWIM] } : { text: s < 1.6 ? W.beside[SWIM] : '' }; } });
