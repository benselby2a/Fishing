// Playing the Broads: what is the Broads' own, for swimplay.js.
import * as R from './broads.js';
import { PIKE } from './pikefight.js';
import { playWith } from './swimplay.js';
import { WORDS } from './words.js';
const W = WORDS.broads;
export const playBroads = playWith({ R, W, kind: 'pike', first: 'surface', BIG: 15, place: 'broads', EIGHT: R.EIGHT, home: R.EIGHT.from + R.TIP - .3, limit: PIKE.limit, rules: (seed, o) => new R.Broads(seed, o), spots: R.goodSpots, model: f => R.lengthOf(f.w), best: (g, bed, time) => R.goodDepth(bed, time),
  tell: (g, a, turning) => (g.eight ? W.sweep[turning ? (turning < 0 ? 'left' : 'right') : ''] : W.twitch[a]), from: F => (F.mood === 'run' && Math.abs(F.right || 0) > .3 ? -Math.sign(F.right) : 0), shakes: F => (F.mood === 'sulk' ? .6 : 0),
  over: p => { const s = R.shore(p.x, p.z); return s < 0 ? { bad: 'reeds', text: W.reedy } : { text: s < 1.6 ? W.besideReeds : '' }; } });
