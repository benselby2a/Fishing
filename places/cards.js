// Things drawn once as a flat picture and stood up many times: bare trees, and what reeds are cut from as well.
import * as THREE from '../lib/three.module.min.js';
import { dress } from '../js/air.js';
import { frosted } from '../js/frost.js';
import { lerp, mulberry } from '../js/strait.js';

export const cut = (c, w, h, fill) => { const d = c.getContext('2d').getImageData(0, 0, w, h).data, px = new Uint8Array(d.buffer.slice(0)); for (let i = 0; i < px.length; i += 4) if (px[i + 3] < 24) { px[i] = fill[0]; px[i + 1] = fill[1]; px[i + 2] = fill[2]; }
  const t = new THREE.DataTexture(px, w, h); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t; };
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.lineCap = 'round'; return [c, g]; };       // drawn upside down: the picture's first row is the bottom of the card
export function treePicture() {       // four bare trees: alder, willow, birch, alder again
  const S = 1024, [c, g] = canvas(S * 2, S), r = mulberry(17), R = (a, b) => a + (b - a) * r();
  const fork = (x, y, a, L, w, n, spread, up) => { const x1 = x + Math.cos(a) * L, y1 = y + Math.sin(a) * L, v = R(.8, 1.2); g.strokeStyle = `rgb(${92 * v | 0},${80 * v | 0},${70 * v | 0})`; g.lineWidth = Math.max(1, w); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + x1) / 2 + R(-4, 4), (y + y1) / 2 + R(-4, 4), x1, y1); g.stroke(); if (n <= 0) return;
    fork(x1, y1, lerp(a + R(-.22, .22), Math.PI / 2, up), L * R(.78, .92), w * .76, n - 1, spread, up); const kids = n > 6 ? 1 : 2; for (let i = 0; i < kids; i++) { const way = kids === 1 ? (n % 2 ? 1 : -1) : i ? 1 : -1; fork(x1, y1, lerp(a + way * spread * R(.8, 1.7), Math.PI / 2, up * .6), L * R(.55, .8), w * R(.42, .6), n - (r() < .3 ? 2 : 1), spread, up); } };
  [[.44, .14, 22], [.62, .05, 34], [.34, .18, 13], [.50, .10, 20]].forEach(([spread, up, w], i) => { g.save(); g.beginPath(); g.rect(i * 512, 0, 512, S); g.clip(); fork(i * 512 + 256, -6, Math.PI / 2 + R(-.05, .05), i === 1 ? 130 : 165, w, 8, spread, up); g.restore(); });
  return cut(c, S * 2, S, [84, 74, 66]);
}
export const cards = (map, o = {}, f) => { const m = dress(new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide, alphaTest: .4, alphaToCoverage: true }), { soft: true, glow: o.glow ?? .5, sway: o.sway ?? .012, alpha: `vec2 mx = dFdx(vMapUv) * vec2(${map.image.width}., ${map.image.height}.), my = dFdy(vMapUv) * vec2(${map.image.width}., ${map.image.height}.); float size = .5 * log2(max(dot(mx, mx), dot(my, my)) + 1e-6), mip = max(0., size); diffuseColor.a *= 1. + mip * ${(o.fat ?? .28).toFixed(2)};`, surf: o.surf });
  if (f) frosted(m, f);
  // far off, a twig is thinner than a dot of the screen: it fades by how much of the dot it covers. Cut to a hard edge it would flick in and out as you turn, and again in the water
  const was = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { was(s, r); s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', '{ float fade = smoothstep(-.2, 1.1, size), lo = mix(.4, .06, fade), hi = max(lo + fwidth(diffuseColor.a), mix(.4, .85, fade)); diffuseColor.a = smoothstep(lo, hi, diffuseColor.a); if (diffuseColor.a <= 0.) discard; }'); };
  return m; };
