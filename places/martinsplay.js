// Playing St Martin's Point: the rules in martins.js, on the screen. You stand at the rail of the boat, facing the lighthouse.
import * as THREE from '../lib/three.module.min.js';
import { clamp, lerp, smooth } from '../js/strait.js';
import { createBirds } from './birds.js';
import { createFish } from './fishes.js';
import { createDepthChart } from '../js/depthchart.js';
import { T } from '../js/text.js';
import { GAME } from '../js/gametext.js';
import { BEAT, BIG, GAP, HOOKS, Mackerel, PULL, SWING, YOU, depth } from './martins.js';
import { WORDS } from './words.js';
const FULL = 1.9, WIDE = 15;          // turns of the handle a second that bring it in as fast as it will come; metres either side of the boat on the fish finder
const W = WORDS.martins, lb = w => `${Math.floor(w)} lb ${Math.floor((w % 1) * 16)} oz`;
export function playMartins({ stage, scene, panel, sound, tackle }) {
  const P = stage.place, chart = createDepthChart(panel.ui.root.querySelector('.interest > div'), T.depth, { depth, cover: () => ({ d: 9 }) }), left = panel.ui.root.querySelector('.left'), gauge = panel.ui.root.querySelector('.tension');
  // the ring that closes on the button, and a light for each lift in time
  const ring = document.createElement('div'), row = document.createElement('div'); ring.className = 'beat'; row.className = 'row'; ring.hidden = row.hidden = true; row.innerHTML = '<i></i>'.repeat(BEAT.most); left.append(ring, row);
  panel.ui.root.querySelector('.interest small').textContent = W.near; let g, pitch = -.2, crank = 0, lift = 0, hang = 0, shown = [], bend = 0, drift = 0, tilt = 0, bestRow = 0, bag = 0; const birds = createBirds(scene, 9, 'gannet', 5), gulls = createBirds(scene, 4, 'gull', 7), target = new THREE.Vector3(), fish = Array.from({ length: HOOKS }, (_, i) => { const f = createFish('mackerel', .34, i + 1); f.group.visible = false; scene.add(f.group); return f; }), giant = createFish('pollack', .8, 9); giant.group.visible = false; scene.add(giant.group);
  // a shoal under the water: a dark patch
  const c = document.createElement('canvas'); c.width = c.height = 64; { const q = c.getContext('2d'), r = q.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(4,14,20,.85)'); r.addColorStop(.6, 'rgba(4,14,20,.5)'); r.addColorStop(1, 'rgba(4,14,20,0)'); q.fillStyle = r; q.fillRect(0, 0, 64, 64); }
  const dark = new THREE.CanvasTexture(c), patches = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: dark, transparent: true, depthWrite: false, opacity: .4, fog: false })); m.layers.set(1); m.renderOrder = 11; m.position.y = .3; scene.add(m); return m; });
  const hit = (x, z) => { stage.splash(x, z, .7); if (Math.random() < .4) sound.play('splash', .35, 0); };
  function events() {
    for (const e of g.events.splice(0)) {
      if (e.type === 'splash') { stage.splash(target.x, target.z, .3); sound.play('plop', .7); }
      else if (e.type === 'bite') { sound.play('twitch', .5 + .15 * e.n); panel.say(W.bite(e.n), W.lift, 1.2); }
      else if (e.type === 'on') { lift = 1; sound.play('strike', .5); panel.say(W.on(e.n, e.hit), '', 1.2); } else if (e.type === 'missed') panel.say(W.missed, '', 1); else if (e.type === 'surge') { sound.play('splash', .25); stage.splash(target.x, target.z, .25); }
      else if (e.type === 'grab') { lift = 1; sound.play('strike', 1); sound.play('splash', .6); stage.splash(target.x, target.z, .7); panel.say(...W.grab, 1.8); } else if (e.type === 'dive') sound.play('twitch', .8);
      else if (e.type === 'freed') panel.say(...W.freed, 1.6); else if (e.type === 'parted') { sound.play('snap', .8); lift = 0; panel.say(W.parted[e.how], W.retie, 2.4); }
      else if (e.type === 'swing') { sound.play('splash', .5); panel.say(W.swing, '', 1.5); }
      else if (e.type === 'lift') { lift = 1; bestRow = Math.max(bestRow, Math.floor(e.row)); sound.play('twitch', e.how === 'best' ? .75 : .45); if (W.timing[e.how]) panel.say(W.timing[e.how], '', .7); else if (e.how === 'best' && e.row > 1) panel.say(W.inRow(e.row), '', .7); }
      else if (e.type === 'off') panel.say(W.off[e.why](e.n), '', 1.4); else if (e.type === 'birds') { if (!g.rig) panel.say(W.birds); sound.play('gull', .5); }
      else if (e.type === 'landed') { bag = e.big; shown = e.big ? e.list.filter(w => w !== e.big) : e.list; hang = .5 + .3 * e.list.length + (e.big ? 1 : 0); const w = e.list.reduce((a, b) => a + b, 0); panel.say(e.big ? W.gotBig : e.full ? W.full : e.list.length ? W.landed(e.list.length) : W.none, e.list.length ? lb(w) + (e.lost ? `. ${W.off.rail(e.lost)}` : e.list.length > 1 ? `. ${W.clean}` : '') : ''); sound.play(e.full ? 'fanfare' : 'net', .7); }
      else if (e.type === 'time' && g.rig) panel.say(W.ends);
    }
  }
  return {
    start(seed) { g = new Mackerel(seed); hang = bestRow = lift = bag = 0; shown = []; P.at.set(g.boat.x, g.boat.z); }, get rules() { return g; }, title: W,
    update(dt, t) {
      panel.setMode(g.rig?.haul ? 'fight' : 'retrieve'); let wind = 0, up = false, drop = false; const pressed = panel.hit('drop');
      // the rod is swept up by the button, or by flicking the phone
      if (g.rig) { wind = clamp(panel.wind / FULL); up = !!(panel.hit('lift') || panel.hit('twitch') || panel.hit('strike')); drop = pressed; } else if (pressed) g.drop();
      if (panel.hit('free')) g.free(); const lean = panel.lean; g.update(dt, { wind, lift: up, drop, lean }); events(); const q = g.rig, on = g.on.length, F = q?.big, S = F ? F.dive : q?.haul ? q.surge : null, B = g.boat; let tip; const dx = B.x - P.at.x, dz = B.z - P.at.y; tip = tackle.tip.clone(); tip.x += dx; tip.z += dz; P.at.set(B.x, B.z); P.ride(t); lift = Math.max(0, lift - dt * 1.3); crank += wind * FULL * 6.283 * dt; sound.drag?.(F?.dive ? .8 : 0); sound.reel(q?.run ? .9 : wind * FULL);
      // the shoals, and the birds over them
      const top = g.shoals.filter(s => s.up).sort((a, b) => g.away(a) - g.away(b))[0];
      g.shoals.forEach((s, i) => { const m = patches[i]; m.position.x = s.x; m.position.z = s.z; m.scale.set(s.r * 1.25, 1, s.r * .95); m.material.opacity = lerp(.42, .15, smooth(2, 11, s.y)) + (s.up ? .1 : 0); if (Math.random() < dt * (s.up ? 9 : .8)) { const a = Math.random() * 6.28, d = s.r * Math.sqrt(Math.random()), x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d; if (Math.abs(z - B.z) < 2 && Math.abs(x - B.x) < 9) return; s.up ? stage.splash(x, z, .12 + Math.random() * .22) : stage.ripple(x, z, .3); } });
      birds.update(dt, t, top ? { x: top.x, z: top.z, r: top.r, busy: true } : null, hit); gulls.update(dt, t, { x: B.x + 9, z: B.z - 16, r: 8, busy: false });
      // the string: straight down in the water, or hung from the rod with what it caught
      hang = Math.max(0, hang - dt); drift += ((S ? S.side * .7 * (1 - .6 * q.led) : 0) - drift) * Math.min(1, dt * 4); bend += ((q ? clamp(.06 + (F ? .42 + .2 * F.power : on * .075) + wind * .10 + lift * .25 + q.shake * .12 + (S ? .18 : 0) + (q.bite ? .12 + .10 * Math.sin(t * 31) : 0)) : hang ? .16 + shown.length * .05 : .02) - bend) * Math.min(1, dt * 9);
      if (q) target.set(tip.x + drift, -Math.min(q.y, 1.6), tip.z); else target.set(tip.x, tip.y - (hang ? 1.35 : 1.0), tip.z);
      const list = q ? q.fish : shown; fish.forEach((f, i) => {
        const w = i === F?.i ? 0 : list[i], y = q ? .1 - (q.y - GAP * (i + 1)) : 0, see = !!w && (q ? y > -1.5 : hang > 0); f.group.visible = see; if (!see) return; f.group.scale.setScalar(.30 * Math.cbrt(w) + .02); const way = i % 2 ? 1 : -1;
        if (q && y < 0) { f.group.position.set(tip.x + drift + way * .16 * Math.cos(t * 5 + i), y, tip.z + .16 * Math.sin(t * 5 + i)); f.group.rotation.set(0, t * 5 * way + i, 0); if (Math.random() < dt * (q.swing ? 5 : 1.5)) stage.splash(tip.x + drift, tip.z, q.swing ? .3 : .14); f.update(dt, { speed: 1.6 }); }
        else { f.group.position.set(tip.x + way * .05, q ? y : tip.y - .22 - i * .17, tip.z); f.group.rotation.set(0, way * .5 + .3 * Math.sin(t * 5 + i), Math.PI / 2 - .35 * way, 'YXZ'); f.update(dt, { speed: 1.1 }); }
      });
      { const L = F ? F.w : hang ? bag : 0, long = .345 * Math.cbrt(L), y = F ? .1 - (q.y - GAP * (F.i + 1)) - .25 : 0, G = giant.group; G.visible = !!L && (!F || y > -1.7); if (G.visible) { G.scale.setScalar(long);
        if (F) { const a = t * (F.dive ? 2.6 : 1.5); G.position.set(tip.x + drift + .34 * Math.cos(a), y, tip.z + .34 * Math.sin(a)); G.rotation.set(0, -a - Math.PI / 2, F.dive ? -.5 : .25, 'YXZ'); giant.update(dt, { speed: 1.8, turn: .6 }); if (Math.random() < dt * 5) stage.splash(G.position.x, G.position.z, .4); }
        else { G.position.set(tip.x, tip.y - .26 - long * .5, tip.z - .17); G.rotation.set(0, .35 * Math.sin(t * 2.2), Math.PI / 2 - .12, 'YXZ'); giant.update(dt, { speed: .5 }); } } }
      // the screen: the chart is a fish finder, the boat in the middle and a shoal passing across it
      const s = g.sounding, swing = g.swinging, k = swing ?? (q?.bite ? null : g.phase); panel.chip(`${Math.floor(g.left / 60)}:${String(Math.floor(g.left % 60)).padStart(2, '0')}`, lb(g.weight)); const work = !!q || !!g.left;
      panel.ui.interest(q ? s.k : 0, '', q?.bite ? W.bite(q.bite.on.length) : q || !s.s ? W.way[s.way] : W.idle); panel.ui.far(0, q ? `${W.string} ${on} / ${HOOKS}` : '');
      chart.show(work ? { from: { x: B.x - WIDE, z: B.z }, x: B.x, z: B.z, y: q?.y || 0, cast: WIDE * 2, best: (bed, at) => { const x = B.x - WIDE + at, o = g.shoals.find(s => Math.hypot(s.x - x, s.z - B.z) < s.r * .85); return o ? g.band(o) : null; } } : null, dt);
      const show = k !== null && k !== undefined && k < 1.6; ring.hidden = !show; row.hidden = !q || q.haul; left.classList.toggle('bite', !!q?.bite); if (show) { ring.style.setProperty('--k', (1 + Math.max(0, 1 - k) * .95).toFixed(3)); const now = Math.abs(k - 1) * (swing == null ? g.beat : SWING.beat) < (swing == null ? BEAT.good : SWING.good) ? '1' : ''; if (ring.dataset.now !== now) ring.dataset.now = now; }
      if (q) [...row.children].forEach((e, i) => e.classList.toggle('on', i < Math.floor(q.row)));
      if (q?.haul) {
        const way = S ? -S.side : 0; gauge.classList.toggle('big', !!F); panel.ui.tension(q.tension, F ? clamp((F.power - BIG.spent) / (1 - BIG.spent)) : 1, PULL.red - .16, .16, wind > .2); panel.ui.lean(way, way * lean > .3); panel.ui.fishOut(0, F ? `${W.big}, ${W.off_(Math.round(F.off * 3.281))}` : `${W.string} ${on} / ${HOOKS}, ${W.down(Math.max(1, Math.round(q.y * 3.281)))}`);
        panel.ui.coach(q.swing ? W.swing : F && F.off < 2 ? W.low : F ? S ? S.t < 0 ? W.about : W.dive : q.tension > PULL.red ? GAME.tooHard : W.up_ : S ? W.ease : q.tension > PULL.red ? GAME.tooHard : '');
      }
      const under = s.s && g.away(s.s) < s.s.r * .85; panel.extra(q ? [{ id: 'lift', label: WORDS.lift, big: true, keys: ['KeyL', 'ArrowUp', 'KeyW'], glow: s.way === 'here' && q.run || !!q.bite }, ...(F ? q.swing ? [] : [{ id: 'free', label: W.free, keys: ['ArrowDown', 'KeyS'] }] : q.haul ? [] : [{ id: 'drop', label: W.let, keys: ['ArrowDown', 'KeyS'], glow: s.way === 'deeper' && !q.run }])] : g.left ? [{ id: 'drop', label: W.drop, big: true, keys: ['ArrowDown', 'KeyS', 'Enter'], glow: under }] : []);
      tilt += ((q?.haul ? lean : 0) - tilt) * Math.min(1, dt * 9); pitch += ((q?.wet && q.y < 3.4 ? -.46 : q || hang ? -.34 : -.24) - pitch) * Math.min(1, dt * 2.5);
      return { yaw: YOU.yaw, pitch, bend, crank, lift: lift * .85 + (hang ? .85 : 0), lean: tilt, swing: 0, slack: q?.run || !q || wind ? 0 : lift ? 0 : .04, target, shake: q ? (q.bite ? .9 : S ? .7 : q.shake * .5) + (on && !wind ? .2 : 0) : 0 };
    },
    score: () => g.weight, get over() { return g.over; }, result: () => ({ title: W.done, rows: [[W.fish, String(g.bag.length)], [W.weight, lb(g.weight)], [W.best, g.best ? lb(g.best) : '-'], [W.strings, String(g.full)], [W.row, String(bestRow)], ...(g.pollack ? [[W.big, W.how_[g.pollack.how] || lb(g.pollack.w)]] : [])] }),
  };
}
