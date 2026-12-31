// node tests/loading.test.mjs : the loading bar keeps moving. No one number on it holds much of the wait, and getting everything ready to draw goes without a hitch
import assert from 'node:assert/strict'; import { browser } from './browser.mjs';
const { page, close, root } = await browser();
try {
  for (const url of ['index.html?q=0', 'places/index.html?place=broads&q=0']) { const { p, bad } = await page({ height: 200, draw: true });
    await p.addInitScript(`{ window.bar = []; let was = '', at = 0; new MutationObserver(() => { const n = document.querySelector('#loading .now b')?.textContent || 'gone', t = performance.now(); if (n === was) return; bar.push([was, t - at]); was = n; at = t; }).observe(document, { subtree: true, childList: true, characterData: true }); }`);
    await p.goto(root + url); await p.waitForFunction('window.ready', null, { timeout: 70000 }); const l = (await p.evaluate('window.bar')).filter(([n]) => parseInt(n) >= 35 && n !== '100%'), all = l.reduce((a, [, t]) => a + t, 0), [n, most] = l.reduce((a, b) => (b[1] > a[1] ? b : a));
    if (process.env.SHOW) console.log(url, l.map(([n, t]) => `${n} ${Math.round(t)}`).join(', '));
    assert(l.length > 24, `${url}: only ${l.length} movements`); assert(most < .45 * all, `${url}: ${Math.round(most / all * 100)}% of the wait is at ${n}`); assert.deepEqual(bad.filter(m => !/CORS|ERR_FAILED/.test(m)), [], url); await p.close(); }
  console.log('ok loading');
} finally { await close(); }
