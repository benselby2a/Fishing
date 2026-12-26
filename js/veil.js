// The loading screen, put up as you leave for another page: that page opens with the same one, so there is never an old picture or a blank in between.
import { T } from './text.js';
// go: called once it has been drawn. stuck: called if, after a quarter of a minute, you are still here
// why: a line under the name, if there is something to say
export function veil(go, stuck = () => {}, why = '') {
  document.getElementById('loading')?.remove(); const el = document.createElement('div'); el.id = 'loading'; el.setAttribute('role', 'status');
  el.innerHTML = `<div class="inner"><img src="favicon.svg" alt="" width="104" height="104"><h1>${T.name}${why && `<small>${why}</small>`}</h1><div class="bar"><i></i></div><p class="now"><span>${T.loading.start}</span><b>0%</b></p><ul></ul></div>`;
  document.body.append(el); window.hold = true;        // the main game stops drawing (js/main.js): the phone has enough to do
  setTimeout(go, 60); setTimeout(() => { el.remove(); window.hold = false; stuck(); }, 15e3);
}
export const leaveFor = to => veil(() => location.assign(to));
