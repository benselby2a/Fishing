// The controls and readouts away from the Menai Strait are the main game's own (js/ui.js, js/input.js): the arrows, the cast pad, the reel, twitches, strike and the line gauge.
// This adds what those places need besides: a chip with the score, a button or two, and the cards at the start and end.
import { createUI } from '../js/ui.js';
import { createInput } from '../js/input.js';
import { LURE_PICS } from '../js/icons.js';
const el = (tag, cls, to, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; to?.append(e); return e; };
export function createPanel({ canvas, root, place }) {
  root.dataset.place = place; const ui = createUI(root), input = createInput({ canvas, root }), hud = root.querySelector('.hud'), chip = el('div', 'chip'), big = el('b', '', chip), small = el('span', '', chip); hud.prepend(chip); chip.style.display = 'none';
  const extra = el('div', 'extra', root.querySelector('.left')), over = el('div', 'over', root), held = new Set(), hits = new Map(), drive = {}, put = (e, t) => { if (e.textContent !== t) e.textContent = t; }; over.hidden = true;
  // twitches, strikes and casts wait here until the place looks at them, once a frame
  input.on('twitch', way => hits.set('twitch', { way })); input.on('strike', () => hits.set('strike', true)); input.on('flick', o => hits.set('flick', o)); let back = false; input.on('back', () => { back = true; }); input.on('cancel', () => { back = false; });
  let shape = '', keys = new Map(); const down = (id, on) => { if (on) { if (!held.has(id)) hits.set(id, true); held.add(id); } else held.delete(id); extra.querySelector(`[data-id="${id}"]`)?.classList.toggle('held', on); };
  const fingers = new Map(); extra.addEventListener('pointerdown', e => { const b = e.target.closest('[data-id]'); if (!b) return; fingers.set(e.pointerId, b.dataset.id); down(b.dataset.id, true); }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { const id = fingers.get(e.pointerId); if (id) { fingers.delete(e.pointerId); down(id, false); } });
  extra.addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b && e.detail === 0) hits.set(b.dataset.id, true); });
  addEventListener('keydown', e => { const id = keys.get(e.code); if (id && !e.repeat && !('modal' in root.dataset)) down(id, true); }); addEventListener('keyup', e => { const id = keys.get(e.code); if (id) down(id, false); }); addEventListener('blur', () => { for (const id of [...held]) down(id, false); });
  let mode = 'title', until = 0;
  // when, intro, who: [{ name, size, about, had }], rows: [[heading, words, lure, its name]]
  const word = (o, at) => {
    el('p', 'when', at, o.when); if (o.intro) el('p', 'intro', at, o.intro); el('h3', '', at, o.whoTitle); const l = el('ul', 'who', at), d = el('dl', '', at);
    for (const f of o.who) { const i = el('li', f.had ? 'had' : '', l); el('b', '', i, f.name); el('i', '', i, f.size); el('span', '', i, f.about); }
    for (const [name, words, lure, called] of o.rows) { const r = el('div', '', d), dd = (el('dt', '', r, name), el('dd', '', r)); if (lure) { const h = el('span', 'hotlure', dd); el('span', 'pic', h).innerHTML = LURE_PICS[lure](); el('b', '', h, called); } dd.append(words); }
  };
  const panel = {
    ui, input, drive, get mode() { return mode; },          // drive: { wind, lean, x, y, held: [ids] } in place of the player, for tests and pictures
    setMode(m) { if (m === mode) return; mode = m; back = false; hits.clear(); input.setMode(m === 'steer' ? 'aim' : m); ui.setMode(m); ui.ringLabel(''); if (m !== 'fight') { ui.coach(''); ui.lean(0); } if (m !== 'retrieve') ui.snag(0); },
    get wind() { return drive.wind ?? input.wind; }, get lean() { return drive.lean ?? input.lean; }, get aim() { return drive.x || drive.y ? { x: drive.x || 0, y: drive.y || 0 } : input.aim; }, get crank() { return input.crank; }, get power() { return input.power; },
    // how far back the rod is, for a cast: 0..1
    get drawn() { const p = input.power, b = back ? Math.max(.45, Math.min(1, (input.tilt || 0) / 50)) : 0; return p !== null ? Math.max(b, .4 + p * .5) : b; },
    held: id => held.has(id) || !!drive.held?.includes(id), hit: id => { const v = hits.get(id); hits.delete(id); return v; }, press(id, v = true) { hits.set(id, v); }, clear: () => hits.clear(),
    chip(a, b) { chip.style.display = ''; put(big, a); put(small, b); },
    // [{ id, label, big, icon, keys: [codes], glow }]: held or pressed with the left thumb. Two small ones go side by side under a big one
    extra(list) {
      const now = list.map(b => b.id).join(); if (now !== shape) { shape = now; for (const id of [...held]) down(id, false); keys = new Map(); extra.replaceChildren(); let n = 0; for (const b of list) { const e = el('button', `round ${b.big ? 'strike' : 'twitch' + (n++ ? ' to-right' : '')} x-${b.id}`, extra, b.label); e.type = 'button'; e.dataset.id = b.id; for (const k of b.keys || []) keys.set(k, b.id); } }
      for (const b of list) extra.querySelector(`[data-id="${b.id}"]`).classList.toggle('glow', !!b.glow);
    },
    say(a, b = '', secs = 2.4) { ui.message(a, b, secs); },
    // a card. who: the fish about, laid out with the rest as in the main game's word from the locals (locals.js). rows: strings, or [name, value]. note: a line under them, which note(text) changes. more: [[label, then], ...], quieter buttons under the main one
    card(o, then) {
      over.replaceChildren(); over.hidden = !o; if (!o) { delete root.dataset.modal; return; } root.dataset.modal = 'place'; ui.message('');
      const box = el('section', `panel box${o.who ? ' tips' : ''}`, el('div', 'scrim', over)), head = el('header', '', box); box.setAttribute('role', 'dialog'); el('h2', '', head, o.title); const at = el('div', 'scroll', box); if (o.sub) el('p', 'sub', at, o.sub); if (o.who) word(o, at); else
      if (typeof o.rows?.[0] === 'string') { const l = el('ol', '', at); for (const r of o.rows) el('li', '', l, r); } else if (o.rows) { const l = el('dl', '', at); for (const [a, b] of o.rows) { el('dt', '', l, a); el('dd', '', l, b); } }
      if (o.note !== undefined) el('p', 'note', at, o.note); const b = el('button', 'main go', at, o.button); b.type = 'button'; b.onclick = () => then(); b.focus({ preventScroll: true }); for (const [label, f] of o.more || []) { const m = el('button', 'how more', at, label); m.type = 'button'; m.onclick = () => f(); }
    },
    note(text) { const n = over.querySelector('.note'); if (n) n.textContent = text; }, get carded() { return !over.hidden; },
  };
  return panel;
}
