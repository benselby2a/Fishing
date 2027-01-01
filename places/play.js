// Fishing away from the Menai Strait, reached from the main menu: ?daily for the day's challenge, ?practice for a try at tomorrow's, ?place=reef|broads|lymington|falmouth&time=dawn|midday|evening&sky= to go fishing.
// By hand: &day=2026-12-28 for another day's (which doesn't count), &again to start the day's again, &q=0..2, &look to look about with no game
import { keepCopy } from '../js/offline.js';
import { revive } from '../js/revive.js';
import * as THREE from '../lib/three.module.min.js';
import { createTackle } from '../js/tackle.js'; import { createEntry } from '../js/entry.js'; import { heightAt } from '../js/drape.js';
import { createSound } from '../js/sound.js';
import { createStage } from './stage.js'; import { which } from './which.js'; import { createFish } from './fishes.js'; import { veil } from '../js/veil.js';
import { createPanel } from './panel.js';
import { WORDS } from './words.js'; import { RATINGS } from './ratings.js';
import { locals, tipsFor } from './locals.js'; import { settled, warmUp } from '../js/warmup.js';
import { challengeOf, dayOf, dayAfter, dayEntry, kept, keep, forget, runOf, saveRun } from '../js/challenge.js'; import { CASTS, today as todayOf } from '../js/daily.js'; import { awayOut } from '../js/dayout.js'; import { cleanName, isRude } from '../js/boardrules.js';
import { createBoard } from '../js/board.js';
import { tall } from '../js/screen.js';
import { createSettings, soundButton } from '../js/settings.js';
import { awayFrom, keepLure, lastTrip, load, recordAway, store } from '../js/save.js'; import { createHaul } from './haul.js'; import { LUNKER } from './haulcard.js'; import { T } from '../js/text.js'; import { GAME } from '../js/gametext.js'; import { angler } from '../js/angler.js';
import { createEye } from '../js/eye.js'; import { createDetail, createLoop } from '../js/loop.js';
import { pointsOf, pointsText, scenarioOf } from '../js/scenarios.js';
const ALL = { reef: () => Promise.all([import('./reef.js'), import('./martinsview.js').then(m => m.buildMartins), import('./reefplay.js').then(m => m.playReef)]), broads: () => Promise.all([import('./broads.js'), import('./broadsview.js').then(m => m.buildBroads), import('./broadsplay.js').then(m => m.playBroads)]),
  falmouth: () => Promise.all([import('./falmouth.js'), import('./falmouthview.js').then(m => m.buildFalmouth), import('./falmouthplay.js').then(m => m.playFalmouth)]), chesil: () => Promise.all([import('./chesilview.js'), import('./chesilview.js').then(m => m.buildChesil), null]), lymington: () => Promise.all([import('./lymington.js'), import('./lymingtonview.js').then(m => m.buildLymington), import('./harbourplay.js').then(m => m.playHarbour)]) };
const KINDS = { reef: 'pollack', broads: 'pike', lymington: 'mullet' };
const { q, today, name, swim } = which(), settings = createSettings(), [R, build, play] = await ALL[name](), renderer = new THREE.WebGLRenderer({ canvas: document.querySelector('#view'), antialias: true, powerPreference: 'high-performance' }), step = async (n, part) => { await settled(renderer.getContext(), 9000); await window.loading?.step(n, part); }, scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, .1, 9900), touch = matchMedia('(pointer: coarse)').matches, time = today?.time || q.get('time') || 'dawn', sky = today?.weather || q.get('sky') || 'fair';
const detail = createDetail({ low: settings.graphics === 'low', fixed: q.has('q') ? +q.get('q') : null, best: { quality: touch ? 0 : 1, ratio: Math.min(devicePixelRatio, 1.6) }, set: n => stage.setQuality(n), size: () => size() });
R.setSwim?.(swim?.id); await step('scenery');        // the loading screen says what is being made; each step lets it be drawn first
const stage = await createStage({ renderer, scene, camera, tick: part => step('scenery', part), quality: detail.quality, build, far: 9900 }); stage.setTime(time, sky); const boat = stage.place.boat; (boat || scene).add(camera);
const eye = createEye(), size = () => { renderer.setPixelRatio(detail.ratio); renderer.setSize(innerWidth, tall(), false); eye.shape(innerWidth, tall()); camera.aspect = eye.aspect; camera.fov = eye.base; camera.updateProjectionMatrix(); }; size(); addEventListener('resize', size);
const home = [R.YOU.x, (R.DECK ?? R.ground?.(R.YOU.x, R.YOU.z)) + R.EYE, R.YOU.z], stand = (yaw, pitch, at = home, roll = 0) => { camera.position.set(...at); camera.rotation.set(pitch, yaw, roll, 'YXZ'); camera.updateWorldMatrix(true, true); }, draw = () => renderer.render(scene, camera);
Object.assign(window, { stage, camera, scene, renderer, THREE });
window.look = (yaw = 0, pitch = -.12, t = 3, at) => { stand(R.YOU.yaw + yaw, pitch, at); for (let i = 0; i < 3; i++) stage.update(.016, t + i * .016); camera.updateWorldMatrix(true, true); renderer.shadowMap.needsUpdate = true; draw(); };
// to see the fish by themselves: one of each kind held up in front of you
window.fishes = async (names, d = 1, yaw = 0, pitch = -.05) => { look(yaw, pitch, 3); const p = camera.getWorldPosition(new THREE.Vector3()), qn = camera.getWorldQuaternion(new THREE.Quaternion()); names.forEach((n, i) => { const f = createFish(n, .8, i + 1); f.group.position.set(0, .25 - i * .27, -d).applyQuaternion(qn).add(p); f.group.quaternion.copy(qn); scene.add(f.group); f.update(.1); }); draw(); };
if (q.has('look') || !play) look();
else {
  await step('tackle');
  const root = document.querySelector('#ui'), panel = createPanel({ canvas: renderer.domElement, root, place: name }), { ui } = panel, sound = createSound(), tackle = createTackle({ scene, camera, order: 21 }), eyeAt = new THREE.Vector3(), high = name === 'reef' ? .28 : .03, entry = createEntry(scene, { y: high, ...(name === 'reef' && { through: true }), drip: stage.drip });
  tackle.surface = high;
  // one lost: about how big, unless it was nothing much
  const gotAway = f => (f.w > 4 && R.weightText && KINDS[name] ? GAME.away(f.w, awayFrom(load(), KINDS[name], f.w)) : '');
  const game = play({ stage, scene, camera, panel, sound, tackle, time, gotAway, eye }), W = WORDS[name], haul = createHaul({ stage, scene, camera, renderer, panel, tackle, sound, name, R, daily: today && !today.practice }); let t = 3, on = false, state = null; sound.setTime(time, sky);
  // every fish landed goes up for the all-time tables, whichever sort of trip it is
  const landed = () => name === 'falmouth' ? (game.score() ? [{ kind: 'tuna', points: pointsOf(name, game.score()), w: game.rules.fight.w }] : []) : game.rules.landed;
  const log = () => {
    const l = landed(); if (l.length < sent) sent = 0; if (l.length === sent) return; const f = l.at(-1), lure = lures ? W.lures.find(o => o.id === lureId) : null; sent = l.length; let had = {};
    if (book) { book.add({ w: f.w, points: f.points, kind: f.kind, fish: f.name, lure: lures ? lureId : '', spot: swim?.id || '', scenario: name }); if (likeHome || !board) post(); if (haul.has) had = recordAway(load(), name, { ...f, spot: swim?.id, len: R.lengthOf(f.kind === 'pike' ? f.w : f) }, lure.name, f.w >= LUNKER[f.kind]); }
    if (haul.has && !quick) { quiet(); haul.show(f, { ...had, lure: lure.name, time }); }
  };
  // if that puts it among the best ever from here it is said, as on the Menai Strait, once the fish has gone back and the next cast is yours
  let news = 0, calm = 0; const post = taken => book.send().then(r => { if (r?.taken) return taken?.(r); const p = r?.rank.place; if (p?.scenario === name && p.rank <= 25) news = p.rank; });
  const tell = dt => { calm = news && on && !haul.on && game.rules.ready ? calm + dt : 0; if (calm > 1.6) { panel.say(T.menu.onBoard.all(news), W.guide.best, 3.2); news = 0; } };
  // where you look: round after the lure or fish as on the Menai (js/eye.js), or wherever the place says
  const see = (dt, over) => {
    if (!state.look) { eye.fov += (eye.base * (1 - (over ? 0 : state.zoom || 0)) - eye.fov) * (1 - Math.exp(-dt * (over ? 4 : 2.2))); eye.kick = state.kick || 0; } else if (over) eye.fov += (eye.base - eye.fov) * (1 - Math.exp(-dt * 4));
    camera.fov = eye.fov; camera.updateProjectionMatrix(); const [p, y, r, up] = eye.shakes(t), at = state.eye || home; stand((state.look ? state.turn + eye.yaw : state.yaw) + y, (state.look ? eye.pitch : state.pitch) + p, [at[0], at[1] + up, at[2]], r);
  };
  const tick = (dt, show = true) => {
    t += dt;
    if (on && haul.on) { see(dt, true); tackle.setVisible(false); haul.update(dt, t, facing()); if (!haul.on && !quick && !game.over && book?.askNow()) ui.menu.askName('', true, false, KINDS[name]); }
    else if (on) {
      state = game.update(dt, t); note(); log(); panel.clear(); see(dt); tackle.setVisible(!state.hidden);
      if (!state.hidden) tackle.update(dt, { ground: stage.place.height || heightAt, aspect: camera.aspect, fovScale: eye.scale(camera.fov), ...state });
      if (state.target) entry(dt, tackle.leaves, state.target, camera.getWorldPosition(eyeAt), state.pull, !state.hidden && !!state.wet, tackle.enters);
      if (game.over && !haul.on) { on = false; quiet(); panel.setMode('title'); finish(); }
    }
    tell(dt); if (show) stage.update(dt, t); else stage.place.update?.(dt, t, camera);
  };
  const quiet = () => { sound.reel(0); sound.drag(0); }, D = WORDS.daily, P = WORDS.practice, book = today?.practice ? null : createBoard(), board = today ? book : null; let sent = 0, quick = false; const lures = W.lures, choosing = !!lures && !today, facing = () => new THREE.Euler().setFromQuaternion(camera.getWorldQuaternion(new THREE.Quaternion()), 'YXZ').y; let held = false, leaving = false, seed = 0, lureId = (choosing && [q.get('lure'), lastTrip().lures[name]].map(id => lures.find(l => l.id === id)).find(Boolean) || lures?.[0])?.id;       // the one picked on the menu, or used here last. A challenge has one for everybody
  // to the main menu. It says so at once, and stops drawing and gives the graphics memory back first, or a phone can sit on the old picture for a long while. If the menu never comes, there is something to press
  const menu = () => {
    if (leaving) return; leaving = true; on = false; quiet(); haul.skip(); panel.card(null); veil(() => { location.assign('index.html'); renderer.forceContextLoss(); }, () => { leaving = false; panel.card({ title: WORDS.stuck, rows: [WORDS.stuckWhy], button: WORDS.menu }, menu); });
  }, more = [[WORDS.menu, menu]];
  // the day's challenge, cast by cast, as on the Menai Strait: every cast is kept as it is made, so leaving part way doesn't give it back. run: { casts, left, best }; null on any other trip
  const fresh = () => ({ day: today.day, casts: [], left: CASTS, best: 0 }), likeHome = haul.has; let run = today && likeHome ? (today.practice ? fresh() : runOf(today)) : null, noted = '', opening = false, ending = false;
  const note = () => {
    if (!run) return; const made = game.rules.made, last = made.at(-1), key = made.length + (last ? last.end + !!last.bit : ''); if (key === noted) return; noted = key;
    run = { ...run, casts: made, left: game.rules.most - made.length, best: Math.max(0, ...made.map(c => c.oz / 16)) }; if (made.length && !today.practice) saveRun(today, made); ui.casts(run);
  };
  // help for somebody new to the place, gone after ten fish from it. Never in a challenge, which is the same for everybody
  const ease = () => angler({ count: load().trips[name]?.count || 0, best: 0 }).ease;
  const water = (n, casts = Infinity) => { noted = ''; sent = 0; game.start(n, { ...(today ? today.opts : { casts, sky, ease: ease() }), ...(run && { made: run.casts }) }); };       // free trips have no end
  const tips = again => tipsFor(name, game.rules, { today, time, sky, swim, lure: lures.find(l => l.id === lureId), left: run?.left, again, had: run ? run.casts.map(c => c.name) : Object.keys(load().known || {}) });
  const begin = () => { sound.start(); panel.input.askMotion(); panel.card(null); if (!likeHome) game.start(today ? today.seed : seed, today?.opts); on = true; };
  // each trip has water of its own, except the day's; the card says what is in it
  const intro = () => { seed = today ? today.seed : Math.floor(Math.random() * 1e9); if (likeHome) { water(seed); ui.casts(run); opening = true; return ui.showTips(tips()); } game.start(seed, today?.opts); panel.card({ ...locals(name, game.rules, { today, time, sky, had: Object.keys(load().known || {}) }), button: T.tips.go, more }, begin); };
  // the Menu button stops everything, and shows the same card as in the main game. So does ?, with how to play
  const wait = is => { held = is; quiet(); sound.hush(is); }, pause = () => { if (on && !held && !haul.on) ui.showPause(settings, likeHome ? !!game.rules.fight : WORDS.leave.lose); };
  const hands = () => { tackle.hand = settings.hand; root.classList.toggle('lefty', settings.hand === 'left'); }; hands();
  ui.on('panel', is => { wait(is); if (is) return; if (opening) { opening = false; begin(); } else if (ending) menu(); }); ui.on('leave', () => (run && on && !run.left ? finish() : menu())); ui.on('set', (k, v) => { if (!settings.set(k, v)) return; hands(); if (k === 'graphics') detail.choose(v === 'low'); loop.touched(); });
  if (likeHome) ui.guide = W.guide;
  ui.advice = () => { if (likeHome) { const g = game.rules; if (!on || !g.ready && !g.lure) return false; ui.showTips(tips(true)); return true; } if (on && !held) { wait(true); panel.card({ title: W.title, sub: W.sub, rows: W.how, button: WORDS.leave.on }, () => { panel.card(null); wait(false); }); } return true; };
  const flipSound = soundButton(settings, sound, ui); panel.input.on('button', b => { if (b === 'menu') pause(); if (b === 'lures' && choosing && on && !held && (game.rules.ready || game.rules.lure)) ui.showLures(lures.map(l => ({ ...l, ...RATINGS[name][l.id] })), lureId); if (b === 'sound') flipSound(); });
  if (choosing) { root.dataset.lures = ''; const use = id => { if (id !== lureId && game.rules?.lure) game.rules.end(); lureId = id; ui.setLure(lures.find(l => l.id === id)); game.setLure(id); }; use(lureId); ui.on('lure', id => { use(id); keepLure(name, id); ui.closePanel(); }); ui.on('tie', id => { use(id); keepLure(name, id); }); }
  // the end. The day's challenge goes on the board; anything else is just for you
  // (a free trip only ends in tests, where it has six casts)
  const finish = () => {
    if (likeHome) { on = false; quiet(); panel.setMode('title'); if (!today) return ui.showTips(tips()); const e = !today.practice && dayEntry(today); if (e) board.add(e); return summary(); }
    if (!board) return panel.card({ ...game.result(), sub: today ? P.done : W.title, button: WORDS.again, more }, intro);
    const points = Math.min(scenarioOf(name).most, pointsOf(name, game.score())); keep(today, points); if (points >= scenarioOf(name).least) board.add({ points, lure: '', spot: '', day: today.day, scenario: name, ...tally() }); result();
  };
  const tally = () => { const oz = landed().map(f => Math.round(f.w * 16)); return { n: oz.length, big: Math.max(0, ...oz), total: oz.reduce((a, b) => a + b, 0) }; };
  // the summary, the high scores and starting again are the main menu's own; closing any of them goes back to it
  const upload = () => board.load().then(() => board.send()).then(r => { if (r?.taken) { board.setName(r.taken); return board.send(); } }).then(() => ui.menu.place(true));
  const scores = () => { const log = load(), all = () => ({ tables: board.tables, name: board.name }); ui.menu.scores({ ...all(), today: todayOf(log), best: log.best, waiting: true, tab: 'day', past: d => board.past(d) }); board.load().then(() => ui.menu.redraw(all())); };
  const again = () => { ending = false; ui.closePanel(); if (today.practice) run = fresh(); else { forget(); board.restart(today.day); board.send(); run = runOf(today); } intro(); };
  const summary = () => { ending = true; ui.casts(null); ui.menu.result(awayOut({ ...today, run }, today.practice ? { practice: WORDS.practice.done, again } : { standing: () => board.standing(today.day), rows: () => board.rows(today.day), again, scores })); if (!today.practice) upload(); };
  ui.on('naming', () => ui.menu.askName('', true, true)); ui.on('name', (s, wrong) => { const n = cleanName(s); if (!n || isRude(n)) return wrong(T.menu.badName); book.setName(n); if (ending) upload().then(scores); else { ui.closePanel(); post(r => { book.setName(r.taken); post(); panel.say(T.menu.renamed(r.taken), T.menu.renamedWhy); }); } });
  const standing = late => { const s = board.standing(today.day); panel.note(!kept(today)?.points ? '' : s.rank ? D.rank(s.rank) : s.is === 'waiting' && late ? D.up.late : D.up[s.is]); };
  const result = () => {
    const had = kept(today)?.points || 0; panel.card({ title: D.done, sub: W.title, rows: [[D.yours, had ? pointsText(name, had) : D.none], [D.next, scenarioOf(challengeOf(dayAfter(today.day)).place).name]], note: '', button: WORDS.menu, more: [[D.redo, redo]] }, menu);
    standing(); board.load().then(() => board.send()).then(() => standing(true));
  };
  const redo = () => { const had = kept(today)?.points; panel.card({ title: D.redoTitle, sub: D.redoWhy(had && pointsText(name, had)), button: D.redo, more: [[D.keep, result]] }, () => { forget(); board.restart(today.day); board.send(); begin(); }); };
  // the first fish is made and drawn once now, behind the loading screen, or the game would stop to do it when one first swam by
  await step('fish'); { const f = createFish(KINDS[name] || 'tuna', .8, 1), g = f.group; stand(R.YOU.yaw, -.12); g.position.copy(camera.getWorldPosition(new THREE.Vector3())).addScaledVector(camera.getWorldDirection(new THREE.Vector3()), 2); scene.add(g); f.update(.016, { limp: 1 }); await warmUp({ renderer, scene, camera, tick: part => step('fish', part) }); g.removeFromParent(); f.dispose(); }
  stand(...(R.LOOK || [R.YOU.yaw, -.12])); tackle.setVisible(false); game.start(1); if (today?.place === 'menai') panel.card({ title: D.title, sub: D.menaiSub, rows: [D.menai], button: WORDS.menu }, menu); else if (likeHome && q.has('again') && !today.practice) { history.replaceState(null, '', '?daily'); again(); } else if (run && !run.left) summary(); else if (board && kept(today)) result(); else intro(); await step('light'); for (let i = 0; i < 3; i++) { tick(.016); await step('light', .2 + .2 * i); } renderer.shadowMap.needsUpdate = true; draw(); await step('light', .9);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); sound.hush(document.hidden || held); }); revive({ renderer, scenery: stage, drawn() { renderer.shadowMap.needsUpdate = true; draw(); }, leaving: () => leaving }); const loop = createLoop({ tick: dt => { if (!held && !leaving) tick(dt); }, draw: () => { if (!leaving) draw(); }, still: () => held || leaving, judge: detail.judge }); loop.go();
 
  // for pictures and tests: begin(seed) starts; run(seconds, what is done, what is pressed each time) goes on without drawing; shoot() draws.
  // done: wind, slow, left, right and the buttons' names are held throughout; cast, strike and a twitch happen once
  const drive = panel.drive, side = l => l.includes('right') - l.includes('left');
  Object.assign(window, { game, panel, tackle, haul, trip: () => run, begin(seed = 1) { window.hold = true; panel.card(null); opening = ending = false; ui.closePanel(); if (likeHome) water(seed, 6); else game.start(seed, today?.opts); on = true; }, shoot: draw,
    run(secs, done = [], each) { window.hold = true; quick = !done.includes('keep'); if (quick) haul.skip(); const way = side(done); Object.assign(drive, { wind: done.includes('wind') ? 1.3 : done.includes('slow') ? .65 : 0, x: way, lean: way, held: done }); if (done.includes('cast')) panel.press('flick', { power: .5 }); if (way) panel.press('twitch', { way }); for (const id of done) if (!['wind', 'slow', 'cast', 'left', 'right', 'keep'].includes(id)) panel.press(id, true);
      for (let i = 0, n = Math.round(secs / .04); i < n; i++) { each?.(game.rules, panel, i); tick(.04, i > n - 3); } return on; } });
}
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });       // back by the browser's own button: start afresh
window.ready = true; window.loading?.done(); keepCopy();
