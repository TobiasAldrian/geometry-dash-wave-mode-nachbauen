// Prüft: Die ideale Flugbahn berührt nirgends eine Wand oder Klette.
// Aufruf: node test/strecke.js [Strecken je Stufe]
const { lauf } = require('./kern');
const N = +process.argv[2] || 12, METER = 2500;
// Enge, Tempo, Wechsel
const STUFEN = [[1, 1, 1], [2, 3, 2], [4, 4, 4], [6, 6, 6], [8, 7, 8], [10, 9, 10], [10, 10, 10], [1, 10, 10], [10, 1, 1]];
let fehler = 0;
for (const stufe of STUFEN) {
  const treffer = []; let wechsel = 0, zeit = 0;
  for (let seed = 1; seed <= N; seed++) {
    const r = lauf(seed, stufe); r.auto = true; let dir = null, drin = false;
    while (r.x < METER) {
      r.advance(1 / 240);
      const t = r.touch(); if (t && !drin) treffer.push(`Strecke ${seed} bei ${r.x | 0} m`); drin = t;
      if (r.dir !== dir) { wechsel++; dir = r.dir; }
    }
    zeit += r.t;
  }
  fehler += treffer.length;
  console.log(stufe.join('/').padEnd(9), treffer.length ? 'FEHLER ' + treffer.slice(0, 5).join(', ') : 'frei', `· ${(wechsel / zeit).toFixed(1)} Wechsel/s`);
}
process.exitCode = fehler ? 1 : 0;
