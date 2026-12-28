// Has the phone keep a copy of the game (sw.js), so that it plays with no signal. Asked for once the game is up, so as not to hold it up. No three.js here
let saved = false;
export const isSaved = () => saved;
export function keepCopy(wait = 4000) {
  const sw = navigator.serviceWorker; if (!sw) return;        // private browsing, or an old browser: it plays without
  sw.addEventListener('message', e => { if (typeof e.data?.saved === 'boolean') saved = e.data.saved; });
  const ask = async () => { try { await sw.register('sw.js', { updateViaCache: 'none' }); (await sw.ready).active.postMessage('save'); } catch { /* the same */ } };
  setTimeout(ask, wait); addEventListener('online', () => { if (!saved) ask(); });
}
