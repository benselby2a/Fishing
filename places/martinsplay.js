// Playing St Martin's Point: the rules in martins.js, on the screen.
import * as THREE from '../lib/three.module.min.js';
import { clamp, lerp, smooth } from '../js/strait.js';
import { createBirds } from './birds.js';
import { createFish } from './fishes.js';
import { createDepthChart } from '../js/depthchart.js';
import { T } from '../js/text.js';
import { GAME } from '../js/gametext.js';
import { createAim } from './aim.js';
import { DECK, EYE, FAR, HOOKS, Mackerel, NEAR, YOU, depth, shore } from './martins.js';
import { WORDS } from './words.js';
const FULL = 1.9;          // turns of the handle a second that bring it in as fast as it will come
const W = WORDS.martins, lb = w => `${Math.floor(w)} lb ${Math.floor((w % 1) * 16)} oz`;
export function playMartins({ stage, scene, camera, panel, sound, tackle }) {
  const aiming = createAim({ scene, camera, panel, sound, you: YOU, eye: DECK + EYE, near: NEAR, far: FAR, start: 52, y: .35 }), chart = createDepthChart(panel.ui.root.querySelector('.interest > div'), T.depth, { depth, cover: () => ({ d: 9 }) }), over = p => shore(p.x, p.z) < .3 ? { bad: true, text: GAME.on_.rock } : {};
  let g, aim = 0, pitch = -.13, crank = 0, lift = 0, swing = 0, hang = 0, shown = [], bend = 0; const birds = createBirds(scene, 9, 'gannet', 5), gulls = createBirds(scene, 4, 'gull', 7), target = new THREE.Vector3(), fish = Array.from({ length: HOOKS }, (_, i) => { const f = createFish('mackerel', .34, i + 1); f.group.visible = false; scene.add(f.group); return f; });
  // a shoal under the water: a dark patch
  const c = document.createElement('canvas'); c.width = c.height = 64; { const q = c.getContext('2d'), r = q.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(4,14,20,.85)'); r.addColorStop(.6, 'rgba(4,14,20,.5)'); r.addColorStop(1, 'rgba(4,14,20,0)'); q.fillStyle = r; q.fillRect(0, 0, 64, 64); }
  const dark = new THREE.CanvasTexture(c), patches = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: dark, transparent: true, depthWrite: false, opacity: .4, fog: false })); m.layers.set(1); m.renderOrder = 11; m.position.y = .3; scene.add(m); return m; });
  const hit = (x, z) => { stage.splash(x, z, .7); if (Math.random() < .4) sound.play('splash', .35, 0); };
  return {
    start(seed) { g = new Mackerel(seed); aim = hang = 0; shown = []; aiming.reset(); }, get rules() { return g; }, title: W,
    update(dt, t) {
      const ready = g.ready && g.left > 0; let q = g.rig, wind = 0, up = false; panel.setMode(ready ? 'aim' : q?.state === 'work' ? 'retrieve' : 'cast');
      if (ready) { const c = aiming.aiming(dt, t, g.shoals.map(s => { const x = s.x - YOU.x, z = s.z - YOU.z, d = Math.hypot(x, z); return d > NEAR && d < FAR && Math.abs(Math.atan2(-x, z)) < 1.15 && shore(s.x, s.z) > 1 ? { x: s.x, z: s.z, r: s.r * .7 } : null; }), over); aim = aiming.at.a; pitch = aiming.pitch; if (c) { g.cast(c.bearing, (c.d - NEAR) / (FAR - NEAR)); q = g.rig; panel.say(aiming.word, '', 1.2); } }
      else aiming.out(dt, t, q?.state === 'work' && q.d > 5 ? { x: q.x, z: q.z, warm: g.sounding?.k || 0 } : null);
      // the rod is swept up by the button, or by flicking the phone
      if (q?.state === 'work') { wind = clamp(panel.wind / FULL); up = !!(panel.hit('lift') || panel.hit('twitch') || panel.hit('strike')); if (up) { lift = 1; sound.play('twitch', .6); } }
      g.update(dt, { wind, lift: up }); lift = Math.max(0, lift - dt * 1.5); const back = ready ? panel.drawn : 0; swing += (back - swing) * Math.min(1, dt * (back ? 12 : 16)); crank += wind * FULL * 6.283 * dt; sound.reel(wind * FULL);
      for (const e of g.events.splice(0)) { if (e.type === 'splash') { stage.splash(e.x, e.z, .4); sound.play('plop', .7); } else if (e.type === 'on') { panel.say(`${e.n} on`, 1.2); sound.play('strike', .4); } else if (e.type === 'off') panel.say(W.off[e.why]); else if (e.type === 'birds') { panel.say(W.birds); sound.play('gull', .5); } else if (e.type === 'landed') { shown = e.list; hang = .7 + .35 * e.list.length; panel.say(e.full ? W.full : e.list.length ? `${W.landed(e.list.length)}, ${lb(e.list.reduce((a, b) => a + b, 0))}` : W.none); sound.play(e.full ? 'fanfare' : 'net', .7); } else if (e.type === 'time' && g.rig) panel.say(W.ends); }
      // shoals, and the birds over them
      const top = g.shoals.filter(s => s.up).sort((a, b) => a.z - b.z)[0]; g.shoals.forEach((s, i) => { const m = patches[i]; m.position.x = s.x; m.position.z = s.z; m.scale.set(s.r * 1.25, 1, s.r * .95); m.material.opacity = lerp(.42, .22, smooth(2, 7, s.y)) + (s.up ? .1 : 0); if (Math.random() < dt * (s.up ? 9 : 1.1)) { const a = Math.random() * 6.28, d = s.r * Math.sqrt(Math.random()), x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d; s.up ? stage.splash(x, z, .12 + Math.random() * .22) : stage.ripple(x, z, .3); } });
      birds.update(dt, t, top ? { x: top.x, z: top.z, r: top.r, busy: true } : null, hit); gulls.update(dt, t, { x: 14, z: 16, r: 9, busy: false });
      // the string: through the air, in the water, or hung from the rod with what it caught
      const tip = tackle.tip, on = g.on.length; hang = Math.max(0, hang - dt); let slack = .1; bend += ((q ? clamp(.05 + on * .09 + wind * .10 + lift * .22) : hang ? .16 + shown.length * .05 : .02) - bend) * Math.min(1, dt * 8);
      if (q?.state === 'fly') { const k = clamp(q.t / q.air), h = 2 + q.far * .12; target.set(lerp(YOU.x, q.x, k), lerp(3.4, 0, k) + 4 * h * k * (1 - k), lerp(YOU.z + 1, q.z, k)); slack = .6; } else if (q) { target.set(q.x, -Math.min(q.y, 1.2 + q.y * .3), q.z); slack = wind ? 0 : .25; } else { target.set(tip.x, tip.y - (hang ? 1.35 : .8), tip.z); slack = 0; }
      const list = q ? q.fish : shown; fish.forEach((f, i) => { const w = list[i], see = !!w && (q ? q.d < 22 : hang > 0); f.group.visible = see; if (!see) return; f.group.scale.setScalar(.30 * Math.cbrt(w) + .02);
        if (q) { const k = i * .5; f.group.position.set(q.x - Math.sin(q.a) * k, -.12 - q.y * .3 - i * .12, q.z + Math.cos(q.a) * k); f.group.rotation.set(0, q.a + Math.PI / 2 + .5 * Math.sin(t * 9 + i * 2), 0); if (q.d < 16 && Math.random() < dt * 1.5) stage.splash(f.group.position.x, f.group.position.z, .14); f.update(dt, { speed: 1.6 }); }
        else { const way = i % 2 ? 1 : -1; f.group.position.set(tip.x + way * .05, tip.y - .22 - i * .17, tip.z); f.group.rotation.set(0, way * .5 + .3 * Math.sin(t * 5 + i), Math.PI / 2 - .35 * way, 'YXZ'); f.update(dt, { speed: 1.1 }); } });
      // the screen
      const s = g.sounding, clock = `${Math.floor(g.left / 60)}:${String(Math.floor(g.left % 60)).padStart(2, '0')}`; panel.chip(clock, q ? `${W.string} ${on} / ${HOOKS}` : lb(g.weight));
      const work = q?.state === 'work'; if (work) { panel.ui.interest(s?.k || 0, '', W.way[s?.way || '']); panel.ui.far(aiming.feet(Math.max(0, q.d - 2.6))); } chart.show(work ? { from: { x: YOU.x, z: YOU.z + 1.6 }, x: q.x, z: q.z, y: q.y, cast: q.far, best: s?.best && (() => s.best) } : null, dt);
      panel.extra(work ? [{ id: 'lift', label: WORDS.lift, big: true, keys: ['KeyL', 'ArrowUp', 'KeyW'], glow: s?.way === 'here' && !wind && t % 1.6 < .5 }] : []);
      if (!ready) pitch += ((q && q.d < 12 ? -.30 : -.13) - pitch) * Math.min(1, dt * 3); aiming.pitch = pitch;
      return { yaw: YOU.yaw - aim, pitch, zoom: aiming.zoom(ready ? aiming.at.d : q?.state === 'work' ? q.d : q ? q.far : 0), bend, crank, lift: lift * .8 + (hang ? .85 : 0), lean: 0, swing, slack, target, shake: on && !wind ? .25 : 0 };
    },
    score: () => g.weight, get over() { return g.over; }, result: () => ({ title: W.done, rows: [[W.fish, String(g.bag.length)], [W.weight, lb(g.weight)], [W.best, g.best ? lb(g.best) : '-'], [W.strings, String(g.full)]] }),
  };
}
