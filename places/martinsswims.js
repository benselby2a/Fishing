// The other swims off St Martin's Point (js/swims.js): where the boat lies in the real world at each, and what is to be seen from her. Drawing only, no three.js. The first swim, off the lighthouse, is not here.
// at: metres east and north of the lighthouse; face: which way you look, degrees from north. rays: how far round the land is drawn to either side of that (radians), and in how many; fine: [from, to, step] metres off, where it is drawn finely.
// strays: rocks to look at in the game's own x and z, as STRAYS in martinsland.js: all out of reach of a cast. shags and buoys as in martinslife.js. teeth: the points of a stack, metres east and north, half the width, height.
// coasts: which of the far ones show. trees: where they stand, [E, E], [N, N], how high the ground must be, how thick (less is thicker), how near the brow. run: how the tide goes past
export const VIEWS = {
  // tucked in under the cliffs, with the point and its light to the right
  telegraph: { at: [-120, -90], face: 8, rays: [-2, 1.15, 290], fine: [70, 270, 1.45], run: [.12, .05], light: true, coasts: ['icart', 'jethou', 'herm', 'sark'],
    strays: [[-28, 29, 3.4, 1.9], [-33, 34, 2, .8], [-13, 13, 2.2, .7], [46, 22, 4, 2.2], [51, 27, 2, .8], [31, 7, 2.8, 1.2], [9, 4, 1.6, .5], [66, 40, 2.4, 1]],
    shags: [[26.4, 38.9, 1.8, 0], [46.2, 21.8, -2, 1], [45.4, 22.6, -1.2, 0], [-28, 29, .6, 0]], buoys: [[-9, 27, [.90, .48, .05]], [44, 40, [.85, .16, .05]]],
    trees: { E: [-700, -120], N: [-60, 420], y: 46, gap: .42, brow: 4 }, houses: [[-318, 236, 34, 12, 8.5], [-352, 262, 18, 12, 6], [-420, 120], [-300, 330]] },
  // close under the tall stacks off Jerbourg Point, which run away to the left, with the head over them
  peastacks: { at: [-672, -385], face: 312, rays: [-1.25, 1.95, 290], fine: [36, 150, .8], run: [.5, .1], coasts: ['icart'],
    teeth: [[-712, -312, 14, 31], [-703, -322, 10, 22], [-722, -302, 12, 24], [-698, -309, 8, 13], [-722, -362, 9.5, 22], [-728, -371, 8, 15], [-715, -355, 7, 11.5], [-738, -398, 7.5, 17], [-733, -405, 6, 10], [-742, -434, 5.5, 8], [-668, -330, 4.6, 5], [-675, -323, 3.6, 3.4]],
    strays: [[-28, 38, 2.6, 1.4], [35, 24, 2.4, 1.1], [56, 41, 3.6, 2.2], [60, 47, 2, .8]],
    shags: [[2, 39.6, 1.6, 1], [56, 41, -1.4, 0], [-28, 38, .5, 1]], buoys: [[27, 34, [.85, .16, .05]], [-9, 53, [.90, .48, .05]]],
    trees: { E: [-900, -250], N: [-120, 200], y: 58, gap: .5, brow: 5 }, houses: [[-470, 60], [-560, 20], [-520, 150]] },
};
