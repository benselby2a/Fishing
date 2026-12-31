// Gets everything ready to be drawn, behind the loading screen, a little at a time so that the bar keeps moving: each surface's shaders, then each thing drawn once
// into a few pixels (which sends its shape and its pictures to the graphics chip), then the shadows. Left to the first frame, all that would be one long wait.
import * as THREE from '../lib/three.module.min.js';

const pause = ms => new Promise(done => setTimeout(done, ms));
// waits until the graphics chip has done what it has been asked, without holding up the page
export async function settled(gl, most = 4000) {
  const f = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); if (!f) return; gl.flush();
  for (const end = performance.now() + most; performance.now() < end && !gl.isContextLost(); await pause(4)) if (gl.clientWaitSync(f, 0, 0) !== gl.TIMEOUT_EXPIRED) break;
  gl.deleteSync(f);
}
const SHADERS = .55, DRAWN = .92;      // how much of the whole is done after each part
// tick(0..1): shows how far it has got, and waits for that to be drawn. Whatever goes wrong here, the game still starts: it would only be slower to
export async function warmUp({ renderer, scene, camera, tick }) {
  const gl = renderer.getContext(), things = [], seen = new Map(), stale = renderer.shadowMap.needsUpdate, clip = renderer.getScissorTest(), box = renderer.getScissor(new THREE.Vector4()), before = renderer.getRenderTarget();
  const solid = o => (o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material && o.layers.test(camera.layers); scene.traverseVisible(o => { if (solid(o)) things.push({ o, mask: o.layers.mask, cull: o.frustumCulled }); });
  let since = performance.now(); const due = () => performance.now() - since > 70, show = async k => { await settled(gl); await tick(k); since = performance.now(); };
  const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });       // what the water reflects is drawn into a picture, which takes shaders of its own
  try {
    scene.traverse(o => { if (solid(o)) for (const m of [].concat(o.material)) if (!seen.has(m)) seen.set(m, o); });       // what is out of sight for now too
    const jobs = [...seen.values()].flatMap(o => o.layers.mask & 1 ? [[o, null], [o, target]] : [[o, null]]);
    for (const [i, [o, into]] of jobs.entries()) { renderer.setRenderTarget(into); renderer.compile(o, camera, scene); if (due()) { renderer.setRenderTarget(before); await show(SHADERS * .3 * i / jobs.length); } }
    renderer.setRenderTarget(before); const all = renderer.info.programs, left = () => all.filter(p => !p.isReady()).length, n = left() || 1;
    for (let k = 1, end = performance.now() + 20e3; k && performance.now() < end && !gl.isContextLost(); ) { k = left(); await tick(SHADERS * (.3 + .7 * (1 - Math.min(1, k / n)))); }
    // now each of them, with all the others out of sight
    renderer.shadowMap.needsUpdate = false; renderer.setScissorTest(true); renderer.setScissor(0, 0, 2, 2); for (const t of things) { t.o.layers.mask = 0; t.o.frustumCulled = false; }
    since = performance.now(); for (const [i, t] of things.entries()) { t.o.layers.mask = t.mask; renderer.render(scene, camera); t.o.layers.mask = 0; if (due() || i % 5 === 4) await settled(gl); if (due()) await show(SHADERS + (DRAWN - SHADERS) * i / things.length); }
    for (const t of things) { t.o.layers.mask = t.mask; t.o.frustumCulled = t.cull; }
    await show(DRAWN); renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera); await settled(gl);
  } catch (e) { console.warn('warming up:', e.message); }
  for (const t of things) { t.o.layers.mask = t.mask; t.o.frustumCulled = t.cull; }
  renderer.setRenderTarget(before); renderer.setScissor(box); renderer.setScissorTest(clip); renderer.shadowMap.needsUpdate ||= stale; target.dispose();
}
