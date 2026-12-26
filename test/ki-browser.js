// Falter-KI im Browser: Training, Turbo, Duell, Pause, Speichern, Neuanfang in Quer- und Hochformat.
// Braucht Playwright mit Chromium. Aufruf: node test/ki-browser.js [Ordner für Screenshots]
const path = require('path'), { pathToFileURL } = require('url'), { chromium } = require('playwright');
const out = process.argv[2], url = pathToFileURL(path.join(__dirname, '..', 'spiele', 'falter-ki', 'index.html')).href;
const zahl = s => +s.replace(/\D/g, '');
(async () => {
  const b = await chromium.launch(); let fehler = 0;
  const pruefe = (name, ok, info = '') => { if (!ok) fehler++; console.log(ok ? 'ok    ' : 'FEHLER', name, info); };
  await Promise.all([['pc', 1440, 810], ['quer', 874, 402], ['hoch', 402, 760], ['ipad', 1180, 820]].map(async ([n, width, height]) => {
    const p = await b.newPage({ viewport: { width, height }, hasTouch: n !== 'pc' }), err = []; p.on('pageerror', e => err.push(e.message));
    p.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) err.push('Zugriff nach außen: ' + r.url()); });
    const bild = async s => out && p.screenshot({ path: path.join(out, `ki-${n}-${s}.png`) }), gen = async () => zahl(await p.textContent('#gen'));
    await p.goto(url); await p.click('#begin'); await p.waitForTimeout(1500); await bild('training');
    pruefe(n + ': Falter fliegen', zahl(await p.textContent('#dist')) > 5);
    await p.click('#speed [data-v="99"]'); await p.waitForFunction(() => +document.getElementById('gen').textContent.slice(11) > 8, null, { timeout: 20000 }); const g1 = await gen();
    await p.click('#speed [data-v="0"]'); const d1 = await p.textContent('#dist'); await p.waitForTimeout(300); pruefe(n + ': Turbo und Pause', g1 > 8 && d1 === await p.textContent('#dist'), 'Generation ' + g1);
    const raus = await p.evaluate(() => [...document.querySelectorAll('button,.sk,.sl')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.left < -1 || r.right > innerWidth + 1 || e.scrollWidth > e.clientWidth + 1); }).map(e => e.id || e.textContent)); pruefe(n + ': nichts ragt raus', !raus.length, raus.join(', '));
    await p.click('#duel'); await p.waitForFunction(() => /weit/.test(document.getElementById('probe').textContent)); await bild('gegner');
    pruefe(n + ': Fliegen-Knopf sichtbar', await p.evaluate(() => { const r = document.getElementById('fly').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }));
    await p.click('#levels button >> nth=0'); await p.click('#fly'); await p.keyboard.press('Escape'); pruefe(n + ': Pause im Duell', await p.isVisible('#halt')); await p.click('#cont'); await p.waitForTimeout(1000); await bild('duell');
    await p.waitForSelector('#result:not([hidden])', { timeout: 15000 }); await bild('ergebnis'); pruefe(n + ': ohne Tippen verliert man', /KI gewinnt/.test(await p.textContent('#rTitle')) && /0 zu 1/.test(await p.textContent('#rText')));
    await p.waitForTimeout(500); await p.keyboard.press('Space'); pruefe(n + ': Leertaste startet neu', !await p.isVisible('#result'));
    await p.waitForSelector('#result:not([hidden])', { timeout: 15000 }); await p.click('#result .back'); await p.click('#speed [data-v="0"]'); await p.waitForTimeout(200); await p.reload(); await p.waitForTimeout(400);
    pruefe(n + ': Fortschritt bleibt', await gen() >= g1 && /Willkommen zurück/.test(await p.textContent('#news')), 'Generation ' + await gen());
    await p.click('#reset'); await p.click('#reset'); pruefe(n + ': Neuanfang', await gen() === 1);
    // Ein Gegner ohne Verstand stürzt sofort ab, dann gewinnt man
    const stand = await p.evaluate(() => { const s = JSON.parse(localStorage['falter-ki']); s.at = Date.now() + 1e9; s.training.champs = [{ gen: 1, level: 0, sight: 9, genes: s.training.brains[0].genes.map(() => 0) }]; return JSON.stringify(s); });
    await p.addInitScript(s => { localStorage['falter-ki'] = s; }, stand);
    await p.reload(); await p.waitForTimeout(400); await p.click('#duel'); await p.click('#levels button >> nth=0'); await p.click('#fly'); await p.mouse.move(width / 2, height / 2);
    for (let i = 0; i < 4; i++) { await p.mouse.down(); await p.waitForTimeout(150); await p.mouse.up(); await p.waitForTimeout(150); } await bild('sieg');
    await p.waitForSelector('#result:not([hidden])', { timeout: 15000 }); pruefe(n + ': Sieg gegen einen dummen Gegner', /Du gewinnst/.test(await p.textContent('#rTitle')) && /1 zu 0/.test(await p.textContent('#rText')), await p.textContent('#rText'));
    pruefe(n + ': keine Fehler', !err.length, err.join('; ')); await p.close();
  }));
  await b.close(); process.exitCode = fehler ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
