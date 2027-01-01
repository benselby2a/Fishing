// The legendary mullet of Lymington harbour, named after people from Dad's Army. No page or three.js here.
// w: lb, give or take .2. haunt: where it is to be found (harbour.js): the head, the back or the middle of the shoal, or somewhere of its own. likes: what it is like to catch (WAYS)
// fave: its favourite lure, which brings it to look a little oftener (favours in ratings.js); told on the card before a free trip, and in the logbook
// tone, stout: its colouring and build (createFish in fishes.js)
import { mulberry } from '../js/strait.js';
// reach: how much further off a heavy splash frightens it; shiny: how much further it will come to a spinner; keen: how much more it needs before it takes
export const WAYS = { soft: { reach: 1.3 }, steady: {}, nervy: { reach: 1.8 }, shiny: { shiny: 1.7 }, slow: { keen: .12 } };
export const MULLETS = [
  { name: 'Private Pike', fave: 'spinner', w: 4.5, haunt: 'sergeant', likes: 'steady', tone: [1.10, 1.10, 1.12], stout: .90 },
  { name: 'Private Godfrey', fave: 'jig', w: 5.0, haunt: 'shallows', likes: 'slow', tone: [1.18, 1.16, 1.10], stout: .98 },
  { name: 'Private Walker', fave: 'gold', w: 5.5, haunt: 'boats', likes: 'shiny', tone: [.86, .84, .80], stout: .94 },
  { name: 'Private Frazer', fave: 'jig', w: 6.0, haunt: 'dark', likes: 'slow', tone: [.62, .66, .74], stout: .90 },
  { name: 'Corporal Jones', fave: 'spinner', w: 6.5, haunt: 'tail', likes: 'nervy', tone: [1.06, 1.02, .94], stout: 1.0 },
  { name: 'Sergeant Wilson', fave: 'jig', w: 7.0, haunt: 'yachts', likes: 'soft', tone: [1.06, 1.08, 1.10], stout: .96 },
  { name: 'Warden Hodges', fave: 'gold', w: 7.5, haunt: 'lights', likes: 'nervy', tone: [.92, .80, .72], stout: 1.10 },
  { name: 'Captain Mainwaring', fave: 'spinner', w: 8.25, haunt: 'head', likes: 'soft', tone: [.98, .94, .90], stout: 1.16 },
].map((p, i) => ({ ...p, by: .2, kind: 'mullet', face: 451 + i * 7 }));
// what there is at each swim besides the shoal (lies in harbour.js)
const AT = { quay: ['dark', 'lights', 'boats', 'yachts', 'shallows'], outlet: ['dark', 'lights', 'shallows'], bath: ['dark', 'lights', 'boats', 'yachts'] };
export const haunts = swim => h => ['head', 'tail', 'sergeant'].includes(h) || (AT[swim] || AT.quay).includes(h);
// the three that are about, from the seed alone: one of the heaviest, one from the middle, one of the lightest, of those with somewhere to be at this swim. has(haunt): whether there is such a place there
export function mulletLegendsOf(seed, has = () => true) { const r = mulberry((seed ^ 0x2f6b1a37) >>> 0), one = l => { const m = l.filter(p => has(p.haunt)); return m[Math.floor(r() * m.length)]; }; return [one(MULLETS.slice(5)), one(MULLETS.slice(3, 5)), one(MULLETS.slice(0, 3))]; }
