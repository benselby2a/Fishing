// The loading screen, for the game and for the places away from the Strait (places/index.html): downloads everything needed, then starts it. The bar is what is really done; the jobs ticked off beside it are only there to amuse.
import { BUILD, FILES, NEEDS, SIZES } from './version.js';
import { T } from './text.js';
const L = T.loading, el = document.getElementById('loading'), $ = q => el.querySelector(q), OPEN = .06, DOWN = .5;      // how far along the bar this file and what it needs bring it (counted in by the page itself, index.html), and all the downloading
const away = location.pathname.includes('/places/') ? (await import('../places/which.js')).which().name : '';
const groupOf = f => f.startsWith('lib/') ? 'engine' : /js\/(bass|hand|sleeve|lure|line|tackle|model)|places\/(fish|poll|pike[^l]|haul)/.test(f) ? 'fish'
  : /js\/(scenery|sky|air|water|wave|tide|mirror|shallow|murk|spray|shaft|snow|frost|rain|weather|tree|plant|grass|island|bridge|terrain|prop|ledge|rock|lying)|places\/(\w+view|martinsland|stage|sea|cornwall|birds|boat)\./.test(f) ? 'scenery' : 'game';
const groups = Object.fromEntries(['engine', 'game', 'scenery', 'fish'].map(g => [g, { got: 0, all: 0, files: [] }]));
for (const f of away ? [...NEEDS.all, ...NEEDS[away]] : Object.keys(FILES).filter(f => f.startsWith('js/') || f.startsWith('lib/'))) { const g = groups[groupOf(f)]; g.files.push(f); g.all += SIZES[f]; }
const names = Object.keys(groups).filter(g => groups[g].files.length), all = names.reduce((a, g) => a + groups[g].all, 0);
// six jobs, picked afresh each time, one of them this place's own
const some = (l, n) => { l = l.slice(); return Array.from({ length: Math.min(n, l.length) }, () => l.splice(Math.floor(Math.random() * l.length), 1)[0]); }, jobs = some([...some(L.jobs.all, 5), ...some(L.jobs[away || 'menai'] || [], 1)], 6);
$('ul').innerHTML = jobs.map(j => `<li><span>${j}</span></li>`).join(''); const rows = [...el.querySelectorAll('li')];
// just restarted for this version (js/update.js): say so
try { const o = JSON.parse(sessionStorage.getItem('menai-updated')); if (o?.build === BUILD && Math.abs(Date.now() - o.at) < 3e4) $('h1').insertAdjacentHTML('beforeend', `<small>${L.update}</small>`); } catch { /* private browsing */ }
let shown = OPEN;
function bar(part, words) { shown = Math.max(shown, part); const n = Math.round(shown * 100); $('.bar i').style.transform = `scaleX(${shown})`; $('.bar').setAttribute('aria-valuenow', n); $('.now b').textContent = n + '%'; rows.forEach((r, i) => { const k = shown * rows.length - i; r.className = k >= .999 ? 'done' : k > 0 ? 'on' : ''; }); if (words) $('.now span').textContent = words; }
let due = false;
function draw() {
  if (due) return; due = true;
  setTimeout(() => {
    due = false; let got = 0;
    for (const g of names) { const o = groups[g], n = Math.min(o.got, o.all); got += n; }
    if (got < all) bar(OPEN + got / all * (DOWN - OPEN), L.getting); else bar(DOWN);
  }, 40);
}
async function get(f) {
  const o = groups[groupOf(f)]; let mine = 0;
  const r = await fetch(f); if (!r.ok) throw new Error(f);
  if (r.body?.getReader) { const read = r.body.getReader(); for (;;) { const { done, value } = await read.read(); if (done) break; mine += value.length; o.got += value.length; draw(); } } else await r.arrayBuffer();
  o.got += SIZES[f] - mine; draw();
}
const retry = async f => { for (let k = 0; ; k++) try { return await get(f); } catch (e) { if (k > 1) throw e; await new Promise(r => setTimeout(r, 700 * (k + 1))); } };
function fail(words) { clearTimeout(slow); $('.now span').textContent = words; const b = $('button'); b.textContent = L.again; b.hidden = false; b.onclick = () => location.reload(); }

const STEPS = { scenery: .55, tackle: .74, fish: .84, light: .92 };       // how far along the bar each begins
window.loading = {
  // says what is about to be made, and waits until that has been drawn. part: how much of this step is behind us, 0..1
  async step(name, part = 0) { const at = Object.keys(STEPS).indexOf(name), next = Object.values(STEPS)[at + 1] || 1; bar(STEPS[name] + (next - STEPS[name]) * part, L.making);
    await new Promise(done => { const t = setTimeout(done, 120); requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(t); done(); })); }); },
  done() { clearTimeout(slow); bar(1, L.ready); el.classList.add('gone'); setTimeout(() => el.remove(), 600); },
};
const slow = setTimeout(() => { if (shown < DOWN) $('.now span').textContent = L.slow; }, 20e3);
try {
  draw(); const queue = names.flatMap(g => groups[g].files);              // the engine first: it is the biggest
  await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await retry(queue.shift()); }));
  await import(away ? '../places/play.js' : './main.js');
} catch (e) { console.error(e); fail(/WebGL/.test(e.message) ? L.noGL : L.failed); }
