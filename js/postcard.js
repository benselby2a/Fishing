// 'Post my fish': a picture of it on the mat with its weight, made as soon as it is landed so that it is ready when the button is pressed
// (an iPhone only opens its share sheet inside the tap itself). Portrait, 1080 by 1350, which WhatsApp shows whole.
import { T } from './text.js';
export const W = 1080, H = 1350, SITE = 'benselby2a.github.io/Fishing';
export const WARM = '#f2b35e', INK = '#f5f1e8';
const FONT = 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif';
// words on a picture: made smaller to fit in `most`. How wide they came out back
export const writer = g => (s, x, y, size, weight = 700, colour = INK, most = W - 128) => { g.font = `${weight} ${size}px ${FONT}`; while (g.measureText(s).width > most && size > 24) g.font = `${weight} ${size -= 2}px ${FONT}`; g.fillStyle = colour; g.fillText(s, x, y); return g.measureText(s).width; };

// shot: a canvas of the fish. c: { lb, oz, kg, cm, name, title, lure, spot, tide, best, lunker, daily, kind: a sea bass unless it says }. A canvas back
export function drawCard(shot, c) {
  const el = document.createElement('canvas'); el.width = W; el.height = H; const g = el.getContext('2d');
  const k = Math.max(W / shot.width, H / shot.height); g.drawImage(shot, (W - shot.width * k) / 2, (H - shot.height * k) / 2, shot.width * k, shot.height * k);
  let f = g.createLinearGradient(0, H - 640, 0, H); f.addColorStop(0, 'rgba(6,20,27,0)'); f.addColorStop(.42, 'rgba(6,20,27,.8)'); f.addColorStop(1, 'rgba(6,20,27,.96)'); g.fillStyle = f; g.fillRect(0, H - 640, W, 640);
  f = g.createLinearGradient(0, 0, 0, 210); f.addColorStop(0, 'rgba(6,20,27,.8)'); f.addColorStop(1, 'rgba(6,20,27,0)'); g.fillStyle = f; g.fillRect(0, 0, W, 210);
  const say = writer(g); say(T.name, 64, 92, 46); let y = H - 372;
  // the heading: how good a fish it is, as on the card in the game, or for one of the legends what it is and its name. Beside it, whether that is a best. What it is goes below, where the heading doesn't say
  const kind = c.kind || T.bass, short = kind.split(' ').pop(), type = short[0].toUpperCase() + short.slice(1), head = c.name ? T.post.legend(type, c.name) : c.title || kind, said = head.toLowerCase().includes(short.toLowerCase());
  const tag = c.lunker && !c.name && !/lunker/i.test(head) ? T.lunkerTag : c.best ? T.best : ''; g.font = `700 36px ${FONT}`; const wide = tag && g.measureText(tag).width + 48;
  const end = 64 + say(head, 64, y + 4, 64, 700, INK, W - 128 - (tag && !c.name ? wide + 28 : 0)) + 28;
  const badge = (x, y) => { if (!tag) return; g.fillStyle = WARM; g.beginPath(); g.roundRect(x, y - 46, wide, 60, 30); g.fill(); say(tag, x + 24, y - 3, 36, 700, '#1c1a14'); }; if (!c.name) badge(end, y);        // a legend's name wants the whole line, so there it goes by the weight
  y += 158; let x = 64; for (const [s, size, w] of [[c.lb, 168, 700], ['lb', 66, 500], [c.oz, 168, 700], ['oz', 66, 500]]) x += say(String(s), x, y, size, w) + (size > 99 ? 14 : 34); if (c.name) badge(x + 8, y - 6);
  say([!said && kind, c.name && c.title, `${c.kg} kg`, c.cm && `${c.cm} cm`].filter(Boolean).join('  ·  '), 64, y + 66, 42, 650, WARM);
  say([c.lure, c.spot, c.tide?.toLowerCase()].filter(Boolean).join(', '), 64, y + 120, 34, 500, 'rgba(245,241,232,.85)');
  say(c.daily ? T.post.dare : T.post.play, 64, H - 34, 30, 600, 'rgba(245,241,232,.75)', 380); g.textAlign = 'right'; say(SITE, W - 64, H - 34, 30, 600, 'rgba(245,241,232,.75)', 580); g.textAlign = 'left';
  return el;
}

// straight from a tap. 'shared', 'saved' (no share sheet here, so it is downloaded) or '' if they changed their mind.
// An iPhone hands WhatsApp either the words or the picture, and tends to lose the picture: so there it is the picture alone, which has the weight and the address on it
export async function sharePicture(file, words) {
  const text = `${words} https://${SITE}/`, iphone = 'GestureEvent' in globalThis;
  try { if (navigator.canShare?.({ files: [file] })) { await navigator.share(iphone ? { files: [file] } : { files: [file], text }); return 'shared'; } }
  catch (e) { if (e.name === 'AbortError') return ''; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20e3); return 'saved';
}

export function createPostcard(photo) {
  let file = null, words = '', turn = 0;
  return {
    get ready() { return !!file; },
    async make(c) {
      const mine = ++turn; file = null; words = T.post.words(c);
      try { const el = drawCard(photo(W, H), c), blob = await new Promise(done => el.toBlob(done, 'image/jpeg', .9)); if (blob && mine === turn) { file = new File([blob], `my-${(c.kind || 'bass').toLowerCase()}.jpg`, { type: 'image/jpeg' }); } } catch (e) { console.warn('no picture', e); }
      return mine === turn && !!file;
    },
    forget() { turn++; file = null; },
    post: async () => file ? sharePicture(file, words) : '',
  };
}
