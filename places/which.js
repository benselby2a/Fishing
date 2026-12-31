// Which place this page is for, from its address: the loading screen (js/loader.js) and the game (play.js) both ask. See play.js for what may be in it
import { swimAt } from '../js/swims.js'; import { challengeOf, dayAfter, dayOf, practiceOf } from '../js/challenge.js';
export const AWAY = ['reef', 'broads', 'falmouth', 'chesil', 'lymington'];
export function which(search = location.search) {
  const q = new URLSearchParams(search), day = /^\d{4}-\d\d-\d\d$/.test(q.get('day')) ? q.get('day') : dayOf();
  const today = q.has('practice') ? practiceOf(q.has('day') ? day : dayAfter(day)) : q.has('daily') ? { ...challengeOf(day), practice: day !== dayOf() } : null;
  const name = [today?.place, q.get('place')].find(p => AWAY.includes(p)) || 'reef';
  return { q, day, today, name, swim: swimAt(name, today ? '' : q.get('swim')) };        // the challenge is always at a place's first swim
}
