// One turn after another: aim, cast, wind, strike, fight, land, look at it, put it back.
import { SPOTS, LEDGE_Y, EYE, clamp, lerp, wrap, cover, landing, shore, mulberry } from './strait.js';
import { ageOf } from './museum.js';
import { leaveFor } from './veil.js'; import { goodDepth, FAMOUS, HOME_AT, Water, LURES } from './bass.js';
import { load, store, record, gotAway } from './save.js';
import { LEAP, RIG } from './fight.js';
import { LUNKER, angler, progress } from './ranks.js';
import { goodSpots, tipFor } from './tips.js';
import { challengeOf, dayEntry, forget, kept } from './challenge.js'; import { awayOut } from './dayout.js';
import { owed, SKIES, today, swimOf, dayOf, ANGLER } from './daily.js';
import { cleanName, isRude } from './boardrules.js';
import { HOME, scenarioOf } from './scenarios.js';
import { T } from './text.js';
import { createPostcard } from './postcard.js';
import { GAME } from './gametext.js';
import { createTutorial, SPOT, LURE } from './tutorial.js';

const NEAR = 6, REACH = { shad: 33, metal: 40, minnow: 34, surface: 32, soft: 30 };
const PER_TURN = .62;                    // metres of line for one turn of the handle
const TURN = .42, REEL_OUT = 9;          // aiming: radians a second, metres a second
const GOOD = .13;                        // how far off .5 a flick can be and still land on the ring

const PULL = .15;        // seconds between the rod's twitch and the lure's
export function createGame({ view, input, ui, sound, scenery, board, photo, depths, settings, flipSound }) {
  const log = load(), rand = mulberry(Date.now() | 0);
  let mode = 'title', water = null, spot = SPOTS.find(s => s.id === log.spot) || SPOTS[0], lureId = log.lure in REACH ? log.lure : 'shad';
  let aim = { yaw: 0, dist: 18 }, since = 0, back = 0, flight = null, twitch = 0, jerked = 9, due = null, dart = 0, twitchNow = false, needs = 0, cues = null, cuesFor = '', sideways = 0, strikeNow = false, struck = 0, caught = null, paused = false, drawn = false, neat = .5, wake = 0, hud = 0;
  const say = ui.message, pan = x => clamp((x - view.me.x) / 25, -1, 1);

  let circle = null; const lesson = createTutorial({ ui, onEnd(done) { if (done) { log.tutored = true; store(log); } } });
  function go(m) { mode = m; since = 0; if (m !== 'fight') ui.coach(''); input.setMode(m); ui.setMode(m); if (m !== 'fight') sound.drag(0); if (m !== 'retrieve' && m !== 'fight' && m !== 'strike') sound.reel(0); lesson.did(m); }
  function stand(s, quiet, visiting) {        // visiting: don't remember it as where you like to fish
    spot = s; if (!visiting) { log.spot = s.id; store(log); } view.stand(s); scenery.refreshShadows?.(); aim = { yaw: s.yaw, dist: 18 };
    if (!quiet) say(s.name, s.about);
  }
  // lent: only for this swim, so your own choice is kept for next time
  function pick(id, lent) { lureId = id; if (!lent) { log.lure = id; store(log); } view.setLure(id); const l = LURES.find(l => l.id === id); ui.setLure(l); aim.dist = Math.min(aim.dist, REACH[id]); }
  function ready() { due = null; back = 0; drawn = false; if (daily && daily.left <= 0) return finish(); cues = null; go('aim'); }

  const point = (yaw, d) => ({ x: view.me.x - Math.sin(yaw) * d, z: view.me.z - Math.cos(yaw) * d });
  // the furthest open water along a line, no further than d
  function open(yaw, d) { for (; d > 3; d -= .3) { const p = point(yaw, d); if (!landing(p.x, p.z)) return { ...p, d }; } return { ...point(yaw, 3), d: 3 }; }

  function flick({ power = .5 }) {
    if (mode !== 'aim') return;
    if (!lesson.canCast) { drawn = false; return; }
    if (lesson.on) power = .5;
    const off = power - .5, miss = Math.sign(off) * Math.max(0, Math.abs(off) - GOOD), wild = Math.abs(miss);
    const want = clamp(aim.dist * (1 + miss * 1.3), 4, REACH[lureId] * 1.1), yaw = aim.yaw + (rand() - .5) * (.012 + wild * .5);
    const p = open(yaw, want), tip = view.tip;
    flight = { t: 0, for: .45 + p.d / 24, x: p.x, z: p.z, from: { x: tip.x, y: tip.y, z: tip.z }, high: 1.2 + p.d * .11 * (off > .2 ? 1.6 : 1), hit: want - p.d > .8 ? landing(...Object.values(point(yaw, p.d + .6))) : null,
      word: miss < -.02 ? GAME.short : miss > .02 ? GAME.long : GAME.good };
    back = 0; drawn = false; ui.power(null); go('cast'); sound.play('whoosh', .5 + power * .5); neat = clamp(1.15 - Math.abs(off) * 4);
  }
  function touchdown() {
    const f = flight; flight = null; const c = cover(f.x, f.z);
    if (c.d < 2.2) neat = Math.min(1, neat + .1); else neat *= .75;
    water.cast(f.x, f.z, lureId, neat); const at = view.from(); castAt = Math.hypot(f.x - at.x, f.z - at.z); ui.far(feet(castAt));
    scenery.splash(f.x, f.z, lureId === 'metal' ? .3 : .16); sound.play(lureId === 'metal' ? 'splash' : 'plop', .5, pan(f.x));
    say(f.hit ? GAME.blocked[f.hit] || GAME.good : neat > .97 ? GAME.perfect : f.word, f.hit ? '' : neat > .97 ? GAME.perfectMore : c.d < 2.2 ? GAME.beside[c.kind] : '');
    if (!f.hit && neat > .97) { golden = 1; sound.play('click', .5); navigator.vibrate?.(20); }
    if (daily) { daily.left--; daily.casts.push({ ft: feet(castAt), oz: 0, name: '', end: 'none', neat: Math.round(neat * 100) / 100 }); water.sure = owed(daily.day, daily.casts, daily.left); log.daily = daily; store(log); ui.casts(daily); }
    go('retrieve');
  }
  // how the cast went, for the end of the day
  function mark(end, f) { const c = daily?.casts.at(-1); if (!c) return; c.end = end; if (f) { c.oz = Math.round(f.w * 16); c.name = f.name || ''; } log.daily = daily; store(log); ui.casts(daily); }
  function strike() {
    if (mode !== 'strike' && (mode !== 'retrieve' || since < .4)) return;
    struck = 1; view.kick(.6); sound.play('strike', .6);
    const f = water.bite?.fish, r = water.strike();
    if (r === 'hooked') { if (f.y < .9) breach(f, .2 + clamp(f.w / 40, 0, .3), .7); else { scenery.ripple(f.x, f.z, .7); sound.play('slurp', .7, pan(f.x)); } { const big = f.name || f.w >= LUNKER; say(big ? GAME.onBig : GAME.on, big ? GAME.famous : ''); } hookedAt = Math.hypot(f.x - view.me.x, f.z - view.me.z); go('fight'); }
    else { if (mode === 'strike') go('retrieve'); if (r === 'early' || r === 'slipped') mark('missed'); if (r === 'early') say(GAME.early, GAME.earlyMore); else if (r === 'slipped') say(GAME.slipped, GAME.slippedMore); else twitchNow = true; }
  }
  const feet = m => Math.round(m * 3.281);
  let golden = 0, castAt = 0, bout = 0, hookedAt = 0, freed = false, down = false;
  function lost(why) { const f = water.fight.fish; water.release(f); mark('lost'); const most = gotAway(log, f.w); say(GAME.lost[why][0], f.w > 4 ? GAME.away(f.w, most) + ' ' + GAME.lost[why][1] : GAME.lost[why][1], f.w > 4 ? 3.4 : 2.6); sound.play(why === 'snapped' || why === 'frayed' ? 'snap' : 'slurp', .8); view.kick(.5); go('lost'); }
  // beaten, and drawn the last few feet to the net at about the pace it was being wound
  let netted = 0, reeled = 0;       // reeled: how far the handle has gone round by itself, in radians
  function toNet(dt, p) {
    const f = caught, dx = p.x - f.x, dz = p.z - f.z, d = Math.hypot(dx, dz), go = Math.min(1, dt * 4);
    f.speed = lerp(f.speed, clamp(d * 2.6, .4, 2), go); const k = d ? Math.min(1, f.speed * dt / d) : 1;
    f.x += dx * k; f.z += dz * k; f.y = lerp(f.y, .04, go); if (d > .3) f.h = wrap(f.h + wrap(Math.atan2(dz, dx) - f.h) * go);
    if (!netted && (d < .25 || since > 5)) { netted = since; sound.play('net', .8); scenery.splash(f.x, f.z, .2); view.kick(.4); }
    const turns = netted ? 0 : f.speed / PER_TURN; reeled += turns * 2 * Math.PI * dt; sound.reel(turns);      // the reel keeps going until it is in the net
    ui.fishOut(netted ? 0 : Math.max(1, feet(d))); return d;
  }
  function land() {
    const pace = water.fight.fish.speed || .8; bout = since; caught = water.land() || water.fight.fish; caught.speed = Math.min(1.5, pace); netted = 0; go('land');
  }
  function show() {
    if (daily) { daily.count++; if (caught.w > daily.best) { daily.best = caught.w; daily.top = { w: caught.w, lure: lureId, spot: spot.id, fish: caught.name || '', at: Date.now() }; } mark('caught', caught); }
    if (!lesson.on) board?.add({ w: caught.w, lure: lureId, spot: spot.id, scenario: HOME, fish: caught.name || '' });      // goes up by itself if it is your best yet; the day's score when the day is done
    const known = caught.name, { best, by, goals } = record(log, caught, spot.name, lureId, HOME, lesson.on), lunker = caught.w >= LUNKER;
    view.putOnMat(caught); say('', ''); go('catch');
    ui.showCatch({ weight: caught.w, length: caught.len, title: GAME.title(caught.w), best, by, goals: goals.map(id => GAME.goals[id][0]), rank: rankWords(), lunker, name: known,
      lure: LURES.find(l => l.id === lureId).name, spot: spot.name, time: water.time, tide: GAME.tide[water.time], hooked: hookedAt, fight: bout, age: ageOf(caught.len), fact: GAME.facts[(log.count - 1) % GAME.facts.length] }); snap(lunker, best); if (lunker) sound.play('fanfare', .8); else sound.play('click', .5);
  }
  // its picture, once the card is up and the camera has settled, so that making it is not felt
  const card = photo && createPostcard(photo);
  function snap(lunker, best) {
    if (!card) return; const f = caught, oz = Math.round(f.w * 16); card.forget();
    setTimeout(async () => { if (mode === 'catch' && caught === f && await card.make({ lb: Math.floor(oz / 16), oz: oz % 16, kg: (f.w * .45359).toFixed(2), cm: Math.round(f.len * 100), name: f.name, lure: T.lureNames[lureId], spot: spot.name, tide: GAME.tide[water.time], best, lunker, daily: !!daily })) ui.canPost(); }, lunker ? 3400 : 1500);
  }
  ui.on('post', b => card.post().then(r => { if (r === 'saved') b.lastElementChild.textContent = T.post.saved; }));
  const rankWords = () => { const p = progress(log.best); return { name: GAME.ranks[p.rank], next: GAME.ranks[p.rank + 1], at: p.next, part: p.part }; };
  function putBack() {
    if (mode !== 'catch') return;
    const q = view.from(), p = { x: q.x + (q.x - view.me.x) * .42, z: q.z + (q.z - view.me.z) * .42 }, a = daily ? ANGLER : angler(log); view.clearMat(); post(); water.ease = a.ease; water.craft = a.craft; freed = false;
    Object.assign(caught, { x: p.x, z: p.z, y: .1, h: Math.atan2(p.z - view.me.z, p.x - view.me.x) + .5, speed: .5, turn: 0 });
    scenery.ripple(p.x, p.z, .6); sound.play('plop', .5); ui.showCatch(null); go('release');
  }

  // a fish at the top: you see it come over, with a little water as it breaks out and a little more as it goes down
  function breach(f, k, loud) { view.surface(f, (x, z, back) => { scenery.splash(x, z, back ? k : k * .5); if (back) scenery.ripple(x, z, .5 + k); sound.play('splash', back ? loud : loud * .5, pan(x)); }); }
  function events() {
    for (const e of water.events.splice(0)) {
      const p = pan(e.x ?? view.me.x), big = clamp((e.w || 3) / 10, .15, 1);
      if (e.type === 'top') { breach(e.fish, .12 + big * .22, .18 + big * .2); }
      else if (e.type === 'swirl') { scenery.ripple(e.x, e.z, .5 + big * .5); sound.play('slurp', .2, p); }
      else if (e.type === 'follow') { scenery.ripple(e.x, e.z, .35 + big * .3); if (e.w >= LUNKER && !lesson.on) { say(GAME.big, ''); sound.play('slurp', .25, p); } }
      else if (e.type === 'refuse') { if (mode === 'retrieve' && !lesson.on) say(GAME.refused, GAME.why[e.why] || GAME.why.good, 3.2); }
      else if (e.type === 'hit') { if (daily?.casts.length) { daily.casts.at(-1).bit = true; store(log); } const f = water.bite?.fish; if (f && water.lure?.y < .8) breach(f, .15 + big * .3, .6); else { scenery.ripple(e.x, e.z, .5 + big * .4); sound.play('slurp', .6, p); } view.kick(1); navigator.vibrate?.(60); say('', ''); }
      else if (e.type === 'miss') { mark('missed'); if (since > .2 && !struck) say(GAME.miss, GAME.missMore); }
      else if (e.type === 'jump') { scenery.ripple(e.x, e.z, .4 + big * .4); say(GAME.jump, ''); }
      else if (e.type === 'run') { scenery.ripple(e.x, e.z, .8); if (e.w > 3) say(GAME.run, ''); }
      else if (e.type === 'shake') view.kick(.35);
      else if (e.type === 'roll') { if (water.fight) breach(water.fight.fish, .12 + big * .2, .25 + big * .2); }      // it may have been netted in the same moment
      else if (e.type === 'dive') { if (water.fight?.fish.y < .9) breach(water.fight.fish, .15 + big * .3, .5); else scenery.ripple(e.x, e.z, .6 + big * .4); view.kick(.5); say(GAME.dive, ''); }
      else if (e.type === 'snag') { if (mode === 'fight') say(GAME.making, ''); }
    }
  }

  input.on('back', () => { if (mode === 'aim') drawn = true; }); input.on('cancel', () => { drawn = false; });
  input.on('flick', flick); input.on('strike', strike);
  const jerk = way => { if (mode === 'retrieve' || mode === 'strike') { due = way === 1 || way === -1 ? way : true; twitch = 1; jerked = 0; sideways = due === true ? 0 : way; sound.play('twitch', .5); lesson.did('twitch'); } };
  input.on('twitch', jerk);
  const press = name => {
    if (name === 'release') putBack();
    else if (name === 'lures') { if ((mode === 'aim' || mode === 'retrieve') && !daily) ui.showLures(LURES, lureId); }
    else if (name === 'menu') pause();
    else if (name === 'log') ui.showLog({ ...log, angler: board?.name || '', rank: rankWords(), goals: Object.entries(GAME.goals).map(([id, [name, how]]) => ({ name, how, done: !!log.goals[id] })) });
    else if (name === 'sound') flipSound();
  };
  input.on('button', press); ui.on('log', () => press('log')); ui.on('release', putBack);
  // with a line out it is reeled in first. In the daily challenge the lure is set, the same for everybody
  ui.on('lure', id => {
    if (daily || mode !== 'aim' && mode !== 'retrieve') return ui.closePanel();
    ui.closePanel(); sound.play('click', .5); if (mode === 'aim') return pick(id);
    if (id === lureId) return; pick(id); water.lift(); ready();
  });
  ui.on('panel', open => { paused = open; sound.hush(open && mode !== 'title');        // the main menu keeps its water and birds
    if (!open && mode === 'title' && board?.waiting) setTimeout(() => { if (!paused && mode === 'title') askOnce(); }, 700);      // the first fish came on the last cast of the day
    if (open) { sound.reel(0); sound.drag(0); } });
  // ---- the main menu, and starting from it
  let daily = null, swim = swimOf();
  // the Menu button, and leaving the app. Not once a fish is beaten: that looks after itself
  const pause = () => { if (paused || !['aim', 'cast', 'retrieve', 'strike', 'fight'].includes(mode)) return; ui.showPause(settings, mode === 'fight'); };
  ui.on('leave', leave);
  function leave() {
    if (mode === 'title' || mode === 'catch' || mode === 'land') return;
    if (daily && !daily.left) finish(); else fade(menu);
  }
  // everything in the logbook that belongs on the board: your best ever, and the day's best once its three casts are made. What is there already is not sent again
  function gather() {
    const find = w => log.last.find(c => c.weight === w && !c.lesson), entry = (w, c = {}) => ({ w, lure: c.lure || log.lure, spot: SPOTS.find(s => s.name === c.spot)?.id || log.spot, fish: c.name || '', at: c.when || Date.now(), since: c.when || 0, scenario: HOME });
    const away = challengeOf(), there = board && away.place !== HOME && dayEntry(away); if (there) board.add(there);
    const d = log.daily, top = log.top.find(c => !c.lesson), got = d?.casts?.filter(c => c.oz) || []; if (!board) return;
    if (top) board.add(entry(top.weight, { ...top, ...find(top.weight) }));
    if (d?.best && !today(log, d.day).left) board.add({ ...(d.top || entry(d.best, find(d.best))), scenario: HOME, day: d.day, n: got.length, total: got.reduce((a, c) => a + c.oz, 0) });
  }
  function menu() {
    if (lureId !== log.lure) pick(log.lure);
    if (lesson.on) lesson.end();
    water?.lift(); water = null; daily = null; flight = null; ui.casts(null); view.forget(); view.clearMat(); ui.message(''); swim = swimOf();
    scenery.setTime(swim.time, swim.weather); sound.setTime(swim.time); stand(SPOTS.find(s => s.id === swim.spot), true, true); view.shade?.(); go('title');
    gather();
    ui.menu.show({ swim: named(), today: today(log), best: log.best, spot: log.spot, lure: lureId, tutored: log.tutored, tables: board?.tables, name: board?.name });
    if (board) winning(2);
  }
  // who is winning, for the toast. Starting up can hold the page so long that the first try gives up
  function winning(tries) { board.load().then(t => { ui.menu.fresh(t, board.name); if (t) { gather(); post(); } else if (tries > 1 && mode === 'title') setTimeout(winning, 1500, tries - 1); else ui.menu.place(true); }); }
  const named = () => ({ ...swim, name: SPOTS.find(s => s.id === swim.spot).name });
  // sends whatever is waiting for the board, and says how you did
  function askOnce() { if (board?.askNow()) ui.menu.askName('', true); }
  ui.on('naming', () => ui.menu.askName('', true, true));
  let renamed = false;
  async function post(tries = 3) {
    if (!board?.waiting || !board.online) return;
    if (!board.name) return;
    const r = await board.send(); if (!r) return;
    if (r.taken !== undefined) {         // somebody has that name: take the nearest free one rather than ask again, and say so
      if (!r.taken) { if (mode === 'title') ui.menu.askName(''); return; }
      board.setName(r.taken); renamed = true; return tries > 1 ? post(tries - 1) : undefined;
    }
    if (renamed && mode === 'aim') { renamed = false; return say(T.menu.renamed(board.name), T.menu.renamedWhy); }
    ui.menu.place(); ui.menu.fresh(board.tables, board.name); ui.menu.redraw({ tables: board.tables, name: board.name });
    if (mode === 'aim') { const k = r.rank.day ? 'day' : 'all'; if (r.rank[k] <= 25) say(T.menu.onBoard[k](r.rank[k]), ''); }
  }
  const begin = ({ mode: what, time, place, lure }) => {
    sound.start(); input.askMotion(); if (mode !== 'title') return; if (place) log.spot = place; if (lure) pick(lure);
    fade(() => {
      ui.menu.hide(); const day = what === 'daily', when = day ? swim.time : time || 'dawn', sky = day ? swim.weather : what === 'teach' ? 'fair' : SKIES[when][Math.floor(rand() * SKIES[when].length)]; daily = null;
      scenery.setTime(when, sky, day ? (swim.seed % 97) / 97 : rand()); sound.setTime(when);
      if (day) { daily = { ...today(log) }; if (daily.day !== swim.day) swim = swimOf(daily.day); pick(swim.lure, true); }
      const at = SPOTS.find(s => s.id === swim.spot); water = day ? new Water(mulberry(swim.seed + daily.left), when, { ...ANGLER, meet: swim.named.filter(n => !daily.casts.some(c => c.name === n)), x: at.x, z: at.z }) : new Water(rand, when, angler(log));
      for (let i = 0; i < 60; i++) water.update(.1, { wind: 0, twitch: false, from: view.from() }); water.events.length = 0; view.forget(); water.sky = sky;
      ui.casts(daily);
      if (what === 'teach') teachMe(); else { stand(SPOTS.find(s => s.id === (day ? swim.spot : log.spot)) || SPOTS[0], true, day); if (!day) water.invite(spot.x, spot.z); ready(); advise(); }
    });
  };
  ui.on('start', begin);
  // what a local would tell you, before the first cast. The water is stepped once so that it knows where you stand
  function advise(again) {
    const had = daily ? daily.casts.map(c => c.name) : [], on = lureId, t = (mode === 'aim' || again && mode === 'retrieve') && !lesson.on && tipFor(water, { x: view.me.x, z: view.me.z, yaw: spot.yaw }, view.from(), had);
    if (!t) { if (!again) say(spot.name, spot.about); return false; }
    const lure = LURES.find(l => l.id === (daily ? lureId : t.lure));
    const about = daily ? swim.named : water.fish.filter(f => f.name && (f.haunt || f.name === t.named)).map(f => f.name);
    ui.showTips({ again, begun: again || daily && daily.casts.length > 0, place: spot.name, when: T.menu.skies[water.time][water.sky], lure, using: on === lure.id, where: GAME.lies(t.kind, t.side, Math.round(t.away * 3.281 / 10) * 10, Math.round(t.depth * 3.281)), named: t.named, how: lure.how, keep: LURES.find(l => l.id === on).name,
      swim: daily && { casts: daily.left, place: GAME.swims[spot.id], sky: GAME.weather[water.sky] }, fish: about.map(n => { const f = FAMOUS.find(f => f.name === n); return { name: n, lb: Math.round(f.w), about: GAME.famousFish[n] }; }) });
    return true;
  }
  ui.advice = () => advise(true);
  // the end of the day: each cast and what came of it. Also from the menu afterwards
  function dayOut(d) {
    const w = d.best; const s = named(); return { day: d.day, place: HOME, best: w, casts: d.casts, title: GAME.title(w), swim: { ...s, place: `${s.name}, ${scenarioOf(HOME).name}` }, standing: () => board?.standing(d.day) || {} };
  }
  function finish() { const o = dayOut(daily); go('lost'); fade(() => { menu(); ui.menu.result(o); }); }
  // again: today's score is given up for three new casts
  ui.on('again', () => { if (mode !== 'title' || today(log).left) return; const day = today(log).day; delete log.daily; store(log); board?.restart(day); post(); begin({ mode: 'daily' }); });
  ui.on('dayout', () => { if (mode !== 'title') return; const c = challengeOf(); ui.menu.result(c.place === HOME ? dayOut(today(log)) : awayOut(c, { standing: () => board?.standing(c.day) || {}, again: () => leaveFor('places/index.html?daily&again') })); });
  const tellScores = () => { const o = { tables: board?.tables, name: board?.name, today: board?.removed(today(log).day) ? { ...today(log), best: 0, casts: [] } : today(log), gone: board?.removed(dayOf()), best: board?.removed('all') ? 0 : log.best, places: log.places, waiting: true, tab: 'day', past: d => board.past(d) }; ui.menu.scores(o); (board?.load() || Promise.resolve(null)).then(t => ui.menu.redraw({ tables: t, name: board?.name })); };
  ui.on('scores', tellScores);
  const settingsOut = gone => ui.showPause(settings, false, { name: board?.name, gone: gone === true });
  ui.on('settings', () => settingsOut());
  ui.on('forget', () => ui.menu.forget(board.name, async () => { const d = log.daily, ok = await board.remove(kept(challengeOf()) ? dayOf() : d && !d.left ? d.day : null); if (ok) { forget(); ui.menu.fresh(board.tables, board.name); } return ok; }, settingsOut));
  ui.on('name', (s, wrong) => { const n = cleanName(s); if (!n || isRude(n)) return wrong(T.menu.badName); board.setName(n); gather(); ui.closePanel(); post().then(() => { if (mode === 'title' && board.name) tellScores(); }); });
  // the first cast is a lesson, always at the same place
  function teachMe() {
    stand(SPOTS.find(s => s.id === SPOT), true); pick(LURE);
    const m = lesson.mark, yaw = Math.atan2(-(m.x - view.me.x), -(m.z - view.me.z));
    aim = { yaw: yaw + .16, dist: Math.hypot(m.x - view.me.x, m.z - view.me.z) - 4 }; ready(); lesson.start();
  }
  ui.on('skip', () => lesson.end(lesson.step === 'done'));
  ui.on('teach', () => { if (mode === 'aim') { ui.closePanel(); fade(() => { water.lift(); teachMe(); }); } });
  const curtain = Object.assign(document.createElement('div'), { id: 'curtain' }); document.body.append(curtain);
  function fade(then) { curtain.className = 'on'; setTimeout(() => { then(); setTimeout(() => { curtain.className = ''; }, 120); }, 380); }

  pick(lureId); menu();

  function update(dt, t) {
    if (paused) dt = 0;
    since += dt; struck = Math.max(0, struck - dt * 1.6); jerked += dt; if (jerked > PULL) twitch = Math.max(0, twitch - dt * 4.5); dart = Math.max(0, dart - dt * 5);
    if (due && jerked >= PULL) { twitchNow = due; due = null; dart = 1; }       // the rod goes first, the line comes tight, and then the lure moves
    let chart = null; const s = { mode, ring: null, lure: null, mark: null, follow: null, zoom: 0, swing: 0, bend: 0, lean: 0, lift: 0, crank: input.crank + reeled, slack: .5 };
    let wind = input.wind * PER_TURN; const from = view.from(mode === 'fight' ? input.lean : 0);
    if (mode === 'aim') {
      aim.yaw = clampYaw(aim.yaw - input.aim.x * TURN * dt * (14 / (aim.dist + 6))); aim.dist = clamp(aim.dist + input.aim.y * REEL_OUT * dt, NEAR, REACH[lureId]);
      const p = point(aim.yaw, aim.dist), bad = landing(p.x, p.z), c = cover(p.x, p.z);
      if (!lesson.on && (!cues || cuesFor !== lureId)) { cuesFor = lureId; cues = goodSpots(water, { x: view.me.x, z: view.me.z, yaw: spot.yaw }, from, REACH[lureId], daily ? daily.casts.map(c => c.name) : [], aim.yaw); }
      if (!lesson.on) { s.cues = cues; s.on = !bad && cues.find(o => Math.hypot(o.x - p.x, o.z - p.z) < o.r); }
      s.ring = { ...p, ok: !bad }; s.follow = { x: p.x, y: 0, z: p.z }; s.zoom = .35;
      back = drawn ? Math.max(.45, clamp((input.tilt || 0) / 50)) : 0; if (input.power !== null) back = Math.max(back, .4 + input.power * .5); s.swing = back; ui.power(input.power); s.lift = .15;
      ui.ringLabel(`${feet(aim.dist)} ft · ${bad ? GAME.on_[bad] : s.on ? GAME.goodSpot : c.d < 2.2 ? GAME.beside[c.kind] : shore(p.x, p.z) < 3 ? GAME.margin : GAME.openWater}`, ...view.screen(p.x, 0, p.z));
      if (lesson.on) {
        const m = lesson.mark, dx = m.x - view.me.x, dz = m.z - view.me.z;
        const to = { yaw: Math.atan2(-dx, -dz), dist: Math.hypot(dx, dz) }; if (lesson.aim(p, dt)) aim = to;
        // a green circle on the water, and an arrow to it: from the ring while you aim, then from the rod to cast
        const aiming = lesson.step === 'aim', casting = lesson.step === 'cast'; circle ||= [{ x: m.x, z: m.z, r: 1.6, plain: true }]; if (aiming || casting) s.cues = circle;
        if (aiming) ui.teachAim(lesson.toward(aim.yaw, aim.dist, to));
        ui.here(aiming ? view.screen(m.x, .3, m.z) : null); ui.throwTo(aiming || casting ? [aiming ? { ...p, y: 0 } : view.rod, view.tip, { x: m.x, y: 0, z: m.z }].map(p => view.screen(p.x, p.y, p.z)) : null, aiming ? 46 : 0);
      }
      water.update(dt, { wind: 0, twitch: false, from });
    } else if (mode === 'cast') {
      const f = flight; f.t = Math.min(1, f.t + dt / f.for); const q = f.t;
      s.lure = { x: lerp(f.from.x, f.x, q), y: lerp(f.from.y, 0, q * q) + Math.sin(Math.PI * q) * f.high, z: lerp(f.from.z, f.z, q), h: Math.atan2(f.z - f.from.z, f.x - f.from.x), speed: 0, pitch: lerp(.5, -.8, q) };
      s.follow = { x: f.x, y: s.lure.y * .5, z: f.z }; s.zoom = q * .5; s.slack = .35; s.lift = lerp(-.2, .1, q);
      water.update(dt, { wind: 0, twitch: false, from });
      if (q === 1) touchdown();
    } else if (mode === 'retrieve' || mode === 'strike') {
      water.gentle = lesson.on; if (lesson.on) wind = lesson.wind(wind, dt, water, from);
      water.update(dt, { wind, twitch: twitchNow, from }); twitchNow = false;
      const l = water.lure;
      if (l) {
        s.lure = { x: l.x, y: -l.y + (l.y < .03 ? .015 : 0), z: l.z, h: l.h, speed: l.speed, action: l.action, twitch: dart }; s.snap = twitch;
        s.follow = { x: l.x, y: 0, z: l.z }; s.zoom = 1; s.lean = sideways * twitch * .8; s.lift = twitch * (sideways ? .35 : .7) + struck; ui.snag(l.caught ? l.side : 0); s.slack = clamp(.6 - wind * .6, .06, .6); s.bend = clamp(.04 + wind * .06 + (l.caught ? .35 * clamp(wind) : 0) + (water.bite ? .4 : 0) + twitch * .12, 0, .8);
        chart = { from, x: l.x, z: l.z, y: l.y, cast: castAt, best: bed => goodDepth(l.id, bed, water.low, water.sky) }; s.mark = { x: l.x, z: l.z, a: .8, warm: Math.max(clamp(water.interest * 1.2), golden) }; golden = Math.max(0, golden - dt / 8);        // gold while a perfect cast still draws them
        if ((wake += dt * (.3 + l.speed)) > .35 && l.y < .35) { wake = 0; scenery.ripple(l.x, l.z, .12 + dart * .3); }
      }
      if ((hud += dt) > .1) { hud = 0; ui.interest(water.interest, l && l.advice === 'good' && !water.followed && l.stir > .25 ? 'cover' : l?.advice || 'good'); if (l) ui.far(feet(Math.max(0, Math.hypot(l.x - from.x, l.z - from.z) - HOME_AT) * castAt / Math.max(1, castAt - HOME_AT))); }
      if (water.bite && mode === 'retrieve') go('strike'); else if (!water.bite && mode === 'strike') go('retrieve');
      if (water.parted) { const l = water.lure; scenery.ripple(l.x, l.z, .8); water.lift(); water.parted = null; mark('snapped'); view.kick(.5); sound.play('snap', .8); say(...GAME.parted, 2.6); go('lost'); }
      else if (water.home) { ui.far(0); water.lift(); ready(); }
    } else if (mode === 'fight') {
      const f = water.fight; f.lean = input.lean; water.update(dt, { wind, twitch: false, from });
      const fish = f.fish; s.follow = { x: fish.x, y: 0, z: fish.z }; s.zoom = f.mood === 'thrash' ? 1 : .7; s.lean = input.lean; s.lift = .1 + f.tension / f.limit * .12; s.slack = f.tension < .3 ? .4 : 0; s.bend = clamp(.1 + f.tension / f.limit * .9);
      if (f.mood !== 'thrash') s.mark = { x: fish.x, z: fish.z, a: .55, warm: 0 };
      ui.tension(clamp(f.tension / f.limit, f.mood === 'thrash' ? .16 : 0), f.stamina, f.safe, RIG.hot, wind > .4); ui.fishOut(Math.max(1, feet(f.dist))); sound.drag(f.giving ? clamp((f.tension / f.limit - .55) * 2.2, .15, 1) : 0);
      if ((wake += dt * (.5 + fish.speed)) > .5) { wake = 0; if (fish.y < 1) scenery.ripple(fish.x, fish.z, clamp(.7 - fish.y * .6, .1, .7)); }
      // the arrows stay until the run has straightened out, so that they do not flicker
      needs = f.mood === 'run' && Math.abs(f.side) > (needs ? .2 : .4) ? -Math.sign(f.side) : 0; { const stuck = !needs && f.snagged; ui.lean(stuck ? 'both' : needs, stuck ? Math.abs(input.lean) > .3 : needs * input.lean > .3); }
      if ((hud += dt) > .25) { hud = 0; const word = f.mood === 'thrash' ? GAME.ease : f.snagged ? GAME.leanOut : f.tension < .25 && f.dist > 3 ? GAME.slackLine : f.tension > f.limit * .8 ? GAME.tooHard : f.mood === 'run' && f.over > .15 && wind > .5 ? GAME.stop : lesson.on && Math.abs(f.side || 0) > .45 && f.mood === 'run' ? (f.side > 0 ? GAME.leanLeft : GAME.leanRight) : f.giving ? GAME.letRun : f.mood === 'rest' ? GAME.windNow : ''; if (!lesson.on) ui.coach(word === GAME.leanOut ? '' : word);
        lesson.fight(f, input.lean, word === GAME.ease || word === GAME.tooHard || word === GAME.letRun || word === GAME.stop ? 'stop' : word === GAME.leanLeft ? 'left' : word === GAME.leanRight ? 'right' : word === GAME.leanOut ? 'snag' : ''); }
      if (lesson.on && f.result) lesson.fight(f, 0, '');
      if (f.result) lost(f.result); else if (f.canLand) { land(); s.lure = { x: fish.x, y: 0, z: fish.z, h: 0, speed: 0 }; }
      const air = f.mood === 'thrash' && f.toss - f.left > LEAP.rise && f.toss - f.left < LEAP.rise + LEAP.fly, k = clamp(.25 + fish.w / 20, 0, .85);
      if (air && !down) { down = true; scenery.splash(fish.x, fish.z, k * .5); sound.play('splash', .3 + k * .3, pan(fish.x)); }        // breaking out, then the heavier one going back
      else if (!air && down) { down = false; scenery.splash(fish.x, fish.z, k * .7); sound.play(fish.w > 5 ? 'bigsplash' : 'splash', .45 + k * .4, pan(fish.x)); view.kick(k * .25); }
      if (air && rand() < .5) scenery.drip?.(fish.x, .2 + fish.len * .25, fish.z, 1, fish.len * .7);
    } else if (mode === 'release') {                    // held in the water until it kicks, then away
      water.update(dt, { wind: 0, twitch: false, from }); const f = caught;
      if (!freed) { f.speed = .5 + since * .5; f.y = .1 + since * .06; if (since > .9) { freed = true; water.release(f); scenery.splash(f.x - Math.cos(f.h) * f.len * .5, f.z - Math.sin(f.h) * f.len * .5, .09); sound.play('splash', .7); say(GAME.back, ''); } }
      s.follow = { x: f.x, y: -.1, z: f.z }; s.zoom = .5; if (since > 2.7) { caught = null; ready(); if (mode === 'aim') askOnce(); }
    } else if (mode === 'land') {
      const p = view.from(), d = toNet(dt, p); s.follow = { x: caught.x, y: 0, z: caught.z }; s.zoom = .7; s.lift = lerp(.8, .2, clamp(d / 3)); s.bend = .55; s.lure = { x: caught.x, y: 0, z: caught.z, h: 0, speed: 0 }; s.fish = caught;
      if (netted && since > netted + .45) show();
    } else { if (water) water.update(dt, { wind: 0, twitch: false, from }); if (mode === 'lost' && since > (log.count < 3 ? 2.6 : 2)) ready(); }
    if (water) events();
    if (mode === 'retrieve' || mode === 'fight' || mode === 'strike') sound.reel(input.wind);
    depths?.show(chart, dt);
    view.update(dt, t, s, water);
  }
  const clampYaw = y => spot.yaw + clamp(wrap(y - spot.yaw), -1.15, 1.15);
  return { update, menu, pause, get daily() { return daily; }, get mode() { return mode; }, get water() { return water; }, aim: a => Object.assign(aim, a), flick, strike, twitch: jerk, log, lesson };
}
