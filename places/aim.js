// Aiming and casting, the same as on the Menai Strait: arrows move a ring over the water, green circles mark good places, and a flick sends the lure to the ring.
// Too soft a flick falls short of it, too hard goes past. And where the lure is, once it is out.
import * as THREE from '../lib/three.module.min.js';
import { createCues } from '../js/cues.js';
import { FISH, createMarks } from '../js/marks.js';
import { GAME } from '../js/gametext.js'; import { NEAR, OUT, START, swing, thrown } from '../js/cast.js';
import { clamp } from '../js/strait.js';
const feet = m => Math.round(m * 3.281);
// you: { x, z }; y: how high the marks lie, over any swell. ahead: 1 if you face +z, -1 if -z
export function createAim({ scene, camera, panel, sound, you, y = .06, ahead = 1 }) {
  const { ring, mark } = createMarks(scene, y, true), cues = createCues(scene, y, true), v = new THREE.Vector3(), warm = new THREE.Color(0xffa63d), at = { a: 0, d: START }; let shown = null;
  const H = () => document.querySelector('#ui').clientHeight;
  const point = (a, d) => ({ x: you.x - Math.sin(a) * d * ahead, z: you.z + Math.cos(a) * d * ahead }), screen = p => { v.set(p.x, y, p.z).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * H()]; };
  return {
    at, reset() { at.a = 0; at.d = START; },
    // spots: [{ x, z, r }] (js/cues.js), or empty places in it. says(p): { bad: 'rock' and so on, text } for where the ring is; reach: how far the lure can be cast. Gives a cast when one is made, as thrown() in js/cast.js, and its bearing
    aiming(dt, t, spots, says, reach) {
      const go = panel.aim; at.a = clamp(at.a + go.x * dt * swing(at.d), -1.15, 1.15); at.d = clamp(at.d + go.y * dt * OUT, NEAR, reach);
      const p = point(at.a, at.d), s = says(p), on = !s.bad && spots.find(o => o && Math.hypot(o.x - p.x, o.z - p.z) < o.r); cues(spots, on, you, dt, t);
      ring.visible = true; ring.position.set(p.x, y + .01, p.z); ring.scale.setScalar(.62 + at.d * .022); ring.rotation.y = (ahead > 0 ? Math.PI : 0) - at.a; ring.material.uniforms.t.value = t; ring.material.uniforms.col.value.set(s.bad ? 0xff6a4d : on ? 0x9ff0ae : 0xffd79a); mark.visible = false;
      panel.ui.power(panel.power); const [sx, sy] = screen(p); panel.ui.ringLabel(`${feet(at.d)} ft · ${s.bad ? s.text : on ? GAME.goodSpot : s.text || GAME.openWater}`, sx, sy + 52);          // under the ring, so as not to hide what lies beyond it
      const f = panel.hit('flick'); if (!f) return null;
      sound.play('whoosh', .5 + f.power * .5); shown = f.power; const c = thrown(f.power, at.d, reach, (k, d) => says(point(at.a + k, d)).bad, Math.random); return { ...c, bearing: at.a + c.turn, word: says(point(at.a + c.turn, c.d)).text };
    },
    point: () => point(at.a, at.d),
    // the line is out: no ring or circles. o: { x, z, warm: 0..1, a, near: how much closer you look (eye.js) } where the lure or fish is, or null
    out(dt, t, o) {
      if (shown !== null) { panel.ui.power(shown); shown = null; } ring.visible = false; cues(null, null, you, dt, t); mark.visible = !!o; if (!o) return; const d = Math.hypot(o.x - you.x, o.z - you.z), u = mark.material.uniforms;
      mark.position.set(o.x, o.y ?? y, o.z); mark.scale.setScalar((.35 + d * .028) * Math.max(.45, o.near || 1)); u.t.value = t; u.a.value = o.a ?? .8; if (o.fish) u.col.value.fromArray(FISH); else u.col.value.set(0xffffff).lerp(warm, o.warm || 0);
    },
    feet,
  };
}
