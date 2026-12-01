// Assemble les lots de traduction (traductions-*.js) en quatre fichiers lus par le site : i18n/en.json, de.json, it.json, rm.json.
// Usage : node assembler.js   (depuis ce dossier). Puis changer data-version sur les balises <script src=".../i18n/i18n.js"> des pages.
const fs = require('fs');
const path = require('path');
const LANGUES = ['en', 'de', 'it', 'rm'];
const sortie = path.join(__dirname, '..', 'sites', 'beemyblood.ch', 'i18n');
const dicos = { en: {}, de: {}, it: {}, rm: {} };
let total = 0;
fs.readdirSync(__dirname).filter(f => /^traductions-.*\.js$/.test(f)).sort().forEach(f => {
  const lot = require(path.join(__dirname, f));
  Object.keys(lot).forEach(fr => {
    const tr = lot[fr];
    if (!Array.isArray(tr) || tr.length !== 4) throw new Error(f + ' : entrée invalide pour « ' + fr.slice(0, 60) + ' »');
    const attendus = (fr.match(/\{\d+\}/g) || []).sort().join();
    tr.forEach((t, i) => {
      if (typeof t !== 'string' || !t) throw new Error(f + ' : traduction vide (' + LANGUES[i] + ') pour « ' + fr.slice(0, 60) + ' »');
      if ((t.match(/\{\d+\}/g) || []).sort().join() !== attendus) throw new Error(f + ' : emplacements {n} différents (' + LANGUES[i] + ') pour « ' + fr.slice(0, 60) + ' »');
      dicos[LANGUES[i]][fr] = t;
    });
    total++;
  });
});
LANGUES.forEach(l => fs.writeFileSync(path.join(sortie, l + '.json'), JSON.stringify(dicos[l], null, 0)));
console.log(total + ' textes, ' + LANGUES.length + ' langues écrites dans ' + sortie);
