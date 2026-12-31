// Playing the Broads: what is the Broads' own, for bankplay.js.
import * as R from './broads.js';
import { playWith } from './bankplay.js';
import { WORDS } from './words.js';
const W = WORDS.broads;
export const playBroads = playWith({ R, W, kind: 'pike', first: 'surface', BIG: 15, SHORT: 6, LONG: 38, lure: 1.7, EIGHT: R.EIGHT, rules: (seed, o) => new R.Broads(seed, o), spots: R.goodSpots, over: p => { const s = R.shore(p.x, p.z); return s < 0 ? { bad: true, text: W.reedy } : { text: s < 1.6 ? W.besideReeds : '' }; } });
