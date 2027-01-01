// Playing Lymington harbour: what is the harbour's own, for swimplay.js.
import { DECK, EYE, SWIM, TIP, YOU, lengthOf, local, weightText } from './lymington.js';
import { Harbour, cover, depth, goodDepth, shore } from './harbour.js';
import { playWith } from './swimplay.js';
import { createShoal } from './shoalview.js'; import { clock } from './ferryview.js'; import { along, ferries } from './ferry.js';
import { PIKE } from './pikefight.js';
import { WORDS } from './words.js';
const W = WORDS.lymington;
export const playHarbour = playWith({ R: { get DECK() { return DECK; }, EYE, TIP, YOU, cover, depth, goodDepth, lengthOf, weightText, shore }, W, kind: 'mullet', first: 'spinner', BIG: 5.6, place: 'lymington', lure: 2.8, home: TIP + 2.1, limit: PIKE.limit, model: f => lengthOf(f.w), best: (g, bed, time) => goodDepth(bed, time), tell: (g, a) => W.twitch[a],
  from: F => (F.mood === 'run' && Math.abs(F.right || 0) > .3 ? -Math.sign(F.right) : 0), shakes: F => (F.mood === 'sulk' ? .6 : 0), rules: (seed, o) => new Harbour(seed, o), spots: g => g.spots(), track: (g, l) => g.track(l), sight: o => { const s = createShoal(o); let next = 0, pan = 0; return { reset() { clock.t = null; s.reset(); }, update(g, ...a) { clock.t = SWIM === 'bath' ? g.sea : null; s.update(g, ...a); if (SWIM !== 'bath') return;
    // the ferry is heard as it goes by, and its wash breaks up the water in front of you
    const dt = a[0]; if ((next -= dt) < 0) { const near = Math.max(0, ...ferries(g.sea).filter(f => f.moving).map(f => { const [x, z] = local(...along(f.d)), d = Math.hypot(x, z); pan = -x / d; return 1 - d / 300; })); next = near ? 3.4 : .5; if (near) o.sound?.play('ferry', .12 + .6 * near * near, pan); }
    if (Math.random() < dt * 16 * g.wash) { const d = 5 + 30 * Math.random(), q = (Math.random() - .5) * 1.9; o.stage.ripple(Math.sin(q) * d, Math.cos(q) * d, .8 + Math.random() * .7); } } }; },
  over: p => { const s = shore(p.x, p.z); return s < -.2 ? { bad: 'edge', text: W.solid[SWIM] } : { text: s < 1.6 ? W.beside[SWIM] : '' }; } });
