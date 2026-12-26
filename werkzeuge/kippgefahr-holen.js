// Übernimmt den aktuellen Build von Kippgefahr in die Bibliothek.
// Vorher im Kippgefahr-Ordner: npm ci && npm run build
// Aufruf: node werkzeuge/kippgefahr-holen.js [Pfad zum Kippgefahr-Ordner]
const fs = require('fs'), path = require('path');
const quelle = path.resolve(process.argv[2] || path.join(__dirname, '..', '..', 'kippgefahr'));
const ziel = path.join(__dirname, '..', 'spiele', 'kippgefahr');
const stelle = '<button type="button" id="import">';
const teile = fs.readFileSync(path.join(quelle, 'dist', 'kippgefahr.html'), 'utf8').split(stelle);
if (teile.length !== 2) throw new Error('Kopfzeile im Menü nicht gefunden, der Knopf „Bibliothek“ hat keinen Platz.');
fs.mkdirSync(ziel, { recursive: true });
fs.writeFileSync(path.join(ziel, 'index.html'),
  teile.join(`<button type="button" onclick="location.href='../../'">Bibliothek</button>\n          ${stelle}`));
// Three.js und Planck stecken im Build, ihre Lizenztexte müssen mit.
const lizenz = n => { const d = path.join(quelle, 'node_modules', n); return `${n}\n\n` + fs.readFileSync(path.join(d, fs.readdirSync(d).find(f => /^licen[sc]e/i.test(f))), 'utf8'); };
fs.writeFileSync(path.join(ziel, 'lizenzen.txt'), ['three', 'planck'].map(lizenz).join('\n\n'));
console.log('Kippgefahr übernommen.');
