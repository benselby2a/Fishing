// A fish landed away from the Menai Strait: laid on the measuring mat in its Christmas hat, its card, a picture of it to send, and back into the water, as in the main game.
import * as THREE from '../lib/three.module.min.js';
import { wear } from '../js/hat.js';
import { buildMat, layOn, shadowPatch } from '../js/ledge.js';
import { overMat, photograph } from '../js/matcam.js';
import { createPostcard } from '../js/postcard.js';
import { lerp, smooth } from '../js/strait.js';
import { T } from '../js/text.js'; import { GAME } from '../js/gametext.js';
import { createFish } from './fishes.js';
import { fishCard } from './haulcard.js';
const LONG = { w: 1.5, long: 1.38, nose: -.69, bass: false };
// where the mat goes, and which way up it you look: on the boat's deck, or across the planks of the staging. In the boat's own frame, or the world's
const MATS = { reef: R => ({ x: -.10, z: -.42, h: R.DECK + .013, yaw: -Math.PI / 2 }), broads: R => ({ x: 0, z: R.YOU.z - .15, h: R.DECK + .016, yaw: Math.PI }), lymington: R => ({ x: 0, z: R.YOU.z - .15, h: R.DECK + .02, yaw: Math.PI }) };
// how the hat sits, in lengths of the fish: hat.js
const HATS = { pike: { at: .295, size: .84, rise: -.026 }, pollack: { at: .335, size: .94, rise: -.020 }, mullet: { at: .335, size: .94, rise: -.020 } };
export function createHaul({ stage, scene, camera, renderer, panel, tackle, sound, name, R, daily }) {
  const { ui } = panel, home = stage.place.boat || scene, m = MATS[name]?.(R); let mat = null, contact = null, under = null, now = null;
  const card = createPostcard((w, h) => { now.model.update(.016, { speed: 0, limp: 1 }); now.hat.move(); return photograph(renderer, scene, camera, seen(), w, h, tackle, false); });
  const seen = () => ({ at: now.at, yaw: m.yaw, len: now.f.len, big: now.c.lunker, t: now.t });
  const lay = () => {
    if (!mat) { mat = buildMat(LONG); mat.position.set(m.x, m.h - .013, m.z); mat.rotation.set(0, m.yaw, 0); mat.castShadow = mat.receiveShadow = true; contact = shadowPatch([[0, 0, 1, .34, 0, 0, true]]); under = shadowPatch([[m.x, m.z, LONG.w * 1.1, .47 * 1.24, m.yaw, m.h - .010, true]]); under.material.opacity = .5; home.add(mat, contact, under); }
    mat.visible = contact.visible = under.visible = true;
  };
  const clear = () => { if (mat) mat.visible = contact.visible = under.visible = false; };
  const drop = () => { if (!now) return; now.model.group.removeFromParent(); now.model.dispose(); now.hat.off(); now = null; clear(); card.forget(); renderer.shadowMap.needsUpdate = true; };
  ui.on('release', () => { if (!now || now.gone) return; now.gone = .001; ui.showCatch(null); panel.setMode('release'); });
  ui.on('post', b => card.post().then(r => { if (r === 'saved') b.lastElementChild.textContent = T.post.saved; }));
  return {
    get on() { return !!now; }, has: !!m,
    // f: one of rules.landed. best, by: how it stands against your others here. lure: what it took. time: of day
    show(f, { best, by, lure, time, count }) {
      drop(); const len = R.lengthOf(f.kind === 'pike' ? f.w : f), model = createFish(f.kind, len, f.fish.face || f.fish.id + 1, f.fish), c = fishCard({ ...f, len }, { best, by, lure, time, count, name });
      now = { f: { ...f, len }, c, model, hat: null, t: 0, pose: 0, gone: 0, at: new THREE.Vector3() }; lay(); layOn(home, model, m, contact, 1, LONG.nose); model.group.position.y = m.h + model.shape(.42).w * len + .002; now.at.copy(model.group.position);
      now.hat = wear(model, HATS[f.kind]); renderer.shadowMap.needsUpdate = true; panel.setMode('catch'); ui.message(''); ui.showCatch(c); if (c.lunker) sound.play('fanfare', .8); else sound.play('click', .5);
    },
    // the camera is already where it was. look: which way that is, about the upright
    update(dt, t, look) {
      const { model, f, hat } = now; stage.place.ride?.(t); now.t += dt;
      if (!now.gone) {
        now.pose = Math.min(1, now.pose + dt / .9); const flap = Math.max(0, Math.sin(now.t * 1.3 - 1)) ** 12 * .5; model.update(dt, { speed: 0, turn: flap * Math.sin(now.t * 30), limp: 1 - flap }); hat.move(); overMat(camera, seen(), camera.aspect, smooth(0, 1, now.pose));
        if (!now.taken && now.t > (now.c.lunker ? 3.4 : 1.6)) { now.taken = true; const one = now, oz = Math.round(f.w * 16); card.make({ lb: Math.floor(oz / 16), oz: oz % 16, kg: (f.w * .45359).toFixed(2), cm: Math.round(f.len * 100), name: f.name, title: one.c.title, lure: one.c.lure, spot: one.c.spot, tide: one.c.tide, best: one.c.best, lunker: one.c.lunker, daily, kind: one.c.species }).then(ok => { if (ok && now === one && !one.gone) ui.canPost(); }); }
        return;
      }
      // into the water in front of you, its back and hat showing until it kicks, and away
      if (now.gone < .01) { clear(); scene.add(model.group); const p = camera.getWorldPosition(new THREE.Vector3()); now.from = now.at.clone(); now.at.copy(p); now.h = look; renderer.shadowMap.needsUpdate = true; }
      const g = now.gone += dt, off = Math.max(0, g - .9), out = 2.6 + .4 * g + .9 * off * off, a = now.h + .10 * g, G = model.group; now.pose = Math.max(0, now.pose - dt / .7);
      G.visible = g > .35; G.position.set(now.at.x - Math.sin(a) * out, (name === 'reef' ? .10 : -.01) - .16 * off * off, now.at.z - Math.cos(a) * out); G.rotation.set(0, a + Math.PI / 2 + .18, 0, 'YXZ'); model.update(dt, { speed: .5 + g * .5, turn: .3 }); hat.move();
      if (g > .35 && !now.wet) { now.wet = true; stage.splash(G.position.x, G.position.z, .09); stage.ripple(G.position.x, G.position.z, .6); sound.play('plop', .6); } if (g > .9 && !now.last) { now.last = true; stage.splash(G.position.x, G.position.z, .2); stage.ripple(G.position.x, G.position.z, .5); sound.play('splash', .7); ui.message(...GAME.back); }
      camera.rotation.x = lerp(camera.rotation.x, -.62, smooth(0, .5, g) * smooth(2.8, 2.1, g)); if (now.pose) overMat(camera, { ...seen(), at: now.from }, camera.aspect, smooth(0, 1, now.pose)); if (g > 2.8) drop();
    },
    skip() { if (!now) return; ui.showCatch(null); drop(); },
  };
}
