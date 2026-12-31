// Aiming and casting, the same as on the Menai Strait: arrows move a ring over the water, green circles mark good places, and a flick sends the lure to the ring.
// Too soft a flick falls short of it, too hard goes past. And where the lure is, once it is out.
import * as THREE from '../lib/three.module.min.js';
import { createCues } from '../js/cues.js';
import { createMarks } from '../js/marks.js';
import { GAME, GOOD, forceOf, forceSaid } from '../js/gametext.js';
import { clamp } from '../js/strait.js';
const feet = m => Math.round(m * 3.281);
// you: { x, z }; eye: metres over the water; y: how high the marks lie, over any swell. ahead: 1 if you face +z, -1 if -z
export function createAim({ scene, camera, panel, sound, you, eye, near, far, start, y = .06, ahead = 1 }) {
  const { ring, mark } = createMarks(scene, y, true), cues = createCues(scene, y, true), v = new THREE.Vector3(), warm = new THREE.Color(0xffa63d), at = { a: 0, d: start }; let word = '', shown = null, pitch = -.13;
  const H = () => document.querySelector('#ui').clientHeight;
  const point = (a, d) => ({ x: you.x - Math.sin(a) * d * ahead, z: you.z + Math.cos(a) * d * ahead }), screen = p => { v.set(p.x, y, p.z).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * H()]; };
  return {
    at, get word() { return word; }, reset() { at.a = 0; at.d = start; },
    // spots: [{ x, z, r }] (js/cues.js), or empty places in it. says(p): { bad, text } for where the ring is. Gives { bearing, d, force } when a cast is made, d being where it will land
    aiming(dt, t, spots, says) {
      const go = panel.aim; at.a = clamp(at.a + go.x * dt * .42 * Math.max(.45, 14 / (at.d + 6)), -1.15, 1.15); at.d = clamp(at.d + go.y * dt * Math.max(9, (far - near) * .3), near, far);
      const p = point(at.a, at.d), s = says(p), on = !s.bad && spots.find(o => o && Math.hypot(o.x - p.x, o.z - p.z) < o.r); cues(spots, on, you, dt, t);
      ring.visible = true; ring.position.set(p.x, y + .01, p.z); ring.scale.setScalar(.62 + at.d * .022); ring.rotation.y = (ahead > 0 ? Math.PI : 0) - at.a; ring.material.uniforms.t.value = t; ring.material.uniforms.col.value.set(s.bad ? 0xff6a4d : on ? 0x9ff0ae : 0xffd79a); mark.visible = false;
      panel.ui.power(panel.power); const [sx, sy] = screen(p); panel.ui.ringLabel(`${feet(at.d)} ft · ${s.bad ? s.text : on ? GAME.goodSpot : s.text || GAME.openWater}`, sx, sy + 52);          // under the ring, so as not to hide what lies beyond it
      const f = panel.hit('flick'); pitch += (-Math.atan2(eye, at.d) + (camera.aspect < 1 ? -.02 : .05) - pitch) * Math.min(1, dt * 3); if (!f) return null;
      const off = f.power - .5, miss = Math.sign(off) * Math.max(0, Math.abs(off) - GOOD); word = Math.abs(off) < .05 ? GAME.perfect : GAME.good; sound.play('whoosh', .5 + f.power * .5);
      const d = clamp(at.d * (1 + miss * (miss > 0 ? .7 : 1.1)), near * .7, far * 1.05); shown = f.power; return { force: f.power, bearing: at.a + (Math.random() - .5) * Math.abs(miss) * .5, d, off: forceSaid(forceOf(f.power), feet(d - at.d)), neat: clamp(1.15 - Math.abs(off) * 4) };
    },
    get pitch() { return pitch; }, set pitch(p) { pitch = p; },
    // the line is out: no ring or circles. o: { x, z, warm: 0..1, a } where the lure or fish is, or null
    out(dt, t, o) {
      if (shown !== null) { panel.ui.power(shown); shown = null; } ring.visible = false; cues(null, null, you, dt, t); mark.visible = !!o; if (!o) return; const d = Math.hypot(o.x - you.x, o.z - you.z), u = mark.material.uniforms;
      mark.position.set(o.x, o.y ?? y, o.z); mark.scale.setScalar(.35 + d * .028); u.t.value = t; u.a.value = o.a ?? .8; u.col.value.set(0xffffff).lerp(warm, o.warm || 0);
    },
    feet, zoom: d => .45 * clamp((d - 14) / 55),         // how much to look closer at something d metres away
  };
}
