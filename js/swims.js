// The swims at each place, the first being the one the daily challenge uses away from the Menai Strait (there it goes round them all, js/daily.js). No page or three.js here.
// An id is lower case letters, is used at one place only, and never changes once there are scores under it. short: for a button. about: one line for the menu. soon: not finished, so not on the menu, though the address still opens it
import { SPOTS } from './strait.js'; import { T } from './text.js';
export const SWIMS = {
  menai: SPOTS.map(s => ({ id: s.id, name: s.name, short: T.spotShort[s.id], about: s.about })),
  reef: [
    { id: 'lighthouse', name: 'Off the Lighthouse', short: 'Lighthouse', about: 'At anchor off the point, with rocks and reefs close by.' },
    { id: 'telegraph', name: 'Telegraph Bay', short: 'Telegraph', about: 'Tucked in under the cliffs. Shallower, with weedy ledges.' },
    { id: 'peastacks', name: 'The Pea Stacks', short: 'Pea Stacks', about: 'Deep water at the foot of the tall rocks.' },
  ],
  broads: [
    { id: 'staging', name: 'The Old Staging', short: 'Staging', about: 'Open water, with a reedy island and old posts.' },
    { id: 'dyke', name: 'Reedy Dyke', short: 'Dyke', about: 'A narrow channel with reeds down both sides. Mind your aim.' },
    { id: 'boathouse', name: 'Boathouse Bay', short: 'Boathouse', about: 'A small, sheltered bay full of old lilies.' },
  ],
  lymington: [
    { id: 'quay', name: 'Town Quay', short: 'Town Quay', about: 'Off the pontoon, looking back at the Ship Inn. Mind the ropes.' },
    { id: 'outlet', name: 'The Outlet', short: 'Outlet', about: 'Where the river comes under the road. Let the current carry it.' },
    { id: 'bath', name: 'Bath Road', short: 'Bath Road', about: 'Open river off the long pontoon, with mullet round the moorings.' },
  ],
};
export const swimsAt = place => (SWIMS[place] || []).filter(s => !s.soon);
export const swimAt = (place, id) => SWIMS[place]?.find(s => s.id === id) || SWIMS[place]?.[0];
export const swimName = id => Object.values(SWIMS).flat().find(s => s.id === id)?.name || '';
