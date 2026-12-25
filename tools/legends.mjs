// node tools/legends.mjs : photographs the famous bass, side on, for the museum in the logbook, into pics/. Run it again if the model or FAMOUS changes
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { serve, ARGS } from './shot.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), out = path.resolve(import.meta.dirname, '../pics');
const s = await serve(), b = await chromium.launch({ args: ARGS }), p = await b.newPage({ viewport: { width: 300, height: 200 } }); p.on('pageerror', e => console.log('PAGE ERROR', e.message));
await p.route('**/blank.html', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' })); await p.goto(`http://localhost:${s.address().port}/blank.html`);
const pics = await p.evaluate(async () => {
  const THREE = await import('/lib/three.module.min.js'), { createBass } = await import('/js/bassmodel.js'), { FAMOUS } = await import('/js/bass.js'), W = 880, H = 340;
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H); r.setClearColor(0, 0); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(16, W / H, .01, 50), key = new THREE.DirectionalLight(0xfff0dc, 2.6), rim = new THREE.DirectionalLight(0xbfd8e6, 1.1); scene.add(new THREE.HemisphereLight(0xeaf2f6, 0x6b5c48, 1.9), key, rim);
  // a plain room for the scales to shine with
  const room = new THREE.Scene(); room.background = new THREE.Color(0x8b9499); const lamp = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })); lamp.position.set(0, 4, 2); lamp.lookAt(0, 0, 0); room.add(lamp); scene.environment = new THREE.PMREMGenerator(r).fromScene(room, .04).texture; scene.environmentIntensity = .8;
  const all = {};
  for (const f of FAMOUS) {
    const b = createBass(f.w, { id: f.face, name: f.name }); for (let i = 0; i < 20; i++) b.update(.016, { speed: 0, turn: 0, mouth: .12, limp: 0, flap: 0 }); b.group.position.set(0, 5, 0); scene.add(b.group); b.group.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(b.group), c = box.getCenter(new THREE.Vector3()), z = box.getSize(new THREE.Vector3()), along = z.x > z.z, half = Math.max(along ? z.x : z.z, z.y * W / H) / 2 * 1.04, far = half / (Math.tan(cam.fov * Math.PI / 360) * W / H);
    const view = window.side || 1; cam.position.copy(c).add(along ? new THREE.Vector3(0, 0, far * view) : new THREE.Vector3(far * view, 0, 0)); cam.lookAt(c); key.position.copy(cam.position).add(new THREE.Vector3(-1, 3, 1)); key.target.position.copy(c); rim.position.copy(c).add(new THREE.Vector3(1, 1, -2)); rim.target.position.copy(c); scene.add(key.target, rim.target);
    r.render(scene, cam); r.render(scene, cam); all[f.name.toLowerCase().replace(/ /g, '-')] = r.domElement.toDataURL('image/webp', .86); scene.remove(b.group);
  }
  return all;
});
fs.mkdirSync(out, { recursive: true }); for (const [n, d] of Object.entries(pics)) { fs.writeFileSync(path.join(out, n + '.webp'), Buffer.from(d.split(',')[1], 'base64')); }
console.log(Object.keys(pics).map(n => `${n} ${Math.round(fs.statSync(path.join(out, n + '.webp')).size / 1024)} KB`).join(', ')); await b.close(); s.close();
