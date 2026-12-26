// The camera over a fish on the measuring mat, and the picture taken of it. For the Strait (view.js) and the other places (places/haul.js).
import * as THREE from '../lib/three.module.min.js';
import { clamp, lerp, smooth, wrap } from './strait.js';
const tmp = new THREE.Vector3();
// moves the camera over the mat. at: the middle of the fish; yaw: which way up the mat you look; big: worth a longer look; t: seconds since it was laid there; pose: 0 to 1, how far the camera has come
export function overMat(camera, { at, yaw, len, big, t }, aspect, pose) {
  const seen = .8 * (len / .8) ** .62;       // it comes in for a small one, but not all the way: a big fish should look it
  // fit the fish across the frame, leaving room for the card: below it on a tall screen, to its right on a wide one
  const tall = aspect < .9, half = Math.tan(camera.fov * Math.PI / 360), across = tall ? 2 * half : 2 * half * aspect;
  const h = clamp(seen * (tall ? 2.5 : 1.95) / across, .6, tall ? 2.5 : 1.7), back = h * (tall ? .12 : .3);
  const cx = Math.cos(yaw), sx = -Math.sin(yaw), bx = Math.sin(yaw), bz = Math.cos(yaw), along = tall ? 0 : h * half * aspect * .36;
  const shift = tall ? h * half * .52 : 0;          // sideways along the mat, which is down the screen once the camera is rolled
  // first close along its flank from the head, slowly for a big one, then back to see it whole
  const long = big ? 3 : 1.1, near = 1 - smooth(long * .62, long, t), run = lerp(-.3, big ? .16 : -.2, smooth(0, long * .85, t)) * len;
  const H = lerp(h, clamp(len * .62, .3, .55), near), B = lerp(back, H * .55, near), A = lerp(along + shift, run, near);
  tmp.set(at.x + bx * B + cx * A, at.y + H, at.z + bz * B + sx * A);
  camera.position.lerp(tmp, pose);
  camera.rotation.set(lerp(camera.rotation.x, -Math.atan2(H, B), pose), camera.rotation.y + wrap(yaw - camera.rotation.y) * pose, tall ? pose * Math.PI / 2 : 0, 'YXZ');
}
// a picture of it, whole, by a camera of its own: the fish runs down it in the upper part, with room for words below. tackle: hidden meanwhile
const lens = new THREE.PerspectiveCamera(40, .8, .02, 60);
export function photograph(renderer, scene, camera, { at, yaw, len }, w, h, tackle, back = true) {
  const half = Math.tan(20 * Math.PI / 180), H = clamp(len * 1.85, .7, 2.2) / (2 * half), cx = Math.cos(yaw), sx = -Math.sin(yaw), A = H * half * .24; camera.parent?.add(lens);
  lens.aspect = w / h; lens.updateProjectionMatrix(); lens.position.set(at.x + cx * A, at.y + H, at.z + sx * A); lens.rotation.set(-Math.PI / 2, yaw, Math.PI / 2, 'YXZ'); lens.layers.mask = camera.layers.mask; lens.updateWorldMatrix(true, false);
  const size = renderer.getSize(new THREE.Vector2()), ratio = renderer.getPixelRatio(), out = document.createElement('canvas'); out.width = w; out.height = h; tackle.setVisible(false);
  const light = renderer.toneMappingExposure; renderer.toneMappingExposure *= 1.4;
  try { renderer.setPixelRatio(1); renderer.setSize(w, h, false); renderer.render(scene, lens); out.getContext('2d').drawImage(renderer.domElement, 0, 0); }
  finally { renderer.toneMappingExposure = light; tackle.setVisible(back); renderer.setPixelRatio(ratio); renderer.setSize(size.x, size.y, false); renderer.render(scene, camera); lens.removeFromParent(); }
  return out;
}
