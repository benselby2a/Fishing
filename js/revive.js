// A phone may take back the memory that the sky and the water were painted in while you are elsewhere, with or without saying so. Then they are painted again; if it never gives the canvas back, the page starts afresh. Every place uses this.
// scenery: { lost, repaint() }. drawn(): called when there is something new to draw, even behind a panel. leaving(): true when the canvas was let go of on purpose
export function revive({ renderer, scenery, drawn = () => {}, leaving = () => false }) {
  const paint = () => { scenery.repaint(); drawn(); }, gone = () => renderer.getContext().isContextLost();
  const check = last => { if (document.hidden || leaving()) return; if (gone()) { if (last) setTimeout(() => { if (gone() && !document.hidden && !leaving()) location.reload(); }, 2000); } else if (scenery.lost) paint(); };
  renderer.domElement.addEventListener('webglcontextrestored', () => { if (!leaving()) paint(); });
  // (it may be about to give it back, so it is asked twice before starting afresh.) Soon, or you would see it, and again later, as the phone may be slow to say
  const look = () => { for (const ms of [60, 500, 2500]) setTimeout(check, ms, ms > 2000); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) look(); }); addEventListener('pageshow', look); setTimeout(check, 2500, true);
}
