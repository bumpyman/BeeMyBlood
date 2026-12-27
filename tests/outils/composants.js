'use strict';
/*
 * Inventaire des composants tiers chargés par les pages, tenu dans docs/COMPOSANTS.md.
 *   node tests/outils/composants.js --ecrire      met le tableau à jour
 *   node tests/outils/composants.js --verifier    échoue si le tableau ne correspond plus aux pages (contrôle continu)
 *   node tests/outils/composants.js --empreintes  télécharge les fichiers à version figée et affiche l'attribut integrity à poser
 */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { SITE } = require('./charger.js');

const DOC = path.join(__dirname, '..', '..', 'docs', 'COMPOSANTS.md');
const DEBUT = '<!-- tableau : début (node tests/outils/composants.js --ecrire) -->', FIN = '<!-- tableau : fin -->';
const trouves = new Map();
function noter(url, page, balise) {
  const cle = url.replace(/&amp;/g, '&');
  const c = trouves.get(cle) || { pages: new Set(), empreinte: true };
  c.pages.add(page);
  if (!/\bintegrity\s*=/.test(balise)) c.empreinte = false;
  trouves.set(cle, c);
}
for (const f of fs.readdirSync(SITE, { recursive: true }).map((x) => String(x).split(path.sep).join('/')).sort()) {
  if (!/\.(html|js)$/.test(f) || /^obsolete|pdfjs\//.test(f)) continue;
  const s = fs.readFileSync(path.join(SITE, f), 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of s.matchAll(/<script\b[^>]*\bsrc=["'](https?:[^"']+)["'][^>]*>/gi)) noter(m[1], f, m[0]);
  for (const m of s.matchAll(/<link\b[^>]*>/gi)) { const u = /\bhref=["'](https?:[^"']+)["']/.exec(m[0]); if (u && /\brel=["']stylesheet["']/.test(m[0])) noter(u[1], f, m[0]); }
  if (f.endsWith('.js')) for (const m of s.matchAll(/["'](https:\/\/(?:cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|unpkg\.com)\/[^"']+)["']/g)) noter(m[1], f, '');
}
const figee = (u) => /@\d+\.\d+\.\d+\/|\/\d+\.\d+\.\d+\//.test(u);
const lignes = [...trouves].sort(([a], [b]) => (a < b ? -1 : 1)).map(([u, c]) => {
  const police = u.startsWith('https://fonts.googleapis.com');
  return `| \`${u}\` | ${police ? 'service, sans version' : figee(u) ? 'figée' : '**non figée**'} | ${police ? 'sans objet' : c.empreinte ? 'oui' : '**non**'} | ${c.pages.size} |`;
});
const tableau = [DEBUT, '', '| Adresse | Version | `integrity` | Fichiers |', '|---|---|---|---|', ...lignes, '', FIN].join('\n');
const doc = fs.existsSync(DOC) ? fs.readFileSync(DOC, 'utf8') : `${DEBUT}\n${FIN}`;
const attendu = doc.slice(0, doc.indexOf(DEBUT)) + tableau + doc.slice(doc.indexOf(FIN) + FIN.length);

(async () => {
  const mode = process.argv[2];
  if (mode === '--ecrire') { fs.writeFileSync(DOC, attendu); console.log(`${trouves.size} composants externes.`); return; }
  if (mode === '--empreintes') {
    for (const u of [...trouves.keys()].filter(figee)) {
      const r = await fetch(u); if (!r.ok) throw new Error(`${u} : HTTP ${r.status}`);
      console.log(`${u}\n  integrity="sha384-${crypto.createHash('sha384').update(Buffer.from(await r.arrayBuffer())).digest('base64')}" crossorigin="anonymous"`);
    }
    return;
  }
  if (attendu !== doc) { console.error('docs/COMPOSANTS.md ne correspond plus aux pages : node tests/outils/composants.js --ecrire, puis relire la différence.'); process.exit(1); }
  console.log(`${trouves.size} composants externes, inventaire à jour.`);
})();
