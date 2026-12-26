// What winding does to a hooked fish, the same for all of them (js/fight.js, places/reeffight.js, places/pikefight.js). No page or three.js here.
// While you wind it always comes in, if only slowly when it is fresh and pulling; it can only go further out when you stop. What that costs shows on the gauge: the green is squeezed.
import { clamp, lerp } from './strait.js';
export const WIND = .15;          // slower than this, m/s, is not winding
// how far off it can be at the most after dt seconds, if it was d before. near: closer in than this it is only held
export const holds = (d, wind, stamina, dt, near = 0) => wind < WIND ? Infinity : d <= near ? d : Math.max(near, d - Math.min(1.2, wind) * (.12 + .33 * (1 - stamina)) * dt);
// k: how much of the line's patience is used up, 0..1. The green is squeezed at once, to half its width, and to a quarter only in the last of it; and the needle climbs from v, the tension, well into the red
export const HOT = .17, FULL = .74, HALF = FULL / 2, LEAST = FULL / 4, LAST = .75;
export const squeeze = k => { k = clamp(k); return k < LAST ? lerp(FULL, HALF, Math.sqrt(k / LAST)) : lerp(HALF, LEAST, (k - LAST) / (1 - LAST)); }, climb = (v, k) => clamp(k > 0 ? Math.max(v, lerp(v, .84, Math.sqrt(clamp(k)))) : v);
