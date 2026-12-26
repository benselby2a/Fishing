// How high the rock and shore stand, so that the line lies over them and never cuts through.
import * as THREE from '../lib/three.module.min.js';

const CELL = .1, SIDE = 640, HALF = SIDE * CELL / 2, LOW = -.4, OVER = .035;      // metres a square; how far the map reaches; below LOW does not matter; clearance
const map = new Float32Array(SIDE * SIDE); let cx = 0, cz = 0, ready = false;

// the top of every rock within reach of a spot, from the meshes themselves
export function survey(scene, x, z) {
  cx = x - HALF; cz = z - HALF; map.fill(-9); ready = true;
  const M = new THREE.Matrix4(), box = new THREE.Box3(), X = [0, 0, 0], Y = [0, 0, 0], Z = [0, 0, 0], here = new THREE.Box3(new THREE.Vector3(cx, LOW, cz), new THREE.Vector3(cx + 2 * HALF, 6, cz + 2 * HALF));
  scene.traverse(m => {
    if (!m.isMesh || !m.userData.rock) return;
    const g = m.geometry, p = g.attributes.position.array, idx = g.index?.array, n = idx ? idx.length : p.length / 3; g.boundingBox || g.computeBoundingBox();
    for (let k = 0; k < (m.isInstancedMesh ? m.count : 1); k++) {
      if (m.isInstancedMesh) { m.getMatrixAt(k, M); M.premultiply(m.matrixWorld); } else M.copy(m.matrixWorld);
      if (!box.copy(g.boundingBox).applyMatrix4(M).intersectsBox(here)) continue;
      const e = M.elements;
      for (let i = 0; i < n; i += 3) {
        for (let j = 0; j < 3; j++) { const v = (idx ? idx[i + j] : i + j) * 3, a = p[v], b = p[v + 1], c = p[v + 2]; X[j] = (e[0] * a + e[4] * b + e[8] * c + e[12] - cx) / CELL; Y[j] = e[1] * a + e[5] * b + e[9] * c + e[13]; Z[j] = (e[2] * a + e[6] * b + e[10] * c + e[14] - cz) / CELL; }
        if (Y[0] < LOW && Y[1] < LOW && Y[2] < LOW) continue;
        fill(X, Y, Z);
      }
    }
  });
}
function fill(X, Y, Z) {
  const x0 = Math.max(0, Math.floor(Math.min(...X))), x1 = Math.min(SIDE - 1, Math.floor(Math.max(...X))), z0 = Math.max(0, Math.floor(Math.min(...Z))), z1 = Math.min(SIDE - 1, Math.floor(Math.max(...Z)));
  if (x1 < x0 || z1 < z0) return;
  const top = Math.max(...Y), put = (i, j, y) => { const k = j * SIDE + i; if (y > map[k]) map[k] = y; };
  if (x1 - x0 < 2 && z1 - z0 < 2) { for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) put(i, j, top); return; }
  const d = (Z[1] - Z[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Z[0] - Z[2]); if (Math.abs(d) < 1e-6) return;
  for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) {
    const u = i + .5 - X[2], v = j + .5 - Z[2], a = ((Z[1] - Z[2]) * u + (X[2] - X[1]) * v) / d, b = ((Z[2] - Z[0]) * u + (X[0] - X[2]) * v) / d, c = 1 - a - b;
    if (a > -.05 && b > -.05 && c > -.05) put(i, j, Math.min(top, a * Y[0] + b * Y[1] + c * Y[2]));
  }
}
export function heightAt(x, z) {
  const i = Math.floor((x - cx) / CELL), j = Math.floor((z - cz) / CELL);
  return !ready || i < 0 || j < 0 || i >= SIDE || j >= SIDE ? -9 : map[j * SIDE + i];
}

// Over whatever lies between a and b, pulled tight: how much to raise each point of a line whose heights are ys at the distances ts (0 to 1).
// height: heightAt, or a made-up one in the tests. Returns false when nothing is in the way
// corner: how far along the line last leaves what it lies on, and how high, if it does
export const corner = { t: 0, y: 0 };
const STEPS = 400, hull = new Int16Array(STEPS + 2), H = new Float32Array(STEPS + 1);
export function drape(a, b, ts, ys, out, height = heightAt) {
  const N = ts.length; let hit = false; out.fill(0);
  const own = t => { let i = 1; while (i < N - 1 && ts[i] < t) i++; const k = (t - ts[i - 1]) / (ts[i] - ts[i - 1] || 1); return ys[i - 1] + (ys[i] - ys[i - 1]) * k; };
  const skip = Math.min(.45, .3 / (Math.hypot(b.x - a.x, b.z - a.z) || 1));       // the ends stay where they are
  for (let i = 0; i <= STEPS; i++) {
    const t = i / STEPS; H[i] = -99; if (t < skip || t > 1 - skip) continue;
    const y = height(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t) + OVER; if (y > own(t)) { H[i] = y; hit = true; }
  }
  if (!hit) return false;
  H[0] = ys[0]; H[STEPS] = ys[N - 1]; let n = 0;
  for (let i = 0; i <= STEPS; i++) { if (H[i] < -90) continue; while (n > 1 && (H[hull[n - 1]] - H[hull[n - 2]]) * (i - hull[n - 1]) <= (H[i] - H[hull[n - 1]]) * (hull[n - 1] - hull[n - 2])) n--; hull[n++] = i; }
  for (let i = 1, k = 0; i < N - 1; i++) { const at = ts[i] * STEPS; while (k < n - 2 && hull[k + 1] < at) k++; const p = hull[k], q = hull[k + 1]; out[i] = Math.max(0, H[p] + (H[q] - H[p]) * (at - p) / (q - p) - ys[i]); }
  corner.t = hull[n - 2] / STEPS; corner.y = H[hull[n - 2]];
  // a corner that falls between two points: lift both, or the straight piece between them would cut it off
  for (let c = 1; c < n - 1; c++) { const t = hull[c] / STEPS; let i = 1; while (i < N - 1 && ts[i] < t) i++; const k = (t - ts[i - 1]) / (ts[i] - ts[i - 1]), y = (ys[i - 1] + out[i - 1]) * (1 - k) + (ys[i] + out[i]) * k, short = H[hull[c]] - y; if (short > 0) { if (i > 1) out[i - 1] += short; if (i < N - 1) out[i] += short; } }
  return true;
}
