// What winding does to a hooked fish, the same for all of them (js/fight.js, places/reeffight.js, places/pikefight.js). No page or three.js here.
// While you wind it always comes in, if only slowly when it is fresh and pulling; it can only go further out when you stop. What that costs shows on the gauge: the green is squeezed.
import { clamp, lerp } from './strait.js';
export const WIND = .15;          // slower than this, m/s, is not winding
// how far off it can be at the most after dt seconds, if it was d before. near: closer in than this it can move about
export const holds = (d, wind, stamina, dt, near = 0) => wind < WIND ? Infinity : Math.max(near, d - Math.min(1.2, wind) * (.12 + .33 * (1 - stamina)) * dt);
// and how near at the least: with fight left in it, it closes by less and less the nearer it is to within net of you, so that it is worn out before it arrives
export const keeps = (d, dt, net) => d - Math.max(.12, (d - net) * .22) * dt;
// within reach of the net, or nearly, winding soon wears out what fight is left, however slack the line: it never hangs about at your feet
export const spent = (stamina, d, net, wind, dt) => wind < WIND || d > net + .5 ? stamina : Math.max(0, stamina - .2 * dt);
// k: how much of the line's patience is used up, 0..1. The green is squeezed at once, to half its width, and to a quarter only in the last of it; and the needle climbs from v, the tension, well into the red
export const HOT = .17, FULL = .74, HALF = FULL / 2, LEAST = FULL / 4, LAST = .75;
export const squeeze = k => { k = clamp(k); return k < LAST ? lerp(FULL, HALF, Math.sqrt(k / LAST)) : lerp(HALF, LEAST, (k - LAST) / (1 - LAST)); }, climb = (v, k) => clamp(k > 0 ? Math.max(v, lerp(v, .84, Math.sqrt(clamp(k)))) : v);
