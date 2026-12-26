// Falter-KI ohne Browser: gleicher Spielkern wie Falter, ehrliche Flüge, Lernfortschritt, Speichern.
// Aufruf: node test/ki.js [Anzahl Trainings]
const fs = require('fs'), path = require('path'), vm = require('vm');
const skripte = n => fs.readFileSync(path.join(__dirname, '..', 'spiele', n, 'index.html'), 'utf8').split('<script>').slice(1).map(s => s.split('</script>')[0]);
const falter = skripte('falter'), ki = skripte('falter-ki');
const { Run, Swarm, Training, Probe, rngOf, levelCfg, TICK } = vm.runInThisContext(ki[0] + ki[1] + ';({ Run, Swarm, Training, Probe, rngOf, levelCfg, TICK })');
let fehler = 0; const pruefe = (name, ok, info = '') => { if (!ok) fehler++; console.log(ok ? 'ok    ' : 'FEHLER', name, info); };

pruefe('Spielkern ist derselbe wie in Falter', falter[0] === ki[0], 'bei Fehler: erstes Skript aus spiele/falter/index.html übernehmen');
const N = +process.argv[2] || 4; let fertig = null, locker = 0;
for (let s = 1; s <= N; s++) {
  const t = new Training({}, rngOf(s * 1234)); let zeit = 0, start = 0, weg = '';
  while (t.level < 2 && zeit < 1500) { while (!t.done) t.swarm.tick(); zeit += t.swarm.t; if (t.gen === 1) start = t.swarm.runs.map(r => r.x).sort((a, b) => b - a)[30]; const i = t.finish(); if (i.up) weg += `, Stufe ${i.level + 1} nach Generation ${i.gen}`; }
  const p = new Probe(t.champs[t.champs.length - 1], 0); p.work(() => true); locker += p.mean / N;
  pruefe(`Training ${s} schafft zwei Stufen`, t.level >= 2, `typischer Falter am Anfang ${start | 0} m${weg}, ${zeit | 0} s Flugzeit`); fertig = t;
}
pruefe('Fertige KI fliegt auch in unbekannten Höhlen', locker > 200, `Schnitt ${locker | 0} m auf Locker`);

// Dieselben Eingaben im echten Spiel ergeben denselben Flug, auch auf langen Strecken
let gleich = true, weit = 0, kurz = 1;
for (let h = 1; h <= 8; h++) {
  const c = fertig.champs[fertig.champs.length - 1], s = new Swarm(h * 31, levelCfg(0), [c], c.sight), f = s.runs[0], r = new Run(h * 31, levelCfg(0)); r.idle = false; let seit = 1;
  while (s.alive && s.x < 3000) { const d = f.dir; s.tick(); if (f.dir !== d && f.turns > 1) kurz = Math.min(kurz, seit); if (f.dir !== d) seit = 0; seit += TICK; r.press(f.hold); r.advance(TICK); }
  if (r.dead !== f.dead || r.x !== f.x || r.y !== f.y) gleich = false; weit = Math.max(weit, f.x);
}
pruefe('Flug stimmt mit dem echten Spiel überein', gleich, `bis ${weit | 0} m`);
pruefe('KI tippt nicht schneller als erlaubt', kurz > .049, `kürzeste Richtung ${(kurz * 1000).toFixed(0)} ms`);

const neu = Training.load(JSON.parse(JSON.stringify(fertig.save())));
pruefe('Speichern und Laden', neu && neu.gen === fertig.gen && neu.level === fertig.level && neu.champs.length === fertig.champs.length && Math.abs(neu.brains[0].genes[5] - fertig.brains[0].genes[5]) < .001);
pruefe('Kaputter Spielstand wird abgelehnt', Training.load(null) === null && Training.load({ v: 1, brains: [{ genes: [1] }] }) === null);
process.exitCode = fehler ? 1 : 0;
