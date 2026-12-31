// The three little lures for mullet: a silver spinner, a smaller gold one, and a white jig. Nose along +x, true size (4 to 6 cm). As the others in lures.js, which makes them.
import * as THREE from '../lib/three.module.min.js';
import { murk } from './murk.js';
import { clamp, lerp, smooth } from './strait.js';
import { canvasTexture, normalTexture, Parts, place, sheet, tube, V } from './modelkit.js';
import { STEEL, blend, eyes, fixOut, hook, ring, shell, speck } from './lures.js';

const GOLD = { color: 0xc48a2c, rough: .2, metal: 1 }, RED = { color: 0xb31a12, rough: .12 }, HOOK = { color: 0x4a4d50, rough: .28, metal: 1 };
export function spinner(gold) {
  const L = gold ? .044 : .054, k = L / .054, long = .025 * k, wide = .0068 * k, at = L / 2 - .008 * k, W = 256, H = 128, h = new Float32Array(W * H);
  // the blade is pressed with ribs that fan out from its eye, and swings round the wire on a little stirrup
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H * 2 - 1; h[y * W + x] = -1.6 * Math.cos(v * 22) * smooth(.25, .5, u) * smooth(.95, .75, u) * smooth(1, .7, Math.abs(v)); }
  const map = canvasTexture(W, H, (g, w, q) => { blend(g, w, q, gold ? [[0, '#d9a437'], [.5, '#e8bd55'], [1, '#c98f28']] : [[0, '#c9cfd0'], [.5, '#e2e6e6'], [1, '#bcc3c5']]); speck(g, w, q, 60, 9, (x, y, r) => { g.strokeStyle = r > .5 ? 'rgba(255,255,255,.2)' : 'rgba(40,40,40,.14)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5 + r * 16, y + (r - .5) * 6); g.stroke(); }); });
  const uSpin = { value: new THREE.Vector4(0, .3, 0, 0) }, mat = murk(new THREE.MeshPhysicalMaterial({ map, normalMap: normalTexture(h, W, H, .5), metalness: .96, roughness: .14, clearcoat: .5, clearcoatRoughness: .05, side: THREE.DoubleSide }), { head: 'uniform vec4 uSpin;', uniforms: { uSpin },
    vertex: `{ vec3 p = transformed; float a = uSpin.y, c = cos(a), s = sin(a); p.xy = vec2(p.x * c + p.y * s, p.y * c - p.x * s); c = cos(uSpin.x); s = sin(uSpin.x); transformed = vec3(p.x + ${at.toFixed(5)}, p.y * c - p.z * s, p.y * s + p.z * c); }` });
  const half = t => wide * Math.sin(Math.PI * t ** 1.35) ** .62 + .0007 * k, g = sheet(28, 12, (u, v) => { const t = clamp(.5 - .5 * Math.cos(Math.PI * u), .002, .998), q = v * 2 - 1; return [.0012 - long * t, .0012 + .0042 * k * Math.sin(Math.PI * t) - .0030 * k * q * q * Math.sin(Math.PI * t), q * half(t)]; });
  const b = new Parts(), shine = gold ? GOLD : STEEL; b.add(tube([[L / 2, 0, 0], [-L / 2 + .002, 0, 0]], .00042, { seg: 7 }), STEEL); ring(b, .0014, .00042, STEEL, place(L / 2 + .0014, 0, 0)); ring(b, .0013, .00042, STEEL, place(-L / 2 + .0008, 0, 0));
  for (const s of [1, -1]) b.add(tube([[at + .0012, 0, 0], [at - .0006, s * .0016, 0], [at - .0024, 0, 0]], .0003, { seg: 5, smooth: 10 }), shine);
  b.add(new THREE.SphereGeometry(.0021 * k, 20, 14), RED, place(at - .0058 * k, 0, 0)); b.add(new THREE.SphereGeometry(.0013 * k, 16, 10), shine, place(at - .0032 * k, 0, 0));
  const from = at - .0082 * k, to = -L / 2 + .0055; b.add(tube([[from, 0, 0], [lerp(from, to, .5), 0, 0], [to, 0, 0]], t => .0024 * k * Math.sin(Math.PI * clamp(.12 + t * .80)) ** .55 * (1 - .12 * smooth(.6, 1, Math.cos(t * 44))), { seg: 18, smooth: 60 }), shine);
  const h1 = new Parts(); hook(h1, [0, 0, 0], { size: .0125 * k, gap: .0058 * k, wire: .00042 }); h1.add(tube([[0, -.0022, 0], [0, -.0060 * k, 0]], .0012 * k, { seg: 8 }), RED);
  return { L, shells: [[g, mat]], fixed: b, hooks: [[h1, -L / 2 - .0004, 0, -1.35]], act(o, dt, s, m) {      // still, the blade hangs against the wire; wound, it stands off and whirls
    const go = clamp(s.speed * 1.6 + (s.twitch ? .6 : 0)); o.go = lerp(o.go || 0, go, 1 - Math.exp(-dt * 7)); o.phase = ((o.phase || 0) + dt * 58 * o.go) % 6.2832; uSpin.value.set(o.phase, .10 + .62 * o.go, 0, 0);
    m.rotation.z += (lerp(-.7, -.05, clamp(s.speed * 2.5)) - m.rotation.z) * (1 - Math.exp(-dt * 6)); m.rotation.x = .12 * o.go * Math.sin(o.phase); m.position.y = .0005 * o.go * Math.sin(o.phase); m.position.z = .0005 * o.go * Math.cos(o.phase); } };
}

export function jig() {       // a painted lead head, a curly tail of white rubber, one hook standing up through its back
  const L = .042, head = .0046, map = canvasTexture(512, 128, (g, w, h) => { blend(g, w, h, [[0, '#eeece4'], [.5, '#fbfaf6'], [1, '#ffffff']]); speck(g, w, h, 260, 7, (x, y, r) => { g.fillStyle = r < .5 ? 'rgba(170,205,225,.55)' : 'rgba(235,215,225,.6)'; g.fillRect(x, y, 2 + r * 2, 2); }); for (let x = w * .12; x < w * .55; x += 13) { g.strokeStyle = 'rgba(120,124,120,.30)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } });
  const uTail = { value: new THREE.Vector4() }, shape = t => { const thin = lerp(1, .42, smooth(.42, .70, t)), end = Math.sqrt(clamp((1 - t) / .06)), rib = 1 + .06 * Math.cos(t * 150) * smooth(.55, .45, t); return [.0002 - .0062 * smooth(.62, 1, t) ** 1.5, (.0030 * thin + .0017 * smooth(.70, .88, t)) * end * rib * Math.min(1, .8 + t * 4), .0027 * lerp(1, .20, smooth(.45, .74, t)) * end * rib]; };
  const body = shell(L - head * 1.5, shape, 64, 16); body.translate(-head * .75, 0, 0);
  const rubber = murk(new THREE.MeshPhysicalMaterial({ map, roughness: .34, clearcoat: .6, clearcoatRoughness: .2, transparent: true, opacity: .96 }), { head: 'uniform vec4 uTail;', uniforms: { uTail }, glow: .9, vertex: '{ float s = clamp((.002 - position.x) / .022, 0., 1.); transformed.z += .0062 * uTail.y * s * s * sin(uTail.x - s * 4.2); transformed.y += .0022 * uTail.y * s * s * cos(uTail.x - s * 4.2); }' });
  const b = new Parts(), nose = L / 2 - head; b.add(new THREE.SphereGeometry(head, 30, 22), { color: 0xe9e8e2, rough: .22 }, place(nose, -.0004, 0, 0, 0, 0)); eyes(b, nose + .0014, .0004, head * .86, .0017, .30); ring(b, .0013, .0004, STEEL, place(nose - .0002, head + .0009, 0, 0, Math.PI / 2, 0));
  b.add(tube([[nose - .002, .0012, 0], [.002, .0014, 0], [-.006, .0022, 0], [-.0112, .0052, 0], [-.0098, .0098, 0], [-.0058, .0104, 0], [-.0018, .0090, 0]], t => .00046 * (t > .88 ? Math.max(.15, (1 - t) / .12) : 1), { seg: 7, smooth: 40, up: V(0, 0, 1) }), HOOK);
  return { L, shells: [[fixOut(body), rubber]], fixed: b, hooks: [], act(o, dt, s, m) {
    o.hop = (o.hop || 0) * Math.exp(-dt * 4) + (s.twitch ? .7 : 0); o.phase = (o.phase || 0) + dt * (6 + 24 * clamp(s.speed, 0, 1.4)); uTail.value.set(o.phase, .30 + .9 * clamp(s.speed * 1.4 + o.hop), 0, 0);
    m.rotation.z += (lerp(-.55, .02, clamp(s.speed * 2)) + o.hop - m.rotation.z) * (1 - Math.exp(-dt * 6)); m.rotation.x = .10 * Math.sin(o.phase) * clamp(s.speed); m.rotation.y = 0; } };
}
