// Lädt den Spielkern (Strecke und Physik) aus index.html, ohne Browser.
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const src = html.split('<script>')[1].split('</script>')[0];
const { World, Run } = vm.runInThisContext(src + ';({ World, Run })');
const lauf = (seed, [tight, speed, change]) =>
  new Run(seed * 977, { tight, speed, change, ramp: true, gates: { speed: true, steep: true, flip: true } });
module.exports = { World, Run, lauf };
