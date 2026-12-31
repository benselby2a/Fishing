// How a day's challenge away from the Menai Strait went, for the same summary as there (result in js/menu.js): on its own page, and from the main menu afterwards.
import { WORDS } from '../places/words.js';
import { runOf } from './challenge.js';
import { swimAt } from './swims.js'; import { kindsOf, scenarioOf } from './scenarios.js';
export function awayOut(c, more) {
  const r = c.practice ? c.run : runOf(c), kind = kindsOf(c.place)[0];
  return { day: c.day, best: r.best, casts: r.casts, title: WORDS.haul[kind]?.title(r.best) || '', kind, swim: { name: [swimAt(c.place, c.spot)?.name, scenarioOf(c.place).name].filter(Boolean).join(', '), time: c.time, weather: c.weather }, ...more };
}
