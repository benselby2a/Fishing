// What is on the screen in the new places: buttons, bars, a line of news, and the cards at the start and end. Holds and presses, by finger, mouse or keys.
const el = (tag, cls, to, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; to?.append(e); return e; };
const ARROW = { left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7' };
// onHome: what the Menu button at the top left does
export function createPanel(root, { home, onHome } = {}) {
  root.replaceChildren(); const back = home && el('button', 'back', root, home); if (back) { back.type = 'button'; back.onclick = onHome; } const top = el('div', 'top', root), news = el('div', 'news', root), low = el('div', 'low', root), bars = el('div', 'bars', low), pads = el('div', 'pads', low), card = el('div', 'card', root), held = new Set(), hits = new Set(), keys = new Map(), stats = new Map(), gauges = new Map(); let shape = '', until = 0, pointer = new Map(); card.hidden = true; news.setAttribute('role', 'status');
  const down = (id, on) => { if (on) { if (!held.has(id)) hits.add(id); held.add(id); } else held.delete(id); for (const b of pads.querySelectorAll(`[data-id="${id}"]`)) b.classList.toggle('on', on); };
  pads.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); pointer.set(e.pointerId, b.dataset.id); down(b.dataset.id, true); }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { const id = pointer.get(e.pointerId); if (id) { pointer.delete(e.pointerId); down(id, false); } });
  addEventListener('keydown', e => { const id = keys.get(e.code); if (id && !e.repeat) down(id, true); if (id) e.preventDefault(); }); addEventListener('keyup', e => { const id = keys.get(e.code); if (id) down(id, false); }); addEventListener('blur', () => { for (const id of [...held]) down(id, false); }); root.addEventListener('contextmenu', e => e.preventDefault());
  const put = (e, text) => { if (e.textContent !== text) e.textContent = text; };
  return {
    held: id => held.has(id), hit: id => hits.has(id), clear: () => hits.clear(), press: down,
    // [{ id, label, side: 'left' | 'right', arrow, big, keys: [codes], glow }]
    buttons(list) {
      const now = list.map(b => b.id + b.label).join(); if (now !== shape) { shape = now; keys.clear(); pads.replaceChildren(); const L = el('div', 'side', pads), R = el('div', 'side', pads);
        for (const b of list) { const e = el('button', (b.big ? 'big ' : '') + (b.arrow ? 'arrow' : ''), b.side === 'left' ? L : R, b.arrow ? null : b.label); e.type = 'button'; e.dataset.id = b.id; if (b.arrow) { e.setAttribute('aria-label', b.label); e.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ARROW[b.arrow]}"/></svg>`; } for (const k of b.keys || []) keys.set(k, b.id); if (held.has(b.id)) e.classList.add('on'); }
        for (const id of [...held]) if (!list.some(b => b.id === id)) held.delete(id); }
      list.forEach(b => pads.querySelector(`[data-id="${b.id}"]`)?.classList.toggle('glow', !!b.glow));
    },
    // { name: text }
    stats(o) { const names = Object.keys(o); if (names.join() !== [...stats.keys()].join()) { top.replaceChildren(); stats.clear(); for (const n of names) { const e = el('div', 'stat', top); el('span', '', e, n); stats.set(n, el('b', '', e)); } } for (const n of names) put(stats.get(n), String(o[n])); },
    // [{ name, value 0..1, good: [from, to], tone: '' | 'good' | 'bad' | 'warm' }]
    bars(list) { const now = list.map(b => b.name).join(), was = [...gauges.keys()].join(); if (now !== was) { bars.replaceChildren(); gauges.clear(); for (const b of list) { const e = el('div', 'bar', bars), t = el('span', '', e, b.name), k = el('div', 'track', e), z = el('i', 'zone', k), f = el('i', 'fill', k); gauges.set(b.name, { t, z, f }); } }
      for (const b of list) { const g = gauges.get(b.name); put(g.t, b.text || b.name); g.f.style.transform = `scaleX(${Math.max(0, Math.min(1, b.value)).toFixed(3)})`; g.f.dataset.tone = b.tone || ''; if (b.good) { g.z.style.left = b.good[0] * 100 + '%'; g.z.style.width = (b.good[1] - b.good[0]) * 100 + '%'; } } },
    say(text, secs = 2.4) { put(news, text); news.classList.add('on'); until = secs; }, tick(dt) { if (until > 0 && (until -= dt) <= 0) news.classList.remove('on'); },
    // the card in the middle. rows: strings, or [name, value]. note: a line under them, which note(text) changes. more: [[label, then], ...], quieter buttons under the main one
    card(o, then) { card.replaceChildren(); card.hidden = !o; low.hidden = top.hidden = !!o; if (back) back.hidden = !!o; if (!o) return; until = 0; news.classList.remove('on'); const box = el('div', 'box', card); el('h1', '', box, o.title); if (o.sub) el('p', 'sub', box, o.sub); if (typeof o.rows?.[0] === 'string') { const l = el('ol', '', box); for (const r of o.rows) el('li', '', l, r); } else if (o.rows) { const l = el('dl', '', box); for (const [a, b] of o.rows) { el('dt', '', l, a); el('dd', '', l, b); } } if (o.note !== undefined) el('p', 'note', box, o.note); const b = el('button', 'go', box, o.button); b.type = 'button'; b.onclick = () => then(); b.focus({ preventScroll: true }); for (const [label, f] of o.more || []) { const m = el('button', 'more', box, label); m.type = 'button'; m.onclick = () => f(); } },
    note(text) { const n = card.querySelector('.note'); if (n) n.textContent = text; }, get carded() { return !card.hidden; },
    pair: (l, r) => [{ id: 'left', label: l, side: 'left', arrow: 'left', keys: ['ArrowLeft', 'KeyA'] }, { id: 'right', label: r, side: 'left', arrow: 'right', keys: ['ArrowRight', 'KeyD'] }],
  };
}
