// Après la compilation : donne un numéro à la version. Les fichiers portent ce numéro dans leur adresse,
// donc un téléphone ne peut pas mélanger une ancienne page avec un nouveau code.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const nu = readFileSync('index.html', 'utf8').replace(/(style\.css|app\.js)(\?v=\w+)?"/g, '$1"'), h = createHash('sha256').update(nu);
for (const f of ['app.js', 'style.css', 'assets/diable.glb', 'assets/prisonnier.glb']) h.update(readFileSync(f));
const v = h.digest('hex').slice(0, 10);
writeFileSync('index.html', nu.replace(/(style\.css|app\.js)"/g, `$1?v=${v}"`)); writeFileSync('version.txt', v); console.log('version', v);
