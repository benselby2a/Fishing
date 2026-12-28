// node tools/stamp.mjs : writes js/version.js, the fingerprint of every file the game loads. Run it before each commit, or phones won't notice the new version.
// node tools/stamp.mjs check : says whether it is up to date (tests/update.test.mjs asks the same)
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { execSync } from 'node:child_process';
const root = path.resolve(import.meta.dirname, '..'), out = path.join(root, 'js/version.js');
// what a page away from the Strait downloads (js/loader.js): for every place, and for each by itself. Found by following the imports from places/play.js
function needs() {
  const read = f => fs.readFileSync(path.join(root, f), 'utf8'), play = read('places/play.js'), near = (f, to) => path.posix.join(path.posix.dirname(f), to);
  const walk = (f, seen) => { if (!seen.has(f)) { seen.add(f); if (!f.startsWith('lib/')) for (const [, to] of read(f).matchAll(/^(?:.*; )?import [^'(]*'(\.[^']+)'/gm)) walk(near(f, to), seen); if (!f.startsWith('lib/')) for (const [, to] of read(f).matchAll(/\bfrom '(\.[^']+)'/g)) walk(near(f, to), seen); else for (const [, to] of read(f).matchAll(/\bfrom"(\.[^"]+)"/g)) walk(near(f, to), seen); } return seen; };
  const all = walk('places/play.js', new Set(['js/version.js'])), out = { all: [...all].filter(f => f !== 'js/version.js').sort() };
  for (const [, name, list] of play.matchAll(/(\w+): \(\) => Promise\.all\(\[(.*?)\]\)/g)) { const own = new Set(); for (const [, to] of list.matchAll(/import\('([^']+)'\)/g)) walk(near('places/play.js', to), own); out[name] = [...own].filter(f => !all.has(f)).sort(); }
  return out;
}
export function stamp() {
  const list = ['index.html', 'style.css', 'manifest.webmanifest', ...['js', 'lib', 'places', 'sounds'].flatMap(d => fs.readdirSync(path.join(root, d), { recursive: true }).map(f => `${d}/${f}`))].filter(f => f !== 'js/version.js' && !f.endsWith('.md') && fs.statSync(path.join(root, f)).isFile()).sort();
  const files = Object.fromEntries(list.map(f => [f, createHash('sha256').update(fs.readFileSync(path.join(root, f))).digest('hex').slice(0, 16)]));
  // kept for playing with no signal (sw.js), but a change to one of these alone brings up no update message
  const print = f => createHash('sha256').update(fs.readFileSync(path.join(root, f))).digest('hex').slice(0, 16), extras = Object.fromEntries(['apple-touch-icon.png', 'favicon.svg', 'icon-512.png', ...fs.readdirSync(path.join(root, 'pics')).filter(f => f.endsWith('.webp')).sort().map(f => 'pics/' + f)].map(f => [f, print(f)]));
  const build = createHash('sha256').update(JSON.stringify(files)).digest('hex').slice(0, 12);
  const sizes = Object.fromEntries(list.map(f => [f, fs.statSync(path.join(root, f)).size]));
  return `// Written by tools/stamp.mjs. Don't edit by hand.\nexport const BUILD = '${build}';\nexport const FILES = ${JSON.stringify(files, null, 1)};\nexport const EXTRAS = ${JSON.stringify(extras)};\nexport const SIZES = ${JSON.stringify(sizes)};      // bytes, for the loading screen\nexport const NEEDS = ${JSON.stringify(needs())};\n`;
}
// the number of the commit about to be made, and the time: shown on the menu. Left out when asking whether the stamp is up to date
const label = () => `export const COMMIT = ${+execSync('git rev-list --count HEAD', { cwd: root }) + 1}, TIME = '${new Date().toISOString()}';\n`, plain = s => s.replace(/^export const COMMIT.*\n/m, '');
export const fresh = () => fs.existsSync(out) && plain(fs.readFileSync(out, 'utf8')) === stamp();
if (process.argv[1] === import.meta.filename) {
  if (process.argv[2] === 'check') { console.log(fresh() ? 'stamp: ok' : 'stamp: out of date, run node tools/stamp.mjs'); process.exit(fresh() ? 0 : 1); }
  // the same files as before: leave it alone, or players would hear of an update that changes nothing for them
  if (!fresh()) fs.writeFileSync(out, stamp() + label()); console.log(/BUILD = '(\w+)'/.exec(stamp())[1]);
}
