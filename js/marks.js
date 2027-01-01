// What is drawn flat on the water: the ring you aim with, and the faint circle over the lure or a hooked fish, which spreads and fades, warmer as a fish takes interest.
import * as THREE from '../lib/three.module.min.js';
// y: how far over the water they lie; through: seen even behind a wave, where there is a swell
// lying on the water. through: shown as if it were a little nearer, so that a swell doesn't hide it, but anything standing in front does
export const NEARER = through => `varying vec2 p; void main() { p = position.xz; vec4 v = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * v; ${through ? 'vec4 n = projectionMatrix * vec4(v.xyz * .86, 1.); gl_Position.z = n.z / n.w * gl_Position.w;' : ''} }`;
export const FISH = [1, .80, .10];       // the ring over a hooked fish: yellow, as it is to look on the screen. Over a lure it is white, and warms as they take an interest
export function createMarks(scene, y = .06, through = false) {
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, uniforms: { col: { value: new THREE.Color() }, t: { value: 0 } },
    vertexShader: 'varying vec2 p; void main(){ p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 p; uniform vec3 col; uniform float t; void main(){ float r = length(p), w = fwidth(r) * 1.3;
      float a = (1. - smoothstep(.0, w, abs(r - .8) - .035)) * .95 + (1. - smoothstep(0., w, r - .09)) + .13 * step(r, .8);
      float tick = min(abs(p.x), abs(p.y)); a += (1. - smoothstep(0., w, tick - .025)) * step(.5, r) * step(r, .98);
      float q = fract(t * .5); a += .35 * (1. - q) * (1. - smoothstep(0., w, abs(r - .8 * q) - .015));
      gl_FragColor = vec4(col, min(a, 1.)); }` }));
  ring.position.y = y; ring.renderOrder = 20; ring.layers.set(1); scene.add(ring);
  const mark = new THREE.Mesh(ring.geometry, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { col: { value: new THREE.Color() }, t: { value: 0 }, a: { value: 1 } }, vertexShader: NEARER(through),
    fragmentShader: `varying vec2 p; uniform vec3 col; uniform float t, a; void main() { float r = length(p), w = fwidth(r) * 1.4, k = fract(t * .55);
      float on = (1. - smoothstep(0., w, abs(r - .42) - .03)) * .8 + (1. - smoothstep(0., w, abs(r - .42 - .55 * k) - .012)) * .7 * (1. - k) + (1. - smoothstep(0., w, r - .07)) * .9; gl_FragColor = vec4(col, min(on, 1.) * a); }` }));
  mark.position.y = y - .01; mark.renderOrder = 19; mark.layers.set(1); mark.visible = false; scene.add(mark);
  ring.visible = false; return { ring, mark };
}
