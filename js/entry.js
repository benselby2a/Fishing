// Where the line goes into the water: fine rings spreading from it, a small wake behind it as it is drawn along, and flecks of white and a drop or two when a fish is pulling.
import * as THREE from '../lib/three.module.min.js';
import { shared } from './murk.js';
import { clamp } from './strait.js';
const OUT = .3, NEAR = 1.2;          // no higher than this over the water and it counts as in it; closer to your feet than this there is nothing to see
// y: how far over the water it lies; through: seen even behind a wave, where there is a swell; drip: spray's, if there is one
export function createEntry(scene, { y = .03, through = false, drip } = {}) {
  const U = { t: { value: 0 }, go: { value: 0 }, pull: { value: 0 }, a: { value: 0 }, way: { value: new THREE.Vector2(1, 0) }, uSunCol: shared.uSunCol };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: !through, uniforms: U, vertexShader: 'varying vec2 p; void main() { p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 p; uniform float t, go, pull, a; uniform vec2 way; uniform vec3 uSunCol;
      float hash(vec2 q) { return fract(sin(dot(q, vec2(41.3, 289.1))) * 43758.5); }
      void main() { float r = length(p), back = -dot(p, way), side = abs(p.x * way.y - p.y * way.x), edge = 1. - smoothstep(.55, 1., r);
        // rings: a lit side and a dark one to each, closer and quicker the harder it is pulled
        float wave = sin(r * mix(30., 40., pull) - t * mix(5., 11., max(go, pull))), rings = wave * exp(-r * mix(4.6, 3.2, max(go, pull))) * smoothstep(.02, .07, r);
        // the wake: two arms behind it, and broken water between them
        float arm = exp(-pow((side - back * .34) / (.018 + .05 * max(back, 0.)), 2.)) * smoothstep(0., .08, back) * (1. - smoothstep(.35, .95, back)) * go;
        vec2 cell = floor((p + way * t * .5) * 26.); float fleck = step(.86, hash(cell)) * step(side, .05 + max(back, 0.) * .30) * smoothstep(-.12, .02, back) * (1. - smoothstep(.1, .55, back)) * max(go * .5, pull);
        float hole = 1. - smoothstep(.015, .04, r), lip = exp(-pow((r - .05) / .02, 2.)), light = max(rings, 0.) * .75 + arm * .7 + fleck * .6 + lip * .75, dark = max(-rings, 0.) * .55 + hole * .6;
        float on = clamp(light + dark, 0., 1.); gl_FragColor = vec4(mix(vec3(.02, .06, .07), vec3(.84, .92, .95) * min(1., .45 + .6 * dot(uSunCol, vec3(.333))), light / max(light + dark, .001)), on * edge * a * .6); }` }));
  m.renderOrder = 18; m.layers.set(1); m.visible = false; scene.add(m); const was = new THREE.Vector2(), at = new THREE.Vector3(); let seen = false, wait = 0;
  // tip, end: of the line. eye: where you look from. pull: 0..1, how hard a fish is pulling. on: false while the line is out of the water
  return function entry(dt, tip, end, eye, pull = 0, on = true) {
    on &&= end.y < OUT && tip.y > OUT; const k = Math.min(1, dt * 5); U.a.value += ((on ? 1 : 0) - U.a.value) * Math.min(1, dt * (on ? 4 : 12)); if (!on) { seen = false; m.visible = U.a.value > .03; return; }
    // drawn on below the surface, it goes in where it crosses it
    at.copy(end); const top = through ? y * .7 : 0; if (end.y < top) at.lerp(tip, clamp((top - end.y) / (tip.y - end.y))); if (!seen) { was.set(at.x, at.z); seen = true; U.go.value = 0; }
    const dx = at.x - was.x, dz = at.z - was.y, v = Math.hypot(dx, dz) / Math.max(dt, .001); was.set(at.x, at.z); if (v > .08) { const w = U.way.value; w.x += (dx / dt / v - w.x) * k; w.y += (dz / dt / v - w.y) * k; if (w.length() > .01) w.normalize(); else w.set(1, 0); }
    U.go.value += (clamp(v / 1.1) - U.go.value) * k; U.pull.value += (clamp(pull) - U.pull.value) * k; U.t.value += dt; const d = Math.hypot(at.x - eye.x, at.z - eye.z);
    m.visible = d > NEAR; m.position.set(at.x, y, at.z); m.scale.setScalar(.6 + d * .048); if (pull > .4 && (wait -= dt) < 0) { wait = .25 + .5 * Math.random(); drip?.(at.x, .1 + y, at.z, 1, .15); }
  };
}
