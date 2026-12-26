// Ein Bot fliegt mit echter Physik, Eingaben nur im 120-Hz-Raster.
// Bis "Schwer" (6/6/6) muss er durchkommen. Darüber stürzt er wegen des groben Rasters ab, das ist nur Info.
// Aufruf: node test/bot.js [Strecken je Stufe]
const { lauf } = require('./kern');
const N = +process.argv[2] || 8, METER = 2500;
const STUFEN = [[1, 1, 1, true], [2, 3, 2, true], [4, 4, 4, true], [6, 6, 6, true], [8, 7, 8], [10, 9, 10], [10, 10, 10]];
let fehler = 0;
for (const [e, t, w, muss] of STUFEN) {
  let meter = 0, tot = 0;
  for (let seed = 1; seed <= N; seed++) {
    const r = lauf(seed, [e, t, w]);
    while (!r.dead && r.x < METER) {
      const p = r.w.path, i = p.findIndex(o => o.x > r.x), a = p[i - 1], b = p[i];
      const soll = a.y + (b.y - a.y) * (r.x - a.x) / (b.x - a.x);
      let hoch = p.find(o => o.x > r.x + r.v / 240).d > 0;
      if (soll - r.y > .12) hoch = true; if (r.y - soll > .12) hoch = false;
      r.press(hoch !== r.inv); r.advance(1 / 120);
    }
    meter += r.x; if (r.dead) tot++;
  }
  if (muss && tot) fehler++;
  console.log([e, t, w].join('/').padEnd(9), `Schnitt ${meter / N | 0} m, Abstürze ${tot} von ${N}`, muss ? (tot ? 'FEHLER' : 'ok') : '(nur Info)');
}
process.exitCode = fehler ? 1 : 0;
