// Start-up, the loop, and how much detail this device can manage.
import { keepCopy } from './offline.js';
import { revive } from './revive.js';
import { keepAbove, tall } from './screen.js';
import * as THREE from '../lib/three.module.min.js';
import { buildScenery } from './scenery.js';
import { createView } from './view.js'; import { settled, warmUp } from './warmup.js';
import { createInput } from './input.js';
import { createUI } from './ui.js';
import { createDepthChart } from './depthchart.js';
import { createSound } from './sound.js';
import { createBoard } from './board.js';
import { createGame } from './game.js';
import { createUpdates, CHECK } from './update.js'; import { createOffer } from './offer.js'; import { veil } from './veil.js';
import { createSettings, soundButton } from './settings.js'; import { T } from './text.js';

const canvas = document.getElementById('view'), root = document.getElementById('ui');
const query = new URLSearchParams(location.search), ui = createUI(root);
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch { ui.message('This needs 3D graphics', 'Your browser has WebGL turned off, or does not have it.'); throw new Error('no WebGL'); }
const phone = matchMedia('(pointer: coarse)').matches;
const settings = createSettings(), FULL = { quality: query.has('q') ? +query.get('q') : phone ? 1 : 2, ratio: Math.min(devicePixelRatio || 1, 2) }, LEAST = { quality: 0, ratio: Math.min(devicePixelRatio || 1, 1.25) };
let { quality, ratio } = settings.graphics === 'low' ? LEAST : FULL;

// the loading screen says what is being made; each step lets it be drawn first
const step = async (name, part) => { await settled(renderer.getContext(), 9000); await window.loading?.step(name, part); };
await step('scenery');
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, .05, 1500);
camera.layers.enable(1); scene.add(camera);
const scenery = await buildScenery({ renderer, scene, camera, quality, tick: part => step('scenery', part) });
await step('tackle');
const view = createView({ scene, camera }); await step('tackle', .4); const input = createInput({ canvas, root }), sound = createSound();
const game = createGame({ view, input, ui, sound, scenery, camera, depths: createDepthChart(root.querySelector('.interest > div'), T.depth), board: createBoard(), photo: (w, h) => view.photograph(renderer, w, h), settings, flipSound: soundButton(settings, sound, ui) });

function resize() {
  renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, tall(), false); view.resize(innerWidth, tall());
}
addEventListener('resize', resize); resize(); keepAbove(root);
renderer.setQuality = q => { quality = q; scenery.setQuality(q); };
// the pause menu's choices
let redraw = 0;
const hands = () => { view.hand = settings.hand; root.classList.toggle('lefty', settings.hand === 'left'); }; hands();
ui.on('set', (k, v) => {
  if (!settings.set(k, v)) return; redraw = 3; if (k === 'hand') return hands();
  slow = seen = 0; ({ quality, ratio } = v === 'low' ? LEAST : FULL); resize(); renderer.setQuality(quality);
});


// if frames are slow for a while, draw fewer pixels, then less detail; never flip back and forth
let slow = 0, seen = 0;
function judge(ms) {
  if (document.hidden || query.has('q') || ++seen < 90) return;
  slow = slow * .97 + (ms > 21 ? .03 : 0);
  if (slow < .6) return;
  slow = 0; seen = 0;
  if (ratio > 1.4) { ratio = Math.max(1.3, ratio - .35); resize(); }
  else if (quality > 0) renderer.setQuality(quality - 1);
  else if (ratio > 1) { ratio = 1; resize(); }
}
let last = 0, time = 0, going = false;
// nothing is worked out or drawn while the page is out of sight, nor behind the pause menu but for a frame or two when something there is changed
const resume = () => { if (!going && !document.hidden) { going = true; requestAnimationFrame(t => { last = t; frame(t); }); } };
function frame(now) {
  if (document.hidden) { going = false; return; }
  requestAnimationFrame(frame);
  if (root.dataset.modal === 'pause') { if (redraw <= 0) { last = now; return; } redraw--; } else redraw = 3;
  if (window.hold) { last = now; return; }        // tools/play.mjs steps the game itself
  const ms = now - last; last = now; judge(ms);
  const dt = Math.min(ms / 1000, .05); time += dt;
  game.update(dt, time); if (window.blind) return;               // tests that look at nothing
  scenery.update(dt, time); renderer.render(scene, camera);
  window.ready = true;
}
await step('fish'); await view.warm(() => warmUp({ renderer, scene, camera, tick: part => step('fish', .15 + .85 * part) }), part => step('fish', .15 * part));
await step('light'); game.update(0, 0); scenery.update(0, 0); await step('light', .5); renderer.render(scene, camera); await step('light', .9);
going = true; requestAnimationFrame(t => { last = t; frame(t); window.loading?.done(); });
keepCopy();
revive({ renderer, scenery, drawn() { redraw = 3; } });
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });       // back from one of the other places by the browser's own button
// a new version starts at once from the main menu. Between casts it is offered, and starts by itself if nobody answers for a while. Never out of sight, when a phone may refuse to paint, in the lesson,
// with a panel open (you may be typing your name) or with a fish on. Casts used and fish caught are already saved
const quiet = () => (!root.dataset.modal && !game.lesson.on && ['title', 'aim'].includes(game.mode) ? game.mode : null);
const updates = createUpdates({
  free: late => !document.hidden && (quiet() === 'title' || late && !!quiet()),
  go() { veil(() => location.reload(), () => {}, T.loading.update); },
});
setTimeout(updates.look, CHECK.first); setInterval(() => { if (!document.hidden) updates.look(); }, CHECK.every); setInterval(updates.step, 1000);
const offer = createOffer(root, updates); setInterval(() => offer(updates.offered && quiet() === 'aim' ? 'aim' : null), 250);
document.addEventListener('visibilitychange', () => { if (document.hidden) game.pause(); else { redraw = 3; resume(); updates.look(); } });
if (query.has('debug')) Object.assign(window, { sound, game, view, renderer, scenery, scene, camera, input, THREE, menuOf: ui.menu, updates });
