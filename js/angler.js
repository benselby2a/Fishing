// How the water answers a beginner and a regular, and what counts as a big fish. No page or three.js here.
import { clamp } from './strait.js';
export const LUNKER = 8, MIN_CM = 42;

// what the water makes of you. ease: 1 for a beginner, gone after ten fish; it only ever helps with small ones.
// craft: how good the ordinary fish run, growing as you keep at it. lady: the chance that the biggest of all is about
export function angler(log) {
  return { ease: clamp(1 - log.count / 10), craft: clamp(log.count / 40), lady: Math.min(.4, .03 + log.count * .004 + (log.best >= LUNKER ? .08 : 0) + (log.best >= 10 ? .1 : 0)) };
}
