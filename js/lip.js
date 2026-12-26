// Where a fish's mouth is, for the line to run to: at the front of its head, however it is turned, tipped or bent.
import * as THREE from '../lib/three.module.min.js';

const AT = .012, SEEN = 1.4;           // how far back from the nose, in lengths; metres down that a fish can still be made out
export function lipOf(fish, out = new THREE.Vector3()) {
  const g = fish.group, L = fish.length; g.updateWorldMatrix(true, false);
  return out.set((.5 - AT) * L / g.scale.x, fish.lip * L / g.scale.y, fish.bend(AT).z * L / g.scale.z).applyMatrix4(g.matrixWorld);
}
// the same for a line to a fish in the water. One too deep to see is shown by where the line goes in: drawn on down, it would seem to drop in at your feet
export function lineTo(fish, out) { const p = lipOf(fish, out); if (p.y < 0) p.y *= Math.min(1, Math.max(0, (SEEN * 1.3 + p.y) / (SEEN * .5))); return p; }
