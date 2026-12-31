// What every new place stands on: sky, sun, haze, sea, spray and falling snow, all from the live game. A place's own view adds its parts.
// tick: called with how much is made so far, 0..1, and waited for, so that the loading screen moves
// build(stage) -> { sea: options for createSea, light: { at: [x, z], wide, tall } , update(dt, t, camera), set(look, time) }
import * as THREE from '../lib/three.module.min.js';
import { air, bakeAgain, dress, shared } from '../js/air.js';
import { createSky } from '../js/sky.js';
import { createSpray } from '../js/spray.js';
import { createSnowfall } from '../js/snowfall.js';
import { createRainfall } from '../js/rainfall.js';
import { drift } from '../js/weather.js';
import { createSea } from './sea.js';

export async function createStage({ renderer, scene, camera, quality = 1, tick = async () => {}, build, far = 9000 }) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  camera.far = far; camera.layers.enable(1); camera.updateProjectionMatrix(); scene.fog = new THREE.FogExp2(0xffffff, .001);
  const sun = new THREE.DirectionalLight(0xffffff, 3), sky = createSky(renderer, scene), hemi = new THREE.HemisphereLight(); scene.add(sun, sun.target, hemi);
  // the deep, wherever a place has made no bed
  const deep = new THREE.Mesh(new THREE.PlaneGeometry(18000, 18000, 60, 60).rotateX(-Math.PI / 2).translate(0, -13, 0), dress(new THREE.MeshBasicMaterial({ color: 0 }))); deep.frustumCulled = false; deep.layers.set(1); scene.add(deep);
  await tick(.1); const place = await build({ renderer, scene, camera, quality, sky, tick: part => tick(.1 + .7 * part) }); await tick(.8); const L = place.light, snow = createSnowfall(scene, sky.noise), rain = createRainfall(scene);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = L.wide > 40 ? .12 : .03; Object.assign(sun.shadow.camera, { left: -L.wide, right: L.wide, top: L.tall, bottom: -L.tall, near: 5, far: 420 });
  await tick(.86); const sea = createSea(renderer, scene, sky, place.sea), spray = createSpray(scene, sea.foam); let look, time, weather, age = 0, q = quality; const now = {};
  const api = { sun, sea, spray, place, get look() { return look; },
    setTime(t, w = 'fair', at = .25) {
      time = t; weather = w; age = 0; look = sky.set(t, q, w); if (place.look) Object.assign(look, place.look(t, w, look)); shared.uMurk.value.copy(look.murk); air.uHaze.value = look.haze; air.uMist.value.set(look.mist[0], look.mist[1], 0, look.mist[2]);
      drift(look, w, 0, at, now); sea.set({ ...look, rain: now.rain, calm: now.calm }); snow.set?.({ ...look, snows: look.snow > 0, rains: look.rain > 0 }); renderer.toneMappingExposure = look.exposure; sun.color.copy(look.sunCol); sun.intensity = look.power * now.sun; hemi.color.copy(look.hemi[0]); hemi.groundColor.copy(look.hemi[1]); hemi.intensity = look.hemiPower;
      sun.target.position.set(L.at[0], 0, L.at[1]); sun.position.copy(sun.target.position).addScaledVector(look.sun, 210); sun.target.updateMatrixWorld(); sun.updateMatrixWorld(); scene.fog.color.copy(look.hor).lerp(look.mid, .3); scene.fog.density = Math.sqrt(look.haze) * .08; place.set?.(look, t, w); renderer.shadowMap.needsUpdate = true;
    },
    // everything painted beforehand, painted again (js/revive.js)
    repaint() { bakeAgain(renderer); sky.forget(); const a = age; api.setTime(time, weather); age = a; }, get lost() { return sky.lost; },
    setQuality(n) { q = n; sea.quality(n); place.quality?.(n); snow.quality?.(n); rain.quality(n); }, refreshShadows() { renderer.shadowMap.needsUpdate = true; },
    splash(x, z, k = .5, way) { sea.ripple(x, z, .5 + k * .5); spray.splash(x, z, k, way); }, ripple: sea.ripple, drip: spray.drip,
    update(dt, t) { shared.uTime.value = t; drift(look, weather, age += dt, .25, now); air.uMist.value.z += dt * .035; sea.weather(now.rain, now.calm); snow.weather?.(now); snow.update?.(dt, t, camera); rain.weather(now); rain.update(dt, t, camera); place.update?.(dt, t, camera); spray.update(); if (place.at) { const p = place.at; sea.mesh.position.set(p.x, 0, p.y); sun.target.position.set(p.x, 0, p.y); sun.position.copy(sun.target.position).addScaledVector(look.sun, 210); sun.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; } sea.update(camera); } };
  await tick(.95); api.setQuality(q); return api;
}
