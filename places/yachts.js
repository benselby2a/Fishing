// Boats on their moorings, no two neighbours alike: which sort each is, her colours, her fenders and ropes, and some with Christmas lights up the rigging. Hulls and fittings come from boatshape.js, sailkinds.js
// and motorkinds.js. All of them go into a few meshes, one for the solid parts and one for the wires in each direction you can look; the graphics chip has them lift and swing a little
import * as THREE from '../lib/three.module.min.js';
import { NOISE, dress } from '../js/air.js';
import { frosted } from '../js/frost.js';
import { clamp, lerp, mulberry } from '../js/strait.js';
import { Craft, Heap, SOFTLINE } from './boatshape.js'; import { extend } from '../js/modelkit.js';
import { PONTOONS } from './lymington.js';
import { WHITE, classic, modern } from './sailkinds.js';
import { cruiser, cuddy, fisher, flybridge, rib } from './motorkinds.js';

const NAVY = [.022, .040, .105], OFF = [.70, .68, .60], GREEN = [.022, .085, .060], WINE = [.17, .020, .028], SKY = [.22, .36, .45], SLATE = [.10, .12, .135], RED = [.28, .035, .028], BLUE = [.035, .12, .30], BLACK = [.028, .030, .034], SAND = [.42, .35, .24], GREY = [.30, .32, .33];
// topsides, boot-top, stripe, antifouling
const COATS = { white: [WHITE, NAVY, NAVY, NAVY], navy: [NAVY, WHITE, [.55, .45, .22], [.15, .035, .028]], cream: [OFF, GREEN, GREEN, [.15, .035, .028]], red: [WHITE, RED, RED, BLACK], green: [GREEN, WHITE, WHITE, [.15, .035, .028]], wine: [WINE, WHITE, [.55, .45, .22], BLACK], sky: [SKY, WHITE, WHITE, NAVY], slate: [SLATE, WHITE, GREY, BLACK], blue: [BLUE, WHITE, WHITE, [.15, .035, .028]], black: [BLACK, WHITE, [.55, .45, .22], [.15, .035, .028]], plain: [WHITE, GREY, GREY, BLACK] };
const CLOTH = { navy: [.030, .055, .15], green: [.022, .085, .055], wine: [.19, .028, .035], sand: SAND, grey: [.20, .215, .225], blue: [.035, .13, .33], black: [.035, .037, .042] };
const SORTS = { modern: [modern, ['white', 'white', 'plain', 'navy', 'red', 'slate'], ['navy', 'grey', 'blue', 'wine', 'green']], classic: [classic, ['navy', 'cream', 'green', 'wine', 'white', 'black'], ['sand', 'green', 'navy', 'wine']], flybridge: [flybridge, ['white', 'plain', 'navy'], ['navy', 'black', 'sand']],
  fisher: [fisher, ['blue', 'white', 'green', 'cream', 'red', 'navy', 'sky'], ['navy']], cruiser: [cruiser, ['white', 'plain', 'navy', 'slate'], ['navy', 'black', 'grey', 'blue', 'wine']], cuddy: [cuddy, ['cream', 'sky', 'navy', 'green', 'red', 'white'], ['green', 'blue', 'grey', 'sand', 'navy']], rib: [rib, ['plain'], ['black']] };
const TUBES = [[[.055, .058, .065], [.34, .36, .37]], [[.30, .32, .33], [.05, .05, .055]], [[.50, .11, .02], [.05, .05, .055]], [[.025, .05, .13], [.5, .5, .48]]];

// who is who: of the sorts and colours that would do, the one least used by the boats lying near
function choose(list) {
  const done = []; return list.map(([x, z, long, , sort, lit], i) => {
    const r = mulberry(i * 7919 + Math.round(long * 100) + 11), near = done.filter(d => Math.hypot(d.x - x, d.z - z) < 20), pick = (l, by, all) => l.map((v, j) => [v, near.filter(d => by(d) === v).length * 9 + (all ? done.filter(d => by(d) === v).length * .9 : 0) + r() * 1.5 + j * .05]).sort((a, b) => a[1] - b[1])[0][0];
    const kind = pick(sort < 2 ? lit ? ['modern', 'classic'] : long > 8.6 ? ['modern', 'classic', 'modern', 'flybridge'] : ['classic', 'modern'] : long < 5.4 ? ['cuddy', 'rib', 'fisher'] : ['fisher', 'cruiser', 'cuddy', 'rib'], d => d.kind, true), coat = pick(SORTS[kind][1], d => d.coat), cloth = pick(SORTS[kind][2], d => d.cloth), me = { x, z, kind, coat, cloth, r }; done.push(me); return me; });
}
const options = ({ kind, coat, cloth, r }) => { const [hull, boot, stripe, foul] = COATS[coat], [tube, band] = TUBES[Math.floor(r() * 4)], o = { hull, boot, stripe, foul, cover: CLOTH[cloth], tube, band, round: r() < .45, hood: r() < .6, wood: r() < .4, teak: r() < .4, jib: r() < .7, slots: r() < .5, strip: r() < .7, radar: r() < .35, top: r() < .5 ? OFF : WHITE, sprit: kind === 'classic' && r() < .35 ? .7 : 0, forward: r() < .45, pots: r() < .55, outboard: r() < .5, light: r() < .25 ? .75 : 0, engine: r() < .7 ? BLACK : r() < .5 ? [.62, .63, .63] : GREY, trim: r() < .4 ? [.30, .31, .32] : undefined };
  if (kind === 'rib') { o.hull = r() < .5 ? GREY : WHITE; o.top = r() < .5 ? WHITE : [.16, .17, .18]; } if (kind === 'cuddy') o.wood = coat !== 'white' && coat !== 'red' && r() < .6; return o; };

// where the pontoon she lies on is: which side of her, and how far off
function berth(c) { let best = 4.5, at; for (const l of PONTOONS) for (let i = 1; i < l.length; i++) { const [ax, az] = l[i - 1], ux = l[i][0] - ax, uz = l[i][1] - az, k = clamp(((c.x - ax) * ux + (c.z - az) * uz) / (ux * ux + uz * uz || 1)), p = c.within(ax + ux * k, az + uz * k), d = Math.hypot(...p); if (d < best && Math.abs(p[0]) > Math.abs(p[1])) { best = d; at = { q: Math.sign(p[0]), x: Math.abs(p[0]) - 1.2 }; } } return at; }
function moored(c, r, soft) {
  const dock = berth(c), { h } = c, cols = [[.05, .09, .24], [.74, .74, .70], [.06, .062, .07]], col = cols[Math.floor(r() * 3)], rope = r() < .6 ? [.62, .60, .53] : [.08, .10, .17], rim = (u, q) => c.rim(u, q, { in: .08, up: .02 }); c.shine = .45; c.snow = .2;
  for (const q of [-1, 1]) for (const u of q === (dock?.q ?? 1) ? [.24, .50, .70] : r() < .5 ? [.34, .62] : []) { if (soft || !c.sees(.12)) break; const y = h.sheer(u), R = .062 + .006 * c.L, x = q * (c.half(u, .5) + R * .9), z = c.zAt(u, .6), b = Math.max(.14, y - .95); c.pipe([[x, b, z, .02], [x, b + .05, z, R * .75], [x, b + .12, z, R], [x, b + .50, z, R], [x, b + .57, z, R * .7], [x, b + .63, z, .02]], col, 8); c.thin([[x, b + .6, z], [q * (c.half(u, y) + .01), y + .02, z], rim(u, q)], .008, WHITE); }
  c.shine = .8; c.snow = .5; const line = (a, b, sag) => { const n = c.steps(Math.hypot(a[0] - b[0], a[2] - b[2]) * 2, 2, 6); c.thin(Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * Math.sin(t * 3.14159), lerp(a[2], b[2], t), t]; }), .012, rope); };
  if (dock) { const { q, x } = dock, X = q * Math.max(x + .12, h.beam + .1), on = z => [X, .58, z]; line(rim(.93, q), on(c.L * .5 + .3), .10); line(rim(.04, q), on(-c.L * .5 - .2), .08); if (c.D < 60) { line(rim(.74, q), on(-c.L * .05), .06); line(rim(.28, q), on(c.L * .12), .06); } }
  else { line(rim(.97, 1), [.4, -.2, c.L * .5 + 2.6], .05); }
}
function bulbs(c, { head, ends }) { const C = [[1, .42, .10], [1, .50, .16], [1, .38, .08]], R = Math.max(.055, Math.min(.12, c.px * .5)); c.light = 1; c.shine = 1; c.snow = 0; for (const e of ends) { const l = Math.hypot(e[1] - head[1], e[2] - head[2]), n = Math.min(26, Math.floor(l / (c.px * 6))); for (let i = 1; i < n; i++) { const k = i / n, p = e.map((v, j) => lerp(v, head[j], k) - (j === 1 ? .35 * Math.sin(k * 3.14) : 0)), A = [0, 1, 2].flatMap(a => [-1, 1].map(s => p.map((v, j) => v + (j === a ? s * R : 0)))), I = [], m = c.solid.count; A.forEach((v, j) => c.v(v, [0, 1, 0], C[i % 3])); for (const a of [0, 1]) for (const b of [2, 3]) for (const d of [4, 5]) I.push(...((a + b + d) % 2 ? [a, b, d] : [a, d, b])); c.solid.i.push(...I.map(j => j + m)); } } c.light = 0; }

// she rises, rolls and swings; a rope's far end stays where it is tied
const ROCK = { head: 'attribute vec4 aBoat, aKind; uniform float uWash; varying vec4 vKind;', vertex: `{ vKind = aKind; float k = (1. + 5. * uWash) * (1. - aKind.z), o = aBoat.w, s = sin(aBoat.z), c = cos(aBoat.z); vec2 r = transformed.xz - aBoat.xy; float x = r.x * c - r.y * s, z = r.x * s + r.y * c, y = transformed.y, roll = .009 * k * sin(uTime * 1.3 + o * 2.), nod = .004 * k * sin(uTime * .8 + o), turn = .008 * (1. - aKind.z) * sin(uTime * .11 + o);
  vec3 p = vec3(x - y * roll + z * turn, y + x * roll - z * nod + .015 * k * sin(uTime * .9 + o), z + y * nod - x * turn); transformed = vec3(aBoat.x + p.x * c + p.z * s, p.y, aBoat.y - p.x * s + p.z * c); }` };

export function createYachts(scene, list) {
  const uWash = { value: 0 }, uLamp = { value: 1 }, over = { ...ROCK, uniforms: { uWash, uLamp }, rough: 'roughnessFactor = vKind.x;', last: 'outgoingLight = vKind.y > .9 ? diffuseColor.rgb * uLamp : mix(outgoingLight, vec3(1., .60, .27) * uLamp, vKind.y * clamp(uLamp * 1.5 - 1.35, 0., 1.));' }, head = 'varying vec4 vKind; uniform float uLamp;';
  const coat = frosted(dress(new THREE.MeshStandardMaterial({ vertexColors: true }), { ...over, fragHead: head + NOISE, surf: 'diffuseColor.rgb *= mix(.92 + .12 * tn(vec2((vMurkPos.x + vMurkPos.z) * 3., vMurkPos.y * .8), 4096.), 1., vKind.y); diffuseColor.rgb = mix(diffuseColor.rgb * vec3(.62, .64, .55), diffuseColor.rgb, smoothstep(.02, .26, vMurkPos.y + .10 * tn(vec2((vMurkPos.x + vMurkPos.z) * 2., 3.), 4096.)));' }), { snow: .85, frost: .07, above: .5, edge: .66, scale: .5, by: 'vKind.w' });
  const uHalf = { value: new THREE.Vector2(400, 800) }, wire = extend(dress(new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }), { ...over, head: over.head + SOFTLINE.head, uniforms: { ...over.uniforms, uHalf }, fragHead: head + ' varying vec2 vLine;', alpha: SOFTLINE.alpha, soft: true }), 'softline', s => { s.vertexShader = s.vertexShader.replace('#include <logdepthbuf_vertex>', SOFTLINE.vertex); });
  // which way you would be looking to see each: whatever is behind you isn't drawn
  const heaps = [0, 1, 2].map(() => [new Heap(), new Heap(), new Heap()]), who = choose(list), near = b => Math.hypot(b[0], b[1]);
  list.map((b, i) => [b, i]).sort((a, b) => near(b[0]) - near(a[0])).forEach(([b, i]) => {       // the furthest first, as wires are drawn one over another
     const way = Math.atan2(b[0], b[1]), [solid, lines, below] = heaps[Math.abs(way) > 1.75 ? 2 : way < 0 ? 0 : 1], c = new Craft(solid, lines, b, b[0] * 1.7 + b[1], who[i].r, below), o = options(who[i]), e = SORTS[who[i].kind][0](c, o); moored(c, who[i].r, e.tube); if (b[5]) bulbs(c, e); });
  for (const pair of heaps) pair.forEach((h, i) => { if (!h.count) return; const g = h.build(THREE), m = new THREE.Mesh(g, i === 1 ? wire : coat); g.computeBoundingSphere(); g.boundingSphere.radius += 1; m.castShadow = m.receiveShadow = !i; if (i === 1) { m.renderOrder = 11; m.layers.set(1); m.onBeforeRender = r => { r.getDrawingBufferSize(uHalf.value).multiplyScalar(.5); wire.uniformsNeedUpdate = true; }; } if (i === 2) m.layers.set(2); scene.add(m); });       // wires: after the water, and too fine for what the water reflects
  return { set wash(v) { uWash.value = v; }, get wash() { return uWash.value; }, glow(k) { uLamp.value = k; }, update() {}, who };        // wash: 0..1, how much the ferry has them rolling
}
