// node tests/run.mjs : the checks whose files have changed since they last passed, one line each, only the reason when one fails. 'all' runs every one;
// 'quick' leaves out the browser; or name the ones you want: node tests/run.mjs game fish
import { createHash } from 'node:crypto'; import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process'; import { availableParallelism } from 'node:os'; import path from 'node:path';
const dir = import.meta.dirname + '/', root = path.join(dir, '..') + '/', KEPT = dir + '.passed.json', a = process.argv.slice(2);
// how many of the processors each wants, the longest first so that nothing long is left till last. The ones at 0 take a second between them, and read files that are not imported, so they always run
const QUICK = { swimming: 1, eye: 0, cast: 0, reel: 1, reef: 1, fish: 1, broads: 1, lures: 1, places: 1, harbour: 1, boats: 1, heed: 1, board: 0, about: 0, sound: 0, update: 0, game: 0 }, ALWAYS = ['board', 'sound', 'update', 'game', 'eye', 'cast', 'about'];
// the browser ones, and where the page each opens starts. Two at a time of those that draw, and of input, which is timed
const AWAYS = ['broads', 'reef', 'lymington'], EACH = Object.fromEntries(['shimmer-menai', ...AWAYS.flatMap(n => ['shimmer-' + n, 'placessky-' + n])].map(n => [n, 2])), BROWSER = { ...EACH, loading: 2, placespage: 2, offline: 2, page: 2, input: 2, lesson: 1, away: 1, placeshand: 1, placesline: 1 }, HOME = ['index.html', 'style.css', 'js/main.js'], AWAY = ['places/index.html', 'style.css', 'places/play.js'];
const OPENS = { loading: [...HOME, ...AWAY], 'shimmer-menai': HOME, ...Object.fromEntries(AWAYS.flatMap(n => [['shimmer-' + n, AWAY], ['placessky-' + n, AWAY]])), offline: [...HOME, ...AWAY, 'sw.js'], placespage: AWAY, placeshand: AWAY, placesline: AWAY, away: [...HOME, ...AWAY], page: HOME, lesson: HOME, input: ['style.css', 'js/ui.js', 'js/input.js', 'js/sound.js'] }, WANTS = { ...QUICK, ...BROWSER };
const file = n => n === 'lesson' ? 'tools/lesson.mjs' : `tests/${n.split('-')[0]}.test.mjs`;
// everything a file imports, and what that imports, to the end
const text = new Map(), read = f => text.get(f) ?? text.set(f, readFileSync(root + f, 'utf8')).get(f);
const graph = (f, seen = new Set()) => { if (seen.has(f) || !existsSync(root + f)) return seen; seen.add(f); if (/\.m?js$/.test(f)) for (const [, to] of read(f).matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)) graph(path.normalize(path.join(path.dirname(f), to)), seen); return seen; };
const print = n => { const all = new Set(); for (const f of [file(n), ...(OPENS[n] || [])]) graph(f, all); const h = createHash('sha256'); for (const f of [...all].filter(f => f !== 'js/version.js').sort()) h.update(f).update(read(f)); return h.digest('hex').slice(0, 16); };
let kept = {}; try { kept = JSON.parse(readFileSync(KEPT, 'utf8')); } catch { /* none yet */ }
const named = a.filter(n => n !== 'all' && n !== 'quick'), pool = Object.keys(a[0] === 'quick' ? QUICK : WANTS), names = named.length ? named : pool.filter(n => a[0] === 'all' || ALWAYS.includes(n) || kept[n] !== print(n)); let bad = 0;
const skipped = named.length ? [] : pool.filter(n => !names.includes(n)); if (skipped.length) console.log('same as when they last passed: ' + skipped.join(', '));
const run = n => new Promise(done => {
  const t = Date.now(), was = print(n), p = spawn('node', ['--no-warnings', root + file(n), ...(n === 'lesson' ? [process.env.OUT || '/tmp', '390', '760', '1'] : n.split('-').slice(1))], { env: { STILL: '1', ...process.env } }); let out = '';
  p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; }); const kill = setTimeout(() => { out += '\nError: took too long'; p.kill('SIGKILL'); }, 150e3);
  p.on('close', code => { clearTimeout(kill); if (code) bad++; else { kept[n] = was; writeFileSync(KEPT, JSON.stringify(kept)); } const why = out.split('\n').filter(l => /Error|ERROR/.test(l)).slice(0, 3).join('\n  ').slice(0, 600); console.log(`${code ? 'FAIL' : 'ok  '} ${n} ${((Date.now() - t) / 1000).toFixed(0)} s${code ? '\n  ' + (why || out.slice(-400)) : ''}`); done(); });
});
// whatever fits in the processors that are free, the first that does each time
const CPUS = availableParallelism(), want = n => Math.min(CPUS, WANTS[n] ?? 1), queue = [...names], on = new Set(); let free = CPUS;
while (queue.length || on.size) {
  const i = queue.findIndex(n => want(n) <= free); if (i < 0) { await Promise.race(on); continue; }
  const [n] = queue.splice(i, 1); free -= want(n); const job = run(n).then(() => { free += want(n); on.delete(job); }); on.add(job);
}
process.exit(bad ? 1 : 0);
