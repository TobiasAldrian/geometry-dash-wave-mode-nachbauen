// Öffnet die Bibliothek unter einem Unterpfad wie bei GitHub Pages, startet jedes Spiel und geht zurück.
// Braucht Playwright mit Chromium. Aufruf: node test/bibliothek.js [Ordner für Screenshots]
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const wurzel = path.join(__dirname, '..'), out = process.argv[2], BASIS = '/repo/';
const TYP = { '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.js': 'text/javascript', '.wasm': 'application/wasm', '.webmanifest': 'application/manifest+json' };
const spiele = JSON.parse(fs.readFileSync(path.join(wurzel, 'spiele.json'), 'utf8'));
const server = http.createServer((q, a) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(wurzel, p.slice(BASIS.length));
  if (!p.startsWith(BASIS) || !f.startsWith(wurzel) || !fs.existsSync(f)) { a.writeHead(404); return a.end(); }
  a.writeHead(200, { 'content-type': TYP[path.extname(f)] || 'application/octet-stream' }); a.end(fs.readFileSync(f));
});
server.listen(0, '127.0.0.1', async () => {
  let fehler = 0; const pruefe = (n, ok, i = '') => { if (!ok) fehler++; console.log(ok ? 'ok    ' : 'FEHLER', n, i); };
  const url = `http://127.0.0.1:${server.address().port}${BASIS}`, b = await chromium.launch();
  try {
    for (const [n, width, height] of [['hoch', 402, 874], ['quer', 874, 402]]) {
      const p = await b.newPage({ viewport: { width, height } }), err = [];
      p.on('pageerror', e => err.push(e.message)); p.on('response', r => { if (r.url().startsWith(url) && r.status() >= 400) err.push(r.status() + ' ' + r.url()); });
      await p.goto(url); await p.waitForSelector('#liste a'); await p.waitForTimeout(500);
      if (out) await p.screenshot({ path: path.join(out, `bib-${n}.png`) });
      pruefe(n + ': alle Kacheln da', await p.locator('#liste a').count() === spiele.length);
      pruefe(n + ': Bilder geladen', await p.evaluate(() => [...document.images].every(i => i.naturalWidth > 0)));
      pruefe(n + ': nichts ragt raus', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      for (const [i, s] of spiele.entries()) {
        await p.locator('#liste a').nth(i).click(); await p.waitForURL(`${url}spiele/${s.ordner}/`); await p.waitForTimeout(500);
        if (out) await p.screenshot({ path: path.join(out, `bib-${n}-${s.ordner}.png`) });
        await p.locator('button:visible', { hasText: 'Bibliothek' }).first().click(); await p.waitForURL(url); pruefe(`${n}: ${s.name} startet und führt zurück`, true);
      }
      pruefe(n + ': keine Fehler', !err.length, err.join('; ')); await p.close();
    }
  } catch (e) { pruefe('Ablauf', false, e.message.split('\n')[0]); }
  await b.close(); server.close(); process.exitCode = fehler ? 1 : 0;
});
