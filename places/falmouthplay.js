// Playing Falmouth: the rules in falmouth.js, on the screen. You steer from the roof, then fight from the stern.
import * as THREE from '../lib/three.module.min.js';
import { clamp, lerp } from '../js/strait.js';
import { createCues } from '../js/cues.js';
import { createMarks } from '../js/marks.js';
import { createFish } from './fishes.js';
import { DECK, EYE, Falmouth, TUNA, lengthOf } from './falmouth.js';
import { WORDS } from './words.js';
const W = WORDS.falmouth, feet = m => Math.round(m * 3.281), STEADY = 1.3, WAVE = .7;         // STEADY: turns of the handle a second that count as winding properly; WAVE: metres the marks lie over the sea, to be clear of most of it
export function playFalmouth({ stage, scene, camera, panel, sound }) {
  const cues = createCues(scene, WAVE, true), { mark } = createMarks(scene, WAVE, true), v = new THREE.Vector3(), mine = document.createElement('div'); mine.className = 'stamina mine'; mine.innerHTML = `<span>${W.you}</span><div class="bar"><i></i></div>`; panel.ui.root.querySelector('.tension .stamina').after(mine);
  let g, crank = 0, lift = 0, bend = 0, drag = TUNA.start, tuna = null, done = 0, yaw = 0, lean = 0; const P = stage.place, target = new THREE.Vector3(), at = new THREE.Vector3(); P.hit = (x, z) => { stage.splash(x, z, 1); if (Math.random() < .3) sound.play('splash', .3); };
  return {
    start(seed, opts) { g = new Falmouth(seed, opts); if (tuna) { scene.remove(tuna.group); tuna.dispose(); tuna = null; } drag = TUNA.start; done = lift = yaw = 0; P.way = 1; P.at.set(0, 0); P.heading = 0; }, get rules() { return g; }, title: W, shadows: true,
    update(dt, t) {
      const F = g.fight, look = g.state === 'look', helm = clamp(panel.aim.x * 2.5, -1, 1), up = !look && panel.held('lift'), turns = look || up || g.result ? 0 : panel.wind, wind = turns > .05 ? turns / STEADY : 0; panel.setMode(look ? 'steer' : g.result ? 'cast' : 'fight'); if (panel.hit('less')) drag = Math.max(TUNA.drag[0], drag - 4); if (panel.hit('more')) drag = Math.min(TUNA.drag[1], drag + 4); if (F?.canLead) F.lead();
      g.update(dt, look ? { helm } : { lift: up, wind, drag, chase: panel.hit('chase') }); P.heading = g.heading; P.way += ((look ? 1 : F?.chasing ? -.35 : 0) - P.way) * Math.min(1, dt * .8);
      for (const e of g.events.splice(0)) { const T = e.type; if (T === 'over') { panel.say(W.over[e.why], '', 5); sound.play(e.why === 'released' ? 'fanfare' : 'snap'); done = 3.5; } else { if (W[T] && !['run', 'deep', 'toward', 'circle'].includes(T)) panel.say(W[T], '', 3); if (T === 'hookup') sound.play('strike'); if (T === 'run') sound.play('bigsplash', .5); } }
      // pods, as white water with gannets over them
      const best = look ? g.birds?.p : null; P.pod = best ? { x: best.x, z: best.z, r: best.r } : F ? { x: 30, z: 90, r: 14 } : null; g.pods.forEach((p, i) => { const f = P.fish[i]; P.world(p.x, p.z, at); f.set(at.x, at.z, p.r, look && p.up ? .75 : 0); if (look && p.up && Math.random() < dt * 7) { const a = Math.random() * 6.28, d = p.r * Math.random(); stage.splash(at.x + Math.cos(a) * d, at.z + Math.sin(a) * d, .5 + Math.random() * 1.2); } });
      if (F) {
        if (!tuna) { tuna = createFish('tuna', lengthOf(F.w), 3); scene.add(tuna.group); } const deep = Math.min(F.deep, F.out * .8), flat = Math.sqrt(Math.max(1, F.out ** 2 - deep ** 2)), x = Math.sin(F.bearing) * flat * -1, z = Math.cos(F.bearing) * flat + 1.4; P.world(x, z, target); const near = F.out < 14, y = near ? .16 + deep * .05 : deep; tuna.group.position.set(target.x, target.y - y, target.z); tuna.group.visible = near || F.mood === 'run' && deep < 6;
        const way = F.mood === 'circle' ? t * .8 : F.mood === 'toward' ? -Math.PI / 2 : Math.PI / 2 + .5 * Math.sin(t * .4); tuna.group.rotation.set(0, P.boat.rotation.y + way, 0); tuna.update(dt, { speed: F.mood === 'run' ? 3 : 1.2 }); P.fish[3].set(target.x, target.z, near ? 2.6 : 4, near ? .35 : F.mood === 'run' && F.deep < 9 ? .8 : 0); if (near && Math.random() < dt * 3) stage.splash(target.x, target.z, .7); target.y -= Math.min(.4, y);
        lift += ((up ? clamp(F.rod, .1, 1) : F.rod * .8) - lift) * Math.min(1, dt * 8); crank += turns * 6.283 * dt; bend += (clamp(.2 + F.tension / TUNA.limit) - bend) * Math.min(1, dt * 7); sound.reel(turns); sound.drag(F.giving ? clamp(.3 + F.giving * .08) : 0); yaw += (clamp(F.bearing, -.6, .6) - yaw) * Math.min(1, dt * 1.5); lean += (clamp(F.bearing * .8, -.5, .5) - lean) * Math.min(1, dt * 2);
      } else P.fish[3].w = 0;
      if (g.result) { done -= dt; sound.reel(0); sound.drag(0); }
      // where to steer: a green circle round the fish, an arrow over it, and how far off it is
      const b = g.birds, me = P.world(0, 0, v), way = !b || Math.abs(b.a) < .12 ? 0 : Math.sign(b.a), spot = look && b ? { x: P.pod.x, z: P.pod.z, r: b.p.r } : null; if (spot) { P.world(spot.x, spot.z, at); spot.x = at.x; spot.z = at.z; } cues([spot], null, { x: me.x, z: me.z }, dt, t);
      for (const [n, on] of [['left', way < 0], ['right', way > 0]]) panel.ui.root.querySelector(`[data-ctl=${n}]`).classList.toggle('glow', look && on);
      if (look) { panel.chip(W.birds, b ? `${feet(b.d)} ft, ${W.ways[way + 1]}` : W.gone); at.y = WAVE; at.project(camera); spot && at.z < 1 && Math.abs(at.x) < .95 ? panel.ui.ringLabel(`${feet(b.d)} ft`, (at.x + 1) / 2 * innerWidth, (1 - at.y) / 2 * panel.ui.root.clientHeight - 44) : panel.ui.ringLabel(''); }
      mark.visible = !look && !g.result && F.out > 9; if (mark.visible) { const u = mark.material.uniforms; mark.position.set(target.x, WAVE, target.z); mark.scale.setScalar(.4 + F.out * .03); u.t.value = t; u.a.value = .6; u.col.value.set(0xffffff); }
      if (!look && !g.result) {
        panel.chip(`${W.brake} ${Math.round(drag)} lb`, `${Math.floor(F.t / 60)}:${String(Math.floor(F.t % 60)).padStart(2, '0')}`); panel.ui.tension(F.tension / TUNA.limit, F.fresh, .71, .14, turns > .4); panel.ui.fishOut(feet(F.out)); mine.classList.toggle('low', F.you < .25); mine.querySelector('i').style.transform = `scaleX(${F.you.toFixed(2)})`;
        panel.ui.coach(F.spent ? W.spent : F.mood === 'deep' ? (up && F.rod > .85 ? W.drop : W.deep) : W[F.mood]);
      }
      panel.extra(look || g.result ? [] : [{ id: 'lift', label: WORDS.lift, big: true, keys: ['KeyL', 'ArrowUp', 'KeyW'], glow: F.mood === 'deep' && F.rod < .1 }, { id: 'less', label: WORDS.less, keys: ['ArrowLeft', 'KeyA'] }, { id: 'more', label: WORDS.more, keys: ['ArrowRight', 'KeyD'] }, ...(F.chases && F.out > 60 ? [{ id: 'chase', label: WORDS.chase, keys: ['KeyC'], glow: F.out > 220 }] : [])]);
      if (look) return { yaw: 0, pitch: -.13, eye: [0, 3.95, -5], hidden: true, target }; return { yaw: Math.PI - yaw, pitch: F.out < 14 ? -.48 : -.17, eye: [0, DECK + EYE, .35], bend, crank, lift: lift * .9 - .1, lean, swing: 0, slack: F.loose > 1 ? .5 : 0, target, giving: F.giving > .5, shake: F.mood === 'deep' ? .2 : 0 };
    },
    score: () => g.result === 'released' ? g.fight.t : 0, get over() { return !!g.result && done <= 0; }, result: () => { const F = g.fight; return { title: W.over[g.result], rows: [[W.weight, `${F.w} lb`], [W.length, `${lengthOf(F.w).toFixed(2)} m`], [W.took, `${Math.floor(F.t / 60)} min ${Math.floor(F.t % 60)} s`]] }; },
  };
}
