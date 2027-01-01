// What the town is made of: brick in Flemish bond, painted render, clay tiles and slates, rough quay stone, and window glass. The patterns are worked out once, here, into small
// pictures that repeat. The graphics chip keeps smaller and smaller copies of them, so that far off they blur to their own average instead of glittering, and reading one is cheaper than working out noise.
// Walls carry two numbers at each corner, in place of a place in a picture: how dirty (under eaves and sills) and how damp (near the ground). Panes carry where you are in the window, which
// window it is, and its glazing bars: see pane() in houses.js.
import * as THREE from '../lib/three.module.min.js';
import { NOISE, dress } from '../js/air.js';
import { frosted } from '../js/frost.js';

const hash = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s + 1, 1274126177); h = Math.imul(h ^ h >>> 13, 1103515245); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
// smooth noise n by n dots that repeats, w by h lumps across it
function field(n, w, h, s, out, k) { const X = new Int32Array(n), A = new Float32Array(n); for (let x = 0; x < n; x++) { const p = x / n * w, f = p - Math.floor(p); X[x] = Math.floor(p); A[x] = f * f * (3 - 2 * f); } const lump = new Float32Array((w + 1) * (h + 1)); for (let y = 0; y <= h; y++) for (let x = 0; x <= w; x++) lump[y * (w + 1) + x] = hash(x % w, y % h, s);
  for (let y = 0; y < n; y++) { const p = y / n * h, j = Math.floor(p), f = p - j, b = f * f * (3 - 2 * f), r = j * (w + 1); for (let x = 0; x < n; x++) { const i = r + X[x], a = A[x], u = lump[i] + (lump[i + 1] - lump[i]) * a, v = lump[i + w + 1] + (lump[i + w + 2] - lump[i + w + 1]) * a; out[y * n + x] += k * (u + (v - u) * b); } } return out; }
const layers = (n, w, h, many, s) => { const out = new Float32Array(n * n); let k = .5, t = 0; for (let i = 0; i < many; i++, k *= .55) t += k; k = .5 / t; for (let i = 0; i < many; i++, k *= .55) field(n, w << i, h << i, s + i, out, k); return out; };
function picture(n, px) { const t = new THREE.DataTexture(px, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }
// tone, joint, and the slope of the surface each way, from how high each dot stands
function relief(n, tone, joint, high, k) { const px = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, o = i * 4, r = y * n, u = high[r + (x + n - 1) % n] - high[r + (x + 1) % n], v = high[(y + n - 1) % n * n + x] - high[(y + 1) % n * n + x]; px[o] = clamp(tone[i]) * 255; px[o + 1] = clamp(joint[i]) * 255; px[o + 2] = clamp(.5 + u * k) * 255; px[o + 3] = clamp(.5 + v * k) * 255; } return picture(n, px); }

// 2.7 m of wall: 36 courses, each a stretcher and a header by turns, eight pairs to a course
function brickwork(n = 256) { const tone = new Float32Array(n * n), joint = new Float32Array(n * n), high = new Float32Array(n * n), M = 2.7, px = M / n, grain = layers(n, 32, 32, 2, 50);
  for (let y = 0; y < n; y++) { const v = (y + .5) / n * 36, row = Math.floor(v), dv = Math.min(v - row, 1 - v + row) * .075; for (let x = 0; x < n; x++) { const p = ((x + .5) / n * 8 + (row % 2 ? .5 : 0)) % 8, pair = Math.floor(p), f = (p - pair) * .3375, head = f > .225, du = head ? Math.min(f - .225, .3375 - f) : Math.min(f, .225 - f), i = y * n + x, j = Math.max(clamp(.5 + (.0055 - du) / px), clamp(.5 + (.0055 - dv) / px)), h = hash(pair * 2 + head, row, 3), burnt = head && hash(pair, row, 9) < .3;
    joint[i] = j; tone[i] = (burnt ? .12 + .2 * h : .26 + .6 * h) + (grain[i] - .5) * .35; high[i] = (1 - j) * (.8 + .2 * h) + grain[i] * .25; } } return relief(n, tone, joint, high, .30); }
// twelve tiles by sixteen courses; each stands over the one below it, and a few have slipped
function tiling(n = 256) { const tone = new Float32Array(n * n), joint = new Float32Array(n * n), high = new Float32Array(n * n), grain = layers(n, 24, 24, 2, 70);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, u0 = (x + .5) / n * 12, r0 = Math.floor((y + .5) / n * 16), c0 = Math.floor(u0 + (r0 % 2) * .5) % 12, v = ((y + .5) / n * 16 + (hash(c0, r0, 5) - .5) * .16 + 16) % 16, row = Math.floor(v), fv = v - row, u = (u0 + (row % 2) * .5) % 12, c = Math.floor(u), fu = u - c, side = Math.min(fu, 1 - fu) * n / 12, h = hash(c, row, 4);
    joint[i] = Math.max(clamp((fv - .80) * 7), clamp(1.1 - side) * .8); tone[i] = .18 + .62 * h + (grain[i] - .5) * .4; high[i] = (1 - fv) * .9 + (1 - clamp(1.2 - side)) * .2 + grain[i] * .2 + h * .15; } return relief(n, tone, joint, high, .28); }
// 3.2 m of quay wall: blocks of stone in courses of all depths, no two the same length
function masonry(n = 512) { const tone = new Float32Array(n * n), joint = new Float32Array(n * n), high = new Float32Array(n * n), grain = layers(n, 16, 16, 4, 90), wob = layers(n, 8, 8, 3, 97), M = 3.2, px = M / n, cut = (many, s, lo) => { const l = Array.from({ length: many }, (_, i) => lo + hash(i, s, 11)), t = l.reduce((a, b) => a + b, 0); let a = 0; return [0, ...l.map(v => a += v / t * M)]; }, rows = cut(15, 1, .55), blocks = rows.slice(1).map((_, i) => cut(6 + Math.floor(hash(i, 2, 12) * 4), i + 20, .45));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, w = (wob[i] - .5) * .05, v = ((y + .5) * px + w + M) % M, u0 = ((x + .5) * px + w * .8 + M) % M; let r = 1; while (v > rows[r]) r++; const b = blocks[r - 1]; let c = 1; while (u0 > b[c]) c++; const d = Math.min(v - rows[r - 1], rows[r] - v, u0 - b[c - 1], b[c] - u0), j = clamp(.5 + (.009 + .012 * grain[i] - d) / (px * 1.6)), h = hash(c, r, 13);
    joint[i] = j; tone[i] = .12 + .6 * h + (grain[i] - .5) * .75; high[i] = clamp(d / .035) * 1.4 + grain[i] * 1.6 + h * .3; } return relief(n, tone, joint, high, .20); }
// dirt: broad stains, runs of wet down a wall, grain, and spots of lichen
function dirt(n = 256) { const a = layers(n, 4, 4, 5, 20), b = layers(n, 40, 2, 3, 30), c = layers(n, 48, 48, 2, 40), d = layers(n, 14, 14, 4, 60), px = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { px[i * 4] = clamp((a[i] - .5) * 1.7 + .5) * 255; px[i * 4 + 1] = clamp((b[i] - .5) * 1.9 + .5) * 255; px[i * 4 + 2] = clamp((c[i] - .5) * 1.5 + .5) * 255; px[i * 4 + 3] = clamp((d[i] - .56) * 7) * 255; } return picture(n, px); }
const kept = {}, once = (k, f) => ({ value: kept[k] ||= f() }); export const dirtMap = () => once('dirt', dirt), brickMap = () => once('brick', brickwork), stoneMap = () => once('stone', masonry);

const HEAD = `${NOISE}
uniform sampler2D tDirt, tSkin; vec3 tilted = vec3(0.); float worn = .9;
// how far a pixel's width lies over a line w wide at nought: never on or off, so it cannot flicker
float lineOver(float x, float w, float px) { px = max(px * 1.5, 1e-4); return clamp((min(x + px * .5, w * .5) - max(x - px * .5, -w * .5)) / px, 0., 1.); }`;
// the lumps of a picture, as a lean of the surface: run is the way along the wall, up the way up it
const LEAN = k => `tilted = (vec3(T.x, 0., T.y) * (skin.b * 2. - 1.) + up3 * (skin.a * 2. - 1.)) * ${k};`, BUMP = 'normal = normalize(normal + (viewMatrix * vec4(tilted, 0.)).xyz);', ROUGH = 'roughnessFactor = worn;';
const WALL = 'vec3 P = vMurkPos; vec2 T = normalize(vec2(-wn.z, wn.x) + 1e-4); float u = dot(P.xz, T); vec3 up3 = vec3(0., 1., 0.); vec2 W = vec2(u, P.y); vec4 big = texture2D(tDirt, W / 9.), runs = texture2D(tDirt, W * vec2(.20, .17) + .37); float foul = vUv.x, wet = vUv.y;';
const made = (o, uniforms, surf, snow) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, ...o }); m.defines = { ...m.defines, USE_UV: '' }; return frosted(dress(m, { fragHead: HEAD, uniforms, surf, bump: BUMP, rough: ROUGH }), snow); };
const SNOW = { snow: .8, frost: .05, above: 2, edge: .7, scale: 1.2 };

export const skins = {
  // brick to brick it varies, with burnt ends among them; pale mortar; soot and runs below eaves and sills, and a dark, green-tinged foot where the wet rises
  brick: () => made({}, { tSkin: brickMap(), tDirt: dirtMap() }, `${WALL} vec4 skin = texture2D(tSkin, W / 2.7); vec3 c = diffuseColor.rgb; float k = skin.r - .5;
    c *= (1. + 1.25 * k) * (.72 + .56 * big.r); c = mix(c, c * vec3(1.18, .98, .80), smoothstep(.1, .35, k) * .7); c = mix(c, c * vec3(.80, .92, 1.12), smoothstep(.45, .7, runs.r) * .6); c = mix(c, vec3(.36, .33, .28) * (.7 + .5 * big.r), skin.g * .52);
    c = mix(c, vec3(.52, .47, .42), smoothstep(.72, .95, big.a * runs.b + .2 * big.r) * .22); c *= 1. - foul * (.30 + .42 * runs.g); c = mix(c * (1. - .50 * wet), vec3(.075, .080, .045), wet * .42 * runs.r); diffuseColor.rgb = c; worn = mix(.94, .70, wet * .7); ${LEAN('.55')}`, SNOW),
  // render under old paint: never quite even, chalky in places, grey runs where the water comes down, green at the foot
  render: () => made({}, { tSkin: brickMap(), tDirt: dirtMap() }, `${WALL} vec4 skin = vec4(.5); vec3 c = diffuseColor.rgb; vec4 fine = texture2D(tDirt, W / 2.3); c *= .80 + .24 * big.r + .10 * fine.b + .08 * fine.r; c = mix(c, c * vec3(1.04, .98, .88), smoothstep(.4, .75, runs.r) * .8); float run = smoothstep(.42, .95, runs.g);
    c *= 1. - .12 * run * smoothstep(.35, .7, big.r); c *= 1. - foul * (.24 + .46 * runs.g); c = mix(c * (1. - .36 * wet), vec3(.13, .135, .085), wet * (.18 + .42 * smoothstep(.35, .7, runs.r))); diffuseColor.rgb = c; worn = mix(.88, .62, wet * .6); skin.b = .5 + (fine.r - .5) * .25; skin.a = .5 + (big.b - .5) * .25; ${LEAN('.30')}`, SNOW),
  // woodwork, leadwork and the rest: a little faded, a little dirty
  plain: () => made({}, { tSkin: brickMap(), tDirt: dirtMap() }, 'vec3 P = vMurkPos; vec4 a = texture2D(tDirt, vec2(P.x + P.z, P.y) / 4.1); diffuseColor.rgb *= .76 + .26 * a.r + .14 * a.g; worn = .62 + .2 * a.r;', SNOW),
  // clay or slate, by the colour given; metal if it is pale. Tile by tile, darker under each course, with weathered patches, lichen, and moss where it lies wet
  roof: () => made({}, { tSkin: once('tiles', tiling), tDirt: dirtMap() }, `vec3 P = vMurkPos; vec2 T = normalize(vec2(-wn.z, wn.x) + 1e-4); float flatness = clamp(wn.y, 0., .95), lean = sqrt(1. - flatness * flatness), run = dot(P.xz, T), up = P.y / max(.25, lean), slate = step(diffuseColor.r, diffuseColor.b * 1.15), metal = slate * step(.3, diffuseColor.r); vec3 up3 = vec3(-wn.x * wn.y, lean * lean, -wn.z * wn.y) / max(.25, lean); vec2 W = vec2(run, up);
    vec4 skin = texture2D(tSkin, W / mix(2.5, 3.5, slate)), big = texture2D(tDirt, W / 11.), spot = texture2D(tDirt, W / 3.7 + .41); skin = mix(skin, vec4(.5, 0., .5, .5), metal); vec3 c = diffuseColor.rgb; float k = skin.r - .5; c *= (1. + mix(1.5, .95, slate) * k) * (.66 + .62 * big.r);
    vec3 warm = mix(c * vec3(1.22, 1., .78), c * vec3(.74, .78, .92), smoothstep(-.18, .2, -k)); c = mix(warm, c * mix(vec3(1.10, 1.02, .92), vec3(.88, .97, 1.12), smoothstep(-.2, .2, k)), slate); float gap = up / mix(.33, .42, slate), px = fwidth(gap), row = mix(lineOver(fract(gap) - .5, .24, px), .24, smoothstep(.3, .75, px)) * (1. - metal); c *= 1. - .48 * max(skin.g * .9, row * .8);
    c = mix(c, vec3(.33, .32, .22), spot.a * smoothstep(.35, .7, big.g) * .42 * (1. - metal)); c = mix(c, vec3(.085, .095, .030), smoothstep(.58, .82, big.r * .6 + spot.r * .4) * .55 * (1. - metal)); diffuseColor.rgb = c; worn = mix(.90, .58, slate); float hold = (1. - .6 * max(skin.g, row)) * smoothstep(.30, .62, big.r * .55 + spot.r * .45); ${LEAN('.8')}`, { snow: .74, frost: .07, above: 3, edge: .60, scale: 1.6, by: 'hold' }),
};

// What a window gives back of the sky, or of the dark bank below it: each pane hangs a little out of true, so no two alike. And the bars across it
const PANES = `${HEAD}
// at: the two numbers a pane carries, whole part and fraction
float idOf(vec2 at) { return floor(at.x + 1e-3); } vec2 inPane(vec2 at) { return fract(at + 1e-3); }
vec4 mirror(vec3 P, vec3 n, float id, float y, vec3 sun) { vec3 v = normalize(P - cameraPosition); float a = h21(vec2(id, 3.)), b = h21(vec2(id, 8.)); n = normalize(n + vec3(a - .5, (b - .42) * .8, a - .5) * .075); float f = .13 + .87 * pow(1. - abs(dot(v, n)), 5.); vec3 r = reflect(v, n); vec3 sky = skyBase(normalize(vec3(r.x, max(r.y, .03), r.z)), sun); return vec4(mix(sky * .16, sky * (.72 + .5 * a), smoothstep(-.035, .03, r.y + y * .03)), f); }
float bars(vec2 at) { float s = floor(at.y + 1e-3); vec2 m = vec2(mod(s, 8.), mod(floor(s / 8.), 8.)), q = inPane(at) * m, e = fwidth(at) * m; if (m.x < 1. || m.y < 1.) return 0.; vec2 j = floor(q + .5), o = step(vec2(.5), j) * step(j, m - .5); return max(lineOver(fract(q.x + .5) - .5, .034 * m.x, e.x) * o.x, lineOver(fract(q.y + .5) - .5, (abs(j.y * 2. - m.y) < .1 ? .052 : .024) * m.y, e.y) * o.y); }
// how much of the room a curtain or a blind hides, by the kind of window: some have neither
float drawn(float id, vec2 q) { float k = h21(vec2(id, 21.)), w = .13 + .14 * h21(vec2(id, 5.)), e = fwidth(q.x) + .02; if (id < .5 || k < .28) return 0.; if (k < .70) return smoothstep(w + e, w - e, min(q.x, 1. - q.x)); if (k < .88) return smoothstep(.0, .03 + fwidth(q.y), q.y - (.35 + .5 * w * 3.)); return .55; }
float folds(vec2 q) { float e = fwidth(q.x) * 15.; return mix(.5 + .5 * sin(q.x * 95.), .5, smoothstep(.15, .6, e)); }`;
const glazed = m => { m.defines = { ...m.defines, USE_UV: '' }; return m; };
// dark by day, with the sky in it. The colour given is that of its curtains
skins.glass = () => dress(glazed(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .25 })), { fragHead: PANES, uniforms: { tDirt: dirtMap() }, surf: `vec2 q = inPane(vUv); float id = idOf(vUv), bar = bars(vUv), dark = mod(floor(floor(vUv.y + 1e-3) / 64.), 2.), c = drawn(id, q); vec3 room = mix(vec3(.022, .026, .032), vec3(.055, .052, .048), h21(vec2(id, 2.)) * q.y); diffuseColor.rgb = mix(room, diffuseColor.rgb * (.55 + .3 * folds(q)), c) * (1. - .55 * smoothstep(.80, 1., q.y)) * (1. - .25 * smoothstep(.10, .0, q.x)); diffuseColor.rgb = mix(diffuseColor.rgb, dark > .5 ? vec3(.07, .065, .065) : vec3(.60, .59, .56), bar);`,
  last: '{ vec4 s = mirror(vMurkPos, wn, id, q.y, uSun); outgoingLight = mix(outgoingLight, s.rgb, s.a * (1. - bar)); }' });
// somebody in: brightest near the lamp, curtains glowing at the sides, the furniture dark along the bottom
skins.lit = () => dress(glazed(new THREE.MeshBasicMaterial({ vertexColors: true })), { fragHead: PANES, uniforms: { tDirt: dirtMap() }, last: `{ vec2 q = inPane(vUv); float id = idOf(vUv), bar = bars(vUv), c = drawn(id, q); vec3 n = normalize(cross(dFdx(vMurkPos), dFdy(vMurkPos))); if (dot(n, cameraPosition - vMurkPos) < 0.) n = -n;
  if (id > .5) { vec2 lamp = vec2(.25 + .5 * h21(vec2(id, 11.)), .45 + .35 * h21(vec2(id, 12.))), d = (q - lamp) * vec2(1., .8); float g = .42 + .85 * exp(-dot(d, d) * 5.5); g *= mix(.55, 1., smoothstep(.02, .30, q.y + .14 * h21(vec2(floor(q.x * 3.), id)))); g = mix(g, .50 + .22 * folds(q), c * .85); outgoingLight *= g * (1. - .30 * smoothstep(.86, 1., q.y)) * mix(vec3(1.), vec3(1.05, .86, .68), c); outgoingLight = mix(outgoingLight, outgoingLight * .22 + .03, bar); vec4 s = mirror(vMurkPos, n, id, q.y, uSun); outgoingLight += s.rgb * s.a * .5 * (1. - bar); } }` });
