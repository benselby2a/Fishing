// What each famous bass keeps with it in its museum case. Runs in the page that tools/legends.mjs opens; the game itself only ever sees the pictures.
// Props stand on the floor of the case, in metres; clothes are fitted to the fish, which is 1 long with its nose at x .5
import * as THREE from '/lib/three.module.min.js';
import { lathe, tube } from '/js/modelkit.js';
import { beardOf } from '/js/beard.js'; import { skin, shape } from '/js/bassskin.js'; import { lookOf } from '/js/bassdetail.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), ease = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .6, side: THREE.DoubleSide, ...o });
const picture = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const group = (...a) => { const g = new THREE.Group(); a.forEach(([geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0]) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); }); return g; };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 32) => new THREE.CylinderGeometry(a, b, h, n), brass = () => mat(0xd6a94e, { metalness: 1, roughness: .25 });
let s = 1; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;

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
function soup() {
  const china = mat(0xf4f1e8, { roughness: .16, clearcoat: 1 }), blue = mat(0x2a4d8c, { roughness: .2, clearcoat: 1 }), top = picture(256, 256, (g, w) => { g.fillStyle = '#c4481a'; g.fillRect(0, 0, w, w); for (let i = 0; i < 260; i++) { g.fillStyle = ['rgba(240,150,60,.35)', 'rgba(150,40,10,.3)', 'rgba(250,190,90,.3)'][i % 3]; g.beginPath(); g.arc(rnd() * w, rnd() * w, 2 + rnd() * 9, 0, 7); g.fill(); } g.strokeStyle = 'rgba(255,240,215,.9)'; g.lineWidth = 8; g.beginPath(); for (let a = 0; a < 15; a += .1) g.lineTo(w / 2 + Math.cos(a) * a * 5, w / 2 + Math.sin(a) * a * 5); g.stroke(); g.fillStyle = '#3f7a2c'; for (let i = 0; i < 16; i++) { g.save(); g.translate(60 + rnd() * 136, 60 + rnd() * 136); g.rotate(rnd() * 6); g.fillRect(-7, -3, 14, 6); g.restore(); } });
  const steel = mat(0xd5d9dc, { metalness: 1, roughness: .18 }), g = group([lathe([[0, .004], [.060, .004], [.092, .012], [.095, .015], [.060, .009], [0, .009]], 64), china], [lathe([[.0935, .0128], [.0955, .0152], [.0925, .0154]], 64), blue],
    [lathe([[0, .010], [.032, .010], [.034, .017], [.050, .030], [.066, .050], [.073, .074], [.0755, .076], [.0755, .074], [.074, .070]], 64), china], [lathe([[.0693, .058], [.0720, .066], [.0732, .070], [.0702, .060]], 64), blue], [lathe([[.0702, .064], [.0722, .069]], 64), blue], [new THREE.TorusGeometry(.0745, .0022, 10, 64), china, 0, .0755, 0, Math.PI / 2],
    [new THREE.CircleGeometry(.071, 48), mat(0xffffff, { map: top, roughness: .25, clearcoat: .8 }), 0, .070, 0, -Math.PI / 2], [tube([V(.020, .070, .01), V(.052, .092, .005), V(.092, .128, 0), V(.118, .146, 0)], t => .0022 + .0022 * t * t, { seg: 10, smooth: 16, flat: .7 }), steel]);
  g.rotation.x = .16; return g;
}
function flag() {
  const wood = mat(0xf2efe6, { roughness: .35, clearcoat: .6 }), cloth = new THREE.PlaneGeometry(.27, .204, 50, 30), P = cloth.attributes.position, art = picture(740, 560, (g, w, h) => { g.fillStyle = '#c8102e'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.fillRect(w * 12 / 37, 0, w * 4 / 37, h); g.fillRect(0, h * 12 / 28, w, h * 4 / 28); });
  for (let i = 0; i < P.count; i++) { const u = P.getX(i) / .27 + .5, y = P.getY(i); P.setZ(i, .020 * u * Math.sin(u * 9 + y * 6)); P.setY(i, y - .022 * u * u + .004 * Math.sin(u * 9)); } cloth.computeVertexNormals();
  return group([cyl(.045, .052, .018, 48), mat(0x5a3519, { roughness: .4, clearcoat: .7 }), 0, .009], [cyl(.0042, .0052, .47, 16), wood, 0, .25], [new THREE.SphereGeometry(.0098, 20, 14), brass(), 0, .492], [cloth, mat(0xffffff, { map: art, roughness: .8 }), -.139, .372, 0, 0, Math.PI, 0]);
}
function tractor() {
  const red = mat(0xb5201a, { roughness: .28, clearcoat: 1 }), rubber = mat(0x17181a, { roughness: .92 }), cream = mat(0xe9dcb4, { roughness: .35, clearcoat: .6 }), iron = mat(0x2b2e31, { roughness: .5, metalness: .4 }), glass = mat(0xfff3cf, { roughness: .05, emissive: 0x8a7a4a, emissiveIntensity: .4 }), g = new THREE.Group(), put = (...a) => g.add(...group(...a).children);
  const wheel = (r, w, x, z, lugs) => { const o = new THREE.Group(), out = Math.sign(z), rim = r * .62; o.add(...group([lathe([[rim, -w / 2], [r * .94, -w / 2], [r, -w * .3], [r, w * .3], [r * .94, w / 2], [rim, w / 2]], 60), rubber], [lathe([[0, w * .18], [rim * .35, w * .22], [rim * .5, w * .1], [rim * .92, w * .16], [rim * 1.02, w * .46], [rim * 1.04, w * .3]], 48), cream], [cyl(rim * .2, rim * .24, w * .5, 20), red, 0, w * .25]).children);
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; o.add(...group([cyl(r * .03, r * .03, w * .1, 10), iron, Math.cos(a) * rim * .36, w * .26, Math.sin(a) * rim * .36]).children); }
    for (let i = 0; i < lugs; i++) for (const k of [-1, 1]) { const a = (i + (k > 0 ? .5 : 0)) / lugs * 6.283, l = new THREE.Mesh(box(r * .085, w * .56, r * .11), rubber); l.position.set(Math.cos(a) * r, k * w * .24, Math.sin(a) * r); l.rotation.set(0, -a, 0); l.rotateX(k * .6); o.add(l); } o.rotation.x = out * Math.PI / 2; o.position.set(x, r + r * .05, z); g.add(o); };
  wheel(.078, .042, -.075, .066, 18); wheel(.078, .042, -.075, -.066, 18); wheel(.040, .024, .098, .050, 14); wheel(.040, .024, .098, -.050, 14);
  const hood = new THREE.Shape(); hood.moveTo(-.006, 0); hood.lineTo(.128, 0); hood.quadraticCurveTo(.138, .002, .138, .016); hood.lineTo(.134, .050); hood.quadraticCurveTo(.130, .062, .112, .064); hood.lineTo(-.006, .070); hood.closePath();
  const wing = new THREE.Shape(); wing.absarc(0, 0, .092, .35, 2.75); wing.absarc(0, 0, .086, 2.75, .35, true); const ex = (s, d, b) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 30 });
  put([ex(hood, .040, .005), red, 0, .083, -.020], [box(.150, .030, .034), iron, .045, .066, 0], [box(.085, .040, .060), iron, -.070, .085, 0], [cyl(.008, .008, .120, 12), iron, .098, .042, 0, Math.PI / 2], [box(.012, .036, .02), iron, .098, .062, 0]);
  for (const z of [.050, -.056]) put([ex(wing, .030, .002), red, -.075, .082, z > 0 ? z : z - .024]); for (let i = 0; i < 6; i++) put([box(.050, .0022, .0012), iron, .045 + .0, .104 + i * .006, .0256]);
  put([box(.0025, .044, .034), cream, .1435, .110, 0], [new THREE.SphereGeometry(.0085, 20, 14), glass, .136, .135, .024], [new THREE.SphereGeometry(.0085, 20, 14), glass, .136, .135, -.024], [cyl(.0042, .0042, .075, 14), iron, .070, .185, .006], [cyl(.0065, .0065, .034, 14), iron, .070, .190, .006], [box(.044, .007, .046), iron, -.092, .128, 0], [box(.008, .034, .046), iron, -.114, .146, 0, 0, 0, .18], [tube([V(-.012, .150, 0), V(-.046, .172, 0)], .0022, { seg: 8 }), iron]);
  const turn = new THREE.Mesh(new THREE.TorusGeometry(.021, .0023, 10, 36), iron); turn.position.set(-.047, .173, 0); turn.rotation.set(0, Math.PI / 2, 0); turn.rotateX(.58); g.add(turn); return g;
}
function horse() {         // a model one, in glazed china, facing the same way as the fish
  const coat = mat(0x7a3a16, { roughness: .32, clearcoat: .7, clearcoatRoughness: .2 }), dark = mat(0x1c120c, { roughness: .5, clearcoat: .3 }), white = mat(0xf1ebe0, { roughness: .4, clearcoat: .5 }), hoof = mat(0x2a2420, { roughness: .5 }), g = new THREE.Group(), put = (...a) => g.add(...group(...a).children);
  const run = K => t => { for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, x] = K[i - 1], [b, y] = K[i], k = (t - a) / (b - a); return x + (y - x) * k * k * (3 - 2 * k); } return K.at(-1)[1]; };
  const limb = (pts, K, m = coat, flat = .85) => [tube(pts.map(p => V(...p)), run(K), { seg: 22, smooth: 44, flat, up: V(1, 0, 0) }), m];
  put([tube([V(-.108, .222, 0), V(-.086, .228, 0), V(-.03, .218, 0), V(.03, .216, 0), V(.078, .226, 0), V(.102, .232, 0)], run([[0, .012], [.10, .040], [.26, .051], [.52, .047], [.80, .052], [.94, .036], [1, .012]]), { seg: 34, smooth: 60, flat: .78 }), coat]);
  put(limb([[.070, .228, 0], [.100, .268, 0], [.122, .312, 0], [.134, .338, 0]], [[0, .046], [.4, .034], [.8, .024], [1, .021]], coat, .62), limb([[.122, .336, 0], [.146, .334, 0], [.172, .310, 0], [.192, .286, 0], [.198, .278, 0]], [[0, .012], [.18, .0235], [.45, .0185], [.78, .0118], [.94, .0118], [1, .005]], coat, .74));
  for (const z of [.0095, -.0095]) put([new THREE.ConeGeometry(.0062, .024, 14), coat, .124, .364, z, z * 14, 0, .12], [new THREE.SphereGeometry(.0034, 14, 10), dark, .151, .334, z * 1.62], [new THREE.SphereGeometry(.0019, 10, 8), dark, .1925, .289, z * .72]);
  const blaze = tube([V(.150, .3515, 0), V(.170, .334, 0), V(.188, .311, 0)], .0035, { seg: 10, smooth: 14 }); put([blaze, white]);
  // front legs and hind, one of each lifted in a trot
  const F = [[0, .004], [.05, .019], [.12, .0225], [.27, .017], [.46, .0105], [.52, .0115], [.60, .0072], [.86, .0066], [.93, .0088], [1, .0082]], H = [[0, .004], [.06, .026], [.14, .0325], [.26, .029], [.44, .013], [.52, .0115], [.60, .0085], [.86, .0072], [.93, .0092], [1, .0085]];
  const legs = [[[[.078, .222, .013], [.086, .150, .022], [.087, .104, .022], [.086, .056, .022], [.092, .020, .022]], F], [[[.078, .222, -.013], [.112, .160, -.022], [.136, .128, -.022], [.118, .092, -.022], [.104, .074, -.022]], F], [[[-.078, .230, .013], [-.084, .158, .024], [-.108, .112, .024], [-.098, .058, .024], [-.090, .020, .024]], H], [[[-.078, .230, -.013], [-.070, .160, -.024], [-.112, .124, -.024], [-.136, .080, -.024], [-.148, .050, -.024]], H]];
  legs.forEach(([p, K], i) => { put(limb(p, K, coat, .9)); const e = V(...p.at(-1)), d = e.clone().sub(V(...p.at(-2))).normalize(), low = e.clone().addScaledVector(d, .010); put([tube([V(...p.at(-2)).lerp(e, .45), e], .0098, { seg: 16 }), i % 3 ? coat : white]); const h = new THREE.Mesh(new THREE.CylinderGeometry(.0092, .0128, .020, 20), hoof); h.position.copy(low); h.quaternion.setFromUnitVectors(V(0, -1, 0), i % 2 ? d : V(0, -1, 0)); if (i % 2 === 0) h.position.y = .010; g.add(h); });
  // mane, forelock and tail, in locks
  for (let i = 0; i < 40; i++) { const t = i / 39, a = V(.066, .278, 0).lerp(V(.119, .354, 0), t).add(V(-.010 * Math.sin(t * 3.1), .006 * Math.sin(t * 3.1), 0)), z = .012 + .004 * rnd(); put([tube([a, a.clone().add(V(-.010, -.004, z)), a.clone().add(V(-.016 + rnd() * .006, -.030 - rnd() * .010, z + .006))], t2 => .0042 * (1 - t2 * .8), { seg: 7, smooth: 8 }), dark]); }
  for (let i = 0; i < 4; i++) put([tube([V(.127, .358, 0), V(.142, .352, (i - 1.5) * .003), V(.151, .340, (i - 1.5) * .005)], t => .003 * (1 - t * .8), { seg: 7, smooth: 8 }), dark]);
  for (let i = 0; i < 26; i++) { const z = (rnd() - .5) * .020, x = (rnd() - .5) * .014; put([tube([V(-.112, .238, z * .2), V(-.140, .232, z * .5), V(-.160 + x, .185, z), V(-.166 + x * 1.6, .120 + rnd() * .02, z * 1.1)], t => .0050 * (1 - t * .85), { seg: 7, smooth: 14 }), dark]); }
  return g;
}
function bat() {           // barrel down, knob up
  const grain = picture(512, 512, (g, w, h) => { g.fillStyle = '#d9b27c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 150; i++) { g.strokeStyle = `rgba(${rnd() < .6 ? '150,100,50' : '240,212,165'},${.08 + rnd() * .22})`; g.lineWidth = .6 + rnd() * 2.4; const x = rnd() * w, a = 3 + rnd() * 8, p = rnd() * 6; g.beginPath(); for (let y = 0; y <= h; y += 8) g.lineTo(x + a * Math.sin(y / 90 + p), y); g.stroke(); } });
  const wood = mat(0xffffff, { map: grain, roughness: .3, clearcoat: .9, clearcoatRoughness: .12 }), tape = mat(0x1d2024, { roughness: .9 }), wind = [[.0098, .318]]; for (let i = 0; i <= 26; i++) wind.push([.0098 + (i % 2 ? .0011 : .0003), .320 + i * .0035]); wind.push([.0096, .413]);
  return group([lathe([[0, 0], [.013, .001], [.0212, .006], [.0242, .016], [.0248, .06], [.0240, .12], [.0205, .18], [.0155, .235], [.0112, .285], [.0092, .325], [.0090, .400], [.0102, .414], [.0150, .421], [.0160, .427], [.0145, .434], [.007, .437], [0, .4372]], 56), wood], [lathe(wind, 40), tape], [lathe([[.0249, .100], [.0250, .104], [.0247, .108]], 56), tape], [lathe([[.0251, .040], [.0252, .044], [.0251, .048]], 56), tape]);
}
function cap() {           // navy, with a red peak, pulled down over the brow
  const bump = weave(), navy = mat(0x1b2a52, { roughness: .85, bumpMap: bump, bumpScale: .3, side: THREE.DoubleSide }), red = mat(0xb8202c, { roughness: .8, bumpMap: bump, bumpScale: .3, side: THREE.DoubleSide }), white = mat(0xf2f2ee, { roughness: .8 });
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

// cloth fitted round the body between s0 (towards the head) and s1, `out` clear of it. fold(s, v) lifts it here and there
function cloth(b, f, s0, s1, out, m, { fold = () => 0, from = 0, to = 1, repeat = [1, 1] } = {}) {
  const { form: k, parts } = lookOf(f.w, f.face, f.name), N = 90, M = 72, pos = [], uv = [], idx = [];
  const grow = s => { const a = Math.exp(-(((s - .30) / .19) ** 2)), c = Math.exp(-(((s - .40) / .21) ** 2)), h = ease(.25, .03, s); return [1 + k.x * (.25 + .75 * a) + k.w * h, 1 + k.y * (.25 + .75 * c) + k.w * .8 * h + parts.z * c, 1 + k.z * (.4 + .6 * a) + k.w * h + parts.z * .6 * c]; };
  for (let i = 0; i <= N; i++) { const s = s0 + (s1 - s0) * i / N, [up, down, wide] = grow(s), q = shape(s), bend = b.bend(s).z;
    for (let j = 0; j <= M; j++) { const t = j / M * 2, near = t <= 1, v = from + (to - from) * (near ? t : 2 - t), p = skin(s, v), mix = ease(-.03, .03, p[1]), o = out + fold(s, v, near), y = p[1] * (down + (up - down) * mix), z = p[2] * wide, e = 1 + o / Math.max(.02, q.h);
      pos.push(p[0], q.mid + (y - q.mid) * e, bend + (near ? 1 : -1) * (z + o * (.35 + .65 * Math.min(1, z / .02)))); uv.push(i / N * repeat[0], v * repeat[1]); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, c = a + M + 1; idx.push(a, c, a + 1, c, c + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return new THREE.Mesh(g, m);
}
const sleeve = (b, m, cuff, r = .042, long = .088) => { const z = b.bend(.32).z, a = V(.212, .012, z + .048), e = V(.212 - long, -.040, z + .098), g = new THREE.Group(), path = [0, .33, .66, 1].map(t => a.clone().lerp(e, t)), open = (p, w) => { const curve = new THREE.CatmullRomCurve3(p), q = new THREE.TubeGeometry(curve, 24, 1, 36, false), P = q.attributes.position, c = V(), n = V(); for (let i = 0; i < P.count; i++) { const u = Math.floor(i / 37) / 24; curve.getPointAt(u, c); n.fromBufferAttribute(P, i).sub(c).multiplyScalar(w(u)); P.setXYZ(i, c.x + n.x, c.y + n.y, c.z + n.z); } q.computeVertexNormals(); return new THREE.Mesh(q, m0); }; let m0 = m;
  g.add(open(path, u => r * (.85 + .25 * u))); m0 = cuff; g.add(open([e.clone().lerp(a, .16), e.clone().lerp(a, -.06)], () => r * 1.13)); return g; };
const weave = () => { const t = picture(128, 128, (g, w) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, w); for (let i = 0; i < 5000; i++) { g.fillStyle = rnd() > .5 ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.22)'; g.fillRect(rnd() * w, rnd() * w, 2, 2); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 7); return t; };
const creases = (a, n) => (s, v, near) => a * (Math.sin(s * n + 5 * v + (near ? 0 : 2)) * Math.sin(v * 9 + s * 17) + .6 * Math.sin(s * n * .47 - v * 7)) * ease(0, .2, v) * ease(1, .75, v);

function shirt(b, f) {     // blue and white halves
  const bump = weave(), halves = mat(0xffffff, { roughness: .78, bumpMap: bump, bumpScale: .25, sheen: .4, map: picture(1024, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#0b4ea8'; g.fillRect(0, 0, w * .5, h); }) }), blue = mat(0x0b4ea8, { roughness: .78, bumpMap: bump, bumpScale: .25 }), white = mat(0xf7f8f8, { roughness: .78 }), red = mat(0xc4152a, { roughness: .7 }), g = new THREE.Group(), fold = creases(.0022, 62);
  g.add(cloth(b, f, .272, .62, .0085, halves, { fold }), cloth(b, f, .264, .283, .0125, white), cloth(b, f, .283, .287, .0118, red), cloth(b, f, .609, .622, .0112, blue, { fold }), sleeve(b, blue, white)); return g;
}
function hoops(b, f) {     // a rugby shirt in cherry and white hoops
  const bump = weave(), knit = mat(0xffffff, { roughness: .85, bumpMap: bump, bumpScale: .4, sheen: .4, map: picture(1024, 64, (g, w, h) => { for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#b3122e'; g.fillRect(Math.round(i * w / 7), 0, Math.ceil(w / 7), h); } }) }), cherry = mat(0xb3122e, { roughness: .85, bumpMap: bump, bumpScale: .4 }), white = mat(0xf7f8f8, { roughness: .8 }), g = new THREE.Group(), fold = creases(.0024, 58);
  g.add(cloth(b, f, .272, .635, .0088, knit, { fold }), cloth(b, f, .262, .284, .0135, white), cloth(b, f, .624, .637, .0114, cherry, { fold }), sleeve(b, cherry, white)); return g;
}
function reds(b, f) {      // all red, with a white trim
  const bump = weave(), red = mat(0xc40d22, { roughness: .78, bumpMap: bump, bumpScale: .25, sheen: .4 }), white = mat(0xf7f8f8, { roughness: .78 }), g = new THREE.Group(), fold = creases(.0024, 60);
  g.add(cloth(b, f, .272, .635, .0088, red, { fold }), cloth(b, f, .263, .283, .0130, red), cloth(b, f, .2805, .2855, .0135, white), cloth(b, f, .262, .2655, .0138, white), cloth(b, f, .616, .621, .0116, white, { fold }), sleeve(b, red, white)); return g;
}
// at: how far left of the fish's middle, in lengths of the fish; back: behind it, metres; turn, lean: radians
// a pennant on a brass stand, in halves or plain
const pennant = (a, b) => () => { const cloth = picture(512, 256, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; g.fillRect(0, h / 2, w, h / 2); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(0, 0, 26, h); }), geo = new THREE.PlaneGeometry(.23, .15, 40, 16), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) { const u = uv.getX(i); p.setY(i, p.getY(i) * (1 - u * .94)); p.setZ(i, .012 * Math.sin(u * 7.5) * u); } geo.computeVertexNormals();
  return group([geo, mat(0xffffff, { map: cloth, roughness: .8 }), .117, .225, 0], [cyl(.0035, .0035, .31, 16), brass(), 0, .155, 0], [cyl(.032, .036, .010, 40), brass(), 0, .005, 0], [new THREE.SphereGeometry(.007, 20, 14), brass(), 0, .313, 0]); };
export const PROPS = {
  'Tall Paul': { make: chablis, at: .565, turn: .1, size: 1.12 }, 'Jumping Jojo': { make: handbag, at: .53, turn: .32 }, 'Big Ben': { make: ale, at: .55 }, 'Fierce Louise': { make: easel, at: .60, turn: .30 },
  'Aunty Soup': { make: soup, at: .575, size: 1.18 }, 'Galloping Katie': { make: horse, at: .60, size: 1.0, turn: -.12 }, 'Viking Sofie': { make: flag, at: .475, size: .88 }, 'Bearded Matt': { wear: () => new THREE.Group().add(beardOf(1), cap()), make: bat, at: .60, lean: -.20 }, 'Unstoppable Keena': { make: tractor, at: .60, turn: -.30 }, 'Big John': { wear: reds },
  'Terrible Trevor': { wear: hoops, make: rod, at: .60, back: -.10, lean: -1.02 }, 'Cheeky Charlie': { wear: shirt }, 'Mighty Jude': { make: rose, at: .545, size: 1.45 },
};
// and the pike. Clothes are cut for bass, so these only have what stands beside them
export const PIKE_PROPS = {
  'Great-Aunty Soup': { make: soup, at: .60, size: 1.3 }, 'Cruising Katie': { make: horse, at: .62, turn: -.12 }, 'Stealthy Sofie': { make: flag, at: .53, size: .95 }, 'Crafty Charlie': { make: pennant('#1f5fb4', '#f4f4f0'), at: .72, size: 1.05 }, 'Midnight Matt': { make: bat, at: .62, lean: -.20 },
  'Juggernaut Jojo': { make: handbag, at: .60, turn: .32, size: 1.15 }, 'Patient Paul': { make: chablis, at: .60, turn: .1, size: 1.2 }, 'Relentless Keena': { make: tractor, at: .63, turn: -.30, size: 1.1 }, 'Judge Jude': { make: rose, at: .59, size: 1.6 }, 'Toothy Trevor': { make: rod, at: .62, back: -.10, lean: -1.02 },
  'Lurking Louise': { make: easel, at: .63, turn: .30, size: 1.1 }, 'Long John': { make: pennant('#c4122e', '#b00f28'), at: .72, size: 1.2 }, 'Broadland Ben': { make: ale, at: .60, size: 1.2 },
};
