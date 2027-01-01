// node tests/eye.test.mjs : the camera and the twitch every place shares: you turn to the lure, closer in when it is far off, steady while you wind, with it above the rod's tip
import assert from 'node:assert/strict'; import fs from 'node:fs'; import { PULL, createEye, createTwitch } from '../js/eye.js'; import { createLoop, createDetail } from '../js/loop.js';
for (const [w, h] of [[390, 844], [844, 390]]) {
  const e = createEye(); e.shape(w, h); e.face(Math.PI); const s = { x: 0, z: 0, high: 2.6, home: Math.PI, mode: 'retrieve', zoom: 1, most: 1.35, follow: { x: 2, y: 0, z: 24 } }; let was = e.yaw, most = 0;
  for (let t = 0; t < 4; t += 1 / 60) { s.follow.x = 2 + Math.sin(t * 9) * .25; e.update(1 / 60, t, s); if (t > 2) most = Math.max(most, Math.abs(e.yaw - was)); was = e.yaw; }
  assert(Math.abs(Math.atan2(-Math.sin(e.yaw) * 24 - 2, 24)) < .15, `looks at the lure: ${e.yaw}`); assert(e.fov < e.base * .6, `closer in: ${e.fov}`); assert(most < .0006, `steady while winding: ${most}`);
  const up = (-Math.atan2(2.6, 24) - e.pitch) / (e.fov * Math.PI / 360); assert(up > .05 && up < .4, `above the middle: ${up}`);
  s.follow = { x: 30, y: 0, z: -5 }; for (let t = 0; t < 4; t += 1 / 60) e.update(1 / 60, t, s); assert(Math.abs(e.yaw - Math.PI) < 1.4, 'never looks behind you'); s.follow = null; for (let t = 0; t < 4; t += 1 / 60) e.update(1 / 60, t, s); assert(Math.abs(e.fov - e.base) < 1);
}
{ const tw = createTwitch(); tw.jerk(-1); let at = null; for (let i = 0; i < 60; i++) { const g = tw.step(1 / 60); if (g) { assert(at === null && g === -1); at = i / 60; } } assert(Math.abs(at - PULL) < .03 && tw.hard === 0, `the lure moves after the rod: ${at}`); }
// a slow phone: fewer pixels first, then less detail, and nothing at all if it keeps up
{ const was = globalThis.devicePixelRatio; Object.assign(globalThis, { devicePixelRatio: 2, document: { hidden: false } }); const d = createDetail({ low: false, touch: true, set() {}, size() {} }); for (let i = 0; i < 900; i++) d.judge(16); assert.deepEqual([d.ratio, d.quality], [2, 1]); for (let i = 0; i < 130; i++) d.judge(40); assert.deepEqual([d.ratio, d.quality], [1.65, 1]); for (let i = 0; i < 900; i++) d.judge(40); assert.deepEqual([d.ratio, d.quality], [1, 0]); globalThis.devicePixelRatio = was; }
// one loop, one camera: no place has its own
for (const f of ['js/main.js', 'places/play.js']) assert(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').includes('createLoop('), `${f} uses js/loop.js`);
console.log('ok eye');
