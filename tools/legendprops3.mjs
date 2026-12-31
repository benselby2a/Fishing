// What the legendary mullet of Lymington harbour keep in their museum cases: as legendprops2.mjs, and measured the same way.
import * as THREE from '/lib/three.module.min.js';
import { lathe, tube, sheet } from '/js/modelkit.js';
import { V, picture, mat, group, box, cyl, brass, rnd } from '/tools/legendprops.mjs';
import { all, at, ball, band, china, disc, feltHat, form, glassy, hairs, outline, perch, printed, rest, ring, rounded, slab, specs, steel, wool, words } from '/tools/legendprops2.mjs';
const { sin, cos, PI, max, min } = Math, KHAKI = 0x7d7046, hide = (c = 0x5b341a) => mat(c, { roughness: .42, clearcoat: .5 }), black = () => mat(0x0c0d10, { roughness: .45, clearcoat: .4 });
const bend = (geo, f) => { const P = geo.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, ...f(P.getX(i), P.getY(i), P.getZ(i))); geo.computeVertexNormals(); return geo; };

// an officer's cap: khaki, a leather band and peak, a brass badge
function officerCap(F) {
  const m = wool(0x857749, { bumpScale: .4 }), crown = bend(lathe([[.050, .026], [.060, .036], [.072, .045], [.074, .050], [.068, .057], [.045, .061], [0, .062]], 64), (x, y, z) => [x, y + (y > .034 ? .12 * x : 0), z * .86]);
  const peak = sheet(40, 10, (u, v) => { const a = (u - .5) * 2.3, out = .050 + .040 * v * max(0, cos(a / 2.3 * PI)) ** .5; return [cos(a) * out, .010 - .016 * v - .9 * (sin(a) * out) ** 2, sin(a) * out * .86]; });
  return perch(F, .185, group([bend(lathe([[.050, 0], [.0515, .004], [.0515, .028], [.050, .032]], 64), (x, y, z) => [x, y, z * .88]), wool(0x695c38, { bumpScale: .4 })], [crown, m], [peak, hide(0x4a2a14)], [tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24 - .5) * 2.7; return V(cos(a) * .0535, .009, sin(a) * .0535 * .90); }), .0024, { seg: 8 }), hide(0x6b3d1c)]).add(at(group([disc(.0085), brass()], [ring(.0085, .0016), brass()], [ball(.0045), brass()]), .037, .020, .034, .82)), .02, .004);
}
// a swagger stick: brown leather, brass at both ends. Its foot is at 0, 0
const stick = () => group([cyl(.0062, .0072, .30, 20), hide(0x6b3d1c), 0, .15], [cyl(.0085, .0085, .030, 20), brass(), 0, .015], [cyl(.0085, .0085, .034, 20), brass(), 0, .290], [ball(.0125), brass(), 0, .312]);
// a parade ground's worth of command: a map case with the harbour on it
function plan() {
  const paper = printed(560, 400, (g, w, h) => { g.fillStyle = '#efe6c8'; g.fillRect(0, 0, w, h); g.fillStyle = '#a9c8d2'; g.beginPath(); g.moveTo(210, 0); g.bezierCurveTo(330, 130, 180, 250, 330, h); g.lineTo(480, h); g.bezierCurveTo(340, 250, 470, 130, 330, 0); g.fill(); g.strokeStyle = '#5d5133'; g.lineWidth = 3; for (const x of [60, 120]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 40, h); g.stroke(); } g.lineWidth = 12; g.lineCap = 'round'; g.strokeStyle = '#b3161b'; for (const [y, d] of [[110, 0], [250, 30]]) { g.beginPath(); g.moveTo(90, y); g.quadraticCurveTo(180, y - 40, 260, y + d); g.lineTo(232, y - 26 + d); g.moveTo(260, y + d); g.lineTo(224, y + 18 + d); g.stroke(); } words(g, 'QUAY', 130, 350, '700 44px Georgia, serif', '#3a3120'); });
  const g = group([slab(rounded(.225, .170, .008), .008, .003), hide(0x6b4423)], [new THREE.PlaneGeometry(.200, .143), paper, 0, .086, .0075]); g.rotation.x = -.16; return all(g, group([box(.018, .14, .004), hide(), 0, .065, -.052, .42]));
}

// a tin helmet, white, with a W
function helmet(F) {
  const white = mat(0xf2f1ea, { roughness: .32, clearcoat: .6 }), W = printed(128, 128, (g, w) => { g.clearRect(0, 0, w, w); words(g, 'W', w / 2, w / 2 + 6, '700 112px Arial, sans-serif', '#111'); }, { transparent: true });
  const o = group([bend(lathe([[0, .058], [.020, .056], [.038, .048], [.050, .034], [.057, .017], [.062, .009], [.088, .001], [.0885, -.001], [.086, -.002], [.060, .005]], 80), (x, y, z) => [x, y, z * .88]), white]);
  const w = sheet(16, 16, (u, v) => { const a = PI / 2 + (.5 - u) * .92, y = .012 + v * .033, r = y < .017 ? .060 : y < .034 ? .058 - (y - .017) * .41 : .0508 - (y - .034) * .85; return [cos(a) * (r + .0012), y, sin(a) * (r + .0012) * .88]; }, { uv: (u, v) => [u, v] }); o.add(new THREE.Mesh(w, W)); return perch(F, .185, o, .04, .010);
}
// a warden's hand lamp
function lamp() {
  const tin = mat(0x23282b, { roughness: .4, clearcoat: .5 }), glow = mat(0xffe2a0, { emissive: 0xffb84a, emissiveIntensity: .9, roughness: .2 });
  return group([slab(rounded(.105, .135, .010), .070, .005), tin], [cyl(.040, .040, .020, 48), tin, 0, .080, .045, PI / 2], [ring(.040, .004), steel(), 0, .080, .056], [bend(new THREE.SphereGeometry(.037, 32, 16, 0, PI * 2, 0, PI / 2).rotateX(PI / 2), (x, y, z) => [x, y, z * .35]), glow, 0, .080, .055], [tube([V(-.036, .134, 0), V(-.034, .178, 0), V(0, .190, 0), V(.034, .178, 0), V(.036, .134, 0)], .0048, { seg: 12 }), steel()], [cyl(.0075, .0075, .010), brass(), .026, .146], [box(.030, .006, .003), brass(), 0, .024, .041]);
}
function whistle() { const m = steel(); return group([cyl(.022, .022, .022, 40), m, 0, .024, 0, PI / 2], [box(.062, .017, .018), m, -.036, .036], [box(.012, .004, .019), black(), -.022, .0455], [ring(.007, .0018), m, .027, .030]); }

// a soft khaki side cap. over: how far it is pulled to the near side
function forageCap(F, { over = 0, badge = true, s = .185 } = {}) {
  const m = wool(KHAKI, { bumpScale: .5 }), turn = wool(0x6c6039, { bumpScale: .5 }), shell = (long, wide, high, grow, dip) => sheet(80, 20, (u, v) => { const a = u * 2 * PI, x = cos(a) * long, z = sin(a), q = 1 - v; return [x * (1 - .10 * v) , v * high * (1 - .22 * (x / long) ** 2 + .10 * x / long) - (grow ? dip * v * v * max(0, 1 - (x / long) ** 2) : 0), z * wide * (grow ? 1 : q ** .72 + .02)]; }, { closed: true });
  const o = group([shell(.086, .040, .066, 0), m], [shell(.0885, .0432, .031, 1, .010), turn]); if (badge) o.add(at(group([disc(.0075), brass()], [ring(.0075, .0014), brass()], [ball(.004), brass()]), .052, .020, .0365, .32)); for (const x of [.074, .0]) o.add(...group([ball(.0032, 14, 10), brass(), x === 0 ? -.004 : .070, .012, x ? .027 : .0445]).children);
  o.rotation.x = over; const h = all(o); o.position.z = over * .03; return perch(F, s, h, .02, .012);
}
function teacup() {
  const c = china(), blue = mat(0x31549c, { roughness: .2, clearcoat: 1 }), gold = brass(); const g = group([lathe([[0, .004], [.030, .004], [.050, .011], [.066, .019], [.067, .021], [.050, .014], [.028, .008], [0, .008]], 56), c], [ring(.0655, .0013), gold, 0, .0205, 0, PI / 2], [lathe([[0, .010], [.017, .010], [.019, .015], [.030, .026], [.039, .046], [.043, .064], [.0418, .064], [.036, .045], [.026, .028], [0, .022]], 56), c], [ring(.0425, .0013), gold, 0, .064, 0, PI / 2], [ring(.0403, .0016), blue, 0, .052, 0, PI / 2], [disc(.0385), mat(0x9a5f2c, { roughness: .08, clearcoat: 1 }), 0, .054, 0, -PI / 2], [tube([V(.040, .056, 0), V(.058, .058, 0), V(.062, .042, 0), V(.048, .030, 0), V(.034, .030, 0)], .0034, { seg: 10 }), c]);
  const spoon = group([bend(ball(.009), (x, y, z) => [x * 1.4, y * .4, z]), steel(), .050, .027, .030], [tube([V(.040, .027, .030), V(.010, .030, .046), V(-.024, .028, .052)], .0016, { seg: 8 }), steel()]); g.add(spoon); return g;
}
function newspaper() {         // folded, leaning on its own stand
  const page = printed(420, 560, (g, w, h) => { g.fillStyle = '#e9e4d3'; g.fillRect(0, 0, w, h); words(g, 'The Harbour', w / 2, 48, '700 54px Georgia, serif', '#1d1b17'); g.fillStyle = '#1d1b17'; g.fillRect(20, 84, w - 40, 4); words(g, 'TIDE TURNS', w / 2, 128, '700 50px Georgia, serif', '#1d1b17'); g.fillStyle = '#8d897c'; for (let c = 0; c < 3; c++) for (let i = 0; i < 24; i++) if (c !== 1 || i > 10) g.fillRect(24 + c * 128, 170 + i * 15, 116 - (i % 7 === 6 ? 50 : 0), 6); g.fillStyle = '#5d6b70'; g.fillRect(152, 170, 116, 148); g.fillStyle = '#c9cdc8'; g.beginPath(); g.moveTo(206, 190); g.lineTo(206, 280); g.lineTo(168, 280); g.fill(); g.fillRect(170, 288, 80, 10); });
  const g = group([box(.150, .200, .008), mat(0xe2dcc8, { roughness: .9 }), 0, .100], [new THREE.PlaneGeometry(.150, .200), page, 0, .100, .0046]); g.rotation.x = -.14; return all(g, group([box(.018, .15, .003), hide(), 0, .070, -.046, .36]));
}

// white and bristling
function whiteMoustache(F) {
  const list = []; for (const k of [1, -1]) for (let i = 0; i < 3600; i++) { const t = rnd() ** .8, s = .008 + t * .056, y = -.42 - 1.2 * s + .50 + (rnd() - .5) * .20 * (1 - t * .5), p = F.on(s, y, .001).multiply(V(1, 1, k)); list.push([p, V(-.018 - .012 * t + rnd() * .006, -.030 * (1 - t) - .006 + .016 * t * rnd(), k * (.006 + rnd() * .010))]); } return hairs(list, 0xf6f6f2, { thick: .0014, bow: 3, vary: .2 });
}
function sausages() {
  const skin = mat(0xb5654a, { roughness: .32, clearcoat: .7 }), tie = mat(0xe9dcc0), g = new THREE.Group(), pts = [[-.165, .024, .00, .15], [-.088, .024, .045, -.5], [-.020, .024, .00, .6], [.050, .024, .05, -.45], [-.128, .064, .018, .1], [-.040, .064, .030, -.2], [.022, .064, .020, .35], [-.072, .102, .022, .05]];
  for (const [x, y, z, a] of pts) { const c = new THREE.CatmullRomCurve3([V(-.040, .005, 0), V(-.018, -.002, 0), V(.018, -.002, 0), V(.040, .005, 0)]); const o = group([tube(c.getPoints(30), t => .0225 * Math.sqrt(max(0, 1 - Math.abs(2 * t - 1) ** 5)) + .0006, { seg: 24, smooth: 40 }), skin], [ball(.0042), tie, .0415, .006], [ball(.0042), tie, -.0415, .006]); g.add(at(o, x, y, z, a)); } return g;
}
function medals() {
  const g = new THREE.Group(); [[0x8a1f2b, 0xe8d8a0, 0x23407c], [0x2c6b3f, 0xf0efe6, 0x8a1f2b], [0xd9a93a, 0x1f2f57, 0xd9a93a], [0x23407c, 0xf0efe6, 0x23407c]].forEach((cs, i) => { const x = i * .040; cs.forEach((c, k) => g.add(...group([box(.0105, .044, .003), wool(c), x + (k - 1) * .0105, .076, 0]).children)); g.add(...group([cyl(.0165, .0165, .004, 40), i % 2 ? brass() : steel(), x, .036, 0, PI / 2], [ring(.0165, .0014), i % 2 ? brass() : steel(), x, .036, .001], [ball(.007), i % 2 ? brass() : steel(), x, .036, .001], [box(.036, .005, .005), brass(), x, .099]).children); }); return at(all(g), -.06, 0, 0, 0, 1, 0, -.10);
}

// an undertaker's top hat, with a ribbon hanging behind
function topHat(F) {
  const silk = mat(0x101114, { roughness: .30, clearcoat: .5, sheen: 1 }), r = .050; return perch(F, .185, all(group([bend(lathe([[r, .002], [r * .95, .040], [r * .97, .075], [r * 1.08, .108], [r * 1.05, .111], [0, .112]], 72), (x, y, z) => [x, y, z * .88]), silk], [bend(lathe([[r * .9, .001], [.066, .001], [.080, .007], [.079, .009], [.066, .004], [r, .005]], 72), (x, y, z) => [x, y + Math.abs(z) * .12, z * .88]), silk], [bend(lathe([[r * 1.03, .004], [r * .99, .030], [r * .97, .0305]], 72), (x, y, z) => [x, y, z * .88]), mat(0x050506, { roughness: .8 })]),
    group([sheet(6, 30, (u, v) => [-.050 - .038 * v ** .7 + .004 * sin(v * 9), .022 - .055 * v, (u - .5) * .022 + .004 * sin(v * 6)]), mat(0x08080a, { roughness: .45, sheen: .7 })])), -.03, .008);
}
// a small coffin-shaped box, on end: somebody has been measuring up
function casket() {
  const wood = mat(0x4a2814, { roughness: .3, clearcoat: .8, map: picture(256, 512, (g, w, h) => { g.fillStyle = '#d2b28e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 130; i++) { g.strokeStyle = `rgba(50,24,8,${.08 + rnd() * .2})`; g.lineWidth = 1 + rnd() * 3; const x = rnd() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 12, h * .3, x - 12, h * .7, x + 5, h); g.stroke(); } }) }), pts = [[-.034, 0], [.034, 0], [.062, .185], [.036, .250], [-.036, .250], [-.062, .185]], map = wood.map; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(6, 3);
  const small = pts.map(([x, y]) => [x * .80, .014 + y * .89]); return at(group([slab(outline(pts), .046, .004), wood], [slab(outline(small), .010, .003), wood, 0, 0, .030], [box(.040, .024, .003), brass(), 0, .175, .0395], ...[.05, .13].flatMap(y => [-1, 1].map(k => [ball(.0042), brass(), k * (.024 + y * .1), y, .039]))), 0, 0, 0, 0, 1, 0, -.08);
}
function tape() {
  const g = group([cyl(.034, .034, .022, 48), hide(0x4a2a14), 0, .034, 0, PI / 2], [ring(.034, .002), brass(), 0, .034, .012], [ring(.034, .002), brass(), 0, .034, -.012], [cyl(.008, .008, .028), brass(), 0, .034, 0, PI / 2]), m = printed(1024, 48, (g, w, h) => { g.fillStyle = '#f0e2a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c1a14'; for (let i = 0; i < 96; i++) g.fillRect(i * w / 96, 0, 2, i % 6 ? 13 : 26); for (let i = 1; i < 16; i++) words(g, i, i * 64 - 14, 33, '700 24px Arial', '#1c1a14'); });
  g.add(new THREE.Mesh(sheet(90, 4, (u, v) => [-.030 - .165 * u, .001 + v * .021, .024 + .016 * sin(u * 9)], { uv: (u, v) => [u, v] }), m)); return g;
}

// a suitcase, open, with things in it that fell off something
function suitcase() {
  const card = mat(0x8a5a30, { roughness: .55, clearcoat: .2 }), dark = hide(0x4a2a14), lining = mat(0xc9b48a, { roughness: .9, side: THREE.DoubleSide }), W = .235, D = .125, H = .062, g = group([box(W, H, .004), card, 0, H / 2, D / 2], [box(W, H, .004), card, 0, H / 2, -D / 2], [box(.004, H, D), card, W / 2, H / 2], [box(.004, H, D), card, -W / 2, H / 2], [box(W, .004, D), lining, 0, .004]); for (const x of [-1, 1]) g.add(...group([box(.020, H + .002, .007), dark, x * W * .30, H / 2, D / 2 + .001], [box(.016, .012, .005), brass(), x * W * .30, H - .012, D / 2 + .006], [ball(.011), dark, x * W / 2, .010, D / 2], [ball(.011), dark, x * W / 2, H - .008, D / 2]).children);
  g.add(...group([tube([V(-.030, H * .55, D / 2 + .004), V(-.026, H * .50, D / 2 + .020), V(.026, H * .50, D / 2 + .020), V(.030, H * .55, D / 2 + .004)], .0045, { seg: 10 }), dark]).children); const lid = group([box(W, .125, .004), lining, 0, .062], [box(W, .125, .004), card, 0, .062, -.028], [box(W, .004, .028), card, 0, .125, -.014], [box(.004, .125, .028), card, W / 2, .062, -.014], [box(.004, .125, .028), card, -W / 2, .062, -.014]); g.add(at(lid, 0, H, -D / 2 + .004, 0, 1, 0, -.20));
  const nylon = mat(0xc08a68, { transparent: true, opacity: .72, roughness: .35, sheen: 1 }); for (const x of [-.070, -.038]) g.add(new THREE.Mesh(sheet(14, 40, (u, v) => { const w = .024 - .006 * v, p = v < .35 ? [0, H + .012 + .010 * sin(v / .35 * PI / 2), -.02 + v / .35 * (D / 2 + .026)] : [0, H + .022 - (v - .35) / .65 * .078, D / 2 + .008 + .004 * sin(v * 8)]; return [x + (u - .5) * w + .004 * sin(v * 5), p[1] + .002 * sin(u * 9), p[2]]; }), nylon));
  const bottle = (x, h) => group([lathe([[0, 0], [.014, 0], [.0145, .05], [.013, .062], [.006, .076], [.006, .095], [0, .096]], 32), mat(0x23401f, { roughness: .08, clearcoat: 1 }), x, h, 0], [cyl(.0068, .0068, .016), mat(0xc9a02c, { metalness: .8, roughness: .3 }), x, h + .092, 0], [cyl(.0149, .0149, .026, 32), mat(0xf0e6c8), x, h + .030]); g.add(bottle(.028, .034), at(bottle(0, 0), .064, .030, .004, 0, 1, -.14)); g.add(...group([box(.030, .050, .016), mat(0xd8c9a0), .096, .066, .03, 0, .2], [box(.031, .012, .017), mat(0x9a1c22), .096, .070, .03, 0, .2]).children); return g;
}
function watches() { const g = new THREE.Group(); [0, 1, 2].forEach(i => { const m = i === 1 ? steel() : brass(), a = i * .052; g.add(at(group([cyl(.020, .020, .007, 48), m, 0, .034, 0, PI / 2], [disc(.0172), china(), 0, .034, .0040], [box(.0016, .012, .001), black(), 0, .039, .0050], [box(.009, .0016, .001), black(), .004, .034, .0050], [ring(.0055, .0013), m, 0, .060], [box(.004, .006, .004), m, 0, .055]), a, 0, 0, 0, 1, 0, -.18)); }); return at(all(g), -.05); }

// upside-down cakes on a plate, one for everybody
function cakes() {
  const sponge = mat(0xd9a650, { roughness: .9 }), top = mat(0xe8a72c, { roughness: .16, clearcoat: 1 }), cherry = mat(0xb01020, { roughness: .1, clearcoat: 1 }), one = () => group([lathe([[0, 0], [.030, 0], [.033, .004], [.036, .022], [.034, .027], [0, .027]], 40), sponge], [ring(.0205, .0082), top, 0, .0275, 0, PI / 2], [lathe([[0, .0285], [.031, .0285], [.035, .026], [.036, .020]], 40), top], [ball(.0095), cherry, 0, .032]);
  const g = group([lathe([[0, .004], [.040, .004], [.070, .010], [.105, .017], [.106, .019], [.070, .014], [0, .008]], 64), china()], [ring(.1045, .0014), mat(0x7fa6c9), 0, .0185, 0, PI / 2]); [[-.052, .012, .012], [.052, .012, .012], [0, .012, .052], [0, .012, -.040], [-.024, .041, .010], [.036, .041, .016], [.006, .070, .012]].forEach(p => g.add(at(one(), ...p))); return g;
}
// the platoon's medical bag
function satchel() {
  const m = wool(0x8a7a4e, { bumpScale: .7 }), dark = wool(0x74663f, { bumpScale: .7 }), red = mat(0xc01820, { roughness: .8 }); return group([slab(rounded(.120, .105, .012), .048, .006), m], [slab(rounded(.126, .062, .010), .004, .003), dark, 0, .046, .032], [cyl(.021, .021, .002, 40), mat(0xf4f1e6), 0, .078, .038, PI / 2], [box(.026, .0085, .002), red, 0, .078, .040], [box(.0085, .026, .002), red, 0, .078, .040], [box(.014, .040, .004), hide(), 0, .036, .036], [box(.016, .011, .005), brass(), 0, .032, .038], [tube([V(-.058, .096, 0), V(-.052, .135, -.006), V(-.012, .158, -.010), V(.034, .146, -.006), V(.058, .096, 0)], .0040, { seg: 8, flat: .6 }), dark]);
}

// a long knitted scarf, claret and blue, on his mother's orders
function longScarf(b, f) {
  const F = form(b, f), RED = '#7c1530', BLUE = '#79b4dc', stripes = (n, turn) => wool(0xffffff, { map: picture(turn ? 1024 : 64, turn ? 64 : 1024, (g, w, h) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? BLUE : RED; turn ? g.fillRect(i * w / n, 0, w / n + 1, h) : g.fillRect(0, i * h / n, w, h / n + 1); } }) }), g = new THREE.Group(), fold = (a, v) => .0030 * sin(v * 15 + 3 * sin(a * 2));
  g.add(band(F, .200, .252, .010, stripes(18, true), { fold, lean: .010 }), band(F, .222, .276, .018, stripes(18, true), { fold, lean: -.006 }));
  for (const [s, a, long, tilt, out] of [[.252, -.05, .215, -.26, .028], [.238, .05, .175, .16, .024]]) { const p = F.on(s, a, out), W = .056, hang = (u, v) => [p.x + (u - .5) * W * (1 - .1 * sin(v * 3)) + tilt * long * v, p.y - long * v, p.z + .010 * sin(v * 2.4) - .012 * v + .003 * sin(u * 9 + v * 4)]; g.add(new THREE.Mesh(sheet(16, 40, hang), stripes(long > .2 ? 12 : 10))); const list = []; for (let i = 0; i <= 26; i++) list.push([V(...hang(i / 26, 1)), V((rnd() - .5) * .006, -.018 - rnd() * .004, 0), i % 2 ? 0x79b4dc : 0x7c1530]); g.add(hairs(list, 0x7c1530, { thick: .0016, bow: 1 })); } return g;
}
// a hot-water bottle in a knitted cover, and a comic
const bottle = () => group([slab(rounded(.120, .165, .030), .020, .014, 12), wool(0x79b4dc, { bumpScale: .9 }), 0, .014], [slab(rounded(.052, .034, .008), .012, .006, 8), mat(0xa8352c, { roughness: .5 }), 0, .190], [cyl(.0135, .0135, .020), mat(0x1c1c1e), 0, .238]);

export const HARBOUR_PROPS = {
  'Captain Mainwaring': { make: () => all(at(plan(), -.665, 0, -.03, .12), at(stick(), -.520, 0, .02, 0, .80, -.10, -.06)), wear: (b, f) => { const F = form(b, f); return all(officerCap(F), specs(F, { r: .031, frame: 0xb98f3a, shiny: .9 })); } },
  'Warden Hodges': { make: () => all(at(lamp(), -.670, 0, 0, .20, 1.05), at(whistle(), .385, 0, .06, 0, 1.0)), wear: (b, f) => helmet(form(b, f)) },
  'Sergeant Wilson': { make: () => all(at(newspaper(), -.680, 0, -.03, .14, 1.05), at(teacup(), .385, 0, .06, -.4, .95)), wear: (b, f) => forageCap(form(b, f), { over: .34 }) },
  'Corporal Jones': { make: () => all(at(sausages(), -.625, 0, 0, 0, .86), at(medals(), .385, 0, .05, 0, .9)), wear: (b, f) => { const F = form(b, f); return all(forageCap(F), whiteMoustache(F)); } },
  'Private Frazer': { make: () => all(at(casket(), -.685, 0, -.02, .16), at(tape(), .430, 0, .06)), wear: (b, f) => topHat(form(b, f)) },
  'Private Walker': { make: () => all(at(suitcase(), -.680, 0, -.02, .10), at(watches(), .385, 0, .05)), wear: (b, f) => feltHat(form(b, f), .185, { felt: 0x5a4632, ribbon: 0x17130f, dent: .016, droop: .10, tilt: -.05 }) },
  'Private Godfrey': { make: () => all(at(cakes(), -.675, 0, 0, 0, 1.05), at(satchel(), .390, 0, .03, -.10, .85)), wear: (b, f) => { const F = form(b, f); return all(forageCap(F), specs(F, { r: .028, frame: 0xc9cdd0, half: true, shiny: 1 })); } },
  'Private Pike': { make: () => all(at(bottle(), -.680, 0, -.02, .10, 1, 0, -.08)), wear: longScarf },
};
