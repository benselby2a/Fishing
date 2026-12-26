// What each famous bass keeps with it in its museum case. Runs in the page that tools/legends.mjs opens; the game itself only ever sees the pictures.
// Props stand on the floor of the case, in metres; clothes are fitted to the fish, which is 1 long with its nose at x .5
import * as THREE from '/lib/three.module.min.js';
import { lathe, tube } from '/js/modelkit.js';
import { skin, shape } from '/js/bassskin.js'; import { lookOf } from '/js/bassdetail.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z), ease = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .6, side: THREE.DoubleSide, ...o });
export const picture = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export const group = (...a) => { const g = new THREE.Group(); a.forEach(([geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0]) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); }); return g; };
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 32) => new THREE.CylinderGeometry(a, b, h, n), brass = () => mat(0xd6a94e, { metalness: 1, roughness: .25 });
let s = 1; export const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;

function chablis() {
  const glass = mat(0x26330c, { roughness: .06, clearcoat: 1, clearcoatRoughness: .04, emissive: 0x4a5a14, emissiveIntensity: .22, envMapIntensity: 1.5 });
  const label = picture(512, 400, (g, w, h) => { g.fillStyle = '#f6efdc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b08a3e'; g.lineWidth = 7; g.strokeRect(16, 16, w - 32, h - 32); g.fillStyle = '#23331f'; g.textAlign = 'center'; g.font = '600 100px Georgia, serif'; g.fillText('Chablis', w / 2, 175); g.font = 'italic 44px Georgia, serif'; g.fillStyle = '#8c6a26'; g.fillText('Grand Cru', w / 2, 245); g.font = '40px Georgia, serif'; g.fillStyle = '#23331f'; g.fillText('2019', w / 2, 325); });
  return group([lathe([[0, .004], [.036, 0], [.0415, .006], [.042, .02], [.042, .150], [.0405, .172], [.035, .196], [.025, .220], [.0178, .240], [.0148, .262], [.0145, .296], [0, .296]], 64), glass],
    [lathe([[.0155, .232], [.0156, .262], [.0154, .297], [.0165, .2975], [.0165, .305], [.013, .3075], [0, .3078]], 48), mat(0xd9b65c, { metalness: .85, roughness: .32 })],
    [new THREE.CylinderGeometry(.0424, .0424, .078, 48, 1, true, -1.15, 2.3), mat(0xffffff, { map: label, roughness: .85 }), 0, .085, 0]);
}
function handbag() {
  const hide = mat(0x6b0a18, { roughness: .4, clearcoat: .8, clearcoatRoughness: .22, bumpMap: weave(), bumpScale: .5 }), W = .115, H = .165, o = new THREE.Shape();
  o.moveTo(-W, .012); o.quadraticCurveTo(-W, 0, -W + .012, 0); o.lineTo(W - .012, 0); o.quadraticCurveTo(W, 0, W, .012); o.lineTo(W * .84, H - .014); o.quadraticCurveTo(W * .82, H, W * .72, H); o.lineTo(-W * .72, H); o.quadraticCurveTo(-W * .82, H, -W * .84, H - .014); o.closePath();
  const f = new THREE.Shape(); f.moveTo(-W * .83, H + .002); f.lineTo(W * .83, H + .002); f.lineTo(W * .88, H * .62); f.quadraticCurveTo(W * .5, H * .43, 0, H * .40); f.quadraticCurveTo(-W * .5, H * .43, -W * .88, H * .62); f.closePath();
  const ex = (shape, depth, b) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 6, curveSegments: 20 });
  const arc = Array.from({ length: 25 }, (_, i) => { const a = i / 24 * Math.PI; return V(Math.cos(a) * .062, H + .004 + Math.sin(a) * .088, 0); }), stitch = [];
  for (let i = 0; i <= 44; i++) { const t = i / 44, x = (t * 2 - 1) * W * .82, y = H * (.44 + .2 * Math.abs(t * 2 - 1) ** 2.2); stitch.push([box(.0032, .0011, .0011), mat(0xf0d9a8), x, y + .003, .0565, 0, 0, (t - .5) * 1.1]); }
  return group([ex(o, .062, .006), hide, 0, 0, -.018], [ex(f, .003, .002), mat(0x7d0e1e, { roughness: .36, clearcoat: .9, clearcoatRoughness: .18 }), 0, 0, .051], [tube(arc, .0055, { seg: 14 }), hide, 0, 0, .012],
    [new THREE.TorusGeometry(.009, .0022, 10, 24), brass(), -.062, H + .004, .012], [new THREE.TorusGeometry(.009, .0022, 10, 24), brass(), .062, H + .004, .012], [cyl(.012, .012, .007), brass(), 0, H * .47, .0585, Math.PI / 2], [box(.030, .007, .006), brass(), 0, H * .47, .062], ...stitch);
}
function ale() {
  const tint = picture(256, 8, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, 0); for (const [at, c] of [[0, '#4a1a04'], [.62, '#4a1a04'], [.70, '#8a3a08'], [.78, '#b85f12'], [.84, '#7a3006'], [.92, '#4a1a04'], [1, '#4a1a04']]) q.addColorStop(at, c); g.fillStyle = q; g.fillRect(0, 0, w, h); });
  const beer = mat(0xffffff, { roughness: .1, clearcoat: 1, map: tint, emissive: 0xffffff, emissiveMap: tint, emissiveIntensity: .22 }), glass = mat(0xffffff, { roughness: .03, transparent: true, opacity: .26, clearcoat: 1, side: THREE.FrontSide }), foam = mat(0xf4e8cc, { roughness: .95 });
  const wall = [[.0305, .010], [.0335, .05], [.0365, .092], [.0395, .112], [.0405, .120], [.0385, .130]], g = group([lathe([[0, .010], ...wall, [0, .130]], 56), beer], [lathe([[.0386, .129], [.0390, .140], [.0385, .1475], [.034, .152], [.018, .1535], [0, .154]], 56), foam],
    [lathe([[0, 0], [.031, 0], [.0325, .004], [.0325, .010], [.0355, .05], [.0385, .092], [.0415, .112], [.0425, .120], [.0408, .130], [.0415, .152], [.0405, .156]], 56), glass]);
  for (let i = 0; i < 90; i++) { const a = rnd() * 6.28, y = .02 + rnd() * .1, b = new THREE.Mesh(new THREE.SphereGeometry(.0005 + rnd() * .0007, 6, 5), mat(0xffd27a, { roughness: .2 })); const r = .0312 + (y - .01) * .072; b.position.set(Math.cos(a) * r, y, Math.sin(a) * r); g.add(b); }
  g.scale.setScalar(1.5); return g;          // a generous pint, or it is lost beside that fish
}
function rose() {
  const tint = picture(256, 8, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, 0); for (const [at, c] of [[0, '#e07a80'], [.62, '#e07a80'], [.72, '#f3a6a2'], [.80, '#ffd0c4'], [.88, '#ec9292'], [1, '#e07a80']]) q.addColorStop(at, c); g.fillStyle = q; g.fillRect(0, 0, w, h); });
  const wine = mat(0xffffff, { map: tint, roughness: .08, clearcoat: 1, emissive: 0xffffff, emissiveMap: tint, emissiveIntensity: .25 }), glass = mat(0xe8f2f4, { roughness: .03, transparent: true, opacity: .34, clearcoat: 1, side: THREE.FrontSide }), stem = mat(0xdfeaec, { roughness: .04, transparent: true, opacity: .72, clearcoat: 1 });
  return group([lathe([[0, .0965], [.014, .099], [.0265, .110], [.0345, .127], [.0368, .146], [0, .146]], 56), wine], [lathe([[0, .0935], [.0155, .0965], [.0285, .108], [.0365, .126], [.0388, .146], [.0370, .172], [.0325, .200], [.0318, .200]], 56), glass],
    [new THREE.TorusGeometry(.0322, .0008, 8, 56), stem, 0, .200, 0, Math.PI / 2], [lathe([[0, 0], [.034, 0], [.0342, .0016], [.012, .005], [.0042, .012], [.0034, .05], [.0040, .086], [.0085, .0945], [0, .0955]], 48), stem]);
}
function easel() {
  const wood = mat(0x9a6a3a, { roughness: .7 }), dark = mat(0x7c5229, { roughness: .7 }), leg = (x0, y0, z0, x1, y1, z1, r = .0065) => [tube([V(x0, y0, z0), V(x1, y1, z1)], r, { seg: 8 }), wood];
  const art = picture(640, 480, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h * .6); sky.addColorStop(0, '#5f86a8'); sky.addColorStop(.6, '#e9c9a0'); sky.addColorStop(1, '#f1dcb8'); g.fillStyle = sky; g.fillRect(0, 0, w, h); g.fillStyle = '#6f7f92'; g.beginPath(); g.moveTo(0, 270); for (const [x, y] of [[90, 205], [170, 240], [270, 175], [380, 235], [500, 195], [640, 250], [640, 300], [0, 300]]) g.lineTo(x, y); g.fill();
    g.fillStyle = '#2f6673'; g.fillRect(0, 290, w, 190); g.lineCap = 'round'; for (let i = 0; i < 260; i++) { g.strokeStyle = ['#4d8a92', '#1f4f5c', '#e6cfa3', '#79aaa9'][Math.floor(rnd() * 4)]; g.globalAlpha = .55; g.lineWidth = 3 + rnd() * 4; const x = rnd() * w, y = 296 + rnd() * 180; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 14 + rnd() * 40, y); g.stroke(); } g.globalAlpha = 1;
    g.fillStyle = '#d3c3a2'; for (const x of [150, 452]) { g.fillRect(x, 118, 44, 210); g.fillStyle = '#6a5a48'; g.fillRect(x + 13, 150, 18, 46); g.fillStyle = '#d3c3a2'; } g.strokeStyle = '#3d3a38'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 226); g.lineTo(w, 226); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(0, 215); g.quadraticCurveTo(90, 190, 172, 122); g.quadraticCurveTo(323, 292, 474, 122); g.quadraticCurveTo(560, 190, w, 215); g.stroke();
    g.lineWidth = 2; for (let x = 200; x < 452; x += 18) { const t = (x - 172) / 302, y = 122 * (1 - t) ** 2 + 2 * 292 * t * (1 - t) + 122 * t * t; g.beginPath(); g.moveTo(x, y); g.lineTo(x, 226); g.stroke(); } });
  const g = group(leg(-.12, 0, .05, -.012, .50, -.02), leg(.12, 0, .05, .012, .50, -.02), leg(0, 0, -.16, 0, .47, -.03), [box(.27, .013, .03), dark, 0, .155, .052], [box(.05, .012, .03), dark, 0, .40, .012], [box(.03, .05, .014), dark, 0, .49, -.02]);
  const board = group([box(.27, .2025, .012), mat(0xf2ecdf)], [new THREE.PlaneGeometry(.262, .1965), mat(0xffffff, { map: art, roughness: .55 }), 0, 0, .0065]); board.position.set(0, .268, .036); board.rotation.x = -.14; g.add(board); return g;
}
export function cap(main = 0x1b2a52, trim = 0xb8202c) {           // navy, with a red peak, pulled down over the brow
  const bump = weave(), navy = mat(main, { roughness: .85, bumpMap: bump, bumpScale: .3, side: THREE.DoubleSide }), red = mat(trim, { roughness: .8, bumpMap: bump, bumpScale: .3, side: THREE.DoubleSide }), white = mat(0xf2f2ee, { roughness: .8 });
  const o = new THREE.Group(), R = .062, wide = .74, tall = .80, dome = new THREE.SphereGeometry(R, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2); o.add(...group([dome, navy], [new THREE.SphereGeometry(.0052, 18, 12), red, 0, R + .001, 0]).children);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .52, pts = Array.from({ length: 12 }, (_, k) => { const t = k / 11 * Math.PI / 2; return V(Math.cos(a) * Math.sin(t) * R * 1.004, Math.cos(t) * R * 1.004, Math.sin(a) * Math.sin(t) * R * 1.004); }); o.add(...group([tube(pts, .0008, { seg: 8 }), white]).children); }
  // the peak: a crescent out in front, curved down at the sides
  const N = 40, K = 12, pos = [], uv = [], idx = []; for (let i = 0; i <= N; i++) for (let k = 0; k <= K; k++) { const a = (i / N - .5) * 2.5, q = k / K, out = R * .985 + q * .066 * Math.max(0, Math.cos(a / 2.5 * Math.PI)) ** .55, z = Math.sin(a) * out; pos.push(Math.cos(a) * out, .004 - 2.0 * z * z - q * q * .006, z); uv.push(i / N * 3, q); }
  for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + K + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } const peak = new THREE.BufferGeometry(); peak.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); peak.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); peak.setIndex(idx); peak.computeVertexNormals(); o.add(...group([peak, red]).children);
  o.scale.set(1, tall, wide); const [ax, ay] = skin(.10, 1), [bx, by] = skin(.20, 1); o.position.set((ax + bx) / 2, (ay + by) / 2 + .001, 0); o.rotation.z = Math.atan2(ay - by, ax - bx) + .20; return o;
}
function rod() {
  const cork = mat(0xc79a62, { roughness: .85 }), black = mat(0x15181b, { roughness: .28, clearcoat: 1 }), steel = mat(0xc9ced2, { metalness: 1, roughness: .22 }), R = t => .0052 - .0040 * t;
  const g = group([cyl(.0105, .0118, .10), cork, 0, .055], [cyl(.0125, .0125, .008), black, 0, .003], [cyl(.0088, .0088, .075), black, 0, .142], [cyl(.0085, .0112, .055), cork, 0, .207], [cyl(R(1), R(0), .74, 16), black, 0, .60]);
  for (const [y, r] of [[.30, .013], [.43, .0095], [.55, .0075], [.66, .006], [.76, .005], [.85, .0045], [.93, .004], [.968, .0035]]) { const x = .006 + r; g.add(...group([new THREE.TorusGeometry(r, .0011, 8, 24), steel, x, y, 0, Math.PI / 2], [cyl(R((y - .23) / .74) + .0012, R((y - .23) / .74) + .0012, .012, 12), mat(0x9a1f1a, { roughness: .3 }), 0, y]).children); }
  const at = V(.045, .142, 0), reel = group([tube([V(-.040, 0, 0), V(-.018, 0, 0), V(0, .004, 0)], .0042, { seg: 10 }), black], [cyl(.017, .017, .034), black, .006, -.002, 0], [lathe([[0, .017], [.019, .017], [.021, .020], [.0165, .023], [.0165, .040], [.021, .043], [.019, .046], [0, .047]], 40), steel, .006, 0, 0], [cyl(.0172, .0172, .017), mat(0xd9d36a, { roughness: .5 }), .006, .0315, 0], [new THREE.TorusGeometry(.026, .0015, 8, 30, Math.PI), steel, .006, .020, 0, 0, 0, 0], [tube([V(.006, -.002, .012), V(.006, -.002, .030), V(.030, -.018, .033)], .0025, { seg: 8 }), steel], [new THREE.SphereGeometry(.0068, 16, 12), cork, .032, -.019, .038]); reel.position.copy(at); g.add(reel);
  g.add(new THREE.Mesh(tube([V(.052, .178, 0), V(.019, .30, 0), V(.0155, .43, 0), V(.0135, .55, 0), V(.012, .66, 0), V(.011, .76, 0), V(.0105, .85, 0), V(.0095, .968, 0)], .0005, { seg: 5 }), mat(0xe6e08a))); return g;
}

// how much deeper above and below, and wider, this one is than the plain outline
export const growOf = f => { const { form: k, parts } = lookOf(f.w, f.face, f.name); return s => { const a = Math.exp(-(((s - .30) / .19) ** 2)), c = Math.exp(-(((s - .40) / .21) ** 2)), h = ease(.25, .03, s); return [1 + k.x * (.25 + .75 * a) + k.w * h, 1 + k.y * (.25 + .75 * c) + k.w * .8 * h + parts.z * c, 1 + k.z * (.4 + .6 * a) + k.w * h + parts.z * .6 * c]; }; };
// cloth fitted round the body between s0 (towards the head) and s1, `out` clear of it. fold(s, v) lifts it here and there
export function cloth(b, f, s0, s1, out, m, { fold = () => 0, from = 0, to = 1, repeat = [1, 1] } = {}) {
  const grow = growOf(f), N = 90, M = 72, pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) { const s = s0 + (s1 - s0) * i / N, [up, down, wide] = grow(s), q = shape(s), bend = b.bend(s).z;
    for (let j = 0; j <= M; j++) { const t = j / M * 2, near = t <= 1, v = from + (to - from) * (near ? t : 2 - t), p = skin(s, v), mix = ease(-.03, .03, p[1]), o = out + fold(s, v, near), y = p[1] * (down + (up - down) * mix), z = p[2] * wide, e = 1 + o / Math.max(.02, q.h);
      pos.push(p[0], q.mid + (y - q.mid) * e, bend + (near ? 1 : -1) * (z + o * (.35 + .65 * Math.min(1, z / .02)))); uv.push(i / N * repeat[0], v * repeat[1]); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, c = a + M + 1; idx.push(a, c, a + 1, c, c + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return new THREE.Mesh(g, m);
}
export const sleeve = (b, m, cuff, r = .042, long = .088) => { const z = b.bend(.32).z, a = V(.212, .012, z + .048), e = V(.212 - long, -.040, z + .098), g = new THREE.Group(), path = [0, .33, .66, 1].map(t => a.clone().lerp(e, t)), open = (p, w) => { const curve = new THREE.CatmullRomCurve3(p), q = new THREE.TubeGeometry(curve, 24, 1, 36, false), P = q.attributes.position, c = V(), n = V(); for (let i = 0; i < P.count; i++) { const u = Math.floor(i / 37) / 24; curve.getPointAt(u, c); n.fromBufferAttribute(P, i).sub(c).multiplyScalar(w(u)); P.setXYZ(i, c.x + n.x, c.y + n.y, c.z + n.z); } q.computeVertexNormals(); return new THREE.Mesh(q, m0); }; let m0 = m;
  g.add(open(path, u => r * (.85 + .25 * u))); m0 = cuff; g.add(open([e.clone().lerp(a, .16), e.clone().lerp(a, -.06)], () => r * 1.13)); return g; };
export const weave = () => { const t = picture(128, 128, (g, w) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, w); for (let i = 0; i < 5000; i++) { g.fillStyle = rnd() > .5 ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.22)'; g.fillRect(rnd() * w, rnd() * w, 2, 2); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 7); return t; };
export const creases = (a, n) => (s, v, near) => a * (Math.sin(s * n + 5 * v + (near ? 0 : 2)) * Math.sin(v * 9 + s * 17) + .6 * Math.sin(s * n * .47 - v * 7)) * ease(0, .2, v) * ease(1, .75, v);

function shirt(b, f) {     // blue and white halves
  const bump = weave(), halves = mat(0xffffff, { roughness: .78, bumpMap: bump, bumpScale: .25, sheen: .4, map: picture(1024, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#0b4ea8'; g.fillRect(0, 0, w * .5, h); }) }), blue = mat(0x0b4ea8, { roughness: .78, bumpMap: bump, bumpScale: .25 }), white = mat(0xf7f8f8, { roughness: .78 }), red = mat(0xc4152a, { roughness: .7 }), g = new THREE.Group(), fold = creases(.0022, 62);
  g.add(cloth(b, f, .272, .62, .0085, halves, { fold }), cloth(b, f, .264, .283, .0125, white), cloth(b, f, .283, .287, .0118, red), cloth(b, f, .609, .622, .0112, blue, { fold }), sleeve(b, blue, white)); return g;
}
function hoops(b, f) {     // a rugby shirt in cherry and white hoops
  const bump = weave(), knit = mat(0xffffff, { roughness: .85, bumpMap: bump, bumpScale: .4, sheen: .4, map: picture(1024, 64, (g, w, h) => { for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#b3122e'; g.fillRect(Math.round(i * w / 7), 0, Math.ceil(w / 7), h); } }) }), cherry = mat(0xb3122e, { roughness: .85, bumpMap: bump, bumpScale: .4 }), white = mat(0xf7f8f8, { roughness: .8 }), g = new THREE.Group(), fold = creases(.0024, 58);
  g.add(cloth(b, f, .272, .635, .0088, knit, { fold }), cloth(b, f, .262, .284, .0135, white), cloth(b, f, .624, .637, .0114, cherry, { fold }), sleeve(b, cherry, white)); return g;
}
// at: how far left of the fish's middle, in lengths of the fish; back: behind it, metres; turn, lean: radians
export const PROPS = {
  'Tall Paul': { make: chablis, at: .565, turn: .1, size: 1.12 }, 'Jumping Jojo': { make: handbag, at: .53, turn: .32 }, 'Big Ben': { make: ale, at: .55 }, 'Fierce Louise': { make: easel, at: .60, turn: .30 },
  'Terrible Trevor': { wear: hoops, make: rod, at: .60, back: -.10, lean: -1.02 }, 'Cheeky Charlie': { wear: shirt }, 'Mighty Jude': { make: rose, at: .545, size: 1.45 },
};
