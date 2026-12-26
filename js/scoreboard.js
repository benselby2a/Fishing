// The high scores, which fill the screen: every day's table (biggest, how many, and their weight together), and all time by area, with a choice of fish.
import { T } from './text.js';
import { HOME, OPEN, LEGEND, kindsOf, pointsText, scenarioOf, tallyOf } from './scenarios.js';
import { challengeOf, runOf } from './challenge.js'; import { clock, date } from './dates.js';
const M = T.menu, TOP = 25;
// a day's scores in order: 'big' the biggest fish, 'total' everything together, 'pts' the day's own way of scoring
export const ranked = (rows, by) => rows.map(r => ({ ...r, ...tallyOf(r) })).sort((a, b) => b[by] - a[by] || b.oz - a.oz || a.ts - b.ts).slice(0, TOP);
// the best of each name out of an area's tables: one kind of fish, the legends, or any
export function allTime(top, area, kind = '') {
  const t = top?.[area] || {}, best = new Map(); for (const r of kind ? t[kind] || [] : kindsOf(area).flatMap(k => t[k] || [])) if (!(best.get(r.name)?.oz >= r.oz)) best.set(r.name, r);
  return [...best.values()].sort((a, b) => b.oz - a.oz || a.ts - b.ts).slice(0, TOP);
}
export function createScoreboard({ root, layer, open, esc, oz, sky, field, nameForm }) {
  let tab = 'day', by = null, area = HOME, kind = '';       // by: null until you choose, for the day's own way
  const short = n => `${Math.floor(n / 16)}\u00a0lb\u00a0${n % 16}`, chips = (name, label, list, on) => `<div class="order" role="group" aria-label="${label}">${list.map(([k, w]) => `<button data-${name}="${k}" aria-pressed="${k === on}">${w}</button>`).join('')}</div>`;
  const line = (r, i, me, cells, small) => `<li class="${r.name === me ? 'me' : ''}"><i>${i + 1}</i><b>${esc(r.name)}</b>${cells}<small>${esc(small.filter(Boolean).join(', '))}</small></li>`;
  const daily = (rows, me, order, place) => {
    const timed = scenarioOf(place).score === 'time', on = ['big', 'n', 'total'].indexOf(order), cell = (n, i, say) => `<em class="${i === on ? 'on' : ''}" aria-label="${n ? say : ''}">${n ? (i === 1 ? n : short(n)) : '–'}</em>`;
    return `<div class="heads" aria-hidden="true">${M.heads.map((h, i) => `<span class="${i && i - 1 === on ? 'on' : ''}">${h}</span>`).join('')}</div><ol class="board haul">${ranked(rows, order).map((r, i) => line(r, i, me, cell(r.big, 0, oz(r.big)) + cell(r.n, 1, M.fishOf(r.n)) + cell(r.total, 2, M.inAll(oz(r.total))), [timed && pointsText(place, r.oz), r.fish, clock(r.ts)])).join('')}</ol>`;
  };
  const ever = (rows, me) => `<ol class="board">${rows.map((r, i) => line(r, i, me, `<span>${pointsText(area, r.oz)}</span>`, [r.fish || (kindsOf(area).length > 1 ? M.kinds[r.kind] : ''), T.lureNames[r.lure], T.spotNames[r.spot], r.ts && date(r.ts)])).join('')}</ol>`;
  // o: { tables, name, today, best (your biggest bass ever, lb), waiting }. past(day): fetches the table of a day gone by
  return function scores(o) {
    let shown = null, seq = 0; const old = {};       // shown: the day gone by being looked at, or null for today
    const now = () => o.today.day, days = () => [...new Set([...(o.tables?.days || []).filter(d => d < now()), now()])].sort();
    const go = async way => {
      const all = days(), to = all[all.indexOf(shown || now()) + way]; if (!to) return;
      shown = to === now() ? null : to; draw(); if (!shown || old[to]) return;
      const n = ++seq, t = await o.past(to); if (t) old[to] = t; if (shown === to && n === seq && root.dataset.modal === 'scores') draw(!t);
    };
    const today = failed => {
      const t = o.tables, all = days(), day = shown || now(), at = all.indexOf(day), c = challengeOf(day), home = c.place === HOME, timed = scenarioOf(c.place).score === 'time', order = !timed && by || (timed ? 'pts' : 'big');
      const list = shown ? old[shown] : t?.day, rows = list?.filter(r => (r.scenario || HOME) === c.place), ours = rows?.find(r => r.name === o.name), run = home ? o.today : { ...runOf(c), ...(o.gone && { best: 0, casts: [] }) }, casts = run.casts || [], got = casts.reduce((a, c) => a + (c.oz || 0), 0), sum = ours && tallyOf(ours);
      const mine = !timed ? (order === 'big' ? Math.max(sum?.big || 0, Math.round((run.best || 0) * 16)) : Math.max(sum?.total || 0, got)) : ours?.oz || 0, text = mine && (timed ? pointsText(c.place, mine) : oz(mine));
      const arrow = (way, name) => `<button data-by="${way}" aria-label="${name}" ${all[at + way] ? '' : 'disabled'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${way < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg></button>`;
      return `<div class="days">${arrow(-1, M.dayBefore)}<b aria-live="polite">${shown ? date(Date.parse(shown + 'T12:00')) : M.today}</b>${arrow(1, M.dayAfter)}</div><p class="sky">${sky(c)}</p>${timed ? `<p class="sky">${M.timed}</p>` : chips('order', M.order, Object.entries(M.orders), order)}
        ${shown ? '' : `<p class="mine">${run.left && casts.length ? M.partWay(text, run.left) : text ? M.yours(text) : M.yoursNone}</p>`}${rows ? (rows.length ? daily(rows, o.name, order, c.place) : `<p class="empty">${M.nobody}</p>`) : off(failed)}`;
    };
    const always = () => {
      const top = o.tables && (o.tables.top || { [HOME]: { bass: o.tables.all } }), rows = top && allTime(top, area, kind), ours = Math.max(rows?.find(r => r.name === o.name)?.oz || 0, area === HOME && !kind ? Math.round((o.best || 0) * 16) : 0), kinds = kindsOf(area), pick = [...(kinds.length > 1 ? kinds : []), ...(area === 'falmouth' ? [] : [LEGEND])];
      return `${chips('area', M.areas, OPEN.map(s => [s.id, M.areaNames[s.id]]), area)}${pick.length ? chips('kind', M.filter, [['', M.any], ...pick.map(k => [k, M.kinds[k]])], kind) : `<p class="sky">${M.timed}</p>`}<p class="mine">${ours ? M.yours(pointsText(area, ours)) : M.yoursNone}</p>${rows ? (rows.length ? ever(rows, o.name) : `<p class="empty">${M.placeNone}</p>`) : off()}`;
    };
    const off = failed => `<p class="empty">${o.waiting && !shown || shown && !failed ? M.loading : M.offline}</p>`;
    const draw = failed => {
      const typed = layer.querySelector('.scores input'), had = typed?.value || '', here = typed && document.activeElement === typed;       // the board may arrive while you type
      open('scores', M.scores, `<div class="tabs" role="tablist">${['day', 'all'].map(k => `<button role="tab" aria-selected="${k === tab}" data-tab="${k}">${M.tabs[k]}</button>`).join('')}</div>${tab === 'day' ? today(failed) : always()}${o.name ? '' : `<form class="name"><p>${M.nameHere}</p>${field(had, M.namePut)}<button class="main">${M.nameSave}</button></form>`}`);
      if (!o.name) { const f = nameForm(); if (here) f.n.focus(); }
      const on = (k, f) => layer.querySelectorAll(`[data-${k}]`).forEach(b => { b.onclick = () => { f(b.dataset[k]); draw(); layer.querySelector(`[data-${k}="${b.dataset[k]}"]`)?.focus({ preventScroll: true }); }; });
      on('tab', v => { tab = v; }); on('order', v => { by = v; }); on('area', v => { area = v; kind = ''; }); on('kind', v => { kind = v; }); layer.querySelectorAll('[data-by]').forEach(b => { b.onclick = () => go(+b.dataset.by); });
    };
    if (o.tab) tab = o.tab; draw(); return x => { if (root.dataset.modal === 'scores') { Object.assign(o, x, { waiting: false }); draw(); } };
  };
}
