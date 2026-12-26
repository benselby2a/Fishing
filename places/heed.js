// What a tip is worth away from the Menai Strait, and the help somebody new gets. l: the lure, whose pleased (1, fading over five seconds) is a tip just followed, and nag (0..1) one let go by.
// The numbers are set so that following the tips pays about as well as it does on the Menai Strait: tools/compare.mjs
import { clamp } from '../js/strait.js';
export const nagOf = l => ['good', 'sink', 'stuck'].includes(l.advice) ? 0 : clamp((l.told - 1.3) / 1.2);
// whether it was you who put it right, and not just the bed falling away: was is the pace when the tip came up
export const did = l => (l.advice === 'faster' ? l.pace > l.was + .1 : l.advice === 'slower' ? l.pace < l.was - .1 : true);
// how readily one comes to look, and how fast one that has come warms to it
export const come = l => (1 + 2.5 * l.pleased) * (1 - .9 * nagOf(l)), warm = l => (1 + 1.5 * l.pleased) * (1 - .85 * nagOf(l));
// ease: 1 for a first trip, 0 after ten fish, as angler() in js/angler.js. Only ever for the small ones, and never in a challenge
export const SMALL = 7, easeOf = (ease, w) => (w < SMALL ? ease : 0);
// now and then a fish shows at the top, over where it lies: a hint of where to cast. seconds to the next
export const showing = (r, low) => (low ? 7 + r() * 9 : 12 + r() * 14);
