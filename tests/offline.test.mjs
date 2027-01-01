// node tests/offline.test.mjs : the copy kept for playing with no signal (sw.js). The menu and every place open without one, and nobody is ever left on an old version, or on some of each
import assert from 'node:assert/strict'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { browser, ready, start } from './browser.mjs';
const top = path.resolve(import.meta.dirname, '..') + '/', TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', mp3: 'audio/mpeg', webmanifest: 'application/manifest+json' };
// a site that can go down, or hang, or change, and that lets the browser keep things for ten minutes, as GitHub Pages does
const site = { how: 'up', changed: {}, asked: [] }, server = http.createServer((q, r) => {
  const f = decodeURIComponent(q.url.split('?')[0]).replace(/^\/game\//, '').replace(/^$|\/$/, m => m + 'index.html'); site.asked.push(f); if (site.how === 'down') return q.socket.destroy(); if (site.how === 'hang') return;
  let b = site.changed[f]; if (b === undefined) try { b = fs.readFileSync(top + f); } catch { r.writeHead(404); return r.end(); } const tag = createHash('md5').update(b).digest('hex'), head = { 'Content-Type': TYPES[f.split('.').pop()] || 'text/plain', 'Cache-Control': 'max-age=600', ETag: tag };
  if (q.headers['if-none-match'] === tag) { r.writeHead(304, head); return r.end(); } r.writeHead(200, head); r.end(b);
}); await new Promise(done => server.listen(0, done));
const root = `http://localhost:${server.address().port}/game/`, { page, close } = await browser(), sha = b => createHash('sha256').update(b).digest('hex').slice(0, 16);
// a new version: one file changed, and the list of them to match
const release = (n, listed = true) => { const js = fs.readFileSync(top + 'js/dates.js', 'utf8') + `\nglobalThis.release = ${n};\n`; if (listed) site.changed['js/version.js'] = fs.readFileSync(top + 'js/version.js', 'utf8').replace(/BUILD = '\w+'/, `BUILD = 'build${n}'`).replace(/("js\/dates\.js": ")\w+/, '$1' + sha(js)); else return js; site.changed['js/dates.js'] = js; };
try {
  const { p, bad } = await page({ height: 240, workers: 'allow' }); await p.addInitScript(() => { if (location.protocol === 'http:') localStorage['menai-bass'] ||= '{"tutored":true}'; });
  const until = async (f, why, ms = 40000) => { for (const t = Date.now(); !await p.evaluate(f);) { assert(Date.now() - t < ms, why); await new Promise(r => setTimeout(r, 200)); } }, saved = why => until(`import('./js/offline.js').then(m => m.isSaved())`, 'no copy was kept: ' + why), on = () => p.evaluate(`import('./js/version.js').then(m => [m.BUILD, globalThis.release])`);
  await start(p, root); await saved('the first'); assert.deepEqual(await p.evaluate('caches.keys().then(l => l.filter(k => k.startsWith("cfc-copy-")).length)'), 1); const first = (await on())[0];
  // the site goes down: the menu, both places, a cast, the legends' pictures and the sounds
  site.how = 'down'; site.asked = []; await p.reload(); await ready(p); assert.equal(await p.locator('[data-go=log]').isVisible(), true);
  await p.locator('[data-go=log]').click(); await p.locator('[data-museum]').click(); await p.waitForFunction('document.querySelectorAll(".exhibit img").length === 7', null, { timeout: 8000 });
  assert.equal(await p.evaluate(`import('./js/version.js').then(m => Promise.all(Object.keys({ ...m.FILES, ...m.EXTRAS }).map(f => fetch(f).then(r => r.ok ? 0 : f, () => f)))).then(l => l.filter(Boolean).join())`), '', 'every file is there');
  for (const place of ['reef', 'broads']) { await start(p, `${root}places/index.html?place=${place}&q=0`); assert(await p.evaluate(`begin(4); run(.4); run(.2, ['cast']); run(1.5); !!game.rules.lure`), `${place}: a cast with no signal`); }
  // one that never answers is as good as none, and soon
  site.how = 'hang'; const t = Date.now(); await p.goto(root); assert(Date.now() - t < 9000, `waited ${Date.now() - t} ms for a site that never answers`); await ready(p); assert.equal((await on())[0], first);
  // back up, and nothing new: it all comes from the copy
  site.how = 'up'; await p.goto('about:blank'); await new Promise(r => setTimeout(r, 200)); site.asked = []; await start(p, root); assert.deepEqual(site.asked.filter(f => !/version\.js|sw\.js/.test(f)), [], 'nothing downloaded twice');
  // a new version is there at once, whole, though the browser and the copy both still have the old one; and then it is the one kept
  release(2); await p.goto('about:blank'); site.asked = []; await start(p, root); assert.deepEqual(await on(), ['build2', 2], 'the new version, the first time it is opened'); assert.deepEqual([...new Set(site.asked.filter(f => !/version\.js|sw\.js/.test(f)))], ['js/dates.js'], 'only what has changed is fetched'); await saved('the second');
  await until(`caches.open('cfc-meta').then(async c => (await (await c.match(new URL('~now', location.href))).json()).build === 'build2')`, 'the second is not the one kept'); site.how = 'down'; await p.reload(); await ready(p); assert.deepEqual(await on(), ['build2', 2], 'and with no signal');
  // while the site is still changing over, the old copy is kept whole
  site.how = 'up'; const late = release(3, false); site.changed['js/version.js'] = String(site.changed['js/version.js']).replace("'build2'", "'build3'").replace(/("js\/dates\.js": ")\w+/, '$1' + sha(late)); assert.equal(await p.evaluate(`new Promise(done => { navigator.serviceWorker.addEventListener('message', e => done(e.data.saved)); navigator.serviceWorker.ready.then(r => r.active.postMessage('save')); })`), true);
  await p.goto('about:blank'); await start(p, root); assert.deepEqual(await on(), ['build2', 2], 'half a new version is never used, with a signal');
  site.how = 'down'; await p.reload(); await ready(p); assert.deepEqual(await on(), ['build2', 2], 'nor without');
  site.how = 'up'; site.changed['js/dates.js'] = late; await p.goto('about:blank'); await start(p, root); assert.deepEqual(await on(), ['build3', 3], 'and the whole of it, once it is there');
  assert.deepEqual(bad.filter(m => !/Failed to load resource|ERR_|CORS policy|service worker/i.test(m)), []); console.log('ok offline');
} finally { await close(); server.closeAllConnections(); server.close(); }
