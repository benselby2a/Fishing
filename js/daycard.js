// 'Share' on the day's summary: a poster for today's challenge, over a view of the place at that time of day (pics/day-*.webp). With the three best on the board so far.
// Made as soon as the summary is up, as an iPhone only opens its share sheet inside the tap itself.
import { T } from './text.js';
import { FAMOUS } from './bass.js';
import { swimAt } from './swims.js';
import { challengeOf } from './challenge.js';
import { HOME, kindsOf, scenarioOf } from './scenarios.js';
import { ranked } from './scoreboard.js';
import { picOf } from './museum.js';
import { reefLegendsOf } from '../places/reeflegends.js';
import { legendsOf } from '../places/pikelegends.js'; import { haunts, mulletLegendsOf } from '../places/mulletlegends.js';
import { H, INK, SITE, W, WARM, sharePicture, writer } from './postcard.js';
const P = T.post, SOFT = 'rgba(245,241,232,.86)', EDGE = 64;
const dayName = day => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(Date.parse(day));

// what a day's challenge is: { place, day, sky, kind, view, who: the famous fish about, smallest first }
// rows: that day's table (js/board.js), for the best three
export function posterOf(day, rows = []) {
  const c = challengeOf(day), home = c.place === HOME, name = scenarioOf(c.place).name;
  const who = home ? FAMOUS.filter(f => c.named.includes(f.name)) : { reef: reefLegendsOf, broads: legendsOf, lymington: s => mulletLegendsOf(s, haunts(c.spot)) }[c.place]?.(c.seed) || [];
  const timed = scenarioOf(c.place).score === 'time', top = timed ? [] : ranked(rows.filter(r => (r.scenario || HOME) === c.place), 'big').slice(0, 3).map(r => ({ name: r.name, oz: r.big || r.oz }));
  return { top, day: c.day, kind: kindsOf(c.place)[0], sky: T.menu.skies[c.time][c.weather], swim: swimAt(c.place, c.spot)?.name, place: [swimAt(c.place, c.spot)?.name, name].filter(Boolean).join(', '),
    view: `pics/day-${c.place}-${c.spot}-${c.time}.webp`, who: [...who].sort((a, b) => a.w - b.w).map(f => ({ name: f.name, lb: Math.round(f.w), pic: picOf(f.name) })) };
}

const load = src => new Promise(done => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = src; });
export async function drawPoster(o) {
  const [view, ...pics] = await Promise.all([o.view, ...o.who.map(f => f.pic)].map(load));
  const el = document.createElement('canvas'); el.width = W; el.height = H; const g = el.getContext('2d'), say = writer(g);
  g.fillStyle = '#0e2a35'; g.fillRect(0, 0, W, H); if (view) { const k = Math.max(W / view.width, H / view.height); g.drawImage(view, (W - view.width * k) / 2, (H - view.height * k) / 2, view.width * k, view.height * k); }
  const shade = (a, b, from, to) => { const f = g.createLinearGradient(0, a, 0, b); f.addColorStop(0, `rgba(6,20,27,${from})`); f.addColorStop(1, `rgba(6,20,27,${to})`); g.fillStyle = f; g.fillRect(0, a, W, b - a); };
  const up = o.top.length ? 60 + 48 * o.top.length : 0;         // the scores push the rest up
  shade(0, 470 - up / 2, .86, 0); shade(480 - up, 760 - up, 0, .82); shade(760 - up, H, .82, .95);
  say(T.name, EDGE, 90, 38, 700, WARM); say(P.day, EDGE, 166, 66); say(`${o.place}, ${dayName(o.day)}`, EDGE, 222, 36, 600); say(o.sky, EDGE, 272, 32, 500, SOFT);
  say(P.rules(o.kind), EDGE, 760 - up, 54); say(T.tips.who, EDGE, 822 - up, 36, 650, WARM);
  // the famous fish, each on a pale card, as in the museum
  const gap = 18, wide = (W - EDGE * 2 - gap * 2) / 3, y = 852 - up, tall = 270;
  o.who.forEach((f, i) => {
    const x = EDGE + i * (wide + gap), pic = pics[i]; g.fillStyle = '#efe9dc'; g.beginPath(); g.roundRect(x, y, wide, tall, 26); g.fill();
    if (pic) { const w = wide - 24; g.drawImage(pic, x + 12, y + 12, w, w * pic.height / pic.width); }
    say(f.name, x + 22, y + 212, 34, 700, '#1c1a14', wide - 44); say(T.tips.about(f.lb), x + 22, y + 248, 27, 600, '#6b5a3c', wide - 44);
  });
  if (up) say(P.top, EDGE, 1180 - up, 36, 650, WARM);
  o.top.forEach((r, i) => { const at = 1230 - up + 48 * i, oz = `${Math.floor(r.oz / 16)} lb ${r.oz % 16} oz`; say(`${i + 1}`, EDGE, at, 36, 700, SOFT); g.textAlign = 'right'; const w = say(oz, W - EDGE, at, 36, 700); g.textAlign = 'left'; say(r.name, EDGE + 44, at, 36, 600, INK, W - EDGE * 2 - 44 - w - 30); });
  say(P.fancy, EDGE, 1212, 50); say(SITE, EDGE, 1270, 34, 600, SOFT);
  return el;
}

export function createDayCard() {
  let file = null, was = '', words = '', turn = 0;
  return {
    // true once there is a picture to share. Made again only when the day or the scores have changed
    async make(day, rows) {
      const o = posterOf(day, rows), key = JSON.stringify([day, o.top]), mine = ++turn; if (key === was && file) return true;
      try {
        const el = await drawPoster(o), blob = await new Promise(done => el.toBlob(done, 'image/jpeg', .9)); if (!blob) return false; if (mine !== turn) return !!file;
        file = new File([blob], 'three-casts.jpg', { type: 'image/jpeg' }); was = key; words = P.dayWords(o.place, o.kind); return true;
      } catch (e) { console.warn('no picture', e); return false; }
    },
    share: async () => (file ? sharePicture(file, words) : ''),
  };
}
