// The interface: title, readouts, control faces, cards and panels. It draws; js/input.js listens to the controls.
import { PHONE } from './phonedemo.js';
import { isSaved } from './offline.js';
import { swimName } from './swims.js'; import { T } from './text.js';
import { CASTS } from './daily.js'; import { both } from './dates.js'; import { hangPics, fetchPics, museumPage } from './museum.js'; import { MUSEUM } from './museumtext.js';
import { ICONS, LURE_PICS, REEL } from './icons.js';
import { MIN_CM, LUNKER } from './angler.js';
import { createMenu } from './menu.js'; import { forceOf } from './gametext.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp01 = v => Math.min(1, Math.max(0, +v || 0));
export function pounds(lb) {
  const oz = Math.round(lb * 16);
  return { lb: Math.floor(oz / 16), oz: oz % 16, kg: (lb * .45359237).toFixed(2) };
}
const lbText = lb => { const w = pounds(lb); return `${w.lb} lb ${w.oz} oz`; };
const cm = len => Math.round(len < 3 ? len * 100 : len);       // metres in, but centimetres are understood too

// a shallow arc, 0..1 from left to right, with coloured stretches and a needle
const HALF = 39.46, ARC = 'M14 52A166.8 166.8 0 0 1 226 52';
const arc = (id, parts) => `<svg class="arc" viewBox="0 0 240 62" aria-hidden="true"><path d="${ARC}" class="bed"/>
  ${parts.map(([from, to, cls]) => `<path d="${ARC}" pathLength="100" class="${cls}" stroke-dasharray="0 ${from} ${to - from} 200"/>`).join('')}
  <g id="${id}"><path d="M120 1V28" class="needleback"/><path d="M120 2V27" class="needle"/></g></svg>`;
const point = (el, v) => el.setAttribute('transform', `rotate(${(-HALF + 2 * HALF * clamp01(v)).toFixed(2)} 120 180.8)`);

// a hook for Strike (there only while a fish has the lure), and what is engraved on the cast pad
const HOOK = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="15" cy="4.2" r="1.9"/><path d="M15 6.2V15a4.7 4.7 0 0 1-9.4 0v-3.6L9 14.6"/></svg>';
const DIAL = '<svg class="dial" viewBox="0 0 168 168" aria-hidden="true"><circle class="knurl" cx="84" cy="84" r="77"/><rect class="groove" x="57" y="10" width="54" height="148" rx="27"/></svg>';

const SHOW = {      // which parts are out in which mode
  hud: 'aim cast retrieve strike fight land steer', bag: 'aim retrieve', arrows: 'aim steer', pad: 'aim', ring: 'aim steer',      // steer: a boat (places/falmouthplay.js)
  reel: 'retrieve strike fight', twitch: 'retrieve', strike: 'strike', cue: 'strike', leans: 'fight',
  interest: 'retrieve strike', tension: 'fight land', lean: 'retrieve fight', power: 'aim cast',
};

export function createUI(root) {
  const L = T.arrows, K = T.keys, ears = {};
  const emit = (n, ...a) => (ears[n] || []).forEach(f => f(...a));
  const icon = (name, words, cls = '', attr = `data-button="${name}"`) => `<button class="icon ${cls}" ${attr} aria-label="${words}" title="${words}">${ICONS[name]}</button>`;
  root.innerHTML = `
  <div class="edge" aria-hidden="true"></div>
  <div class="hud" data-part="hud">
    <button class="lurechip" data-part="bag" data-button="lures" aria-label="${T.changeLure}"><span class="pic"></span><span class="name"></span></button>
    <div class="casts" hidden></div>
    <div class="icons">
      ${icon('menu', T.buttons.menu, 'home')}
      ${icon('sound', T.soundOn)}${icon('help', T.buttons.help, '', 'data-help')}
    </div>
  </div>
  <div class="ring" data-part="ring" aria-live="off"></div>
  <div class="message" role="status"><b></b><span></span></div>
  <div class="cue" data-part="cue" role="alert"><b>${T.strikeNow}</b></div>
  <div class="middle">
    <div class="slot power" data-part="power" role="img" aria-label="${T.power.name}" hidden>${arc('needle-power', [[0, 36.2, 'warn'], [37, 63, 'good'], [63.8, 100, 'bad']])}<em></em></div>
    <div class="lean" data-part="lean" role="status">${['left', 'right'].map(d => `<i class="to-${d}" aria-hidden="true">${ICONS[d].repeat(3)}</i>`).join('<b></b>')}</div>
    <div class="slot tension" data-part="tension" role="meter" aria-label="${T.line}" aria-valuemin="0" aria-valuemax="100">
      ${arc('needle-tension', [[13, 68, 'good'], [68.8, 85, 'warn'], [85.8, 100, 'bad']])}<em></em>
      <div class="stamina"><span>${T.fish}</span><div class="bar"><i></i></div><span class="out"></span></div></div>
  </div>
  <div class="left">
    <div class="arrows" data-part="arrows" role="group" aria-label="${T.aimGroup}">
      ${['up', 'left', 'right', 'down'].map(d => `<button data-ctl="${d}" class="go-${d}" aria-label="${L[d]}">${ICONS[d]}</button>`).join('')}</div>
    <button class="round strike" data-part="strike" data-ctl="strike">${HOOK}<span>${T.strike}</span><kbd>${K.strike}</kbd></button>
    <div class="twitches" data-part="twitch" role="group" aria-label="${T.twitch}">${['left', 'right'].map(d => `<button class="round twitch to-${d}" data-ctl="twitch-${d}" aria-label="${T.twitchTo[d]}">${ICONS[d]}<span>${T.twitch}</span><kbd>${K.twitch[d]}</kbd></button>`).join('')}</div>
    <div class="leans" data-part="leans">${['left', 'right'].map(d => `<button class="round leanto lean-${d}" data-ctl="lean-${d}" aria-label="${T.leanTo[d]}"><i>${ICONS[d].repeat(3)}</i><span>${T.leanTo[d]}</span><em class="level" aria-hidden="true"><u></u></em><kbd>${K.lean[d]}</kbd></button>`).join('')}</div>
  </div>
  <div class="right">
    <button class="pad" data-part="pad" data-ctl="pad" aria-label="${T.padName}">${DIAL}<i class="up">${ICONS.up}</i>
      <span class="thumb"><b class="idle">${T.cast}</b><b class="flick">${T.castHeld}</b><kbd>${K.cast}</kbd></span><i class="down">${ICONS.down}</i></button>
    <button class="reel" data-part="reel" data-ctl="reel" aria-label="${T.reelName}">${REEL}<span>${T.hold}</span><kbd>${K.reel}</kbd></button>
  </div>
  <svg class="throwto" aria-hidden="true" hidden><path class="under"/><path class="line"/><path class="under"/><path class="head"/></svg>
  <div class="here" aria-hidden="true" hidden><b>${T.teach.here}</b>${ICONS.down}</div>
  <div class="upper">
    <section class="teach" role="status" hidden><header><h2></h2><small></small><button data-skip></button></header><div class="say">${PHONE}<p></p></div><button class="main" data-skip>${T.teach.start}</button></section>
    <div class="slot interest" data-part="interest"><div><div class="head"><p></p><div class="bar" role="img" aria-label="${T.interestName}"><i></i></div><b class="far"></b></div></div></div>
  </div>
  <div class="layer"></div>`;
  const $ = q => root.querySelector(q), layer = $('.layer'), parts = [...root.querySelectorAll('[data-part]')];
  const needles = { power: $('#needle-power'), tension: $('#needle-tension') };
  const text = (el, s) => { if (el.textContent !== s) el.textContent = s; };
  const last = {};
  const set = (key, v, fn) => { if (last[key] !== v) { last[key] = v; fn(v); } };   // touch the page only when something changed
  let mode = 'title', soundOn = true, panel = null, back = null, msgTimer = 0;
  const under = [$('.upper'), $('.hud'), $('.left'), $('.right'), $('.middle')];

  // the one piece of advice at a time, in the yellow pill: arrows if there is a way to lean or twitch, and the words of whatever matters most
  let coachTimer = 0, asked = '', told = '', leanTo = ['', false, null, false];
  // in a fight a lean that is wanted goes before anything else, and is said on the button to hold for it
  const tellNow = () => { const [to, held, words, late] = leanTo, way = to || (told && root.dataset.mode !== 'fight' ? 'none' : ''), first = !!to && root.dataset.mode === 'fight', quiet = told && !first; if (root.dataset.lean !== way) root.dataset.lean = way; root.classList.toggle('leaning', held && !!to && !quiet); root.classList.toggle('ignored', !!late && !held && !!to && !quiet);
    if (first) for (const d of ['left', 'right']) text($(`.lean-${d} span`), T.leanTo[d]);
    const s = !first && told || to && (held ? words.held || words[to] : late && words.late?.[to] || words[to]); if (s) text($('.lean b'), s); };
  const byKeys = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
  const words = h => byKeys() ? h.keys : (root.dataset.motion && h.motion) || h.touch;

  // ---- panels ----
  function open(name, title, body, { wide } = {}) {
    if (panel === name) { layer.querySelector('.panel h2').innerHTML = title; layer.querySelector('.panel .scroll').innerHTML = body; return; }       // the same one with something new in it: it stays put
    if (panel) close(true); else back = document.activeElement;
    panel = name; root.dataset.modal = name;
    layer.insertAdjacentHTML('beforeend', `<div class="scrim"><section class="panel ${name} ${wide ? 'wide' : ''}" role="dialog" tabindex="-1" aria-modal="true" aria-label="${title}">
      <header><h2>${title}</h2><button class="icon" data-close aria-label="${T.close}">${ICONS.close}</button></header><div class="scroll" tabindex="-1">${body}</div></section></div>`);
    under.forEach(e => { e.inert = true; });
    layer.querySelector('.panel').focus({ preventScroll: true });
    emit('panel', true);
  }
  function close(swapping) {
    if (!panel) return;
    panel = null; layer.querySelector('.scrim')?.remove();
    if (swapping === true) return;
    delete root.dataset.modal; under.forEach(e => { e.inert = false; });
    if (back?.isConnected && back.matches?.(':focus-visible')) back.focus({ preventScroll: true });
    emit('panel', false);
  }
  layer.addEventListener('click', e => { if (e.target.closest('[data-close]') || e.target.classList.contains('scrim')) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && panel) { e.preventDefault(); close(); } });
  const bars = l => `<span class="bars">${Object.entries(T.strengths).filter(([k]) => l[k]).map(([k, n]) => `<span role="img" aria-label="${T.outOf(l[k], n)}"><i>${n}</i><u>${'<s></s>'.repeat(l[k])}${'<s class="no"></s>'.repeat(5 - l[k])}</u></span>`).join('')}</span>`;
  const choices = (list, current, row, name) => list.map(o => `<button class="choice ${o.id === current ? 'on' : ''}" data-id="${esc(o.id)}" ${o.id === current ? 'aria-current="true"' : ''}>${row(o)}</button>`).join('');
  const choose = event => layer.querySelectorAll('[data-id]').forEach(b => { b.onclick = () => { const id = b.dataset.id; close(); emit(event, id); }; });
  const idOf = v => v && typeof v === 'object' ? v.id : v;

  function showHelp() {      // ui.guide: { kind, spots, safety }, away from the Menai Strait
    const G = ui.guide, keys = byKeys(), list = keys ? T.helpKeys : T.helpTouch, vary = (b, v) => v ? b.replace('Vary it: pause, then twitch', v + ' You can twitch').replace('Vary it, and pause.', v) : b;      // vary: what to do instead, where the fish like it even
    open('help', T.help, `<dl>${list.map(([a, b]) => `<dt>${a}</dt><dd>${G ? vary(b.replace('a bass', 'a ' + G.kind), G.vary) : b}</dd>`).join('')}</dl>${mode === 'aim' && !G ? `<button class="how" data-teach-me>${T.teach.again}</button>` : ''}<p>${G?.spots || T.helpSpots}</p><div class="safety"><h3>${T.helpReal}</h3><p>${G?.safety || T.safety}</p></div>`, { wide: true });
  }
  root.addEventListener('click', e => {
    if (e.target.closest('[data-help]') && !ui.advice?.()) showHelp();      // while fishing, the tips come first, with a way on to the rest
    if (e.target.closest('[data-full-help]')) showHelp();
    if (e.target.closest('[data-skip]')) emit('skip');
    if (e.target.closest('[data-teach-me]')) ui.menu.whichHand(() => emit('teach'));
  });

  // a bar from this rank to the next. r: { name, next, at, part }
  const ui = {
    on(n, fn) { (ears[n] ||= []).push(fn); return ui; },
    root, get mode() { return mode; },
    get open() { return !!panel; },
    setMode(m) {
      if (m === 'bite') m = 'strike';
      const was = mode; mode = m; root.dataset.mode = m;
      parts.forEach(p => p.classList.toggle('on', SHOW[p.dataset.part].split(' ').includes(m)));
      if (m !== 'title') $('.title')?.remove();
      if (m !== 'catch') $('.card')?.remove();
      if (m !== 'fight') root.style.setProperty('--strain', 0);
      if (m !== 'aim' && m !== 'cast') ui.power(null);
      if (m === was) return;
    },
    message(big, small = '', secs = 2.6) {
      if (root.dataset.teach) big = small = '';
      const el = $('.message'); clearTimeout(msgTimer);
      if (!big && !small) return el.classList.remove('on');
      text(el.firstElementChild, big || ''); text(el.lastElementChild, small || ''); el.classList.add('on');
      if (secs) msgTimer = setTimeout(() => el.classList.remove('on'), secs * 1000);
    },
    // the tutorial's card. step: a key of T.teach.steps, or null to put it away
    teach(step, n) {
      const el = $('.teach'); el.hidden = !step; ui.here(null); ui.throwTo(null);
      if (!step) { delete root.dataset.teach; return; }
      root.dataset.teach = step; root.dataset.next = ''; ui.coach(''); ui.message('');
      const s = T.teach.steps[step], last = step === 'done';
      text(el.querySelector('small'), last ? '' : T.teach.count(Math.min(n, 7))); text(el.querySelector('header button'), last ? '' : T.teach.skip);
      const moving = !byKeys() && !!root.dataset.motion && !!s.motion; text(el.querySelector('h2'), moving && s.motionTitle || s.title); text(el.querySelector('p'), words(s)); el.querySelector('.main').hidden = !last;
      root.classList.toggle('tilting', moving); delete root.dataset.fight;
      el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    },
    // during the fight the words follow the fish. key: a key of T.teach.fight; how: also say how to lean
    teachLine(key, how) {
      const tip = (key === 'left' || key === 'right') && !byKeys() && !!root.dataset.motion, f = T.teach[tip ? 'tips' : 'fight'][key], el = $('.teach'); root.dataset.fight = key; root.classList.toggle('tilting', tip);
      text(el.querySelector('h2'), f); text(el.querySelector('p'), tip ? T.teach.tipping[key] : words(key === 'wind' ? T.teach.steps.fight : key === 'stop' ? T.teach.stop : T.teach.lean));
    },
    // way: the arrow to hold next, or '' when the ring is on the mark
    teachAim(way) { if (root.dataset.way !== way || $('.teach h2').textContent !== T.teach.ways[way || 'on']) { root.dataset.way = way; text($('.teach h2'), T.teach.ways[way || 'on']); } },
    // where: 'high', 'deep' or 'good', against the green on the depth chart
    teachDepth(where) { if (root.dataset.depth === where && $('.teach h2').textContent === T.teach.depths[where][0]) return; root.dataset.depth = where; text($('.teach h2'), T.teach.depths[where][0]); text($('.teach p'), T.teach.depths[where][1]); },
    teachTwitch() { root.dataset.next = 'done'; text($('.teach h2'), T.teach.twitched[0]); text($('.teach p'), T.teach.twitched[1]); },
    // an arrow to where the cast should go, bowed away from the rod's tip. at: [where it starts, the tip, the place], on the screen; least: not drawn if shorter than this
    throwTo(at, least = 0) {
      const el = $('.throwto'); if (at && Math.hypot(at[2][0] - at[0][0], at[2][1] - at[0][1]) < least) at = null; el.toggleAttribute('hidden', !at); if (!at) return;
      const [a, tip, to] = at, w = root.clientWidth, b = [Math.min(w - 24, Math.max(24, to[0])), to[1]], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, side = (tip[0] - a[0]) * dy - (tip[1] - a[1]) * dx > 0 ? 1 : -1;
      const c = [(a[0] + b[0]) / 2 - dy / d * side * -d * .28, (a[1] + b[1]) / 2 + dx / d * side * -d * .28], h = Math.atan2(b[1] - c[1], b[0] - c[0]), e = [b[0] - Math.cos(h) * 10, b[1] - Math.sin(h) * 10], n = v => v.map(Math.round).join(' '), wing = k => n([e[0] - Math.cos(h + k) * 17, e[1] - Math.sin(h + k) * 17]);
      const line = `M${n(a)}Q${n(c)} ${n(e)}`, head = `M${wing(.62)}L${n(e)}L${wing(-.62)}`; [line, line, head, head].forEach((p, i) => el.children[i].setAttribute('d', p));
    },
    here(at) { const el = $('.here'); el.hidden = !at; if (at) el.style.transform = `translate(${Math.round(Math.min(root.clientWidth - 60, Math.max(60, at[0])))}px,${Math.round(at[1])}px)`; },
    // a running word of advice in a fight, with nothing to dismiss
    // what to do now, in the one place there is for it; it takes the words of the lean, never its arrows, as there is only ever one thing said. Gone after a while if nothing changes
    coach(s) { if (asked === s) return; asked = told = s; clearTimeout(coachTimer); tellNow(); if (s) coachTimer = setTimeout(() => { told = ''; tellNow(); }, 7000); },
    ringLabel(s, x, y) {          // x, y (optional): where the ring is on the screen, in CSS pixels
      const el = $('.ring'); set('ring', s || '', v => { text(el, v); el.classList.toggle('empty', !v); });
      if (x === undefined) return set('ringat', '', () => { el.style.transform = ''; el.classList.remove('free'); });
      const w = root.clientWidth, h = root.clientHeight;
      const px = Math.round(Math.min(w - 100, Math.max(100, x))), py = Math.round(Math.min(h - 60, Math.max(104, y)));
      set('ringat', px + ',' + py, () => { el.classList.add('free'); el.style.transform = `translate(${px}px,${py}px) translate(-50%,-100%)`; });
    },
    power(v) {
      const none = v === null || v === undefined, el = $('.power'); el.hidden = none;
      if (none) return;
      point(needles.power, v); text(el.querySelector('em'), T.power[forceOf(v) || 'good']); el.dataset.force = forceOf(v);
    },
    // safe: where yellow starts, which moves with what the fish is doing; red is the last of it
    tension(v, stamina = 1, safe = .68, hot = .17, winding = true) {
      v = clamp01(v); safe = Math.round(safe * 100) / 100; const red = Math.min(.97, safe + hot); point(needles.tension, v);
      const zone = v < .13 ? 'slack' : v < safe ? 'good' : v < red ? 'high' : 'over', el = $('.tension');
      const word = !winding && (zone === 'high' || zone === 'over') ? 'let' : zone;
      set('zone', zone, () => { el.dataset.zone = zone; });       // what to do about the winding is said here, under the bar, in place of how it is
      const say = told || (leanTo[0] && leanTo[1] ? T.leanTo.held : ''); set('word', say || T.tension[word], s => { text(el.querySelector('em'), s); el.classList.toggle('telling', !!say); });
      set('safe', safe, () => [['good', 13, safe * 100], ['warn', safe * 100 + .8, red * 100], ['bad', red * 100 + .8, 100]].forEach(([c, a, b]) => el.querySelector('.arc .' + c).setAttribute('stroke-dasharray', `0 ${a} ${Math.max(0, b - a)} 200`)));
      set('strain', Math.round(clamp01((v - .62) / .3) * 20) / 20, s => root.style.setProperty('--strain', s));
      set('tens', Math.round(v * 20) * 5, n => el.setAttribute('aria-valuenow', n));
      set('stam', Math.round(clamp01(stamina) * 100), n => { el.querySelector('.stamina i').style.transform = `scaleX(${n / 100})`; });
    },
    // the ball in the lean button's level: -1..1, input.level
    level(v) { set('level', Math.round(v * 40) / 40, n => root.style.setProperty('--level', n)); },
    // words: in place of the advice, for fish that want something else
    interest(v, advice, words) {
      if (root.dataset.mode === 'strike') { v = 1; advice = 'strike'; words = T.strikeNow; }       // it has the lure: a full bar, and the one thing to do
      const el = $('.interest'), n = Math.round(clamp01(v) * 50) / 50;
      set('int', n, () => { el.style.setProperty('--keen', n); el.classList.toggle('hot', n > .7); });
      set('adv', words ?? (advice && advice !== 'good' ? T.advice[advice] : n > .7 ? T.keen : n > .08 ? T.interested : T.advice.good), s => text(el.querySelector('p'), s));
      set('do', !!advice && !['good', 'cover'].includes(advice), is => el.classList.toggle('do', is));       // something to do about it, so it is said in yellow
    },
    // feet: what is left to wind; or words, where that isn't what matters
    far(left, words) { set('left', words ?? left, n => text($('.far'), words ?? T.toGo(n))); },
    // the arrows over the gauge. way: -1 lean left, 1 right, 'both' either will do, 0 no need; held: you are doing it; late: you have let it go too long, and the fish is getting its strength back
    lean(way, held, words = T.leanTo, late = false) {
      const to = way === 'both' ? way : way ? (way < 0 ? 'left' : 'right') : ''; if (leanTo[0] === to && leanTo[1] === !!held && leanTo[2] === words && leanTo[3] === late) return;
      leanTo = [to, !!held, words, late]; tellNow();
    },
    fishOut(left, words) { set('out', words ?? left, n => text($('.tension .out'), words ?? T.fishOut(n))); },
    // which way to twitch to get off a snag: -1 left, 1 right, 'both' either will do, 0 not snagged. It lights the buttons, and says so with the same arrows as a lean unless it is only a hint
    snag(way, hint) { if (!hint) ui.lean(way, false, T.snagged); set('snag', way || 0, v => { root.dataset.snag = v === 'both' ? v : v < 0 ? 'left' : v > 0 ? 'right' : ''; }); },
    setLure(l) {
      const id = idOf(l); if (l?.name) ui.lureName = l.name;
      $('.lurechip .pic').innerHTML = LURE_PICS[id]?.() || ''; text($('.lurechip .name'), T.tackle);
      $('.lurechip').setAttribute('aria-label', `${T.changeLure}${l?.name ? ': ' + l.name : ''}`);
    },
    setSound(on) {
      soundOn = !!on; const b = $('[data-button=sound]'), s = on ? T.soundOn : T.soundOff;
      b.innerHTML = on ? ICONS.sound : ICONS.mute; b.setAttribute('aria-label', s); b.title = s;
    },
    showLures(list, current) {
      open('lures', T.lures, choices(list, idOf(current), l => `<span class="pic">${LURE_PICS[l.id]?.() || ''}</span><span class="words"><b>${esc(l.name)}</b><small>${esc(l.tip)}</small>${bars(l)}<small class="work">${esc(l.how || '')}</small></span>`));
      choose('lure');
    },
    // before each trip: where, with what, and how. o: from advise() in game.js
    // short enough to fit a phone without scrolling (tests/placeshand.test.mjs), so a free trip leaves out the legends' habits, which are in the logbook
    showTips(o) {
      const M = T.tips, pic = id => (LURE_PICS[id]?.() || '').replace(/(id="|url\(#|href="#)/g, '$1tip-'), row = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`, where = row(M.where, esc(o.where.replace(/(out\.) .*/, '$1').replace('about ', '')));
      const s = o.swim, who = (o.fish || []).map(f => `<li><b>${esc(f.name)}</b><i>${M.about(f.lb)}</i>${s ? `<span>${esc(f.about)}</span>` : ''}${f.fave ? `<small>${M.fave} <b>${esc(f.fave)}</b></small>` : ''}</li>`).join('');
      open('tips', o.title || (s ? T.menu.swim : M.title), `<p class="when">${esc(o.place)}. ${esc(o.when)}</p>${s ? `<p class="intro">${s.name ? `<b>${esc(s.name)}.</b> ` : ''}${esc(s.place)} ${esc(s.sky)} ${M.casts(s.casts, o.kind)}</p>` : ''}${who ? `<h3>${M.who}</h3><ul class="who">${who}</ul>` : ''}${o.lures ? `<fieldset class="row for-lure"><legend>${M.yours}</legend><div>${o.lures.map(l => `<button data-tie="${l.id}" aria-label="${esc(l.name)}">${pic(l.id)}</button>`).join('')}</div><div class="about"></div><dl>${where}</dl></fieldset>` : ''}${o.lures ? '' : `<dl>${where}${row(s && !o.title ? M.set : M.yours, `<span class="hotlure"><span class="pic">${pic(o.lure.id)}</span><b>${esc(o.lure.name)}</b></span>${esc(o.lure.how)}`)}</dl>`}
        <div class="acts"><button class="main" data-go-on>${o.begun ? M.goOn : M.go}</button>${o.again ? `<button class="how full" data-full-help>${M.full}</button>` : ''}</div>`);
      layer.querySelector('[data-go-on]').onclick = () => close();
      const ties = [...layer.querySelectorAll('[data-tie]')], tied = id => { const l = o.lures.find(l => l.id === id); ties.forEach(b => b.setAttribute('aria-pressed', b.dataset.tie === id)); layer.querySelector('.for-lure .about').innerHTML = `<b>${esc(l.name)}</b><small>${esc(l.tip)}</small>${bars(l)}<small class="work">${esc(l.how)}</small>`; };
      ties.forEach(b => { b.onclick = () => { tied(b.dataset.tie); emit('tie', b.dataset.tie); }; }); if (ties.length) tied(o.lure.id);
    },
    // now: { hand, graphics, CHOICES }, from settings.js. fish: there is one on, or what else would be lost by leaving. from the main menu, main: { name, gone }: whose scores can be taken off, and whether they just have been
    showPause(now, fish, main) {
      const P = T.pause;
      open('pause', main ? P.settings : P.title, `${['hand', 'graphics'].map(k => `<h3 id="set-${k}">${P[k].name}</h3><div class="tabs" role="radiogroup" aria-labelledby="set-${k}">${now.CHOICES[k].map(v => `<button role="radio" aria-checked="${v === now[k]}" data-set="${k}" value="${v}">${P[k][v]}</button>`).join('')}</div><p class="note" data-about="${k}">${P[k].about[now[k]]}</p>`).join('')}
        ${main?.name ? `<h3>${P.scores}</h3>${main.gone ? `<p class="note" role="status">${P.forgotten}</p>` : `<button class="how" data-forget>${P.forget}</button>`}` : ''}${main ? `<h3>${P.offline}</h3><p class="note">${isSaved() ? P.offlineYes : P.offlineNo}</p>` : ''}
        <div class="acts"><button class="main" data-close>${main ? P.done : P.on}</button>${main ? '' : `<button class="how" data-leave>${P.leave}</button>`}</div>${fish ? `<p class="note">${fish === true ? P.fish : fish}</p>` : ''}`);
      layer.querySelectorAll('[data-set]').forEach(b => { b.onclick = () => {
        const k = b.dataset.set; emit('set', k, b.value); layer.querySelectorAll(`[data-set=${k}]`).forEach(o => o.setAttribute('aria-checked', o === b)); layer.querySelector(`[data-about=${k}]`).textContent = P[k].about[b.value]; }; });
      const at = q => layer.querySelector(q) || {}; at('[data-leave]').onclick = () => { close(); emit('leave'); }; at('[data-forget]').onclick = () => emit('forget');
    },
    // { count, best, lunkers, last: [{ weight, length, name, lure, spot, when }] }; best is a catch or a weight
    showLog(log = {}) {
      const best = log.best?.weight ?? log.best, SHOWN = 6, trips = Object.entries(log.trips || {}), M = T.menu, lastOnes = [...(log.last || log.catches || []), ...trips.flatMap(([, t]) => t.last)].sort((a, b) => (b.when || 0) - (a.when || 0)).slice(0, SHOWN);
      const stat = (v, s) => `<div><b>${v}</b><span>${s}</span></div>`;
      open('log', T.log, `<div class="stats">${stat(log.count || 0, T.caught)}${stat(best ? lbText(best) : T.none, T.bestFish)}${stat(log.lunkers || 0, T.lunkers)}</div>${trips.length ? `<ul class="trips">${trips.map(([p, t]) => `<li><b>${M.areaNames[p]}</b><span>${T.tripOf(t.count, M.kinds[t.last[0].kind])}</span><span>${T.bestFish} ${lbText(t.best)}</span></li>`).join('')}</ul>` : ''}<div class="angler">${log.angler ? `<p>${esc(T.menu.nameAs(log.angler))}</p>` : `<p>${T.menu.nameNone}</p><button class="how" data-naming>${T.menu.nameAdd}</button>`}</div><button class="how museumdoor" data-museum><b>${MUSEUM.open}</b><small>${MUSEUM.openMore}</small></button>${log.away ? `<p class="away">${T.away(lbText(log.away))}</p>` : ''}
        ${log.top?.length > 1 ? `<h3>${T.top}</h3><ol class="top">${log.top.slice(0, SHOWN).map((c, i) => `<li class="${c.weight >= LUNKER ? 'big' : ''}"><span>${i + 1}</span><b>${lbText(c.weight)}</b><small>${esc([c.name, c.when && both(c.when)].filter(Boolean).join('. '))}</small></li>`).join('')}</ol>` : ''}
        ${lastOnes.length ? `<h3>${T.last}</h3><ol>${lastOnes.map(c => `<li class="${c.weight >= LUNKER ? 'big' : ''}"><b>${lbText(c.weight)}</b><span>${c.length ? cm(c.length) + ' cm' : ''}</span>
          <small>${[c.name || c.kind && M.kinds[c.kind], T.lureNames[c.lure] || c.lure, swimName(c.spot) || c.spot, c.place && M.areaNames[c.place]].filter(Boolean).map(esc).join(', ')}</small>${c.when ? `<small class="on">${both(c.when)}</small>` : ''}</li>`).join('')}</ol>` : `<p class="empty">${T.empty}</p>`}`);
      fetchPics(); const museum = area => { open('museum', MUSEUM.title, museumPage(log.known, area)); hangPics(root); $('[data-log]').onclick = () => ui.showLog(log); root.querySelectorAll('[data-region]').forEach(b => { b.onclick = () => { museum(b.dataset.region); $(`[data-region="${b.dataset.region}"]`).focus({ preventScroll: true }); }; }); }; $('[data-museum]').onclick = () => museum();
      const add = $('[data-naming]'); if (add) add.onclick = () => emit('naming');
    },
    closePanel: () => close(),
    // the picture of it is ready to send
    canPost() { const b = $('.card .post'); if (b) b.hidden = false; },
    showCatch(c) {
      $('.card')?.remove(); if (!c) return;
      const w = pounds(c.weight), n = cm(c.length), lunker = c.lunker ?? c.weight >= LUNKER;
      layer.insertAdjacentHTML('beforeend', `<section class="card ${lunker ? 'lunker' : ''} ${c.name ? 'named' : ''}" role="dialog" aria-label="${lbText(c.weight)}">
        <div class="tags">${lunker ? `<strong>${T.lunkerTag}</strong>` : ''}${c.best ? `<span>${c.by > .06 ? T.bestBy(lbText(c.by)) : T.best}</span>` : ''}</div>
        ${c.name || c.title ? `<h2>${esc(c.name || c.title)}</h2>` : ''}
        <p class="weight"><b>${w.lb}</b> lb <b>${w.oz}</b> oz</p>
        <p class="more">${w.kg} kg <i></i> ${n} cm</p>
        ${c.name && c.title ? `<p class="kind">${esc(c.title)}</p>` : ''}
        <p class="kind"><b>${c.species || T.bass}</b> <i>${c.latin || T.latin}</i></p>
        <dl class="facts">${[[T.card.age, c.age && T.card.years(c.age)], [T.card.lure, c.lure], [T.card.spot, c.spot], [T.card.when, c.tide], [T.card.hooked, c.hooked && `${Math.round(c.hooked * 3.281)} ft`], [T.card.fight, c.fight && T.card.time(c.fight)]]
          .filter(r => r[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        ${!c.best && c.by < 0 && c.by > -1 ? `<p class="off">${T.off(lbText(-c.by))}</p>` : ''}
        ${!c.species && n < MIN_CM ? `<p class="rule">${T.small}</p>` : ''}${c.fact ? `<p class="rule fact">${esc(c.fact)}</p>` : ''}
        <div class="pair"><button class="how post" data-post hidden>${ICONS.share}<span>${T.post.button}</span></button><button class="main" disabled>${T.put}</button></div></section>`);
      $('.card .post').onclick = e => emit('post', e.currentTarget);
      const b = $('.card .main');
      setTimeout(() => { b.disabled = false; if (b.isConnected && !panel && byKeys()) b.focus({ preventScroll: true }); }, lunker ? 3300 : 1700);   // so a stray strike does not throw it straight back
      const card = $('.card'), look = e => { if (!card.isConnected) return removeEventListener('pointerup', look); if (!panel && !b.disabled && !e.target.closest?.('.card, button')) card.classList.toggle('aside'); };
      addEventListener('pointerup', look);                        // tap the fish to see it without the card, and again to bring it back
      b.onclick = () => { b.disabled = true; emit('release'); };
    },
  };
  ui.menu = createMenu({ root, layer: $('.layer'), emit, open, close, esc, lbText, setMode: m => ui.setMode(m), byKeys });
  // the daily challenge (js/daily.js), or null: how many casts are left, and a mark for each one made
  ui.casts = d => {
    const el = $('.casts'); el.hidden = !d; root.classList.toggle('daily', !!d); if (!d) return;
    const used = CASTS - d.left, gone = used - d.casts.length; el.classList.toggle('last', d.left === 1);      // gone: made before casts were noted down
    el.innerHTML = `<b>${T.menu.casts(d.left)}</b><span aria-hidden="true">${Array.from({ length: CASTS }, (_, i) => `<i class="${i >= used ? 'unused' : d.casts[i - gone]?.end === 'caught' ? 'fish' : ''}"></i>`).join('')}</span>`;
  };
  root.classList.add('ui'); ui.setMode('title'); ui.setSound(true); ui.tension(0, 1); ui.interest(0); ui.ringLabel('');
  return ui;
}
