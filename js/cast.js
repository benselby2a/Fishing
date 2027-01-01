// A cast, the same everywhere: how far each lure goes, what the wrong force does, how long it is in the air, what stops it short, and what is said of it. Used by js/game.js and places/aim.js, swimplay.js. No page or three.js here.
import { clamp, lerp } from './strait.js'; import { GAME, GOOD, forceOf, forceSaid } from './gametext.js';
export const NEAR = 6, START = 18, TURN = .42, OUT = 9;          // the nearest you can aim and where the ring starts, metres; and how fast it goes round, radians a second, and out, metres a second
// how far each lure can be cast, metres
export const REACH = {
  menai: { shad: 33, metal: 40, minnow: 34, surface: 32, soft: 30 },
  reef: { soft: 30, shad: 33, metal: 36 },          // any further and it would be among the rocks that are only to look at
  broads: { surface: 38, shad: 33, metal: 40 },          // a glide bait is a heavy thing
  lymington: { spinner: 34, gold: 36, jig: 32 },
};
export const swing = d => TURN * (14 / (d + 6));
// power: 0..1, .5 being right; d: where the ring is; reach: of the lure; shut(k, d): what is in the way at k radians off the ring and d metres out, if anything; rand: 0..1.
// Gives turn: how far off the ring's line it goes; d: where it lands; hit: what stopped it short; high and lasts: its flight, metres and seconds; neat: 0..1; force: 'soft', 'hard' or ''; off: what to say of that, or null
export function thrown(power, d, reach, shut, rand) {
  const off = power - .5, miss = Math.sign(off) * Math.max(0, Math.abs(off) - GOOD), want = clamp(d * (1 + miss * 1.3), 4, reach * 1.1), turn = (rand() - .5) * (.012 + Math.abs(miss) * .5), force = forceOf(power);
  let to = want; while (to > 3 && shut(turn, to)) to -= .3; to = Math.max(3, to);
  return { power, force, turn, d: to, hit: want - to > .8 ? shut(turn, to + .6) || null : null, high: 1.2 + to * .11 * (off > .2 ? 1.6 : 1), lasts: .45 + to / 24, neat: clamp(1.15 - Math.abs(off) * 4), off: forceSaid(force, (want - d) * 3.281) };
}
// where it is, q: 0..1 of the way, from the rod tip to (x, z) on water at `level`
export const flying = (c, q, from, x, z, level = 0) => ({ x: lerp(from.x, x, q), y: lerp(from.y, level, q * q) + Math.sin(Math.PI * q) * c.high, z: lerp(from.z, z, q), h: Math.atan2(z - from.z, x - from.x), pitch: lerp(.5, -.8, q) });
// neat: once it is known where it came down; beside: words for what that is next to. Gives what to say: a heading and a line
export const PERFECT = .97, perfect = (c, neat) => !c.hit && neat > PERFECT;
export const said = (c, neat, beside = '') => c.off ? [...c.off, 3.4] : c.hit ? [GAME.blocked[c.hit] || GAME.good, ''] : neat > PERFECT ? [GAME.perfect, GAME.perfectMore] : [GAME.good, beside];
// it goes in: a heavy spoon with a smack, anything else with a plop. pan: -1..1
export const goesIn = (stage, sound, x, z, id, pan) => { const metal = id === 'metal'; stage.splash(x, z, metal ? .3 : .16); sound.play(metal ? 'splash' : 'plop', .5, pan); };
