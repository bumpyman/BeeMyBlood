'use strict';
/* Contrôle de syntaxe de tout ce qui est mis en ligne : JavaScript (fichiers et pages), JSON, PHP. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { spawnSync } = require('node:child_process');
const { SITE } = require('./charger.js');
const { scripts } = require('./extraire.js');

const erreurs = [], n = { js: 0, 'scripts de page': 0, json: 0, php: 0 };
const essayer = (nom, fn) => { try { fn(); } catch (e) { erreurs.push(`${nom} : ${e.message}`); } };
for (const f of fs.readdirSync(SITE, { recursive: true }).map(String).sort()) {
  const chemin = path.join(SITE, f);
  if (/^(obsolete|api[\\/]cache)/.test(f) || !fs.statSync(chemin).isFile()) continue;
  const ext = path.extname(f), lire = () => fs.readFileSync(chemin, 'utf8');
  if (ext === '.js') { n.js++; essayer(f, () => new vm.Script(lire(), { filename: f })); }
  if (ext === '.json') { n.json++; essayer(f, () => JSON.parse(lire())); }
  if (ext === '.html') for (const s of scripts(lire())) { n['scripts de page']++; essayer(`${f}:${s.ligne}`, () => new vm.Script(s.code, { filename: f, lineOffset: s.ligne - 1 })); }
  if (ext === '.php') { n.php++; const r = spawnSync('php', ['-l', chemin], { encoding: 'utf8' }); if (r.status !== 0) erreurs.push(`${f} : ${(r.stdout || '') + (r.stderr || r.error || '')}`.trim()); }
}
console.log(Object.entries(n).map(([k, v]) => `${v} ${k}`).join(', ') + ' contrôlés.');
for (const e of erreurs) console.error('ERREUR ' + e);
process.exit(erreurs.length ? 1 : 0);
