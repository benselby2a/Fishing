// The moving picture of a phone in the tutorial: side on for the cast and the strike, face on for a lean. The movements are in style.css (.show)
const head = (x, y, turn) => `<path class="head" d="M-7 6L0 -5L7 6Z" transform="translate(${x} ${y}) rotate(${turn})"/>`;
const side = `<g class="held"><rect class="body" x="43" y="18" width="11" height="58" rx="4.5"/><rect class="glass" x="50.5" y="23" width="3.5" height="46" rx="1.7"/><path class="hand" d="M37 62q0-5 6-5h13q7 0 7 6v14q0 11-9 15l-3 8h-14l-1-11q-4-5-2-12z"/></g>`;
export const PHONE = `<svg class="show" viewBox="0 0 100 100" aria-hidden="true">
  <g class="for-cast"><g class="back"><path d="M44 12Q66 10 82 27"/>${head(86, 32, 138)}</g><g class="flick"><path d="M84 24Q52 -6 20 20"/>${head(15, 25, -132)}</g>${side}</g>
  <g class="for-strike"><g class="up"><path d="M20 76V26"/>${head(20, 19, 0)}</g>${side}</g>
  <g class="for-lean"><g class="over"><path d="M70 12Q40 2 17 27"/>${head(12, 33, -145)}</g><g class="held"><rect class="body" x="33" y="22" width="36" height="66" rx="7"/><rect class="glass" x="37" y="28" width="28" height="54" rx="3"/></g></g></svg>`;
