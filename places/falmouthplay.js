// Playing Falmouth: the rules in falmouth.js, on the screen. You steer from the roof, then fight from the stern.
import * as THREE from '../lib/three.module.min.js';
import { clamp, lerp } from '../js/strait.js';
import { createFish } from './fishes.js';
import { DECK, EYE, Falmouth, TUNA, lengthOf } from './falmouth.js';
import { WORDS } from './words.js';
const W = WORDS.falmouth;
export function playFalmouth({ stage, scene, panel, sound }) {
  let g, crank = 0, lift = 0, bend = 0, drag = TUNA.start, tuna = null, done = 0, yaw = 0, lean = 0; const P = stage.place, target = new THREE.Vector3(), at = new THREE.Vector3(); P.hit = (x, z) => { stage.splash(x, z, 1); if (Math.random() < .3) sound.play('splash', .3); };
  return {
    start(seed, opts) { g = new Falmouth(seed, opts); if (tuna) { scene.remove(tuna.group); tuna.dispose(); tuna = null; } drag = TUNA.start; done = lift = yaw = 0; P.way = 1; P.at.set(0, 0); P.heading = 0; }, get rules() { return g; }, title: W, shadows: true,
    update(dt, t) {
      const F = g.fight, look = g.state === 'look', helm = (panel.held('right') ? 1 : 0) - (panel.held('left') ? 1 : 0), up = !look && panel.held('lift'), wind = !look && panel.held('wind') && !up; if (panel.hit('less')) drag = Math.max(TUNA.drag[0], drag - 4); if (panel.hit('more')) drag = Math.min(TUNA.drag[1], drag + 4); if (F?.canLead && panel.hit('lead')) F.lead();
      g.update(dt, look ? { helm } : { lift: up, wind, drag, chase: panel.hit('chase') }); P.heading = g.heading; P.way += ((look ? 1 : F?.chasing ? -.35 : 0) - P.way) * Math.min(1, dt * .8);
      for (const e of g.events.splice(0)) { const T = e.type; if (T === 'over') { panel.say(W.over[e.why], 5); sound.play(e.why === 'released' ? 'fanfare' : 'snap'); done = 3.5; } else { if (W[T]) panel.say(T === 'hookup' ? W.hookup : W[T], 3); if (T === 'hookup') sound.play('strike'); if (T === 'run') sound.play('bigsplash', .5); } }
      // pods, as white water with gannets over them
      const best = look ? g.birds?.p : null; P.pod = best ? { x: best.x, z: best.z, r: best.r } : F ? { x: 30, z: 90, r: 14 } : null; g.pods.forEach((p, i) => { const f = P.fish[i]; P.world(p.x, p.z, at); f.set(at.x, at.z, p.r, look && p.up ? .75 : 0); if (look && p.up && Math.random() < dt * 7) { const a = Math.random() * 6.28, d = p.r * Math.random(); stage.splash(at.x + Math.cos(a) * d, at.z + Math.sin(a) * d, .5 + Math.random() * 1.2); } });
      if (F) {
        if (!tuna) { tuna = createFish('tuna', lengthOf(F.w), 3); scene.add(tuna.group); } const deep = Math.min(F.deep, F.out * .8), flat = Math.sqrt(Math.max(1, F.out ** 2 - deep ** 2)), x = Math.sin(F.bearing) * flat * -1, z = Math.cos(F.bearing) * flat + 1.4; P.world(x, z, target); const near = F.out < 14, y = near ? .16 + deep * .05 : deep; tuna.group.position.set(target.x, target.y - y, target.z); tuna.group.visible = near || F.mood === 'run' && deep < 6;
        const way = F.mood === 'circle' ? t * .8 : F.mood === 'toward' ? -Math.PI / 2 : Math.PI / 2 + .5 * Math.sin(t * .4); tuna.group.rotation.set(0, P.boat.rotation.y + way, 0); tuna.update(dt, { speed: F.mood === 'run' ? 3 : 1.2 }); P.fish[3].set(target.x, target.z, near ? 2.6 : 4, near ? .35 : F.mood === 'run' && F.deep < 9 ? .8 : 0); if (near && Math.random() < dt * 3) stage.splash(target.x, target.z, .7); target.y -= Math.min(.4, y);
        lift += ((up ? clamp(F.rod, .1, 1) : F.rod * .8) - lift) * Math.min(1, dt * 8); crank += (wind ? 1 : 0) * dt * (2 + F.crank * 1.6); bend += (clamp(.2 + F.tension / TUNA.limit) - bend) * Math.min(1, dt * 7); sound.reel(wind ? F.crank * .5 : 0); sound.drag(F.giving ? clamp(.3 + F.giving * .08) : 0); yaw += (clamp(F.bearing, -.6, .6) - yaw) * Math.min(1, dt * 1.5); lean += (clamp(F.bearing * .8, -.5, .5) - lean) * Math.min(1, dt * 2);
      } else P.fish[3].w = 0;
      if (g.result) { done -= dt; sound.reel(0); sound.drag(0); }
      const b = g.birds, side = b ? Math.abs(b.a) < .12 ? 'ahead' : b.a > 0 ? 'to the right' : 'to the left' : '-';
      panel.stats(look ? { [W.birds]: b ? `${Math.round(b.d)} m ${side}` : '-' } : { [W.out]: `${Math.round(F.out)} m`, [W.brake]: `${Math.round(drag)} lb` }); panel.bars(look ? [] : [{ name: W.line, value: F.tension / TUNA.limit, good: [.2, .7], tone: F.tension > TUNA.limit * .72 ? 'bad' : F.tension > TUNA.limit * .6 ? 'warm' : 'good' }, { name: W.tired, value: F.fresh }, { name: W.you, value: F.you, tone: F.you < .25 ? 'bad' : 'warm' }]);
      const ways = panel.pair(WORDS.left, WORDS.right); if (look && b) { ways[0].glow = b.a < -.1; ways[1].glow = b.a > .1; }
      panel.buttons(look ? ways : [{ id: 'less', label: WORDS.less, side: 'left', keys: ['ArrowLeft', 'KeyA'] }, { id: 'more', label: WORDS.more, side: 'left', keys: ['ArrowRight', 'KeyD'] }, ...(F.canLead ? [{ id: 'lead', label: WORDS.lead, keys: ['KeyE', 'Enter'], glow: true }] : F.chases && F.out > 60 ? [{ id: 'chase', label: WORDS.chase, keys: ['KeyC'], glow: F.out > 220 }] : []), { id: 'lift', label: WORDS.lift, big: true, keys: ['Space', 'ArrowUp'], glow: F.mood === 'deep' && F.rod < .1 }, { id: 'wind', label: WORDS.wind, big: true, keys: ['KeyW', 'ArrowDown'], glow: F.mood === 'toward' || F.rod > .8 }]);
      if (look) return { yaw: 0, pitch: -.13, eye: [0, 3.95, -5], hidden: true, target }; return { yaw: Math.PI - yaw, pitch: F.out < 14 ? -.48 : -.17, eye: [0, DECK + EYE, .35], bend, crank, lift: lift * .9 - .1, lean, swing: 0, slack: F.loose > 1 ? .5 : 0, target, giving: F.giving > .5, shake: F.mood === 'deep' ? .2 : 0 };
    },
    score: () => g.result === 'released' ? g.fight.t : 0, get over() { return !!g.result && done <= 0; }, result: () => { const F = g.fight; return { title: W.over[g.result], rows: [[W.weight, `${F.w} lb`], [W.length, `${lengthOf(F.w).toFixed(2)} m`], [W.took, `${Math.floor(F.t / 60)} min ${Math.floor(F.t % 60)} s`]] }; },
  };
}
