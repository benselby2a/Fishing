// Falling rain: thin streaks round you, blown a little sideways. One draw call, worked out on the graphics chip, like the snow (snowfall.js), which also draws the pale veils of it far off.
import * as THREE from '../lib/three.module.min.js';
import { air, AIR, shared } from './air.js';
import { mulberry } from './strait.js';
const MOST = 5000;

export function createRainfall(scene) {
  const r = mulberry(78), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('seed', new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4).map(() => r()), 4));
  const u = { uTime: shared.uTime, uSun: shared.uSun, uRain: { value: 0 }, uPx: { value: .002 }, uAhead: { value: new THREE.Vector3() }, ...air };
  // each falls round and round in a box carried along in front of you: most in a small box, the rest in a large one behind it
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u,
    vertexShader: `attribute vec4 seed; uniform float uTime, uRain, uPx; uniform vec3 uAhead, uSun; varying float side; varying vec4 col; ${AIR}
      void main() { float wide = step(.45, fract(seed.w * 31.7)); vec3 B = mix(vec3(9., 7., 9.), vec3(34., 14., 34.), wide), mid = uAhead + (uAhead - cameraPosition) * wide * 2.; mid.y = uAhead.y + wide * 3.;
        vec3 v = vec3(1.1 + .5 * sin(uTime * .23), -7.5 - 2. * seed.w, .5), p = mod(seed.xyz * B + v * uTime - mid, B) - B * .5, at = p + mid; float D = distance(at, cameraPosition), size = .0021, w = max(size, uPx * D * .55);
        vec3 e = abs(p) / (B * .5), look = normalize(at - cameraPosition), along = normalize(v), out1 = normalize(cross(along, look)); float edge = 1. - smoothstep(.7, 1., max(e.x, max(e.y, e.z)));
        vec3 light = skyBase(normalize(vec3(look.x, .45, look.z)), uSun);                 // each holds a little of the sky behind you
        col = vec4(light * 1.4, edge * min(1., size / w * 2.2) * smoothstep(.7, 2., D) * smoothstep(.0, .25, at.y) * step(fract(seed.w * 7.13), uRain) * .62);
        side = position.x; vec3 P = at + out1 * position.x * w - along * position.y * (.20 + .20 * seed.w) * (1. + wide * .8); gl_Position = col.a > .004 ? projectionMatrix * viewMatrix * vec4(P, 1.) : vec4(2., 2., 2., 1.); }`,
    fragmentShader: `varying float side; varying vec4 col; void main() { gl_FragColor = vec4(col.rgb, col.a * (1. - side * side));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  m.frustumCulled = false; m.renderOrder = 15; m.layers.set(1); m.visible = false; scene.add(m); const ahead = new THREE.Vector3();
  return {
    weather(now) { u.uRain.value = now.rain; m.visible = now.rain > .02; },
    quality(n) { g.instanceCount = [2400, 3600, MOST][n]; },
    update(dt, t, camera) { if (!m.visible) return; camera.getWorldDirection(ahead); u.uAhead.value.setFromMatrixPosition(camera.matrixWorld).addScaledVector(ahead, 4.2); u.uPx.value = 2 / (camera.projectionMatrix.elements[5] * Math.max(innerHeight, 1)); },
  };
}
