// How the lures away from the Menai Strait compare, out of 5 and 9 in all, as LURES in js/bass.js: draw, from how far off fish come to it; set, how surely a strike goes home; keep, how
// well it stays in. The first of each is the challenge's, and all threes: the place's own numbers. No three.js. tests/places.test.mjs checks that the bars are true
import { FAVOUR } from '../js/bass.js';
export const RATINGS = {
  reef: { soft: { draw: 3, set: 3, keep: 3 }, shad: { draw: 2, set: 3, keep: 4 }, metal: { draw: 4, set: 3, keep: 2 } },
  broads: { surface: { draw: 3, set: 3, keep: 3 }, shad: { draw: 2, set: 4, keep: 3 }, metal: { draw: 4, set: 2, keep: 3 } },
  lymington: { spinner: { draw: 3, set: 3, keep: 3 }, gold: { draw: 4, set: 3, keep: 2 }, jig: { draw: 2, set: 4, keep: 3 } },
};
// notice: metres further off; slip: how much oftener a strike doesn't go home; window: how much longer there is to strike; grip: how much longer it stands bad handling
export const powerOf = (place, id) => { const { draw, set, keep } = RATINGS[place][id] || { draw: 3, set: 3, keep: 3 }; return { draw: 1 + .18 * (draw - 3), window: 1 + .15 * (set - 3), slip: [0, .2, .1, 0, -.06, -.1][set], grip: [0, .5, .7, 1, 1.4, 1.8][keep] }; };
// What the light and the weather do for each lure on a free trip, as WORK and SKY do on the Menai Strait: from how far off fish come to it. Anything not here makes no difference.
// A challenge has one lure for everybody, so there none of this counts (the rules are given no sky)
const SUITS = {
  reef: { soft: { still: 1.2, snow: 1.2 }, shad: { grey: 1.65, rain: 1.65, mist: 1.65 }, metal: { midday: 1.2, dawn: .8, evening: .8, windy: 1.3, still: .75, grey: .7, rain: .7, mist: .8, snow: .7 } },      // natural in clear quiet water, a thumping tail in dull light, a flash in the sun or a chop
  broads: { surface: { dawn: 1.15, evening: 1.15, midday: .8, still: 1.2, mist: 1.15, grey: 1.05, rain: .65, windy: .7, snow: .7 }, shad: { midday: .9, rain: 1.5, snow: 1.5 }, metal: { midday: 1.15, dawn: .9, evening: .9, windy: 1.25, still: .75, mist: .85, rain: .75, snow: .75 } },
  lymington: { spinner: { fair: 1.15, midday: 1.05, still: .75, snow: .85, windy: .85 }, gold: { midday: .85, fair: .85, still: .75, snow: .9, grey: 1.25, rain: 1.25, mist: 1.25, windy: 1.25 }, jig: { still: 1.65, snow: 1.6 } },
};
export const suits = (place, id, time, sky) => { const s = sky && SUITS[place]?.[id] || {}; return (s[time] ?? 1) * (s[sky] ?? 1); };
// f: a fish; id: the lure in the water. favours: how much oftener it comes to look; easier: how much less it needs, of its interest, before it bites
export const favours = (f, id) => (f.fave === id ? FAVOUR : 1), easier = (f, id) => (f.fave === id ? .025 : 0);
