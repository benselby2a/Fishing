// How the lures away from the Menai Strait compare, out of 5 and 9 in all, as LURES in js/bass.js: draw, from how far off fish come to it; set, how surely a strike goes home; keep, how
// well it stays in. The first of each is the challenge's, and all threes: the place's own numbers. No three.js. tests/places.test.mjs checks that the bars are true
export const RATINGS = {
  reef: { soft: { draw: 3, set: 3, keep: 3 }, shad: { draw: 2, set: 3, keep: 4 }, metal: { draw: 4, set: 3, keep: 2 } },
  broads: { surface: { draw: 3, set: 3, keep: 3 }, shad: { draw: 2, set: 4, keep: 3 }, metal: { draw: 4, set: 2, keep: 3 } },
  lymington: { spinner: { draw: 3, set: 3, keep: 3 }, gold: { draw: 4, set: 3, keep: 2 }, jig: { draw: 2, set: 4, keep: 3 } },
};
// notice: metres further off; slip: how much oftener a strike doesn't go home; window: how much longer there is to strike; grip: how much longer it stands bad handling
export const powerOf = (place, id) => { const { draw, set, keep } = RATINGS[place][id] || { draw: 3, set: 3, keep: 3 }; return { draw: 1 + .18 * (draw - 3), window: 1 + .15 * (set - 3), slip: [0, .2, .1, 0, -.06, -.1][set], grip: [0, .5, .7, 1, 1.4, 1.8][keep] }; };
