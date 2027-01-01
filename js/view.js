// The camera, and the things that move: lure, ring, line, the fish you can see in the water and the one on the mat.
import { createEye, createRod } from './eye.js';
import * as THREE from '../lib/three.module.min.js';
import { LEDGE_Y, EYE, TIP, clamp, lerp, smooth, wrap } from './strait.js';
import { LEAP, clear } from './fight.js';
import { createBass, prepareBass } from './bassmodel.js';
import { createCues } from './cues.js'; import { FISH, createMarks } from './marks.js'; import { createEntry } from './entry.js'; import { wear } from './hat.js'; import { lineTo } from './lip.js'; import { createEnd, createSwimmer, shownAt, tugOf } from './swimming.js'; import { overMat, photograph } from './matcam.js';
import { createLure } from './lures.js';
import { createLedge } from './ledge.js';
import { createTackle } from './tackle.js';
import { tall } from './screen.js';
import { heightAt, survey } from './drape.js';

const FAR = 45;      // fish are drawn within this many metres
export function createView({ scene, camera }) {
  const ledge = createLedge(), tackle = createTackle({ scene, camera });
  scene.add(ledge.group); ledge.group.traverse(m => m.layers.enable(1));
  const me = { x: 0, z: 0, yaw: 0 }, cam = createEye(), hands = createRod();
  const lures = {}, bass = new Map(), target = new THREE.Vector3(), end = new THREE.Vector3(), tmp = new THREE.Vector3(), swayAt = new THREE.Vector3(), runs = createEnd();
  let lure = null, matFish = null, pose = 0, crouch = 0, knelt = false;
  const tint = new THREE.Color(0xffa63d), low = new THREE.Vector3(), gone = new THREE.Vector3();

  const { ring, mark } = createMarks(scene), cues = createCues(scene), entry = createEntry(scene);
  function setLure(id) {
    if (lure) lure.group.visible = false;
    lure = lures[id] ||= (() => { const l = createLure(id); scene.add(l.group); return l; })(); lure.group.visible = true;
  }
  function resize(w, h) {
    cam.shape(w, h); camera.aspect = cam.aspect; camera.updateProjectionMatrix();
  }
  function stand(spot) {
    Object.assign(me, { x: spot.x, z: spot.z, yaw: spot.yaw }); cam.face(spot.yaw);
    ledge.group.position.set(spot.x, LEDGE_Y, spot.z); ledge.group.rotation.y = spot.yaw; ledge.group.updateMatrixWorld(true); shade(); survey(scene, spot.x - Math.sin(spot.yaw) * 14, spot.z - Math.cos(spot.yaw) * 14);
  }
  // the ledge is left out of the reflection (layer 1), but has to be in it for the moment when the shadows are drawn
  let shading = 0;
  function shade() { shading = 4; ledge.group.traverse(m => m.layers.enable(0)); }
  // the water under the rod tip
  function from(lean = 0) { const y = cam.yaw - lean * .35; return { x: me.x - Math.sin(y) * TIP, z: me.z - Math.cos(y) * TIP }; }

  // out of the water when it thrashes: it drives up, clears the surface in an arc under its own weight, goes back in nose first and rolls about.
  // Some come right out, some only half. The rules only know that it is at the top
  const flat = { y: 0, pitch: 0, roll: 0, out: false }, ease = q => q * q * (3 - 2 * q);
  // a fish that breaks the surface is seen to: its head and back come over and go down again. broke(x, z, back): as it comes out, and as it goes in
  const rolls = new Map(), ROLL = { rise: .3, over: .62, sink: .5 };
  function surface(f, broke) { if (!rolls.has(f)) rolls.set(f, { t: 0, odd: Math.random(), broke, stage: 0, y: Math.min(f.y, .7) }); }
  function rolling(dt) {
    for (const [f, r] of rolls) { r.t += dt; const stage = r.t < ROLL.rise ? 0 : r.t < ROLL.rise + ROLL.over ? 1 : 2; if (stage > r.stage) { r.stage = stage; const n = f.len * (stage === 1 ? .4 : -.1); r.broke?.(f.x + Math.cos(f.h) * n, f.z + Math.sin(f.h) * n, stage === 2); } if (r.t > ROLL.rise + ROLL.over + ROLL.sink) rolls.delete(f); }
  }
  function leap(f, F, y = f.y) {
    flat.y = -y; flat.pitch = flat.roll = 0; flat.out = false;
    const R = rolls.get(f);
    if (R && !(F?.fish === f && F.mood === 'thrash')) {
      const a = R.t - ROLL.rise, b = a - ROLL.over, high = .04 + f.len * (.05 + .10 * R.odd), up = .45 + .2 * R.odd, deep = -Math.max(.25, R.y);
      if (a < 0) { const q = ease(clamp(R.t / ROLL.rise)); flat.y = lerp(deep, -.03, q); flat.pitch = up * q; }
      else if (b < 0) { const q = a / ROLL.over; flat.out = true; flat.y = -.03 + high * 4 * q * (1 - q); flat.pitch = lerp(up, -up, ease(q)); }
      else { const q = ease(clamp(b / ROLL.sink)); flat.y = lerp(-.03, -Math.max(.12, y), q); flat.pitch = lerp(-up, 0, q); }
      flat.roll = .3 * Math.sin(R.t * 3 + R.odd * 6); return flat;
    }
    if (F?.fish !== f || F.mood !== 'thrash') return flat;
    const t = F.toss - F.left, { rise, fly, sink } = LEAP, odd = (F.toss * 7.3) % 1, high = (.10 + f.len * .42) * (.45 + .75 * odd), up = .5 + .35 * odd, a = t - rise, b = a - fly;
    const shake = smooth(0, .3, t) * (1 - smooth(rise + fly, rise + fly + sink * 1.6, t));        // the head goes from side to side two or three times, no more
    if (a < 0) { const q = ease(clamp(t / rise)); flat.y = lerp(-y, -.05, q * q) - .18 * Math.sin(Math.PI * q); flat.pitch = up * q; }
    else if (b < 0) { const q = a / fly; flat.out = true; flat.y = -.05 + high * 4 * q * (1 - q); flat.pitch = lerp(up, -up * .95, ease(q)); }
    else { const q = clamp(b / sink), s = ease(q); flat.y = lerp(-.05, -y - .06, s) - .16 * Math.sin(Math.PI * q); flat.pitch = lerp(-up * .95, .08, s) + .05 * Math.sin(t * 5) * s; }
    flat.roll = Math.sin(t * 9.5 + odd * 6) * .26 * shake + .16 * Math.sin(t * 4.2) * smooth(0, sink, b);
    return flat;
  }
  const onLine = (f, water) => { const F = water.fight; return f.state === 'landed' ? { from: from(), go: 0 } : F?.fish === f && !F.result ? { from: F.from, go: F.mood === 'thrash' ? .2 : F.stamina, room: (x, z) => clear(x, z, .9, .9) ? 2 : clear(x, z, .5, .5) ? 1 : .2 } : null; };
  function showFish(water, dt, t) {
    for (const f of water.fish) {
      let b = bass.get(f.id);
      const near = f !== matFish?.fish && (f.y < 1.9 || rolls.has(f)) && Math.hypot(f.x - me.x, f.z - me.z) < FAR;
      if (!near) { if (b) { b.group.visible = false; if (f.state === 'hooked') b.swim.follow(f, dt, t, f.len, onLine(f, water)); } if (worn?.hat && worn.fish === f) unhat(); continue; }
      if (b && b.w !== f.w) { if (worn?.fish === f) unhat(); b.group.removeFromParent(); b.dispose(); b = null; }       // another fish has moved in
      if (!b) { b = createBass(f.w, { id: f.face ?? f.id + (f.changed || 0) * 31, name: f.name }); b.w = f.w; b.swim = createSwimmer(); bass.set(f.id, b); scene.add(b.group); }
      const S = b.swim.follow(f, dt, t, f.len, onLine(f, water)), pulled = f.state === 'hooked'; b.down = pulled ? (b.down ?? S.y) + (shownAt(S.y, S.y, tackle.tip.y, 1.9) - (b.down ?? S.y)) * Math.min(1, dt * 3) : S.y; const up = leap(f, water.fight, b.down);
      b.group.visible = true; b.group.position.set(S.x, up.y, S.z);
      const F = f.state === 'hooked' ? water.fight : null, roll = F ? clamp(1 - F.stamina * 2.5) * (1 + .45 * Math.sin(F.t * 2.3)) : 0;      // beaten, it lies over and rights itself
      b.group.rotation.set(roll + up.roll, -S.h, up.pitch, 'YXZ');
      b.update(dt, { speed: S.speed, turn: S.turn, mouth: f.state === 'hooked' ? .5 : .08, limp: 0, flap: 0 });
      if (worn?.fish === f) { worn.hat ||= wear(b); worn.hat.move(); }
    }
  }
  let worn = null;        // the last one put back swims off in its hat, until it is out of sight
  const unhat = () => { worn?.hat?.off(); worn = null; };
  function putOnMat(fish) {
    unhat();
    const b = createBass(fish.w, { id: fish.face ?? fish.id + (fish.changed || 0) * 31, name: fish.name }); matFish = { fish, b, t: 0, at: ledge.group.localToWorld(ledge.matPos.clone()) };
    const wild = bass.get(fish.id); if (wild) wild.group.visible = false;
    ledge.lay(b); matFish.hat = wear(b); matFish.hat.move(); b.group.getWorldPosition(matFish.at);
  }
  function clearMat() { if (matFish) { ledge.clear(); matFish.hat.off(); worn = { fish: matFish.fish, hat: null }; matFish.b.group.removeFromParent(); matFish.b.dispose(); matFish = null; } }

  // s: { mode, ring {x,z,ok}|null, cues [{x,z}]|null (good places to aim for), on: the one the ring is over, lure {x,y,z,h,speed,action,twitch}|null (y up), follow {x,y,z}|null, zoom, swing, bend, lean, lift, crank, slack }
  function update(dt, t, s, water) {
    if (shading && !--shading) ledge.group.traverse(m => m.layers.disable(0));
    const k = r => 1 - Math.exp(-r * dt);
    cam.update(dt, t, { x: me.x, z: me.z, high: LEDGE_Y + EYE, home: me.yaw, follow: s.follow, mode: s.mode, zoom: s.zoom }); const { aspect } = cam;
    pose += ((matFish ? 1 : 0) - pose) * k(3.2);
    camera.fov = lerp(cam.fov, 50, pose); camera.updateProjectionMatrix();
    const [nod, turn, roll, up] = cam.shakes(t); camera.rotation.set(cam.pitch + nod, cam.yaw + turn, roll, 'YXZ'); camera.position.set(me.x, LEDGE_Y + EYE + up, me.z);
    if (matFish) lookAtMat(dt);
    crouch += ((s.mode === 'release' ? 1 : 0) - crouch) * k(s.mode === 'release' ? 5 : 3.2);
    if (crouch > .01 && !matFish) {                     // down by the water to see it go
      if (s.mode === 'release') { if (!knelt) { knelt = true; const c = Math.sin(me.yaw), e = Math.cos(me.yaw); low.set(s.follow.x + c * 1.15, LEDGE_Y + .75, s.follow.z + e * 1.15); } gone.set(s.follow.x, s.follow.y, s.follow.z); }
      tmp.set(low.x, low.y, low.z); camera.position.lerp(tmp, crouch);
      const dx = gone.x - camera.position.x, dz = gone.z - camera.position.z, d = Math.hypot(dx, dz);
      camera.rotation.x = lerp(camera.rotation.x, -Math.atan2(camera.position.y - gone.y, d) + (aspect < 1 ? .2 : .1), crouch); camera.rotation.y += wrap(Math.atan2(-dx, -dz) - camera.rotation.y) * crouch;
    } else knelt = false;
    if (s.mode !== 'release') knelt = false;
    camera.updateMatrixWorld(true);

    cues(s.cues, s.on, me, dt, t); ring.visible = !!s.ring;
    if (s.ring) {
      ring.position.set(s.ring.x, .06, s.ring.z); const d = Math.hypot(s.ring.x - me.x, s.ring.z - me.z);
      ring.scale.setScalar(.62 + d * .022); ring.rotation.y = cam.yaw; ring.material.uniforms.t.value = t;
      ring.material.uniforms.col.value.set(!s.ring.ok ? 0xff6a4d : s.on ? 0x9ff0ae : 0xffd79a);
    }
    mark.visible = !!s.mark;
    if (s.mark) { const d = Math.hypot(s.mark.x - me.x, s.mark.z - me.z), u = mark.material.uniforms; mark.position.set(s.mark.x, .05, s.mark.z); mark.scale.setScalar((.35 + d * .028) * Math.max(.45, cam.scale(camera.fov))); u.t.value = t; u.a.value = s.mark.a; if (s.mark.fish) u.col.value.fromArray(FISH); else u.col.value.set(0xffffff).lerp(tint, s.mark.warm); }
    // the rod
    const { swing, bend, lean, lift, slack } = hands.settle(dt, s);
    if (water) showFish(water, dt, t); const fish = water?.fight?.fish || water?.bite?.fish || s.fish, model = fish && bass.get(fish.id), seen = model?.group.visible;
    if (seen) lineTo(model, target); else if (fish) { const g = model?.swim.at || fish, up = leap(fish, water?.fight), n = fish.len * .45; target.set(g.x + Math.cos(g.h) * n * Math.cos(up.pitch), Math.max(up.y + Math.sin(up.pitch) * n, -2.5), g.z + Math.sin(g.h) * n * Math.cos(up.pitch)); }
    else if (s.lure) target.set(s.lure.x, s.lure.y, s.lure.z);
    else { // hanging from the tip, swinging a little
      swayAt.lerp(tmp.copy(tackle.tip).add({ x: Math.sin(t * 1.7) * .03, y: -.55, z: Math.cos(t * 1.3) * .03 }), k(9)); target.copy(swayAt);
    }
    runs(target, fish ? 'fish' : s.lure ? 'lure' : 'off', dt);
    // out at sea the line runs to where it meets the water over the lure, not to the lure itself, which would point it at your feet
    if (!seen && (fish || s.lure)) target.y = Math.max(target.y, -.1);
    if (!seen && s.lure && s.mode !== 'cast') target.y = Math.max(target.y, Math.min(1, heightAt(target.x, target.z) + .04));      // over a rock at the edge, not through it
    end.copy(target); if (!seen && (fish || s.lure)) end.y = Math.max(end.y, .01);      // the line stops where it meets the water, right over the lure
    const put = s.mode === 'title' || s.mode === 'release'; tackle.setVisible(pose < .4 && crouch < .3 && !put);
    const tug = seen && water?.fight ? tugOf(model.swim.at, water.fight.tension / water.fight.limit) : { bend: 0, slack: 0 };
    tackle.update(dt, { ground: heightAt, snap: s.snap, giving: !!water?.fight?.giving, shake: water?.fight?.mood === 'thrash', swing, lift, lean, bend: clamp(bend + tug.bend), crank: s.crank, target: end, slack: slack + tug.slack, aspect, fovScale: cam.scale(camera.fov) });
    { const F = water?.fight; entry(dt, tackle.leaves, end, camera.position, F ? F.tension / F.limit : 0, !put && !!(fish || s.lure) && s.mode !== 'cast' && s.mode !== 'land', tackle.enters); }
    if (lure) {
      lure.group.visible = !put && pose < .4 && crouch < .3; lure.group.position.copy(target);
      const d = target.distanceTo(camera.position); lure.group.scale.setScalar(1 + clamp((d - 3) / 9) * .9);
      const L = s.lure;
      if (fish) lure.group.rotation.set(0, -fish.h, 0); else if (L) lure.group.rotation.set(0, -(L.h ?? 0), L.pitch || 0, 'YXZ'); else lure.group.rotation.set(0, cam.yaw, -1.35, 'YXZ');
      if (lure.nose) lure.group.position.sub(tmp.copy(lure.nose).multiply(lure.group.scale).applyQuaternion(lure.group.quaternion));
      lure.update(dt, { speed: L?.speed || 0, action: L?.action || 0, twitch: L?.twitch || 0, depth: L ? -L.y : -1 });
    }
    rolling(dt);
  }
  const onMat = () => ({ at: matFish.at, yaw: me.yaw + ledge.matYaw, len: matFish.fish.len, big: matFish.fish.w >= 8, t: matFish.t });
  function lookAtMat(dt) {
    const m = matFish; m.t += dt;
    const flap = Math.max(0, Math.sin(m.t * 1.3 - 1)) ** 12 + (m.t < .8 ? 1 - m.t / .8 : 0);
    m.b.update(dt, { speed: 0, turn: 0, mouth: .25 + .2 * Math.sin(m.t * 2.1), limp: 1, flap }); m.hat.move(); overMat(camera, onMat(), cam.aspect, pose);
  }
  function photo(renderer, w, h) { matFish.b.update(.016, { speed: 0, turn: 0, mouth: .2, limp: 1, flap: 0 }); matFish.hat.move(); return photograph(renderer, scene, camera, onMat(), w, h, tackle, !pose); }
  // where a place in the world is on the screen, in pixels
  function screen(x, y, z) { tmp.set(x, y, z).project(camera); return [(tmp.x + 1) / 2 * innerWidth, (1 - tmp.y) / 2 * tall()]; }
  // the first bass takes a second to make, and its shaders longer: do it while the title is up, not when one swims by
  async function warm(work, tick) {
    await prepareBass(tick);
    const b = createBass(3); b.update(.016, { speed: 0, turn: 0, mouth: 0, limp: 1, flap: 0 }); b.group.position.set(me.x, -40, me.z); scene.add(b.group); const hat = wear(b);
    await work(); hat.off(); b.group.removeFromParent(); b.dispose();
  }
  return { surface, warm, photograph: photo, shade, screen, tackle, me, cam, setLure, resize, stand, from, putOnMat, clearMat, update, kick: v => { cam.kick = v; },
    set hand(h) { tackle.hand = h; }, get tip() { return tackle.tip; }, get rod() { return tackle.middle; }, get settled() { return pose < .05; }, forget() { unhat(); for (const b of bass.values()) { scene.remove(b.group); b.dispose(); } bass.clear(); rolls.clear(); } };
}
