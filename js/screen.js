// How tall the screen really is: worked out in index.html, before anything is drawn.
export const tall = () => globalThis.tallest?.() ?? innerHeight;

// a keyboard covers the bottom of the page without saying so, and an iPhone may push the page up as well: --kb and --kt are how much of the
// foot and the top of it can't be seen, for whatever is being typed in to stay between them
export function keepAbove(root, view = window.visualViewport) {
  if (!view) return;
  const fit = () => {
    const typing = document.activeElement?.matches?.('input'), all = root.getBoundingClientRect(), foot = typing ? Math.max(0, all.bottom - view.offsetTop - view.height) : 0, up = foot > 60;
    root.classList.toggle('typing', up); root.style.setProperty('--kb', `${up ? Math.round(foot) : 0}px`); root.style.setProperty('--kt', `${up ? Math.max(0, Math.round(view.offsetTop - all.top)) : 0}px`);
    if (up) { const box = document.activeElement; box.form?.scrollIntoView({ block: 'end' }); box.scrollIntoView({ block: 'nearest' }); }        // its button too, if there is room
  };
  for (const n of ['resize', 'scroll']) view.addEventListener(n, fit);
  root.addEventListener('focusin', () => setTimeout(fit, 350)); root.addEventListener('focusout', () => setTimeout(() => { fit(); if (!document.activeElement?.matches?.('input')) scrollTo(0, 0); }, 60));
}
