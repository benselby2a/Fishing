// What winding does to a hooked fish, the same for all of them (js/fight.js, places/reeffight.js, places/pikefight.js). No page or three.js here.
// While you wind it always comes in, if only slowly when it is fresh and pulling; it can only go further out when you stop. What that costs shows on the gauge: the green is squeezed.
import { clamp, lerp } from './strait.js';
export const WIND = .15;          // slower than this, m/s, is not winding
// how far off it can be at the most after dt seconds, if it was d before; h: as heeding() below. near: closer in than this it can move about
export const holds = (d, wind, stamina, dt, near = 0, h = 0) => wind < WIND ? Infinity : Math.max(near, d - Math.min(1.2, wind) * (.12 + .33 * (1 - stamina) + TURNED.comes * Math.max(0, h)) * dt);
// within reach of the net, or nearly, winding soon wears out what fight is left, however slack the line: it never hangs about at your feet
export const spent = (stamina, d, net, wind, dt) => wind < WIND || d > net + .5 ? stamina : Math.max(0, stamina - .2 * dt);
// a run that wants a lean, to one side, comes no more often than this, in seconds from the start of one to the next. Any other goes straight away from you, and only wants you to stop winding
export const LEANS = 10;
export const sideways = F => { if (F.t - (F.leant ?? -99) < LEANS) return false; F.leant = F.t; return true; };
// k: how much of the line's patience is used up, 0..1. The green is squeezed at once, to half its width, and to a quarter only in the last of it; and the needle climbs from v, the tension, well into the red
export const HOT = .17, FULL = .74, HALF = FULL / 2, LEAST = FULL / 4, LAST = .75;
export const squeeze = k => { k = clamp(k); return k < LAST ? lerp(FULL, HALF, Math.sqrt(k / LAST)) : lerp(HALF, LEAST, (k - LAST) / (1 - LAST)); }, climb = (v, k) => clamp(k > 0 ? Math.max(v, lerp(v, .84, Math.sqrt(clamp(k)))) : v);
// what you do about a run that wants a lean, -1..1, eased: 1 leaning as the arrow says, -1 ignoring it once you have had time to. need: which way to lean, -1, 1 or 0. And what that does to the green, which it widens
// or narrows (to THIN at the least), and to how fast winding uses up the line's patience
export const WIDE = .92, THIN = .28, NOTICE = 1.1, heeding = (h, need, lean, since, dt) => h + ((!need ? 0 : lean * need > .25 ? 1 : since > NOTICE ? -1 : 0) - h) * Math.min(1, dt * 5);
export const widened = (green, h) => h > 0 ? Math.min(WIDE, green * (1 + .6 * h)) : Math.max(Math.min(green, THIN), green * (1 + .6 * h)), wears = h => h > 0 ? 1 - .85 * h : 1 - .6 * h;
// and what it does to the fish, the same for all: turned, it loses strength you can see go, and comes in as you wind; let have its way, it gets some back, and a big one may throw the hook. a second, of the whole of its strength
export const TURNED = { takes: .038, gives: .012, most: .95, comes: .55, throws: .035 };
export const swayed = (stamina, h, dt) => h > 0 ? Math.max(0, stamina - TURNED.takes * h * dt) : h < 0 && stamina < TURNED.most ? Math.min(TURNED.most, stamina - TURNED.gives * h * dt) : stamina;
// the chance this moment that it throws the hook, big: 0..1
export const throwing = (h, big, dt) => h < -.6 ? TURNED.throws * big * dt : 0;
