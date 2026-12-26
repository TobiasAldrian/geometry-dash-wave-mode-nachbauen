// Bedient das Spiel im Browser (Quer- und Hochformat) und misst die Rechenzeit pro Bild.
// Braucht Playwright mit Chromium. Aufruf: node test/browser.js [Ordner für Screenshots]
const path = require('path'), { pathToFileURL } = require('url'), { chromium } = require('playwright');
const out = process.argv[2], url = pathToFileURL(path.join(__dirname, '..', 'spiele', 'falter', 'index.html')).href;
(async () => {
  const b = await chromium.launch(); let fehler = 0;
  const pruefe = (name, ok, info = '') => { if (!ok) fehler++; console.log(ok ? 'ok    ' : 'FEHLER', name, info); };
  for (const [n, width, height] of [['quer', 874, 402], ['hoch', 402, 760]]) {
    const p = await b.newPage({ viewport: { width, height }, hasTouch: true }), err = [];
    p.on('pageerror', e => err.push(e.message));
    await p.addInitScript(() => { const o = requestAnimationFrame; window.T = []; window.requestAnimationFrame = f => o(t => { const a = performance.now(); f(t); T.push(performance.now() - a); }); });
    const bild = async s => out && p.screenshot({ path: path.join(out, `${n}-${s}.png`) });
    await p.goto(url); await p.waitForTimeout(1500); await bild('menue');
    await p.click('#set'); await p.click('#c-trail button:nth-child(6)'); await p.click('#k-ghost'); await bild('einstellungen');
    const s = await p.evaluate(() => JSON.parse(localStorage.falter));
    pruefe(n + ': Einstellungen gespeichert', s.trail === '#ff77b7' && s.ghost);
    await p.click('#close'); await p.click('#go'); await p.mouse.move(width / 2, height / 2);
    for (let i = 0; i < 6; i++) { await p.mouse.down(); await p.waitForTimeout(230); await p.mouse.up(); await p.waitForTimeout(230); }
    await bild('flug'); const m = parseInt(await p.textContent('#dist')); pruefe(n + ': fliegt', m > 10, m + ' m');
    await p.click('#pause'); pruefe(n + ': Pause', await p.isVisible('#cont'));
    await p.click('#set'); await p.click('#k-ghost'); await p.click('#close'); await p.click('#go'); await p.waitForTimeout(4500);
    const v = +(await p.textContent('#sub')).match(/Versuch (\d+)/)?.[1]; pruefe(n + ': Absturz startet neu', v > 1, 'Versuch ' + v);
    const ms = await p.evaluate(() => { const t = T.slice(20).sort((a, b) => a - b); return t[t.length * .99 | 0]; });
    pruefe(n + ': schnell genug für 120 Hz', ms < 8.3, `99 % der Bilder unter ${ms.toFixed(1)} ms JavaScript`);
    pruefe(n + ': keine Skriptfehler', !err.length, err.join('; ')); await p.close();
  }
  await b.close(); process.exitCode = fehler ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
