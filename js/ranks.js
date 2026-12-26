// What you have to show for it: ranks by your best fish, and how the Strait answers a regular. No page or three.js here.
import { clamp } from './strait.js';
export const LUNKER = 8, MIN_CM = 42;

// a rank for your best fish, in lb. Names in gametext.js
export const RANKS = [0, .1, 3, 5, 8, 10, 13, 16];
export function rankOf(best) { let i = 0; while (i < RANKS.length - 1 && best >= RANKS[i + 1]) i++; return i; }
// { rank, next: weight of the next rank or null, part: how far there from the last, 0 to 1 }
export function progress(best) {
  const rank = rankOf(best), next = RANKS[rank + 1] ?? null;
  return { rank, next, part: next ? clamp((best - RANKS[rank]) / (next - RANKS[rank])) : 1 };
}

// what the water makes of you. ease: 1 for a beginner, gone after ten fish; it only ever helps with small ones.
// craft: how good the ordinary fish run, growing as you keep at it. lady: the chance that the biggest of all is about
export function angler(log) {
  return { ease: clamp(1 - log.count / 10), craft: clamp(log.count / 40), lady: Math.min(.4, .03 + log.count * .004 + (log.best >= LUNKER ? .08 : 0) + (log.best >= 10 ? .1 : 0)) };
}
