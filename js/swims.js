// The swims at each place, the first being the one the daily challenge uses away from the Menai Strait (there it goes round them all, js/daily.js). No page or three.js here.
// An id is lower case letters, is used at one place only, and never changes once there are scores under it. short: for a button. about: one line for the menu
import { SPOTS } from './strait.js'; import { T } from './text.js';
export const SWIMS = {
  menai: SPOTS.map(s => ({ id: s.id, name: s.name, short: T.spotShort[s.id], about: s.about })),
  reef: [
    { id: 'lighthouse', name: 'Off the Lighthouse', short: 'Lighthouse', about: 'At anchor off the point, with rocks and reefs close by.' },
    { id: 'telegraph', name: 'Telegraph Bay', short: 'Telegraph', about: 'Tucked in under the cliffs. Shallower, with weedy ledges.' },
    { id: 'peastacks', name: 'The Pea Stacks', short: 'Pea Stacks', about: 'Deep water at the foot of the tall rocks.' },
    { id: 'marble', name: 'Marble Bay', short: 'Marble Bay', about: 'Round the corner, below the woods. Reefs scattered over sand.' },
  ],
  broads: [
    { id: 'staging', name: 'The Old Staging', short: 'Staging', about: 'Open water, with a reedy island and old posts.' },
    { id: 'dyke', name: 'Reedy Dyke', short: 'Dyke', about: 'A narrow channel with reeds down both sides. Mind your aim.' },
    { id: 'boathouse', name: 'Boathouse Bay', short: 'Boathouse', about: 'A small, sheltered bay full of old lilies.' },
    { id: 'mill', name: 'Mill Reach', short: 'Mill', about: 'Wide water below the mill. Long casts pay.' },
  ],
};
export const swimsAt = place => SWIMS[place] || [];
export const swimAt = (place, id) => swimsAt(place).find(s => s.id === id) || swimsAt(place)[0];
export const swimName = id => Object.values(SWIMS).flat().find(s => s.id === id)?.name || '';
