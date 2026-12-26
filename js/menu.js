// The main menu and what opens from it: the daily challenge, high scores, your name for the board, the day's result, and the toast of who is winning.
import { T } from './text.js';
import { ICONS, LURE_PICS } from './icons.js';
import { SPOTS } from './strait.js';
import { LURES } from './bass.js'; import { SKIES } from './daily.js';
import { COMMIT, TIME } from './version.js';
import { SCENARIOS, HOME, pointsText, scenarioOf } from './scenarios.js'; import { bests, challengeOf, dayAfter, kept } from './challenge.js'; import { clock, date } from './dates.js';

const M = T.menu, SHOWS = 5200;      // how long each line of the toast stays up, in ms
export function createMenu({ root, layer, emit, open, close, esc, lbText, setMode, byKeys }) {
  const $ = q => root.querySelector(q), oz = n => lbText(n / 16); let turning = 0, tab = 'day', by = 'oz', board = null, line = 0, shown = null; const chosen = { time: 'dawn', loc: HOME };
  // the other places have a page to themselves, and come back to this one
  const off = to => location.assign('places/index.html?' + to), title = id => scenarioOf(id).name, score = (id, n) => (id === HOME ? oz(n) : pointsText(id, n));
  // today's challenge, if it is away from the Menai Strait, with how you did (had: points, or undefined)
  const awayToday = () => { const c = challengeOf(); return c.place === HOME ? null : { ...c, had: kept(c)?.points }; }, atPlace = (rows, id) => rows.filter(r => (r.scenario || HOME) === id);
  const lead = (rows, key) => rows?.[0] && { what: M[key], name: rows[0].name, oz: rows[0].oz };
  // whoever has caught most today, all told
  const haul = rows => { const r = rows?.length && ranked(rows, 'total')[0]; return r?.total ? { what: M.topHaul, name: r.name, oz: r.total } : null; };
  // the lines of the toast: the board's leaders, or your own best while there is no board to be had
  function lines(o) {
    const c = awayToday(); if (c) { const t = o.tables, top = t && atPlace(t.day, c.place)[0]; return [top ? { what: M.topAway, name: top.name, text: score(c.place, top.oz) } : t && { what: M.topAway, none: M.nobody }, t && lead(t.all, 'topAll')].filter(Boolean); }
    const t = o.tables; if (t) return [lead(t.day, 'topDay') || { what: M.topDay, none: M.nobody }, haul(t.day), lead(t.all, 'topAll')].filter(Boolean);
    return [o.today.best && { what: M.yourDay, oz: Math.round(o.today.best * 16) }, o.best && { what: M.yourAll, oz: Math.round(o.best * 16) }].filter(Boolean);
  }
  function toast() {
    const el = $('.title .toast'); clearInterval(turning); if (!el) return;
    const all = lines(board); el.hidden = !all.length; if (!all.length) return;
    const show = () => { const l = all[line++ % all.length]; el.innerHTML = `${ICONS.cup}<span><small>${l.what}</small><b>${l.none || `${l.name ? esc(l.name) + ', ' : ''}${l.text || oz(l.oz)}`}</b></span>`; el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); };
    line = 0; show(); if (all.length > 1) turning = setInterval(() => ($('.title .toast') ? show() : clearInterval(turning)), SHOWS);
  }
  const where = r => (r.fish ? r.fish + '. ' : '') + [T.lureNames[r.lure], T.spotNames[r.spot]].filter(Boolean).join(', ');
  const short = n => `${Math.floor(n / 16)}\u00a0lb\u00a0${n % 16}`;
  // a day's scores by the biggest fish ('oz') or everything caught ('total')
  const ranked = (rows, by) => [...rows].sort((a, b) => b[by] - a[by] || b.oz - a.oz || a.ts - b.ts).slice(0, 25);
  // haul: with columns for how many bass the day brought and their weight together. set: the lure everybody had, which is only named if it wasn't that (before 26 December 2026 you chose)
  const table = (rows, me, when, haul, set) => rows.length ? `${haul ? `<div class="heads" aria-hidden="true">${M.heads.map((h, i) => `<span class="${i === (by === 'oz' ? 1 : 3) ? 'on' : ''}">${h}</span>`).join('')}</div>` : ''}<ol class="board ${haul ? 'haul by-' + by : ''}">${rows.map((r, i) => `<li class="${r.name === me ? 'me' : ''} ${r.oz >= 128 && (r.scenario || HOME) === HOME ? 'big' : ''}"><i>${i + 1}</i><b>${esc(r.name)}</b><span>${haul ? short(r.oz) : score(r.scenario || HOME, r.oz)}</span>${haul ? `<em aria-label="${M.bassOf(r.n)}">${r.n || '–'}</em><em aria-label="${r.n ? M.inAll(oz(r.total)) : ''}">${r.n ? short(r.total) : '–'}</em>` : ''}<small>${esc([haul ? (r.fish ? r.fish + (r.lure === set ? '' : '.') : '') + (r.lure === set ? '' : ' ' + T.lureNames[r.lure]) : where(r), r.ts && when(r.ts)].filter(Boolean).join(', '))}</small></li>`).join('')}</ol>` : `<p class="empty">${M.nobody}</p>`;
  // the biggest from each place: the board's, or yours if it is bigger or there is no board to be had
  function places(top, own = {}, me) {
    return `<ul class="places">${SCENARIOS.filter(s => !s.past || top?.[s.id] || bests()[s.id]).map(s => {
      const r = top?.[s.id], mine = s.id === HOME ? Math.round((own[s.id] || 0) * 16) : bests()[s.id] || 0, yours = mine > (r?.oz || 0), n = yours ? mine : r?.oz, holds = yours || r?.name === me;
      const words = !n ? [top ? M.placeNone : M.placeNoneYours] : yours ? [top && M.notUp] : [[where(r), r.ts && date(r.ts)].filter(Boolean).join(', '), mine && !holds && M.yours(score(s.id, mine))];
      return `<li class="${n && holds ? 'me' : ''} ${n >= 128 && s.id === HOME ? 'big' : ''}"><h3>${esc(s.name)}</h3>${n ? `<b>${yours ? M.you : esc(r.name)}</b><span>${score(s.id, n)}</span>` : ''}${words.filter(Boolean).map(w => `<small>${esc(w)}</small>`).join('')}</li>`;
    }).join('')}</ul>`;
  }

  // every cast of the day: what it brought, and how far it went
  function summary(casts) {
    const got = casts.filter(c => c.end === 'caught'), best = Math.max(0, ...got.map(c => c.oz)); if (!casts.length) return '';
    return `<ol class="eight">${casts.map((c, i) => `<li class="${c.end === 'caught' ? 'got' : ''} ${c.oz && c.oz === best ? 'best' : ''}"><i>${i + 1}</i><b>${c.end === 'caught' ? oz(c.oz) : M.ends[c.end]}</b><small>${esc(c.name) || M.castOf(c.ft)}</small></li>`).join('')}</ol><p class="sum">${M.sum(got.length, casts.length, oz(got.reduce((a, c) => a + c.oz, 0)))}</p>`;
  }

  const sky = s => s.place !== HOME ? `${esc(title(s.place))}. ${M.skies[s.time][s.weather]}` : `${esc(SPOTS.find(p => p.id === s.spot).name)}. ${M.skies[s.time][s.weather]}. ${T.lureNames[s.lure]}`;        // the same for everybody, as it comes from the date
  const field = (was, hint = '') => `<input name="n" maxlength="14" autocomplete="nickname" autocapitalize="words" spellcheck="false" aria-label="${M.nameTitle}" placeholder="${hint}" value="${esc(was)}"><p class="wrong" role="alert"></p>`;
  function nameForm() {
    const f = layer.querySelector('form'); f.onsubmit = e => { e.preventDefault(); emit('name', f.n.value, s => { f.querySelector('.wrong').textContent = s; }); };
    for (const n of ['keydown', 'keyup']) f.addEventListener(n, e => { if (e.key !== 'Escape') e.stopPropagation(); });
    return f;
  }
  let past = false;       // a new player has gone further than the first screen
  const menu = {
    // o: { swim: { name, time, weather, casts }, today: { left, best }, best, tutored, tables, name }
    show(o) {
      board = o; setMode('title'); $('.title')?.remove();
      const d = o.today, over = d.left <= 0, begun = d.left < o.swim.casts;
      // somebody new sees only the lesson, and a small way past it to the rest, until they have tapped either
      const only = !past && !o.tutored && !o.best && !begun, cog = `<button class="icon cog" data-go="settings" aria-label="${T.pause.settings}" title="${T.pause.settings}">${ICONS.cog}</button>`;
      // the two ways to play are the same size; the lit one is what to press first: the lesson until it has been played through, then the daily challenge, then going fishing
      const big = (go, cls, icon, name, more) => `<button class="play ${cls}" data-go="${go}">${icon}<span><b>${name}</b><small>${more}</small></span></button>`;
      const learn = o.tutored ? `<button class="tile" data-go="teach">${ICONS.help}<span>${M.learnFirst}</span></button>` : big('teach', 'lit new', ICONS.help, M.learnFirst, M.learnMore);
      const sky = M.skies[o.swim.time][o.swim.weather], best = d.best ? lbText(d.best) : '', away = awayToday(), done = away?.had !== undefined, next = challengeOf(dayAfter(challengeOf().day)).place;
      const swim = away ? big('away', done || !o.tutored ? 'day' : 'day lit', ICONS[away.time], M.away, done ? M.overAway(away.had ? score(away.place, away.had) : '') : `${esc(title(away.place))}. ${M.skies[away.time][away.weather]}<br>${M.rules[away.place]}`) : big(over ? 'dayout' : 'daily', over || !o.tutored ? 'day' : 'day lit', ICONS[o.swim.time], M.swim, `${over ? M.over(best) : `${esc(o.swim.name)}. ${sky}<br>${begun ? M.left(d.left, best) : M.rule(o.swim.casts)}`}`);
      layer.insertAdjacentHTML('beforeend', `<section class="title">${only ? '' : cog}<p class="version">${M.version(COMMIT)}, ${new Date(TIME).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p><div class="name">${only ? '' : '<button class="toast" data-go="scores" hidden></button>'}<h1>${T.name}</h1><p>${T.strap}</p></div>
        <nav class="setup" aria-label="${M.name}">${only ? `${learn}<button class="past" data-go="menu">${M.name}</button>` : `${o.tutored ? '' : learn}
          ${swim}<button class="next" data-go="practice">${M.tomorrow(M.locations[next][0])}<b>${M.tryIt}</b></button>
          ${big('free', o.tutored && (away ? done : over) ? 'lit' : '', ICONS.fish, T.go, M.freeMore)}
          <div class="tiles">${o.tutored ? learn : ''}<button class="tile" data-go="scores">${ICONS.cup}<span>${M.scores}</span></button><button class="tile" data-go="log">${ICONS.log}<span>${T.log}</span></button></div>`}</nav></section>`);
      root.querySelectorAll('.title [data-go]').forEach(b => { b.onclick = () => {
        const go = b.dataset.go;       // these run inside the tap, so sound and motion can be asked for in them
        past = true; if (go === 'menu') return menu.show(board);
        if (go === 'away' || go === 'daily' && awayToday()) return off('daily'); if (go === 'practice') return next === HOME ? menu.trip(o, HOME) : off('practice');
        if (go === 'free') menu.trip(o); else if (go === 'scores') emit('scores'); else if (go === 'log') emit('log'); else if (go === 'settings') emit('settings'); else if (go === 'dayout') emit('dayout'); else emit('start', { mode: go });
      }; });
      toast();
    },
    hide() { clearInterval(turning); $('.title')?.remove(); },
    // the board has answered
    fresh(tables, name) { if (board) { board.tables = tables; board.name = name; } if ($('.title')) toast(); },
    // before going fishing: the place, then the swim there, when, and which lure. Only the Menai Strait has swims and lures to choose from. Last time's choices are already made
    trip(o, loc = chosen.loc) {
      const now = { loc, time: chosen.time, place: o.spot, lure: o.lure }, one = (kind, id, inner, label = '') => `<button data-${kind}="${id}" aria-pressed="${now[kind] === id}"${label && ` aria-label="${esc(label)}"`}>${inner}</button>`;
      const row = (kind, title, list) => `<fieldset class="row for-${kind}"><legend>${title}</legend><div>${list}</div><p>${esc(notes(kind))}</p></fieldset>`, notes = kind => { if (kind === 'loc') return M.locations[now.loc][1]; if (kind === 'time') return now.loc !== HOME ? '' : T.times.find(t => t.id === now.time).tide; if (kind === 'place') return SPOTS.find(s => s.id === now.place).about; const l = LURES.find(l => l.id === now.lure); return `${l.name}. ${l.tip}`; };
      open('trip', T.go, `${row('loc', M.loc, SCENARIOS.filter(s => !s.past).map(s => one('loc', s.id, `<span>${M.locations[s.id][0]}</span>`, s.name)).join(''))}<div class="home">${row('place', M.where, SPOTS.map(s => one('place', s.id, `<span>${T.spotShort[s.id]}</span>`, s.name)).join(''))}</div>${row('time', M.when, T.times.map(t => one('time', t.id, `${ICONS[t.id]}<span>${t.name}</span>`)).join(''))}
        <div class="home">${row('lure', M.with, LURES.map(l => one('lure', l.id, LURE_PICS[l.id]().replace(/(id="|url\(#|href="#)/g, "$1trip-"), l.name)).join(''))}</div><button class="main" data-start>${T.teach.start}</button>`);
      layer.querySelectorAll('.row button').forEach(b => { b.onclick = () => {
        const kind = Object.keys(b.dataset)[0], box = b.closest('.row'); now[kind] = b.dataset[kind]; box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); box.querySelector('p').textContent = notes(kind); if (kind === 'loc') here();
      }; });
      // away from the Menai Strait there is no swim or lure to choose
      const here = () => { const home = now.loc === HOME; layer.querySelector('.panel.trip').classList.toggle('away', !home); layer.querySelector('.for-time p').textContent = notes('time'); }; here();
      layer.querySelector('[data-start]').onclick = () => {
        chosen.time = now.time; chosen.loc = now.loc; if (now.loc !== HOME) { const skies = SKIES[now.time]; return off(new URLSearchParams({ place: now.loc, time: now.time, sky: skies[Math.floor(Math.random() * skies.length)] })); }
        close(); emit('start', { mode: 'free', time: now.time, place: now.place, lure: now.lure });
      };
    },
    // o: { tables, name, today, best, places (your best at each, lb), waiting }
    // past(day): fetches the table of a day gone by
    scores(o) {
      let shown = null, seq = 0; const old = {};       // shown: the day gone by being looked at, or null for today
      const now = () => o.today.day, days = () => [...new Set([...(o.tables?.days || []).filter(d => d < now()), now()])].sort();
      const go = async by => {
        const all = days(), to = all[all.indexOf(shown || now()) + by]; if (!to) return;
        shown = to === now() ? null : to; draw(); if (!shown || old[to]) return;
        const n = ++seq, t = await o.past(to); if (t) old[to] = t; if (shown === to && n === seq && root.dataset.modal === 'scores') draw(!t);
      };
      const draw = failed => {
        const t = o.tables, tabs = ['day', 'all', ...(SCENARIOS.length > 1 ? ['place'] : [])], byPlace = tab === 'place', top = t?.places, got = byPlace ? top : t, all = days(), at = all.indexOf(shown || now()), then = tab === 'day' && shown, c = challengeOf(shown || now()), bass = c.place === HOME, today = tab === 'day' && !bass;       // today: a table from another place, in points
        const ours = t?.[tab]?.find(r => r.name === o.name), mine = Math.max((tab === 'day' && by !== 'oz' ? ours?.total : ours?.oz) / 16 || 0, tab === 'day' ? (by === 'oz' ? o.today.best : (o.today.casts || []).reduce((a, c) => a + (c.oz || 0), 0) / 16) : o.best || 0), list = then ? old[shown] : t?.[tab], rows = list && tab === 'day' ? atPlace(list, c.place) : list, points = today && !then ? Math.max(kept(c)?.points || 0, atPlace(t?.day || [], c.place).find(r => r.name === o.name)?.oz || 0) : 0, arrow = (way, name) => `<button data-by="${way}" aria-label="${name}" ${all[at + way] ? '' : 'disabled'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${way < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg></button>`;
        const typed = layer.querySelector('.scores input'), had = typed?.value || '', here = typed && document.activeElement === typed;       // the board may arrive while you type
        open('scores', M.scores, `<div class="tabs" role="tablist">${tabs.map(k => `<button role="tab" aria-selected="${k === tab}" data-tab="${k}">${M.tabs[k]}</button>`).join('')}</div>
          ${tab === 'day' ? `<div class="days">${arrow(-1, M.dayBefore)}<b aria-live="polite">${then ? date(Date.parse(shown + 'T12:00')) : M.today}</b>${arrow(1, M.dayAfter)}</div><p class="sky">${sky(c)}</p>${bass ? `<div class="order" role="group" aria-label="${M.order}">${Object.entries(M.orders).map(([k, w]) => `<button data-order="${k}" aria-pressed="${k === by}">${w}</button>`).join('')}</div>` : ''}` : ''}
          ${byPlace ? places(top, o.places, o.name) : then ? '' : `<p class="mine">${today ? (points ? M.yours(score(c.place, points)) : M.yoursNone) : tab === 'day' && o.today.left && o.today.casts?.length ? M.partWay(mine && lbText(mine), o.today.left) : mine ? M.yours(lbText(mine)) : M.yoursNone}</p>`}${byPlace && got ? '' : rows ? table(tab === 'day' ? ranked(rows, bass ? by : 'oz') : rows, o.name, tab === 'day' ? clock : date, tab === 'day' && bass, c.lure) : `<p class="empty">${then ? (failed ? M.offline : M.loading) : o.waiting ? M.loading : M.offline}</p>`}${o.name ? '' : `<form class="name"><p>${M.nameHere}</p>${field(had, M.namePut)}<button class="main">${M.nameSave}</button></form>`}`);
        if (!o.name) { const f = nameForm(); if (here) f.n.focus(); }
        layer.querySelectorAll('[data-tab]').forEach(b => { b.onclick = () => { tab = b.dataset.tab; draw(); }; });
        layer.querySelectorAll('[data-order]').forEach(b => { b.onclick = () => { by = b.dataset.order; draw(); }; });
        layer.querySelectorAll('[data-by]').forEach(b => { b.onclick = () => go(+b.dataset.by); });
      };
      if (o.tab) tab = o.tab; draw(); menu.redraw = x => { if (root.dataset.modal === 'scores') { Object.assign(o, x, { waiting: false }); draw(); } };
    },
    redraw() {},
    // asks before taking all of somebody's scores off. remove(): whether the board has done it; back(): to the settings again
    forget(name, remove, back) {
      open('drop', M.forgetTitle, `<p>${M.forgetWhy(esc(name))}</p><p class="failed" role="alert"></p><div class="acts"><button class="main" data-yes>${M.forgetYes}</button><button class="how" data-no>${M.forgetNo}</button></div>`);
      const yes = layer.querySelector('[data-yes]'), no = layer.querySelector('[data-no]'); no.onclick = back;
      yes.onclick = async () => {
        yes.disabled = no.disabled = true; yes.textContent = M.forgetting; const ok = await remove(); if (root.dataset.modal !== 'drop' || !yes.isConnected) return;
        if (ok) return back(true); yes.disabled = no.disabled = false; yes.textContent = M.forgetYes; layer.querySelector('.failed').textContent = M.forgetFailed;
      };
    },
    // first: asked by the game itself, after the first fish, so it says what the name is for
    askName(taken, first, later) {
      open('name', first && !later ? M.nameFirst : M.nameTitle, `<form><p>${later ? M.nameLate : first ? M.nameUpload : M.nameWhy}</p>${field(taken)}<button class="main">${M.nameSave}</button><button type="button" class="how" data-close>${M.later}</button></form>`);
      const f = nameForm(); if (byKeys()) f.n.focus();
    },
    // the day's casts are used up. o: { best, casts, title, swim, day }. Starting again is asked about first, as it costs them the day's score
    // standing(): { is: 'name' | 'waiting' | 'up' | '', rank }, how its score stands on the board
    result(o) {
      shown = o;
      open('result', M.done, `<p class="swimname">${esc(o.swim.name)}. ${M.skies[o.swim.time][o.swim.weather]}</p><p class="weight">${o.best ? lbText(o.best) : M.blank}</p><p class="place">${o.best ? esc(o.title) : M.blankMore}</p><div class="up" data-up role="status"></div>${summary(o.casts)}
        <div class="acts"><button class="main" data-again>${M.again}</button><button class="how wide" data-board>${M.seeBoard}</button></div><p class="note">${M.midnight}</p>`);
      layer.querySelector('[data-board]').onclick = () => emit('scores');
      layer.querySelector('[data-again]').onclick = () => {
        open('again', M.againTitle, `<p>${o.best ? M.againLose(lbText(o.best)) + `</p><p>${M.againStays}` : M.againBlank}</p><div class="acts"><button class="main" data-yes>${M.again}</button><button class="how" data-no>${o.best ? M.againKeep : M.back}</button></div>`);
        layer.querySelector('[data-yes]').onclick = () => { close(); emit('again'); }; layer.querySelector('[data-no]').onclick = () => (o.best ? menu.result(o) : close());
      };
      menu.place();
    },
// how the day's score is getting on with the high scores. late: the board could not be reached
    place(late) {
      const el = layer.querySelector('[data-up]'); if (!el || !shown?.best) return; const at = shown.standing();
      el.innerHTML = at.rank ? M.placed(at.rank) : at.is === 'up' ? M.isUp : at.is === 'waiting' ? (late ? M.upLater : M.goingUp) : at.is === 'name' ? `${M.upNoName}<button class="main" data-naming>${M.nameAdd}</button>` : '';
      const b = el.querySelector('[data-naming]'); if (b) b.onclick = () => emit('naming');
    },
  };
  return menu;
}
