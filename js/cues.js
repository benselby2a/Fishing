// Good places to aim for, before a cast: soft green patches on the water, each with a ring that opens out of it and an arrow
// floating over it, as a far one is seen nearly edge on. One out of view has its arrow at the edge of the screen, pointing the way to turn.
import * as THREE from '../lib/three.module.min.js';
import { wrap } from './strait.js';

function arrow() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round';
  for (const [w, col] of [[17, 'rgba(6,22,28,.55)'], [9, '#a4f5b3']]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(14, 24); g.lineTo(32, 42); g.lineTo(50, 24); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function createCues(scene) {
  const map = arrow();
  const flat = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), cues = [0, 1, 2].map(i => {
    const m = new THREE.Mesh(flat, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, a: { value: 0 } },
      vertexShader: 'varying vec2 p; void main() { p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 p; uniform float t, a; void main() { float r = length(p), w = fwidth(r) * 1.3, k = fract(t * .4 + ${(i / 3).toFixed(2)});
        float on = .34 * (1. - smoothstep(.1, .8, r)) + .95 * (1. - smoothstep(0., w, abs(r - .8) - .022)) + .7 * (1. - k) * (1. - smoothstep(0., w, abs(r - .8 * k) - .02));
        gl_FragColor = vec4(.56, .93, .63, min(on, 1.) * a); }` }));
    m.position.y = .055; m.renderOrder = 18; m.layers.set(1); m.visible = false; scene.add(m);
    const s = m.userData.arrow = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false, toneMapped: false, fog: false })); s.scale.setScalar(.055); s.renderOrder = 21; s.layers.set(1); s.visible = false; scene.add(s); return m;
  });
  // spots: [{ x, z }] or null; me: where you stand; on: the one the ring is over, which steps back so that the ring can be seen
  // cam: its yaw, and half: how far the view reaches to either side, in radians
  return (spots, on, me, dt, t, cam, half) => { const told = {}; cues.forEach((m, i) => {
    const s = spots?.[i], a = m.material.uniforms.a; if (s) { m.position.x = s.x; m.position.z = s.z; m.scale.setScalar(.8 + Math.hypot(s.x - me.x, s.z - me.z) * .034); }
    a.value += ((s ? (s === on ? .3 : .9) : 0) - a.value) * (1 - Math.exp(-dt * 6)); m.visible = a.value > .01; m.material.uniforms.t.value = t;
    const up = m.userData.arrow, dx = m.position.x - me.x, dz = m.position.z - me.z, far = Math.hypot(dx, dz), turn = wrap(Math.atan2(-dx, -dz) - cam), side = Math.abs(turn) > half * .96 ? Math.sign(turn) : 0, sway = Math.sin(t * 4 + i);
    up.visible = m.visible && s !== on && !(side && told[side]); up.material.opacity = a.value; told[side] = true; up.material.rotation = side ? -side * Math.PI / 2 : 0;       // the picture points down
    if (side) { const y = cam + side * half * (.83 + .03 * sway); up.position.set(me.x - Math.sin(y) * 10, .5, me.z - Math.cos(y) * 10); } else up.position.set(m.position.x, far * (.045 + .008 * sway), m.position.z);
  }); };
}
