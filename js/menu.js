// The main menu and what opens from it: the daily challenge, high scores, your name for the board, the day's result, and the toast of who is winning.
import { T } from './text.js';
import { ICONS, LURE_PICS } from './icons.js';
import { swimAt, swimsAt } from './swims.js'; import { RATINGS } from '../places/ratings.js'; import { WORDS } from '../places/words.js'; import { keepTrip, lastTrip } from './save.js';
import { leaveFor } from './veil.js'; import { LURES } from './bass.js'; import { CASTS, SKIES } from './daily.js';
import { COMMIT, TIME } from './version.js';
import { OPEN, HOME, scenarioOf } from './scenarios.js'; import { challengeOf, dayAfter, runOf } from './challenge.js'; import { createScoreboard, lureName, ranked } from './scoreboard.js'; import { createDayCard } from './daycard.js';

const M = T.menu, SHOWS = 5200;      // how long each line of the toast stays up, in ms
export function createMenu({ root, layer, emit, open, close, esc, lbText, setMode, byKeys }) {
  const $ = q => root.querySelector(q), oz = n => lbText(n / 16); let turning = 0, board = null, line = 0, shown = null; const chosen = lastTrip(), luresAt = loc => loc === HOME ? LURES : WORDS[loc].lures; if (!OPEN.some(s => s.id === chosen.loc)) chosen.loc = HOME; const dayCard = createDayCard();
  // the other places have a page to themselves, and come back to this one
  const off = to => leaveFor('places/index.html?' + to), title = id => scenarioOf(id).name;
  // today's challenge, if it is away from the Menai Strait, with how far you have got
  const awayToday = () => { const c = challengeOf(); return c.place === HOME ? null : { ...c, ...runOf(c) }; }, atPlace = (rows, id) => rows.filter(r => (r.scenario || HOME) === id);
  const lead = (rows, key) => rows?.[0] && { what: M[key], name: rows[0].name, oz: rows[0].oz };
  // whoever has caught most today, all told
  const haul = rows => { const r = rows?.length && ranked(rows, 'total')[0]; return r?.total ? { what: M.topHaul, name: r.name, oz: r.total } : null; };
  // the lines of the toast: the board's leaders, or your own best while there is no board to be had
  function lines(o) {
    const c = awayToday(); if (c) { const t = o.tables, rows = t && ranked(atPlace(t.day, c.place), 'big').map(r => ({ ...r, oz: r.big || r.oz })); return [t && (lead(rows, 'topDay') || { what: M.topDay, none: M.nobody }), haul(rows), t && lead(t.all, 'topAll')].filter(Boolean); }
    const t = o.tables; if (t) return [lead(t.day, 'topDay') || { what: M.topDay, none: M.nobody }, haul(t.day), lead(t.all, 'topAll')].filter(Boolean);
    return [o.today.best && { what: M.yourDay, oz: Math.round(o.today.best * 16) }, o.best && { what: M.yourAll, oz: Math.round(o.best * 16) }].filter(Boolean);
  }
  function toast() {
    const el = $('.title .toast'); clearInterval(turning); if (!el) return;
    const all = lines(board); el.hidden = !all.length; if (!all.length) return;
    const show = () => { const l = all[line++ % all.length]; el.innerHTML = `${ICONS.cup}<span><small>${l.what}</small><b>${l.none || `${l.name ? esc(l.name) + ', ' : ''}${l.text || oz(l.oz)}`}</b></span>`; el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); };
    line = 0; show(); if (all.length > 1) turning = setInterval(() => ($('.title .toast') ? show() : clearInterval(turning)), SHOWS);
  }
  // every cast of the day: what it brought, and how far it went
  function summary(casts, kind) {
    const got = casts.filter(c => c.end === 'caught'), best = Math.max(0, ...got.map(c => c.oz)); if (!casts.length) return '';
    return `<ol class="eight">${casts.map((c, i) => `<li class="${c.end === 'caught' ? 'got' : ''} ${c.oz && c.oz === best ? 'best' : ''}"><i>${i + 1}</i><b>${c.end === 'caught' ? oz(c.oz) : M.ends[c.end]}</b><small>${esc(c.name) || M.castOf(c.ft)}</small></li>`).join('')}</ol><p class="sum">${M.sum(got.length, casts.length, oz(got.reduce((a, c) => a + c.oz, 0)), kind)}</p>`;
  }

  const sky = s => `${[swimAt(s.place, s.spot)?.name, title(s.place)].filter(Boolean).map(esc).join(', ')}<br>${[M.skies[s.time][s.weather], lureName(s.place, s.lure || Object.keys(RATINGS[s.place] || {})[0])].filter(Boolean).join('. ')}`;        // the same for everybody, as it comes from the date
  const field = (was, hint = '') => `<input name="n" maxlength="14" autocomplete="nickname" autocapitalize="words" spellcheck="false" aria-label="${M.nameTitle}" placeholder="${hint}" value="${esc(was)}"><p class="wrong" role="alert"></p>`;
  function nameForm() {
    const f = layer.querySelector('form'); f.onsubmit = e => { e.preventDefault(); emit('name', f.n.value, s => { f.querySelector('.wrong').textContent = s; }); };
    for (const n of ['keydown', 'keyup']) f.addEventListener(n, e => { if (e.key !== 'Escape') e.stopPropagation(); });
    return f;
  }
  const showScores = createScoreboard({ root, layer, open, esc, oz, sky, field, nameForm });
  let past = false;       // a new player has gone further than the first screen
  const menu = {
    // o: { swim: { name, time, weather, casts }, today: { left, best }, best, tutored, tables, name }
    show(o) {
      board = o; setMode('title'); $('.title')?.remove();
      const away = awayToday(), d = away || o.today, over = d.left <= 0, begun = d.left < CASTS;
      // somebody new sees only the lesson, and a small way past it to the rest, until they have tapped either
      const only = !past && !o.tutored && !o.best && !begun, cog = `<button class="icon cog" data-go="settings" aria-label="${T.pause.settings}" title="${T.pause.settings}">${ICONS.cog}</button>`;
      // the two ways to play are the same size; the lit one is what to press first: the lesson until it has been played through, then the daily challenge, then going fishing
      const big = (go, cls, icon, name, more) => `<button class="play ${cls}" data-go="${go}">${icon}<span><b>${name}</b><small>${more}</small></span></button>`;
      const learn = o.tutored ? `<button class="tile" data-go="teach">${ICONS.help}<span>${M.learnFirst}</span></button>` : big('teach', 'lit new', ICONS.help, M.learnFirst, M.learnMore);
      const sky = M.skies[o.swim.time][o.swim.weather], best = d.best ? lbText(d.best) : '', next = challengeOf(dayAfter(challengeOf().day)).place;
      const swim = big(over ? 'dayout' : away ? 'away' : 'daily', over || !o.tutored ? 'day' : 'day lit', ICONS[(away || o.swim).time], M.swim, `${over ? M.over(best) : `${esc(away ? [swimAt(away.place, away.spot)?.name, title(away.place)].filter(Boolean).join(', ') : o.swim.name)}. ${away ? M.skies[away.time][away.weather] : sky}${begun ? '<br>' + M.left(d.left, best) : ''}`}`);
      layer.insertAdjacentHTML('beforeend', `<section class="title">${only ? '' : cog}<p class="version">${M.version(COMMIT)}, ${new Date(TIME).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p><div class="name">${only ? '' : '<button class="toast" data-go="scores" hidden></button>'}<h1>${T.name}</h1><p>${T.strap}</p></div>
        <nav class="setup" aria-label="${M.name}">${only ? `${learn}<button class="past" data-go="menu">${M.name}</button>` : `${o.tutored ? '' : learn}
          ${swim}<button class="next" data-go="practice">${M.tomorrow(M.locations[next][0])}<b>${M.tryIt}</b></button>
          ${big('free', o.tutored && over ? 'lit' : '', ICONS.fish, T.go, M.freeMore)}
          <div class="tiles">${o.tutored ? learn : ''}<button class="tile" data-go="scores">${ICONS.cup}<span>${M.scores}</span></button><button class="tile" data-go="log">${ICONS.log}<span>${T.log}</span></button></div>`}</nav></section>`);
      root.querySelectorAll('.title [data-go]').forEach(b => { b.onclick = () => {
        const go = b.dataset.go;       // these run inside the tap, so sound and motion can be asked for in them
        past = true; if (go === 'menu') return menu.show(board);
        if (go === 'away' || go === 'daily' && awayToday()) return off('daily'); if (go === 'practice') return next === HOME ? menu.trip(o, HOME) : off('practice');
        if (go === 'free') menu.trip(o); else if (go === 'scores') emit('scores'); else if (go === 'log') emit('log'); else if (go === 'settings') emit('settings'); else if (go === 'dayout') emit('dayout'); else if (go === 'teach') menu.whichHand(() => emit('start', { mode: go })); else emit('start', { mode: go });
      }; });
      toast();
    },
    hide() { clearInterval(turning); $('.title')?.remove(); },
    // the board has answered
    fresh(tables, name) { if (board) { board.tables = tables; board.name = name; } if ($('.title')) toast(); },
    // before the lesson, on a phone: the winder goes in the corner under the thumb of the hand that holds it. then: what comes next, run inside the tap
    whichHand(then) {
      if (byKeys()) return then();
      const phone = side => `<svg viewBox="0 0 48 72" aria-hidden="true"><rect x="7" y="3" width="34" height="66" rx="7" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="${side === 'left' ? 18 : 30}" cy="57" r="7" fill="currentColor"/></svg>`;
      open('whichhand', M.whichHand, `<p>${M.whichWhy}</p><div class="hands">${['left', 'right'].map(h => `<button data-hand="${h}">${phone(h)}<span>${M.hands[h]}</span></button>`).join('')}</div>`);
      layer.querySelectorAll('[data-hand]').forEach(b => { b.onclick = () => { emit('set', 'hand', b.dataset.hand); close(); then(); }; });
    },
    // before going fishing: the place, then the swim there, when, and which of that place's lures. Last time's choices are already made
    trip(o, loc = chosen.loc) {
      const now = { loc, time: chosen.time, sky: chosen.sky, place: o.spot, lure: o.lure }, ats = { [HOME]: o.spot }, using = { ...chosen.lures, [HOME]: o.lure }, one = (kind, id, inner, label = '') => `<button data-${kind}="${id}" aria-pressed="${now[kind] === id}"${label && ` aria-label="${esc(label)}"`}>${inner}</button>`;
      const row = (kind, title, list, note = true) => `<fieldset class="row for-${kind}"><legend>${title}</legend><div>${list}</div>${note ? `<p>${esc(notes(kind))}</p>` : ''}</fieldset>`, notes = kind => { if (kind === 'loc') return M.locations[now.loc][1]; if (kind === 'time') return now.loc !== HOME ? '' : T.times.find(t => t.id === now.time).tide; if (kind === 'place') return swimAt(now.loc, now.place).about; const l = luresAt(now.loc).find(l => l.id === now.lure); return `${l.name}. ${l.tip}`; };
      open('trip', T.go, `${row('loc', M.loc, OPEN.map(s => one('loc', s.id, `<span>${M.locations[s.id][0]}</span>`, s.name)).join(''))}<div class="swims">${row('place', M.where, '')}</div>${row('time', M.when, T.times.map(t => one('time', t.id, `${ICONS[t.id]}<span>${t.name}</span>`)).join(''))}${row('sky', M.sky, Object.entries(M.skyNames).map(([id, n]) => one('sky', id, `<span>${n}</span>`)).join(''), false)}
        <div class="home">${row('lure', M.with, '')}</div><button class="main" data-start>${T.teach.start}</button>`);
      const press = b => { b.onclick = () => {
        const kind = Object.keys(b.dataset)[0], box = b.closest('.row'); now[kind] = b.dataset[kind]; if (kind === 'place') ats[now.loc] = now.place; if (kind === 'lure') using[now.loc] = now.lure; box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); if (kind !== 'sky') box.querySelector('p').textContent = notes(kind); if (kind === 'loc') here(); if (kind === 'time') can();
      }; };
      // the swims and lures are those of the place
      const fill = (kind, html) => { const box = layer.querySelector('.for-' + kind); box.querySelector('div').innerHTML = html; box.querySelector('p').textContent = notes(kind); box.querySelectorAll('button').forEach(press); };
      const here = () => { const lures = luresAt(now.loc); now.place = swimAt(now.loc, ats[now.loc] || chosen.swims[now.loc]).id; now.lure = (lures.find(l => l.id === using[now.loc]) || lures[0]).id;
        fill('place', swimsAt(now.loc).map(s => one('place', s.id, `<span>${s.short}</span>`, s.name)).join('')); fill('lure', lures.map(l => one('lure', l.id, LURE_PICS[l.id]().replace(/(id="|url\(#|href="#)/g, '$1trip-'), l.name)).join('')); layer.querySelector('.for-time p').textContent = notes('time'); };
      // not every weather comes at every time: mist needs a low sun
      const can = () => { const l = [...layer.querySelectorAll('.for-sky button')], may = b => b.dataset.sky === 'any' || SKIES[now.time].includes(b.dataset.sky); for (const b of l) { b.disabled = !may(b); if (b.disabled && now.sky === b.dataset.sky) now.sky = 'any'; } for (const b of l) b.setAttribute('aria-pressed', b.dataset.sky === now.sky); };
      layer.querySelectorAll('.row button').forEach(press); here(); can();
      layer.querySelector('[data-start]').onclick = () => {
        const skies = SKIES[now.time], sky = now.sky === 'any' ? skies[Math.floor(Math.random() * skies.length)] : now.sky; chosen.sky = now.sky; chosen.time = now.time; chosen.loc = now.loc; if (now.loc !== HOME) { chosen.swims[now.loc] = now.place; chosen.lures[now.loc] = now.lure; } keepTrip(chosen); if (now.loc !== HOME) return off(new URLSearchParams({ place: now.loc, swim: now.place, time: now.time, sky, lure: now.lure }));
        close(); emit('start', { mode: 'free', time: now.time, sky, place: now.place, lure: now.lure });
      };
    },
    scores(o) { menu.redraw = showScores(o); },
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
    askName(taken, first, later, kind) {
      open('name', first && !later ? M.nameFirst(kind) : M.nameTitle, `<form><p>${later ? M.nameLate : first ? M.nameUpload : M.nameWhy}</p>${field(taken)}<button class="main">${M.nameSave}</button><button type="button" class="how" data-close>${M.later}</button></form>`);
      const f = nameForm(); if (byKeys()) f.n.focus();
    },
    // the day's casts are used up. o: { best, casts, title, swim, day }, and away from the Menai Strait kind, again() and scores(). practice: what to say in place of any score. Starting again is asked about first, as it costs them the day's score
    // standing(): { is: 'name' | 'waiting' | 'up' | '', rank }, how its score stands on the board
    result(o) {
      shown = o;
      open('result', M.done, `<p class="swimname">${esc(o.swim.name)}. ${M.skies[o.swim.time][o.swim.weather]}</p><p class="weight">${o.best ? lbText(o.best) : M.blank}</p><p class="place">${o.best ? esc(o.title) : M.blankMore}</p><div class="up" data-up role="status"></div>${summary(o.casts, o.kind)}
        <div class="acts"><button class="main" data-again>${M.again}</button>${o.practice ? '' : `<button class="how post share" data-share disabled aria-label="${T.post.shareLong}">${ICONS.share}<span>${T.post.share}</span></button>`}<button class="how${o.practice ? ' wide' : ''}" data-board>${o.practice ? M.name : T.pause.scores}</button></div><p class="note">${o.practice || M.midnight}</p>`);
      const again = o.again || (() => { close(); emit('again'); }); layer.querySelector('[data-board]').onclick = o.practice ? close : () => (o.scores ? o.scores() : emit('scores'));
      const send = layer.querySelector('[data-share]'); if (send) send.onclick = () => dayCard.share().then(r => { if (r === 'saved') send.lastElementChild.textContent = T.post.saved; });
      layer.querySelector('[data-again]').onclick = () => {
        if (o.practice) return again();
        open('again', M.againTitle, `<p>${o.best ? M.againLose(lbText(o.best)) + `</p><p>${M.againStays}` : M.againBlank}</p><div class="acts"><button class="main" data-yes>${M.again}</button><button class="how" data-no>${o.best ? M.againKeep : M.back}</button></div>`);
        layer.querySelector('[data-yes]').onclick = again; layer.querySelector('[data-no]').onclick = () => (o.best ? menu.result(o) : close());
      };
      menu.place();
    },
// how the day's score is getting on with the high scores. late: the board could not be reached
    place(late) {
      const el = layer.querySelector('[data-up]'); if (!el || !shown || shown.practice) return; const at = shown.standing(), send = layer.querySelector('[data-share]');
      dayCard.make(shown.day, shown.rows?.()).then(ok => { if (ok && send) send.disabled = false; }); if (!shown.best) return;
      el.innerHTML = at.rank ? M.placed(at.rank) : at.is === 'up' ? M.isUp : at.is === 'waiting' ? (late ? M.upLater : M.goingUp) : at.is === 'name' ? `${M.upNoName}<button class="main" data-naming>${M.nameAdd}</button>` : '';
      const b = el.querySelector('[data-naming]'); if (b) b.onclick = () => emit('naming');
    },
  };
  return menu;
}
