// The hidden page for the places being built. For now: look about. ?place=martins|broads|falmouth, &time=dawn|midday|evening, &sky=
import * as THREE from '../lib/three.module.min.js';
import { createStage } from './stage.js';
import { buildMartins } from './martinsview.js';
import { buildBroads } from './broadsview.js';
import { buildFalmouth } from './falmouthview.js';
import { buildChesil } from './chesilview.js';
import * as chesil from './chesilview.js';
import * as martins from './martins.js';
import * as broads from './broads.js';
import * as falmouth from './falmouth.js';
const ALL = { martins: [martins, buildMartins], broads: [broads, buildBroads], falmouth: [falmouth, buildFalmouth], chesil: [chesil, buildChesil] };
const q = new URLSearchParams(location.search), place = q.get('place'), [R, build] = ALL[place] || ALL.martins, renderer = new THREE.WebGLRenderer({ canvas: document.querySelector('#view'), antialias: true }), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, .05, 9900);
renderer.setPixelRatio(1); renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 66 : 54;
const stage = createStage({ renderer, scene, camera, quality: +(q.get('q') ?? 1), build, far: 9900 }); stage.setTime(q.get('time') || 'dawn', q.get('sky') || 'fair');
Object.assign(window, { stage, camera, scene, renderer, THREE }); const Y = R.YOU, boat = stage.place.boat;
// at: where the eye is instead, on the boat
window.look = (yaw = 0, pitch = -.12, t = 3, at) => { if (boat && !boat.children.includes(camera)) boat.add(camera); camera.position.set(...(at || [Y.x, (R.DECK ?? R.ground?.(Y.x, Y.z)) + R.EYE, Y.z])); camera.rotation.set(pitch, Y.yaw + yaw, 0, 'YXZ'); for (let i = 0; i < 3; i++) stage.update(.016, t + i * .016); camera.updateWorldMatrix(true, true); renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera); };
look(); window.ready = true;
// to see the fish by themselves: one of each kind held up in front of you
window.fishes = async (names, d = 1, yaw = 0, pitch = -.05) => { const { createFish } = await import('./fishes.js'); look(yaw, pitch, 3); const p = camera.getWorldPosition(new THREE.Vector3()), qn = camera.getWorldQuaternion(new THREE.Quaternion()); names.forEach((n, i) => { const f = createFish(n, .8, i + 1); f.group.position.set(0, .25 - i * .27, -d).applyQuaternion(qn).add(p); f.group.quaternion.copy(qn); scene.add(f.group); f.update(.1); }); renderer.render(scene, camera); };
