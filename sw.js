// Keeps a copy of the game on the phone, so that it plays with no signal. Registered by js/offline.js.
// When a page is opened it asks the site which version is there: if that is the one kept, or there is no getting through, the page and all it loads come from the copy. If there is a new one, only the files that have changed are fetched, the copy is made up to date, and the page opens from that:
// so it is always all of one version. If they don't all come in time, or the site is still changing over, it opens the old one, whole, and js/update.js restarts it once the new one is there.
// A copy is only taken up once every file of it has come and has the right fingerprint (js/version.js). To be rid of it all one day, publish a sw.js that deletes the caches and calls registration.unregister().
const META = 'cfc-meta', COPY = 'cfc-copy-', WAIT = 2000, FETCH = 8000, base = new URL('./', self.location).href, at = f => base + f;
const print = async buf => [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
const parse = t => { try { const j = n => JSON.parse(new RegExp(`${n} = (\\{[^}]*\\})`).exec(t)[1]); return { build: /BUILD = '(\w+)'/.exec(t)[1], files: { ...j('FILES'), ...j('EXTRAS') } }; } catch { return null; } };
// what is remembered between one waking of this worker and the next: 'now', the copy in use, and for each page open, which copy it runs on ('' for the site)
const known = new Map(), recall = async k => { if (known.has(k)) return known.get(k); const v = await dig(k); if (v !== null) known.set(k, v); return v; }, dig = async k => { const r = await (await caches.open(META)).match(at('~' + k)); return r ? r.json() : null; };
const note = async (k, v) => { known.set(k, v); return (await caches.open(META)).put(at('~' + k), new Response(JSON.stringify(v))); };
const kept = async (cache, f) => (await caches.open(cache)).match(at(f));
// the file asked for, whatever comes after a ?, or null if it is not one of the game's
const fileOf = url => { if (!url.startsWith(base)) return null; const f = url.slice(base.length).split(/[?#]/)[0]; return f === '' || f.endsWith('/') ? f + 'index.html' : f; };
// the version on the site: null if there is no getting through, soon enough
async function live(ms) {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), ms);
  try { const r = await fetch(at('js/version.js?live=' + Date.now()), { cache: 'no-store', signal: stop.signal }); if (!r.ok) return null; const text = await r.text(), v = parse(text); return v && { ...v, text, key: v.build + '-' + (await print(new TextEncoder().encode(JSON.stringify(v.files)))) }; }
  catch { return null; } finally { clearTimeout(t); }
}

async function open(e, f) {
  const now = await recall('now'), v = now && await live(WAIT);
  let use = now;
  if (now && v && v.build !== now.build) { await Promise.race([bring(v), new Promise(done => setTimeout(done, FETCH))]); use = await recall('now'); }
  if (use) { const r = await kept(use.cache, f); if (r) { await note('page-' + e.resultingClientId, use.cache); return r; } }
  await note('page-' + e.resultingClientId, '');
  try { const r = await fetch(e.request.url, { cache: 'no-cache' }); return r.redirected ? fetch(e.request) : r; }
  catch (why) { const r = now && await kept(now.cache, f); if (!r) throw why; await note('page-' + e.resultingClientId, now.cache); return r; }
}
async function part(e, f) {
  const cache = await recall('page-' + e.clientId); if (cache) return await kept(cache, f) || fetch(e.request);
  // from the site: as it is now, not as the browser remembers it, or there might be some of each
  try { return await (cache === '' ? fetch(e.request, { cache: 'no-cache' }) : fetch(e.request)); } catch (why) { const now = await recall('now'), r = now && await kept(now.cache, f); if (r) return r; throw why; }
}
addEventListener('fetch', e => {
  const q = e.request, f = q.method === 'GET' && fileOf(q.url); if (!f || q.headers.has('range')) return;
  if (q.mode === 'navigate') return e.respondWith(open(e, f).catch(() => fetch(q)));
  if (q.cache === 'no-store' || q.cache === 'reload' || /[?&](check|live)=/.test(q.url)) return;       // js/update.js, asking the site itself
  e.respondWith(part(e, f));
});

// brings the copy up to date, going on from wherever it had got to. The files kept already, and those the browser still has, are not downloaded again
let busy = null; const bring = v => (busy ||= save(v).catch(() => false).finally(() => { busy = null; }));
async function save(known) {
  const v = known || await live(20000), now = await recall('now'); if (!v) return !!now; if (now?.key === v.key) return true;
  const name = COPY + v.key, copy = await caches.open(name), old = now && await caches.open(now.cache), was = old && parse(await (await old.match(at('js/version.js')))?.text())?.files || {}, queue = Object.keys(v.files); let bad = false;
  await Promise.all(Array.from({ length: 8 }, async () => { while (queue.length && !bad) { const f = queue.shift(); if (await copy.match(at(f))) continue; let right = was[f] === v.files[f] && await old.match(at(f)) || null;       // not changed: it was checked when it first came
    if (!right) for (const get of [() => fetch(at(f)), () => fetch(at(f), { cache: 'reload' }), () => fetch(at(f + '?v=' + v.files[f]), { cache: 'no-store' })]) { try { const r = await get(); if (r?.ok) { const buf = await r.arrayBuffer(); if (await print(buf) === v.files[f]) { right = new Response(buf, { headers: { 'Content-Type': r.headers.get('Content-Type') || '' } }); break; } } } catch { /* try the next way */ } }
    if (right) await copy.put(at(f), right); else bad = true; } }));
  if (bad) return !!now;               // no signal, or the site is still changing over: another time
  await copy.put(at('js/version.js'), new Response(v.text, { headers: { 'Content-Type': 'text/javascript' } })); await note('now', { build: v.build, key: v.key, cache: name });
  // let go of the old ones, but for any that a page still open is running on
  const pages = new Set((await clients.matchAll({ includeUncontrolled: true })).map(c => c.id)), meta = await caches.open(META), used = new Set([name]);
  for (const k of await meta.keys()) { const id = k.url.split('~page-')[1]; if (id === undefined) continue; if (pages.has(id)) used.add(await recall('page-' + id)); else await meta.delete(k); }
  for (const c of await caches.keys()) if (c.startsWith(COPY) && !used.has(c)) await caches.delete(c);
  return true;
}
addEventListener('message', e => { if (e.data !== 'save') return; e.waitUntil(bring().then(ok => e.source?.postMessage({ saved: ok }))); });
addEventListener('install', () => skipWaiting()); addEventListener('activate', e => e.waitUntil(clients.claim()));
