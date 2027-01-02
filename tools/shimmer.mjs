// How much the scenery shimmers as you pan. The same view is drawn again and again at a phone's size of pixel, each time nudged by part of a pixel; then the nudges are taken back out. Whatever
// still differs is detail too fine for a pixel, coming and going as you turn. Two surfaces fighting for the same pixels are found by telling depths apart better, which should change nothing
// node tools/shimmer.mjs lymington quay [dir] : numbers for each view, and pictures of the worst in dir. tests/shimmer.test.mjs holds every place to MOST
// the Menai opens on the daily challenge's swim, time and weather, so each of its swims is looked at on a day that has it (js/challenge.js)
export const DAYS = { bridge: '2027-01-01', church: '2027-01-02', swellies: '2027-01-09' }, onDay = (p, [place, swim]) => place === 'menai' ? p.clock.setFixedTime(new Date(DAYS[swim] + 'T12:00:00')) : null;
export const PLACES = [['menai', 'bridge'], ['menai', 'church'], ['menai', 'swellies'], ['broads', 'staging'], ['broads', 'dyke'], ['broads', 'boathouse'], ['reef', 'lighthouse'], ['reef', 'telegraph'], ['reef', 'peastacks'], ['lymington', 'quay'], ['lymington', 'outlet'], ['lymington', 'bath']];
// in the page: looks along a row of yaws, and gives each one's share of pixels that flicker, in percent, of those in the worst small square of it (spot), and of those fought over
export const MEASURE = async ({ yaws, W = 320, H = 200, pitch = .03, keep = false }) => {
  const r = renderer, gl = r.getContext(), size = r.getSize(new THREE.Vector2()), ratio = r.getPixelRatio(), near = camera.near, out = [], tall = 1350, wide = 640, N = W * H, NUDGE = [[0, 0], [.5, .13], [-.38, .38], [.25, -.5], [-.13, -.25], [.38, .25], [-.5, -.13], [.13, .5]]; r.setPixelRatio(1); r.setSize(W, H, false);
  const shot = (dx, dy, n) => { camera.near = n; camera.setViewOffset(wide, tall, (wide - W) / 2 + dx, (tall - H) / 2 + dy, W, H); r.render(scene, camera); const a = new Uint8Array(N * 4), l = new Float32Array(N); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, a); for (let i = 0; i < N; i++) l[i] = a[i * 4] * .3 + a[i * 4 + 1] * .59 + a[i * 4 + 2] * .11; l.a = a; return l; };
  const soft = l => { const o = new Float32Array(N); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { let s = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) s += l[(y + j) * W + x + i]; o[y * W + x] = s / 9; } return o; };
  for (const yaw of yaws) {
    window.aim(yaw, pitch); camera.fov = 66; camera.aspect = wide / tall; const sum = new Float32Array(N), sq = new Float32Array(N), err = new Float32Array(N); const S = 32, squares = new Array(Math.ceil(W / S) * Math.ceil(H / S)).fill(0); let first, bad = 0, fight = 0;
    for (const [dx, dy] of NUDGE) { const raw = shot(dx, dy, near), l = soft(raw); first ||= raw; for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) { const X = x - dx, Y = y + dy, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, k = j * W + i, e = (l[k] * (1 - u) + l[k + 1] * u) * (1 - v) + (l[k + W] * (1 - u) + l[k + W + 1] * u) * v, q = y * W + x; sum[q] += e; sq[q] += e * e; } }
    const far = shot(0, 0, 1); for (let i = 0; i < N; i++) { const m = sum[i] / NUDGE.length, sd = Math.sqrt(Math.max(0, sq[i] / NUDGE.length - m * m)); err[i] = sd * 14; if (sd > 4) { bad++; squares[Math.floor(i / W / S) * Math.ceil(W / S) + Math.floor(i % W / S)]++; } if (Math.abs(far[i] - first[i]) > 14) { fight++; err[i] = 255; } }
    const o = { yaw, pitch, spot: Math.max(...squares) / (S * S) * 100, bad: bad / N * 100, fight: fight / N * 100 }; if (keep) { const c = document.createElement('canvas'); c.width = W * 2; c.height = H; const g = c.getContext('2d'), put = (px, at) => { const im = g.createImageData(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let k = 0; k < 4; k++) im.data[((H - 1 - y) * W + x) * 4 + k] = k === 3 ? 255 : px(y * W + x, k); g.putImageData(im, at, 0); }; put((i, k) => first.a[i * 4 + k], 0); put(i => Math.min(255, err[i]), W); o.pic = c.toDataURL(); } out.push(o); }
  camera.clearViewOffset(); camera.near = near; camera.updateProjectionMatrix(); r.setPixelRatio(ratio); r.setSize(size.x, size.y, false); return out;
};
export const urlOf = ([place, swim], sky = 'snow') => place === 'menai' ? 'index.html?debug&q=1' : `places/index.html?look&place=${place}&swim=${swim}&q=1&time=midday&sky=${sky}`;
export const YAWS = [-.9, -.45, 0, .45, .9], PITCHES = [-.15, .03, .2];        // down at the water, level, and up over the roofs
export async function measure(p, place, o = {}) {
  await p.evaluate(menai => { window.blind = window.hold = true; if (menai) { const at = camera.position.clone(), { yaw } = { yaw: camera.rotation.y }; window.aim = (y, t) => { camera.position.copy(at); camera.rotation.set(t, yaw + y, 0, 'YXZ'); camera.updateWorldMatrix(true, true); }; } else window.aim = (y, t) => window.look(y, t); }, place[0] === 'menai');
  const all = []; for (const pitch of PITCHES) all.push(...await p.evaluate(`(${MEASURE})(${JSON.stringify({ yaws: YAWS, pitch, ...o })})`)); return all;
}
if (process.argv[1] === import.meta.filename) {
  const { serve, ARGS } = await import('./shot.mjs'), { createRequire } = await import('node:module'), fs = await import('node:fs'), { chromium } = createRequire(import.meta.url)('playwright'), [place, swim, dir, sky] = process.argv.slice(2);
  const s = await serve(), b = await chromium.launch({ args: ARGS }), p = await b.newPage({ viewport: { width: 390, height: 300 } }); p.on('pageerror', e => console.log('ERR', e.message)); setTimeout(() => { console.log('too slow'); process.exit(2); }, 100e3).unref();
  await onDay(p, [place, swim]); await p.goto(`http://localhost:${s.address().port}/${urlOf([place, swim], sky)}`); await p.waitForFunction('window.ready', null, { timeout: 60e3 });
  const l = await measure(p, [place, swim], { keep: !!dir }); console.log(place, swim || '', l.map(o => `${o.pitch}/${o.yaw}: ${o.bad.toFixed(2)}%, spot ${o.spot.toFixed(0)}%${o.fight > .005 ? ` (fought over ${o.fight.toFixed(2)}%)` : ''}`).join('  '));
  if (dir) l.sort((a, b) => b.bad - a.bad).slice(0, 3).forEach((o, i) => fs.writeFileSync(`${dir}/shimmer-${place}-${swim}-${i}.png`, Buffer.from(o.pic.split(',')[1], 'base64')));
  await b.close(); process.exit(0);
}
