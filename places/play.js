// The hidden page for the places being built. ?place=martins|broads|falmouth, &time=dawn|midday|evening, &sky=, &q=0..2, &look to look about with no game
import * as THREE from '../lib/three.module.min.js';
import { createTackle } from '../js/tackle.js';
import { createSound } from '../js/sound.js';
import { createStage } from './stage.js';
import { createPanel } from './panel.js';
import { WORDS } from './words.js';
const ALL = { martins: () => Promise.all([import('./martins.js'), import('./martinsview.js').then(m => m.buildMartins), import('./martinsplay.js').then(m => m.playMartins)]), broads: () => Promise.all([import('./broads.js'), import('./broadsview.js').then(m => m.buildBroads), import('./broadsplay.js').then(m => m.playBroads)]),
  falmouth: () => Promise.all([import('./falmouth.js'), import('./falmouthview.js').then(m => m.buildFalmouth), import('./falmouthplay.js').then(m => m.playFalmouth)]), chesil: () => Promise.all([import('./chesilview.js'), import('./chesilview.js').then(m => m.buildChesil), null]) };
const q = new URLSearchParams(location.search), name = ALL[q.get('place')] ? q.get('place') : 'martins', [R, build, play] = await ALL[name](), renderer = new THREE.WebGLRenderer({ canvas: document.querySelector('#view'), antialias: true, powerPreference: 'high-performance' }), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, .05, 9900), touch = matchMedia('(pointer: coarse)').matches, time = q.get('time') || 'dawn';
const stage = createStage({ renderer, scene, camera, quality: +(q.get('q') ?? (touch ? 0 : 1)), build, far: 9900 }); stage.setTime(time, q.get('sky') || 'fair'); const boat = stage.place.boat; (boat || scene).add(camera);
const size = () => { renderer.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.6 : 1.5)); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 66 : 54; camera.updateProjectionMatrix(); }; size(); addEventListener('resize', size);
const home = [R.YOU.x, (R.DECK ?? R.ground?.(R.YOU.x, R.YOU.z)) + R.EYE, R.YOU.z], stand = (yaw, pitch, eye = home) => { camera.position.set(...eye); camera.rotation.set(pitch, yaw, 0, 'YXZ'); camera.updateWorldMatrix(true, true); }, draw = () => renderer.render(scene, camera);
Object.assign(window, { stage, camera, scene, renderer, THREE });
window.look = (yaw = 0, pitch = -.12, t = 3, at) => { stand(R.YOU.yaw + yaw, pitch, at); for (let i = 0; i < 3; i++) stage.update(.016, t + i * .016); camera.updateWorldMatrix(true, true); renderer.shadowMap.needsUpdate = true; draw(); };
// to see the fish by themselves: one of each kind held up in front of you
window.fishes = async (names, d = 1, yaw = 0, pitch = -.05) => { const { createFish } = await import('./fishes.js'); look(yaw, pitch, 3); const p = camera.getWorldPosition(new THREE.Vector3()), qn = camera.getWorldQuaternion(new THREE.Quaternion()); names.forEach((n, i) => { const f = createFish(n, .8, i + 1); f.group.position.set(0, .25 - i * .27, -d).applyQuaternion(qn).add(p); f.group.quaternion.copy(qn); scene.add(f.group); f.update(.1); }); draw(); };
if (q.has('look') || !play) look();
else {
  const panel = createPanel(document.querySelector('#ui')), sound = createSound(), tackle = createTackle({ scene, camera }), ring = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf2b35e, transparent: true, opacity: .9, depthTest: false, fog: false, side: THREE.DoubleSide })); ring.layers.set(1); ring.renderOrder = 12; ring.visible = false; scene.add(ring);
  const marker = { show(on, x, z, y) { ring.visible = on; ring.position.set(x, y, z); ring.scale.setScalar(.6 + Math.hypot(x, z) * .035); } }, game = play({ stage, scene, panel, sound, tackle, marker, time }), W = WORDS[name]; let t = 3, on = false, state = null, last = 0; sound.setTime(time);
  const step = (dt, show = true) => { t += dt; panel.tick(dt); if (on) { state = game.update(dt, t); panel.clear(); stand(state.yaw, state.pitch, state.eye); tackle.setVisible(!state.hidden); if (!state.hidden) tackle.update(dt, { aspect: camera.aspect, ...state }); if (game.over) { on = false; sound.reel(0); sound.drag(0); const r = game.result(); panel.card({ ...r, sub: W.title, button: WORDS.again }, begin); } } if (show) stage.update(dt, t); else stage.place.update?.(dt, t, camera); };
  const begin = () => { sound.start(); panel.card(null); game.start((Math.random() * 1e9) | 0); on = true; };
  game.start(1); stand(...(boat ? [0, -.13, [0, 3.95, -5]] : [R.YOU.yaw, -.12])); tackle.setVisible(false); panel.card({ title: W.title, sub: W.sub, rows: W.how, button: WORDS.start }, begin); for (let i = 0; i < 3; i++) step(.016); renderer.shadowMap.needsUpdate = true; draw();
  document.addEventListener('visibilitychange', () => sound.hush(document.hidden)); let hold = false; const frame = now => { requestAnimationFrame(frame); if (hold || document.hidden) { last = now; return; } const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; step(dt); draw(); }; requestAnimationFrame(frame);
  // for pictures and tests: play(seed) starts; run(seconds, what is held, what is pressed each time) goes on without drawing; shoot() draws
  Object.assign(window, { game, panel, tackle, begin(seed = 1) { hold = true; panel.card(null); game.start(seed); on = true; }, run(secs, held = [], each) { hold = true; for (const id of held) panel.press(id, true); for (let i = 0, n = Math.round(secs / .04); i < n; i++) { each?.(game.rules, panel, i); step(.04, i > n - 3); } for (const id of held) panel.press(id, false); return on; }, shoot: draw });
}
window.ready = true;
