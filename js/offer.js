// The strip that says there is a new version, with Restart and a cross to turn it down. On the main menu it stands in the toast's place, and between
// casts under the buttons at the top. where: 'title', 'aim', or null for nowhere
import { T } from './text.js'; import { ICONS } from './icons.js';
export function createOffer(root, { restart, dismiss }) {
  const el = document.createElement('div'); el.className = 'offer'; el.setAttribute('role', 'status');
  el.innerHTML = `<b>${T.offer.ready}</b><button class="main">${T.offer.restart}</button><button class="no" aria-label="${T.offer.dismiss}" title="${T.offer.dismiss}">${ICONS.close}</button>`;
  el.querySelector('.main').addEventListener('click', restart); el.querySelector('.no').addEventListener('click', () => { dismiss(); el.remove(); });
  return where => {
    const home = where === 'title' ? root.querySelector('.title .name') : where ? root : null;
    if (!home) el.remove(); else if (el.parentElement !== home) home === root ? root.insertBefore(el, root.querySelector('.layer')) : home.prepend(el);
  };
}
