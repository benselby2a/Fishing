// What winding does to a hooked fish, the same for all of them (js/fight.js, places/reeffight.js, places/pikefight.js). No page or three.js here.
// While you wind it comes in, if only slowly when it is fresh and pulling. It goes further out when you stop, or when a big one runs hard (strips, below). What that costs shows on the gauge: the green is squeezed.
import { clamp, lerp, smooth } from './strait.js';
// metres of line for a turn of the handle, and how much quicker a hooked fish comes than a lure: pike does for mullet too
export const PER_TURN = { bass: .62, pollack: .95, pike: .62 }, HAUL = { bass: 1, pollack: 1.35, pike: 1.25 };
// a big fish running hard takes line even while you wind, m/s: none under the first weight, all of it by the second (mullet by the weight they fight like), less as it tires, and none once it is turned. Nothing is lost by it but time, if you keep winding gently
export const STRIPS = { bass: [5, 12], pollack: [6, 14], pike: [10, 24], most: 1.2, spent: .3 };
export const strips = (kind, w, running, stamina, h) => running ? STRIPS.most * smooth(...STRIPS[kind], w) * clamp((stamina - STRIPS.spent) / (1 - STRIPS.spent)) * (1 - clamp(h * 1.5)) : 0;
export const WIND = .15;          // slower than this, m/s, is not winding
// how far off it can be at the most after dt seconds, if it was d before; h: as heeding() below. near: closer in than this it can move about
export const holds = (d, wind, stamina, dt, near = 0, h = 0) => wind < WIND ? Infinity : Math.max(near, d - Math.min(1.2, wind) * (.12 + .33 * (1 - stamina) + TURNED.comes * Math.max(0, h)) * dt);
// within reach of the net, or nearly, winding soon wears out what fight is left, however slack the line: it never hangs about at your feet
export const spent = (stamina, d, net, wind, dt) => wind < WIND || d > net + .5 ? stamina : Math.max(0, stamina - .2 * dt);
// a run that wants a lean, to one side, comes no more often than this, in seconds from the start of one to the next. Any other goes straight away from you, and only wants you to wind gently
export const LEANS = 10;
export const sideways = F => { if (F.t - (F.leant ?? -99) < LEANS) return false; F.leant = F.t; return true; };
// k: how much of the line's patience is used up, 0..1. The green is squeezed at once, to half its width, and to a quarter only in the last of it; and the needle climbs from v, the tension, well into the red
export const HOT = .17, FULL = .74, HALF = FULL / 2, LEAST = FULL / 4, LAST = .75;
export const squeeze = k => { k = clamp(k); return k < LAST ? lerp(FULL, HALF, Math.sqrt(k / LAST)) : lerp(HALF, LEAST, (k - LAST) / (1 - LAST)); }, climb = (v, k) => clamp(k > 0 ? Math.max(v, lerp(v, .84, Math.sqrt(clamp(k)))) : v);
// what you do about a run that wants a lean, -1..1, eased: 1 leaning as the arrow says, -1 ignoring it once you have had time to. need: which way to lean, -1, 1 or 0. And what that does to the green, which it widens
// or narrows (to THIN at the least), and to how fast winding uses up the line's patience
export const WIDE = .92, THIN = .28, NOTICE = 1.1, heeding = (h, need, lean, since, dt) => h + ((!need ? 0 : lean * need > .25 ? 1 : since > NOTICE ? -1 : 0) - h) * Math.min(1, dt * 5);
export const widened = (green, h, steady = 0) => h >= 0 ? Math.min(WIDE, green * (1 + .6 * h) * (1 + STEADILY.wide * steady)) : Math.max(Math.min(green, THIN), green * (1 + .6 * h)), wears = h => h > 0 ? 1 - .85 * h : 1 - .6 * h;
// and what it does to the fish, the same for all: turned, it loses strength you can see go, and comes in as you wind; let have its way, it gets some back, and a big one may throw the hook. a second, of the whole of its strength
export const TURNED = { takes: .038, gives: .012, most: .95, comes: .55, throws: .035 };
export const swayed = (stamina, h, dt) => h > 0 ? Math.max(0, stamina - TURNED.takes * h * dt) : h < 0 && stamina < TURNED.most ? Math.min(TURNED.most, stamina - TURNED.gives * h * dt) : stamina;
// the chance this moment that it throws the hook, big: 0..1
export const throwing = (h, big, dt) => h < -.6 ? TURNED.throws * big * dt : 0;
// how hard you wind, as a share of a brisk hold of the handle (STEADY, m/s, at each place: one turn a second is .72 of it everywhere, so safe), smoothed, so that dabbing at it counts as winding gently.
// Under HARD is always safe, even against a run; over it the line's patience goes, the faster the harder you wind (pushing: 0..1).
// Under SLOW, or stopped, the line loosens: the needle slides left into the grey (GREY), and there the hook may drop out at any moment
export const STEADY = Object.fromEntries(Object.keys(HAUL).map(k => [k, PER_TURN[k] * HAUL[k] / .72])), HARD = .8, SLOW = .22, GREY = .13, LOOSE = { takes: 1.8, back: 3, grace: .35, chance: .3 };
export const effort = (e, wind, steady, dt) => e + (Math.min(1.6, wind / steady) - e) * Math.min(1, dt / .35), pushing = e => clamp((e - HARD) / .3);
// slow and steady is what tires a fish: k grows to 1 over a few seconds of winding between SLOW and HARD, and goes when you stop, or wind hard. Then it tires at its full rate and the green is wider; stopping and starting, it gets its breath back between
export const STEADILY = { takes: 3, stop: 1, hard: 2, least: .7, most: 1.08, wide: .22 };
export const steadied = (k, e, dt) => clamp(k + (e < SLOW ? -1 / STEADILY.stop : e > HARD + .1 ? -1 / STEADILY.hard : 1 / STEADILY.takes) * dt), tires = k => lerp(STEADILY.least, STEADILY.most, k);
// what to say about it: a key of GAME
export const coaching = (F, thrash, run) => F.loose > .6 ? 'slackLine' : F.takes > .3 && F.push < .15 ? 'taking' : F.push > .15 && (thrash || run) ? thrash ? 'ease' : 'stop' : F.steady > .75 ? 'steady' : 'windNow';
export const loosen = (k, e, dt) => clamp(k + (e < SLOW ? (1 - e / SLOW) / LOOSE.takes : -LOOSE.back) * dt), 
  // where the needle lies: further right the faster you wind, to the edge of the yellow flat out, and moved a little by how hard the fish pulls (v). used: as in climb()
  pace = e => e < 1 ? lerp(.24, .6, clamp((e - SLOW) / (1 - SLOW))) : lerp(.6, .74, clamp((e - 1) / .6)),
  needle = (v, k, used, e) => climb(lerp(pace(e) + .15 * (Math.min(.8, v) - .4), .04, k), used * (1 - k));
// true the moment it slips the hook. F: a fight; hold: how well the hook is in, 1 or so
export const slips = (F, dt, hold = 1) => { F.slack = F.gauge < GREY ? F.slack + dt : 0; return !F.gentle && F.slack > LOOSE.grace * hold && F.rand() < LOOSE.chance / hold * dt; };
