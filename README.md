# Spielekiste

Eine kleine Bibliothek für HTML-Spiele, gedacht als Web-App auf dem iPhone-Home-Bildschirm.

## Aufs iPhone bringen

1. Auf GitHub: Settings → Pages → „Deploy from a branch“ → `main`, Ordner `/ (root)` → Save.
2. Nach ein, zwei Minuten in Safari öffnen: https://tobiasaldrian.github.io/geometry-dash-wave-mode-nachbauen/
3. Teilen → „Zum Home-Bildschirm“, „Als Web-App öffnen“ eingeschaltet lassen.

## Neues Spiel hinzufügen

1. Ordner `spiele/<name>/` anlegen, darin `index.html` (das Spiel) und `bild.png` (Vorschau, 16:9).
2. Eintrag in `spiele.json` ergänzen: `ordner`, `name`, `text`, `farbe`.
3. Im Spiel einen Link auf `../../` einbauen, weil die Web-App keine Zurück-Taste hat.

## Falter-KI

`spiele/falter-ki/index.html` zeigt live, wie kleine neuronale Netze durch Auslese und Zufallsfehler Falter spielen lernen. Drei Skripte in einer Datei, ohne Zugriffe nach außen:

1. Spielkern, eine unveränderte Kopie des ersten Skripts aus `spiele/falter/index.html`. Nach Änderungen dort hierher kopieren, `test/ki.js` prüft das.
2. Lernen: Fühler, Gehirn, Schwarm und Zucht, ohne Bildschirm.
3. Bild, Bedienung und Duell.

## Kippgefahr aktualisieren

Hier liegt nur der fertige Build, entwickelt wird im Repository `Kippgefahr`. Nach Änderungen dort:

```
cd ../kippgefahr && git pull && npm ci && npm run build
cd - && node werkzeuge/kippgefahr-holen.js ../kippgefahr
```

Danach `node test/bibliothek.js` laufen lassen, committen und pushen.

## Tests

```
node test/strecke.js     # Falter: Ist jede Strecke fliegbar?
node test/bot.js         # Falter: Bot mit echter Physik
node test/browser.js     # Falter: Bedienung (braucht Playwright)
node test/ki.js          # Falter-KI: Lernt sie, und fliegt sie nach denselben Regeln?
node test/ki-browser.js  # Falter-KI: Training, Duell, Speichern (braucht Playwright)
node test/bibliothek.js  # Bibliothek: Kacheln, Start, Rückweg (braucht Playwright)
```
