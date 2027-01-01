// node tests/placesline.test.mjs : the line, from the rod to a fish all round you and right up to the net, never goes through the boat, the rocks, the staging or a post, and goes into the water in the middle of its rings
import assert from 'node:assert/strict'; import { browser, ready } from './browser.mjs';
const { page, close, root } = await browser();
try {
  const queue = ['reef', 'reef&swim=telegraph', 'reef&swim=peastacks', 'broads', 'broads&swim=dyke', 'broads&swim=boathouse', 'lymington', 'lymington&swim=outlet', 'lymington&swim=bath'], check = (async at => { const n = at.split('&')[0];
    const { p, bad } = await page({ width: 390, height: 700 }); await p.goto(`${root}places/index.html?place=${at}&time=dawn&q=0`); await ready(p);
    const [seen, through, met, off] = await p.evaluate(async n => {
      const { heightAt } = await import('/js/drape.js'), H = stage.place.height || heightAt; let line, rings; scene.traverse(o => { const U = o.material?.uniforms; if (U?.uSag) line = U; if (U?.go && U.pull) rings = o; });
      const room = n === 'lymington' ? (await import('/places/harbour.js')).push : (x, z) => [x, z]; begin(4); run(.4); run(.2, ['cast']); run(2); const g = game.rules, f = g.fish.find(f => !f.name && f.w > (n === 'lymington' ? 2 : 4)), u = g.you || { x: 0, z: tackle.tip.z - 1 }, OUT = n === 'reef' ? 1.35 : .9; let A = 0, D = 5, seen = 0, met = 0; const deep = [], off = [];
      g.rand = () => .9; g.take(f); run(.1); run(.1, ['strike']); const F = g.fight;
      F.update = () => { const k = D > 3.05 ? null : (D - 1) / 2.1; f.x = u.x + Math.sin(A) * (k === null ? D : 3.1 * k); let out = k === null ? Math.cos(A) * D : OUT + (Math.cos(A) * 3.1 - OUT) * k; if (n === 'reef') out = Math.max(out, OUT); f.z = u.z + (n === 'reef' ? -out : out); if (k === null) for (let i = 0; i < 20; i++) [f.x, f.z] = room(f.x, f.z, .75); f.y = .3; F.dist = D; F.canNet = false; F.tension = 9; };
      for (A of [-1.25, -.7, -.34, 0, .4, .75, 1.25]) for (D of [30, 12, 3.1, 1.7, 1]) {
        run(1.2); seen++; const tip = line.uPts.value.at(-1), to = line.uTo.value; let worst = 0;
        const at = i => { const t = 1 - (1 - i / 48) ** 1.35; return [tip.x + (to.x - tip.x) * t, Math.max(tip.y + (to.y - tip.y) * t - line.uSag.value * 4 * t * (1 - t), Math.min(tip.y + (to.y - tip.y) * t, .006)) + line.uOver.value[i], tip.z + (to.z - tip.z) * t]; };
        for (let i = 0; i < 480; i++) { const j = Math.floor(i / 10), k = i / 10 - j, a = at(j), b = at(j + 1), v = a.map((c, m) => c + (b[m] - c) * k); worst = Math.max(worst, H(v[0], v[2]) - v[1]); } if (worst > .03) deep.push([A, D, +worst.toFixed(2)]);
        if (rings.visible && tackle.enters) { met++; const c = line.uCut.value, r = rings.position, j = Array.from({ length: 48 }, (_, i) => 47 - i).find(i => at(i)[1] > c), a = at(j), b = at(j + 1), k = (a[1] - c) / (a[1] - b[1]), d = Math.hypot(a[0] + (b[0] - a[0]) * k - r.x, c - r.y, a[2] + (b[2] - a[2]) * k - r.z); if (d > .02) off.push([A, D, +d.toFixed(2)]); }
      }
      return [seen, deep, met, off];
    }, n);
    assert.equal(seen, 35); assert.deepEqual(through, [], `${at}: [angle, metres out, how deep in it]`); assert(met > 10, `${at}: the line is seen to go in, ${met}`); assert.deepEqual(off, [], `${at}: [angle, metres out, how far from the middle of its rings]`); assert.deepEqual(bad, []); await p.close();
  });
  await Promise.all([1, 2, 3].map(async () => { while (queue.length) await check(queue.shift()); }));        // three at a time: nine loading at once took too long
  console.log('ok places line');
} finally { await close(); }
