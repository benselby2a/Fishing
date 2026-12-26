// What the pause menu and the main menu's settings change, kept on this device: which hand holds the rod, how much is drawn, and whether there is sound.
const KEY = 'menai-settings', CHOICES = { hand: ['right', 'left'], graphics: ['high', 'low'], sound: ['on', 'off'] };      // the first of each is what you get unless you say
export function createSettings() {
  let kept = {}; try { kept = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* private browsing */ }
  const now = Object.fromEntries(Object.entries(CHOICES).map(([k, all]) => [k, all.includes(kept[k]) ? kept[k] : all[0]]));
  return {
    CHOICES, get hand() { return now.hand; }, get graphics() { return now.graphics; }, get sound() { return now.sound; },
    set(k, v) { if (!CHOICES[k]?.includes(v)) return false; now[k] = v; try { localStorage.setItem(KEY, JSON.stringify(now)); } catch { /* for this visit, then */ } return true; },
  };
}
// the sound button: starts as it was left, and gives what a press of it does
export function soundButton(settings, sound, ui) {
  const show = () => { sound.mute(settings.sound === 'off'); ui.setSound(settings.sound === 'on'); }; show();
  return () => { settings.set('sound', settings.sound === 'on' ? 'off' : 'on'); show(); };
}
