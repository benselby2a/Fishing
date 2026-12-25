// The main menu and what opens from it: the swim of the day, high scores, your name for the board, the day's result, and the toast of who is winning.
import { sharePicture } from './postcard.js';
import { T } from './text.js';
import { ICONS, LURE_PICS } from './icons.js';
import { SPOTS } from './strait.js';
import { LURES } from './bass.js';
import { COMMIT, TIME } from './version.js';
import { SCENARIOS } from './scenarios.js'; import { clock, date } from './dates.js';

const M = T.menu, SHOWS = 5200;      // how long each line of the toast stays up, in ms
export function createMenu({ root, layer, emit, open, close, esc, lbText, rankBar, setMode, byKeys }) {
  const $ = q => root.querySelector(q), oz = n => lbText(n / 16); let turning = 0, tab = 'day', board = null, line = 0; const chosen = { time: 'dawn' };
  const lead = (rows, key) => rows?.[0] && { what: M[key], name: rows[0].name, oz: rows[0].oz };
  // the lines of the toast: the board's leaders, or your own best while there is no board to be had
  function lines(o) {
    const t = o.tables; if (t) return [lead(t.day, 'topDay') || { what: M.topDay, none: M.nobody }, lead(t.all, 'topAll')].filter(Boolean);
    return [o.today.best && { what: M.yourDay, oz: Math.round(o.today.best * 16) }, o.best && { what: M.yourAll, oz: Math.round(o.best * 16) }].filter(Boolean);
  }
  function toast() {
    const el = $('.title .toast'); clearInterval(turning); if (!el) return;
    const all = lines(board); el.hidden = !all.length; if (!all.length) return;
    const show = () => { const l = all[line++ % all.length]; el.innerHTML = `${ICONS.cup}<span><small>${l.what}</small><b>${l.none || `${l.name ? esc(l.name) + ', ' : ''}${oz(l.oz)}`}</b></span>`; el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); };
    line = 0; show(); if (all.length > 1) turning = setInterval(() => ($('.title .toast') ? show() : clearInterval(turning)), SHOWS);
  }
  const where = r => (r.fish ? r.fish + '. ' : '') + [T.lureNames[r.lure], T.spotNames[r.spot]].filter(Boolean).join(', ');
  const table = (rows, me, when) => rows.length ? `<ol class="board">${rows.map((r, i) => `<li class="${r.name === me ? 'me' : ''} ${r.oz >= 128 ? 'big' : ''}"><i>${i + 1}</i><b>${esc(r.name)}</b><span>${oz(r.oz)}</span><small>${esc([where(r), r.ts && when(r.ts)].filter(Boolean).join(', '))}</small></li>`).join('')}</ol>` : `<p class="empty">${M.nobody}</p>`;
  // the biggest from each place: the board's, or yours if it is bigger or there is no board to be had
  function places(top, own = {}, me) {
    return `<ul class="places">${SCENARIOS.map(s => {
      const r = top?.[s.id], mine = Math.round((own[s.id] || 0) * 16), yours = mine > (r?.oz || 0), n = yours ? mine : r?.oz, holds = yours || r?.name === me;
      const words = !n ? [top ? M.placeNone : M.placeNoneYours] : yours ? [top && M.notUp] : [[where(r), r.ts && date(r.ts)].filter(Boolean).join(', '), mine && !holds && M.yours(oz(mine))];
      return `<li class="${n && holds ? 'me' : ''} ${n >= 128 ? 'big' : ''}"><h3>${esc(s.name)}</h3>${n ? `<b>${yours ? M.you : esc(r.name)}</b><span>${oz(n)}</span>` : ''}${words.filter(Boolean).map(w => `<small>${esc(w)}</small>`).join('')}</li>`;
    }).join('')}</ul>`;
  }

  // every cast of the day: what it brought, and how far it went
  function summary(casts) {
    const got = casts.filter(c => c.end === 'caught'), best = Math.max(0, ...got.map(c => c.oz)); if (!casts.length) return '';
    return `<ol class="eight">${casts.map((c, i) => `<li class="${c.end === 'caught' ? 'got' : ''} ${c.oz && c.oz === best ? 'best' : ''}"><i>${i + 1}</i><b>${c.end === 'caught' ? oz(c.oz) : M.ends[c.end]}</b><small>${esc(c.name) || M.castOf(c.ft)}</small></li>`).join('')}</ol><p class="sum">${M.sum(got.length, casts.length, oz(got.reduce((a, c) => a + c.oz, 0)))}</p>`;
  }

  const menu = {
    // o: { swim: { name, time, weather, casts }, today: { left, best }, best, rank, tutored, tables, name }
    show(o) {
      board = o; setMode('title'); $('.title')?.remove();
      const asks = typeof globalThis.DeviceMotionEvent?.requestPermission === 'function' && !byKeys(), d = o.today, over = d.left <= 0, begun = d.left < o.swim.casts;
      // the two ways to play are the same size; the lit one is what to press first: the lesson until it has been played through, then the swim of the day, then going fishing
      const big = (go, cls, icon, name, more) => `<button class="play ${cls}" data-go="${go}">${icon}<span><b>${name}</b><small>${more}</small></span></button>`;
      const learn = o.tutored ? `<button class="tile" data-go="teach">${ICONS.help}<span>${M.learnFirst}</span></button>` : big('teach', 'lit new', ICONS.help, M.learnFirst, M.learnMore);
      const sky = M.skies[o.swim.time][o.swim.weather], best = d.best ? lbText(d.best) : '', swim = big(over ? 'dayout' : 'daily', over || !o.tutored ? 'day' : 'day lit', ICONS[o.swim.time], M.swim, `${over ? M.over(best) : `${esc(o.swim.name)}. ${sky}<br>${begun ? M.left(d.left, best) : M.rule(o.swim.casts)}`}`);
      layer.insertAdjacentHTML('beforeend', `<section class="title"><p class="version">${M.version(COMMIT)}, ${new Date(TIME).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p><div class="name"><button class="toast" data-go="scores" hidden></button><h1>${T.name}</h1><p>${T.strap}</p></div>
        <nav class="setup" aria-label="${M.name}">${o.tutored ? '' : learn}
          ${swim}
          ${big('free', o.tutored && over ? 'lit' : '', ICONS.fish, T.go, M.freeMore)}
          <div class="tiles">${o.tutored ? learn : ''}<button class="tile" data-go="scores">${ICONS.cup}<span>${M.scores}</span></button><button class="tile" data-go="log">${ICONS.log}<span>${T.log}</span></button></div>
          ${o.best ? `<div class="standing">${rankBar(o.rank)}</div>` : ''}${asks ? `<p class="ask">${T.motion}</p>` : ''}</nav></section>`);
      root.querySelectorAll('.title [data-go]').forEach(b => { b.onclick = () => {
        const go = b.dataset.go;       // these run inside the tap, so sound and motion can be asked for in them
        if (go === 'free') menu.trip(o); else if (go === 'scores') emit('scores'); else if (go === 'log') emit('log'); else if (go === 'dayout') emit('dayout'); else emit('start', { mode: go });
      }; });
      toast();
    },
    hide() { clearInterval(turning); $('.title')?.remove(); },
    // the board has answered
    fresh(tables, name) { if (board) { board.tables = tables; board.name = name; } if ($('.title')) toast(); },
    // before going fishing: when, where, and which lure. Last time's choices are already made
    trip(o) {
      const now = { time: chosen.time, place: o.spot, lure: o.lure }, one = (kind, id, inner, label = '') => `<button data-${kind}="${id}" aria-pressed="${now[kind] === id}"${label && ` aria-label="${esc(label)}"`}>${inner}</button>`;
      const row = (kind, title, list) => `<fieldset class="row for-${kind}"><legend>${title}</legend><div>${list}</div><p>${esc(notes(kind))}</p></fieldset>`, notes = kind => { if (kind === 'time') return T.times.find(t => t.id === now.time).tide; if (kind === 'place') return SPOTS.find(s => s.id === now.place).about; const l = LURES.find(l => l.id === now.lure); return `${l.name}. ${l.tip}`; };
      open('trip', T.go, `${row('time', M.when, T.times.map(t => one('time', t.id, `${ICONS[t.id]}<span>${t.name}</span>`)).join(''))}${row('place', M.where, SPOTS.map(s => one('place', s.id, `<span>${T.spotShort[s.id]}</span>`, s.name)).join(''))}
        ${row('lure', M.with, LURES.map(l => one('lure', l.id, LURE_PICS[l.id]().replace(/(id="|url\(#|href="#)/g, "$1trip-"), l.name)).join(''))}<button class="main" data-start>${T.teach.start}</button>`);
      layer.querySelectorAll('.row button').forEach(b => { b.onclick = () => {
        const kind = Object.keys(b.dataset)[0], box = b.closest('.row'); now[kind] = b.dataset[kind]; box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); box.querySelector('p').textContent = notes(kind);
      }; });
      layer.querySelector('[data-start]').onclick = () => { chosen.time = now.time; close(); emit('start', { mode: 'free', ...now }); };
    },
    // o: { tables, name, today, best, places (your best at each, lb), waiting }
    scores(o) {
      const draw = () => {
        const t = o.tables, tabs = ['day', 'all', ...(SCENARIOS.length > 1 ? ['place'] : [])], byPlace = tab === 'place', top = t?.places, got = byPlace ? top : t, mine = tab === 'day' ? o.today.best : o.best;
        open('scores', M.scores, `<div class="tabs" role="tablist">${tabs.map(k => `<button role="tab" aria-selected="${k === tab}" data-tab="${k}">${M.tabs[k]}</button>`).join('')}</div>
          ${byPlace ? places(top, o.places, o.name) : `<p class="mine">${mine ? M.yours(lbText(mine)) : M.yoursNone}</p>`}${got ? (byPlace ? '' : table(t[tab], o.name, tab === 'day' ? clock : date)) : `<p class="empty">${o.waiting ? M.loading : M.offline}</p>`}
          ${t && !o.name && mine ? `<button class="main" data-join>${M.join}</button>` : ''}<p class="note">${byPlace ? M.placeRule : M.dayRule}</p>`);
        layer.querySelectorAll('[data-tab]').forEach(b => { b.onclick = () => { tab = b.dataset.tab; draw(); }; });
        const j = layer.querySelector('[data-join]'); if (j) j.onclick = () => menu.askName('');
      };
      if (o.tab) tab = o.tab; draw(); menu.redraw = x => { if (root.dataset.modal === 'scores') { Object.assign(o, x, { waiting: false }); draw(); } };
    },
    redraw() {},
    // taken: a free name to suggest because theirs has gone
    askName(taken) {
      open('name', M.nameTitle, `<form><p>${taken ? M.taken : M.nameWhy}</p><input name="n" maxlength="14" autocomplete="nickname" autocapitalize="words" spellcheck="false" aria-label="${M.nameTitle}" value="${esc(taken)}"><p class="wrong" role="alert"></p><button class="main">${M.join}</button><button type="button" class="how" data-close>${M.later}</button></form>`);
      const f = layer.querySelector('form'); f.onsubmit = e => { e.preventDefault(); emit('name', f.n.value, s => { f.querySelector('.wrong').textContent = s; }); };
      for (const n of ['keydown', 'keyup']) f.addEventListener(n, e => { if (e.key !== 'Escape') e.stopPropagation(); });
      if (byKeys()) f.n.focus();
    },
    // the day's casts are used up. o: { best, casts, title, swim, day }. Starting again is asked about first, as it costs them the day's score
    result(o) {
      open('result', M.done, `<p class="swimname">${esc(o.swim.name)}. ${M.skies[o.swim.time][o.swim.weather]}</p><p class="weight">${o.best ? lbText(o.best) : M.blank}</p><p class="place" data-place>${o.best ? esc(o.title) : M.blankMore}</p>${summary(o.casts)}
        <div class="acts">${o.best && o.join ? `<button class="main" data-join>${M.join}</button>` : ''}${o.best ? `<button class="${o.join ? 'how' : 'main'}" data-share>${M.share}</button>` : ''}<button class="${o.best ? 'how' : 'main'}" data-again>${M.again}</button>${o.best && o.join ? '' : `<button class="how" data-close>${M.back}</button>`}</div><p class="note">${M.tomorrow}</p>`);
      const j = layer.querySelector('[data-join]'); if (j) j.onclick = () => menu.askName('');
      layer.querySelector('[data-again]').onclick = () => {
        open('again', M.againTitle, `<p>${o.best ? M.againLose(lbText(o.best)) : M.againBlank}</p><div class="acts"><button class="main" data-yes>${M.again}</button><button class="how" data-no>${o.best ? M.againKeep : M.back}</button></div>`);
        layer.querySelector('[data-yes]').onclick = () => { close(); emit('again'); }; layer.querySelector('[data-no]').onclick = () => (o.best ? menu.result(o) : close());
      };
      const b = layer.querySelector('[data-share]'), said = M.shareText(o);
      let file = null; if (b && o.picture) try { file = o.picture(); } catch { /* the words will do */ }
      if (b) b.onclick = async () => { try { if (file) { if (await sharePicture(file, said) === 'saved') b.textContent = T.post.saved; } else if (navigator.share) await navigator.share({ text: said, url: location.origin + location.pathname }); else { await navigator.clipboard.writeText(`${said} ${location.origin}${location.pathname}`); b.textContent = M.copied; } } catch { /* they thought better of it */ } };
    },
    place(rank) { const el = layer.querySelector('[data-place]'); if (el && rank) el.textContent = M.placed(rank); },
  };
  return menu;
}
