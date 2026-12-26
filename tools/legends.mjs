// node tools/legends.mjs : photographs the famous bass and pike, side on, each with its belongings (legendprops.mjs), for the museum in the logbook, into pics/. Run it again if the model or FAMOUS changes
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { serve, ARGS } from './shot.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), out = path.resolve(import.meta.dirname, '../pics');
const s = await serve(), b = await chromium.launch({ args: ARGS }), p = await b.newPage({ viewport: { width: 300, height: 200 } }); p.on('pageerror', e => console.log('PAGE ERROR', e.message));
await p.route('**/blank.html', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' })); await p.goto(`http://localhost:${s.address().port}/blank.html`);
const pics = await p.evaluate(async () => {
  const THREE = await import('/lib/three.module.min.js'), { createBass } = await import('/js/bassmodel.js'), { FAMOUS } = await import('/js/bass.js'), { PROPS, PIKE_PROPS } = await import('/tools/legendprops.mjs'), W = 880, H = 460, { createFish } = await import('/places/fishes.js'), { PIKES } = await import('/places/pikelegends.js'), { lengthOf } = await import('/places/broads.js');
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H); r.setClearColor(0, 0); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(16, W / H, .01, 50), key = new THREE.DirectionalLight(0xfff0dc, 2.6), rim = new THREE.DirectionalLight(0xbfd8e6, 1.1); scene.add(new THREE.HemisphereLight(0xeaf2f6, 0x6b5c48, 1.9), key, rim);
  // a plain room for the scales to shine with
  const room = new THREE.Scene(); room.background = new THREE.Color(0x8b9499); const lamp = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })); lamp.position.set(0, 4, 2); lamp.lookAt(0, 0, 0); room.add(lamp); scene.environment = new THREE.PMREMGenerator(r).fromScene(room, .04).texture; scene.environmentIntensity = .8;
  const all = {};
  for (const f of [...FAMOUS, ...PIKES]) {
    const pike = PIKES.includes(f), b = pike ? createFish('pike', lengthOf(f.w), f.face, f) : createBass(f.w, { id: f.face, name: f.name }); for (let i = 0; i < 20; i++) b.update(.016, { speed: 0, turn: 0, mouth: .12, limp: 0, flap: 0 }); b.group.position.set(0, 5, 0); scene.add(b.group); b.group.updateMatrixWorld(true);
    const L = b.length, own = (pike ? PIKE_PROPS : PROPS)[f.name], wide = L * (own.make ? 1.38 : 1.12), x = own.make ? .155 * L : 0, floor = 5 - (own.make ? .27 : .235) * L, rig = new THREE.Group(); b.group.position.x = x; b.group.updateMatrixWorld(true); scene.add(rig);
    if (own.make) { const o = own.make(); o.position.set(x - own.at * L, floor, own.back || .02); o.scale.multiplyScalar(own.size || 1); o.rotation.set(0, own.turn || 0, own.lean || 0, 'ZYX'); rig.add(o); } if (own.wear) { const o = own.wear(b, f); o.scale.setScalar(L); o.position.copy(b.group.position); rig.add(o); }
    // two brass pins hold it up, and the floor takes the shadows
    const pin = new THREE.MeshStandardMaterial({ color: 0xc79a4a, metalness: 1, roughness: .3 }), ground = new THREE.Mesh(new THREE.PlaneGeometry(4, .9).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: .38 })); ground.position.y = floor; ground.receiveShadow = true;
    for (const at of [.16, -.14]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.0035, .0035, 5 - floor, 12), pin), foot = new THREE.Mesh(new THREE.CylinderGeometry(.016, .018, .007, 24), pin); p.position.set(x + at * L, (5 + floor) / 2, 0); foot.position.set(x + at * L, floor + .0035, 0); rig.add(p, foot); }
    rig.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); rig.add(ground);
    const far = wide / 2 / (Math.tan(cam.fov * Math.PI / 360) * W / H), c = new THREE.Vector3(0, floor + wide * H / W / 2 - .035 * L, 0); cam.position.set(0, c.y + far * .075, far); cam.lookAt(c);
    key.position.set(-.35, 7.7, 2.0); key.target.position.copy(c); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -.8, right: .8, top: .8, bottom: -.8, near: .5, far: 6 }); key.shadow.camera.updateProjectionMatrix(); key.shadow.bias = -.0006; key.shadow.normalBias = .004; key.shadow.radius = 5; rim.position.copy(c).add(new THREE.Vector3(1, 1, -2)); rim.target.position.copy(c); scene.add(key.target, rim.target);
    r.render(scene, cam); r.render(scene, cam); all[f.name.toLowerCase().replace(/ /g, '-')] = r.domElement.toDataURL('image/webp', .86); scene.remove(b.group, rig);
  }
  return all;
});
fs.mkdirSync(out, { recursive: true }); for (const [n, d] of Object.entries(pics)) { fs.writeFileSync(path.join(out, n + '.webp'), Buffer.from(d.split(',')[1], 'base64')); }
console.log(Object.keys(pics).map(n => `${n} ${Math.round(fs.statSync(path.join(out, n + '.webp')).size / 1024)} KB`).join(', ')); await b.close(); s.close();
