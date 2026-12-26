// 'Share' on the day's summary: a picture that says what today's challenge is and how your three casts went, over a view of the place at that time of day
// (pics/day-*.webp). Made as soon as the summary is up, as an iPhone only opens its share sheet inside the tap itself.
import { T } from './text.js';
import { H, INK, SITE, W, WARM, sharePicture, writer } from './postcard.js';
const M = T.menu, P = T.post, SOFT = 'rgba(245,241,232,.86)', EDGE = 64;
const dayName = day => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(Date.parse(day));
export const viewOf = o => `pics/day-${o.place}${o.swim.spot ? `-${o.swim.spot}` : ''}-${o.swim.time}.webp`;

// o: as for the summary (result in js/menu.js); rank: your place on today's board, if known; oz: ounces in words
export function drawDay(view, o, rank, oz) {
  const el = document.createElement('canvas'); el.width = W; el.height = H; const g = el.getContext('2d'), say = writer(g), kind = o.kind || 'bass';
  g.fillStyle = '#0e2a35'; g.fillRect(0, 0, W, H); if (view) { const k = Math.max(W / view.width, H / view.height); g.drawImage(view, (W - view.width * k) / 2, (H - view.height * k) / 2, view.width * k, view.height * k); }
  const shade = (a, b, from, to) => { const f = g.createLinearGradient(0, a, 0, b); f.addColorStop(0, `rgba(6,20,27,${from})`); f.addColorStop(1, `rgba(6,20,27,${to})`); g.fillStyle = f; g.fillRect(0, Math.min(a, b), W, Math.abs(b - a)); };
  shade(0, 470, .86, 0); shade(500, 800, 0, .82); shade(800, H, .82, .95);
  // what it is
  say(T.name, EDGE, 90, 38, 700, WARM); say(P.day, EDGE, 166, 66); say(`${o.swim.place || o.swim.name}, ${dayName(o.day)}`, EDGE, 222, 36, 600); say(`${M.skies[o.swim.time][o.swim.weather]}. ${P.rules(kind)}`, EDGE, 272, 32, 500, SOFT);
  // how it went
  say(o.best ? oz(Math.round(o.best * 16)) : M.blank, EDGE, 850, 124); say([o.best ? o.title : P.blank, rank && M.placed(rank)].filter(Boolean).join('. '), EDGE, 910, 38, 650, WARM);
  const top = Math.max(0, ...o.casts.map(c => c.oz || 0)), gap = 18, wide = (W - EDGE * 2 - gap * 2) / 3;
  o.casts.forEach((c, i) => {
    const x = EDGE + i * (wide + gap), y = 954, got = c.end === 'caught'; g.beginPath(); g.roundRect(x, y, wide, 176, 26); g.fillStyle = got ? 'rgba(242,179,94,.17)' : 'rgba(245,241,232,.09)'; g.fill(); if (got && c.oz === top) { g.lineWidth = 4; g.strokeStyle = WARM; g.stroke(); }
    say(P.cast(i + 1), x + 26, y + 46, 28, 600, SOFT); say(got ? oz(c.oz) : M.ends[c.end], x + 26, y + 102, 46, 700, got ? WARM : INK, wide - 52); say(c.name || M.castOf(c.ft), x + 26, y + 146, 28, 500, SOFT, wide - 52);
  });
  // the invitation
  say(o.best ? P.beat : P.better, EDGE, 1222, 50, 700); say(SITE, EDGE, 1278, 34, 600, SOFT);
  return el;
}

export function createDayCard(oz) {
  let file = null, turn = 0, was = '', words = '';
  const load = src => new Promise(done => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = src; });
  return {
    // true once there is a picture to share. Asked again with nothing changed, it keeps the one it has
    async make(o, rank) {
      const key = JSON.stringify([o.day, o.place, o.best, o.casts, rank]); if (key === was && file) return true; const mine = ++turn;
      try {
        const el = drawDay(await load(viewOf(o)), o, rank, oz), blob = await new Promise(done => el.toBlob(done, 'image/jpeg', .9)); if (mine !== turn || !blob) return false;
        file = new File([blob], 'three-casts.jpg', { type: 'image/jpeg' }); was = key; words = P.dayWords(o.best && oz(Math.round(o.best * 16)), o.kind || 'bass', o.swim.place || o.swim.name); return true;
      } catch (e) { console.warn('no picture', e); return !!file; }
    },
    share: async () => (file ? sharePicture(file, words) : ''),
  };
}
