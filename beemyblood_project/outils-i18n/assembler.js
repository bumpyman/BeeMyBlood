// Assemble les lots de traduction (traductions-*.js) en quatre fichiers lus par le site : i18n/en.json, de.json, it.json, rm.json.
// Un lot nommé traductions-NN-@espace-nom.js (par exemple traductions-23-@pro-portail.js) va dans le dictionnaire de cet espace,
// i18n/<espace>.<langue>.json, chargé seulement par les pages dont la balise porte data-espace="<espace>". Les autres lots vont dans le dictionnaire commun.
// Usage : node assembler.js   (depuis ce dossier). Puis changer data-version sur les balises <script src=".../i18n/i18n.js"> des pages.
const fs = require('fs');
const path = require('path');
const LANGUES = ['en', 'de', 'it', 'rm'];
const sortie = path.join(__dirname, '..', 'sites', 'beemyblood.ch', 'i18n');
const dicos = {};   // '' = dictionnaire commun ; 'pro', 'donor', 'receiver'… = dictionnaire d'un espace
const dico = e => dicos[e] || (dicos[e] = { en: {}, de: {}, it: {}, rm: {} });
dico('');
let total = 0;
fs.readdirSync(__dirname).filter(f => /^traductions-.*\.js$/.test(f)).sort().forEach(f => {
  const lot = require(path.join(__dirname, f));
  const espace = (/^traductions-\d+-@([a-z0-9]+)-/.exec(f) || [])[1] || '';
  Object.keys(lot).forEach(fr => {
    const tr = lot[fr];
    if (!Array.isArray(tr) || tr.length !== 4) throw new Error(f + ' : entrée invalide pour « ' + fr.slice(0, 60) + ' »');
    const attendus = (fr.match(/\{\d+\}/g) || []).sort().join();
    tr.forEach((t, i) => {
      if (typeof t !== 'string' || !t) throw new Error(f + ' : traduction vide (' + LANGUES[i] + ') pour « ' + fr.slice(0, 60) + ' »');
      if ((t.match(/\{\d+\}/g) || []).sort().join() !== attendus) throw new Error(f + ' : emplacements {n} différents (' + LANGUES[i] + ') pour « ' + fr.slice(0, 60) + ' »');
      dico(espace)[LANGUES[i]][fr] = t;
    });
    total++;
  });
});
Object.keys(dicos).forEach(e => LANGUES.forEach(l => fs.writeFileSync(path.join(sortie, (e ? e + '.' : '') + l + '.json'), JSON.stringify(dicos[e][l], null, 0))));
console.log(total + ' textes, ' + LANGUES.length + ' langues, dictionnaires : commun' + Object.keys(dicos).filter(Boolean).map(e => ', ' + e).join('') + ' ; écrits dans ' + sortie);
