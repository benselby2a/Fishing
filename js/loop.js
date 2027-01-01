// The one loop every place runs in: a frame at a time, nothing at all while the page is out of sight, and a little less detail by itself on a phone that can't keep up.
// tick(dt) moves things on, draw() paints. still(): true while nothing moves and nothing need be painted (behind the pause menu); touched() paints it a few times more, after something there is changed
export function createLoop({ tick, draw, still = () => false, judge }) {
  let last = 0, going = false, left = 3, seen = false;
  const frame = now => {
    if (document.hidden) { going = false; return; } requestAnimationFrame(frame);
    if (still()) { if (left <= 0) { last = now; return; } left--; } else left = 3;
    if (window.hold) { last = now; return; }        // tests and pictures step the game themselves
    const ms = now - last; last = now; judge?.(ms); tick(Math.min(ms / 1000, .05)); if (window.blind) return;       // tests that look at nothing
    draw(); if (!seen) { seen = true; window.ready = true; }
  };
  const go = first => { if (going || document.hidden) return; going = true; requestAnimationFrame(t => { last = t; frame(t); first?.(); }); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { left = 3; go(); } });
  return { go, touched() { left = 3; } };
}
// How sharp the picture is, and how much is in it. low: the player's own choice of less; best: what to start from, if not the usual; fixed: a quality never to be changed. set(quality), size(ratio): what to do when either changes
export function createDetail({ low, touch, best, set, size, fixed = null }) {
  const full = { quality: touch ? 1 : 2, ratio: Math.min(devicePixelRatio || 1, 2), ...best, ...(fixed !== null && { quality: fixed }) }, least = { quality: 0, ratio: Math.min(devicePixelRatio || 1, 1.25) }; let now = { ...(low ? least : full) }, slow = 0, seen = 0;
  return { get quality() { return now.quality; }, get ratio() { return now.ratio; },
    choose(low) { slow = seen = 0; now = { ...(low ? least : full) }; size(now.ratio); set(now.quality); },
    // if frames are slow for a while, draw fewer pixels, then less detail; never flip back and forth
    judge(ms) {
      if (document.hidden || fixed !== null || ++seen < 90) return; slow = slow * .97 + (ms > 21 ? .03 : 0); if (slow < .6) return; slow = seen = 0;
      if (now.ratio > 1.4) size(now.ratio = Math.max(1.3, now.ratio - .35)); else if (now.quality > 0) set(--now.quality); else if (now.ratio > 1) size(now.ratio = 1);
    } };
}
