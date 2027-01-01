// The woods across the water. Each kind of tree is drawn once, from its full shape, into a picture, and the far ones are that picture stood up facing you: truly see-through, and drawn from
// the furthest to the nearest, so that no twig comes and goes as you turn. Cheaper than the shapes were, too.
import * as THREE from '../lib/three.module.min.js';
import { Shape } from './air.js';
import { frosted } from './frost.js';
import { extend } from './modelkit.js';
import { SPOTS } from './strait.js';
import { cards } from '../places/cards.js';

const CELL = 512, ACROSS = 4, DOWN = 2, TALL = 17.5, ROOT = .7;        // a cell of the sheet, in dots; what it shows is TALL metres each way, from ROOT below the ground
// protos: a tree's shape for each kind; map: their twigs and bark
function sheet(renderer, protos, map) {
  const W = CELL * ACROSS, H = CELL * DOWN, rt = new THREE.WebGLRenderTarget(W, H, { samples: 4 }), stage = new THREE.Scene(), eye = new THREE.OrthographicCamera(-TALL / 2, TALL / 2, TALL - ROOT, -ROOT, 1, 60);
  const plain = new THREE.MeshBasicMaterial({ map, vertexColors: true, side: THREE.DoubleSide, alphaTest: .5 }); plain.onBeforeCompile = s => {       // lit from above, so that trunks are dark and every spray stands out from the next
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vUp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvUp = normal;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vUp;'); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\n{ vec3 n = normalize(vUp); float up = smoothstep(.1, .95, n.y), light = .22 + 1.15 * up + .35 * n.x; vec3 c = gl_FragColor.rgb; float l = dot(c, vec3(.3, .6, .1)); c *= light * clamp(l / .075, .35, 2.2); gl_FragColor = vec4(sqrt(clamp(mix(c, vec3(.42, .45, .49), .16 * up), 0., 1.)), 1.); }'); };
  eye.position.set(0, 0, 30); const was = [renderer.getRenderTarget(), renderer.getClearColor(new THREE.Color()), renderer.getClearAlpha(), renderer.autoClear, renderer.toneMapping]; renderer.toneMapping = THREE.NoToneMapping; renderer.setClearColor(0, 0); renderer.autoClear = false; renderer.setRenderTarget(rt); renderer.clear();
  protos.forEach((g, i) => { const m = new THREE.Mesh(g, plain); stage.add(m); rt.viewport.set(i % ACROSS * CELL, Math.floor(i / ACROSS) * CELL, CELL, CELL); renderer.setRenderTarget(rt); renderer.render(stage, eye); stage.remove(m); });
  // read back, so that it outlives a lost page of the graphics chip, and so that what is clear can take the colour of what is not
  const px = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(rt, 0, 0, W, H, px); renderer.setRenderTarget(was[0]); renderer.setClearColor(was[1], was[2]); renderer.autoClear = was[3]; renderer.toneMapping = was[4]; rt.dispose(); plain.dispose();
  const srgb = v => 255 * (v < .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055), to = Uint8Array.from({ length: 256 }, (_, i) => srgb((i / 255) ** 2));
  protos.forEach((_, i) => { const x0 = i % ACROSS * CELL, y0 = Math.floor(i / ACROSS) * CELL, sum = [0, 0, 0, 0], each = f => { for (let y = y0; y < y0 + CELL; y++) for (let x = x0, k = (y * W + x) * 4; x < x0 + CELL; x++, k += 4) f(k); };
    each(k => { for (let j = 0; j < 4; j++) sum[j] += px[k + j]; }); const mean = sum.slice(0, 3).map(v => to[Math.min(255, Math.round(v / (sum[3] || 1) * 255))]);
    each(k => { const a = px[k + 3]; for (let j = 0; j < 3; j++) px[k + j] = a < 20 ? mean[j] : to[Math.min(255, Math.round(px[k + j] * 255 / a))]; }); });
  const t = new THREE.DataTexture(px, W, H); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
}

// trees: [{ kind, x, y, z, wide, tall, col, back }]; back: too far up the slope to be seen in the water
export function createFarWoods(renderer, scene, protos, twigs, trees) {
  const map = sheet(renderer, protos, twigs), mat = extend(cards(map, { glow: .28, sway: .0003, fat: .04, blend: true }, { snow: .05, frost: .05, above: 1, edge: .5, scale: 6 }), 'woods', s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aCell;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = aCell.xy + vec2(uv.x * aCell.z, uv.y);'); });
  const meshes = [true, false].map(back => {
    const list = trees.filter(t => t.back === back), s = new Shape(); for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) s.v(x * TALL / 2, y * TALL - ROOT, 0, x * .35, 1, 0, x < 0 ? 0 : 1, y ? .998 / DOWN : .002 / DOWN); s.i.push(0, 1, 2, 0, 2, 3);
    const g = s.build(), cell = new THREE.InstancedBufferAttribute(new Float32Array(list.length * 3), 3), m = new THREE.InstancedMesh(g, mat, list.length); g.setAttribute('aCell', cell); m.frustumCulled = false; m.renderOrder = back ? 1 : 2; m.layers.set(back ? 1 : 0); scene.add(m);
    const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), Z = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0); let at = null;
    // turned to face you, and put in order, again whenever you have moved to another swim
    const arrange = (x, z) => { at = [x, z]; for (const t of list) t.off = Math.hypot(t.x - x, t.z - z); list.sort((a, b) => b.off - a.off);
      list.forEach((t, i) => { M.compose(P.set(t.x, t.y, t.z), Q.setFromAxisAngle(UP, Math.atan2(x - t.x, z - t.z)), Z.set(t.wide, t.tall, t.wide)); m.setMatrixAt(i, M); m.setColorAt(i, t.col); const w = .996 / ACROSS, u = t.kind % ACROSS / ACROSS + .002 / ACROSS; cell.setXYZ(i, t.flip ? u + w : u, Math.floor(t.kind / ACROSS) / DOWN, t.flip ? -w : w); });
      m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = cell.needsUpdate = true; };
    arrange(SPOTS[1].x, SPOTS[1].z); m.onBeforeRender = (r, sc, eye) => { const e = eye.matrixWorld.elements; if (Math.hypot(e[12] - at[0], e[14] - at[1]) > 6) arrange(e[12], e[14]); };
    return m; });
  return { meshes };
}
