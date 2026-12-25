// What the pause menu and the main menu's settings change, kept on this device: which hand holds the rod, and how much is drawn.
const KEY = 'menai-settings', CHOICES = { hand: ['right', 'left'], graphics: ['high', 'low'] };      // the first of each is what you get unless you say
export function createSettings() {
  let kept = {}; try { kept = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* private browsing */ }
  const now = Object.fromEntries(Object.entries(CHOICES).map(([k, all]) => [k, all.includes(kept[k]) ? kept[k] : all[0]]));
  return {
    CHOICES, get hand() { return now.hand; }, get graphics() { return now.graphics; },
    set(k, v) { if (!CHOICES[k]?.includes(v)) return false; now[k] = v; try { localStorage.setItem(KEY, JSON.stringify(now)); } catch { /* for this visit, then */ } return true; },
  };
}
