// Contrôle des traductions du lexique (lexique.js) dans les dictionnaires communs i18n/<langue>.json.
// Pour chaque langue, liste les noms de termes, les définitions entières (infobulle « title ») et les paragraphes
// de définition sans traduction, ou dont la traduction est identique au français alors que le texte se traduit.
// Usage : node verifier-lexique.js   (depuis ce dossier, après node assembler.js). Code de sortie 1 s'il manque quelque chose.
const fs = require('fs');
const path = require('path');
const site = path.join(__dirname, '..', 'sites', 'beemyblood.ch');
const LANGUES = ['en', 'de', 'it', 'rm'];

// Textes qui restent identiques au français dans une langue donnée : sigles employés tels quels, noms propres.
const INVARIABLES = {
  tous: ['ABO', 'CTS', 'PSL', 'RAI', 'ISBT', 'EBA', 'HUG', 'HES-SO', 'HEG', 'SIMED', 'UNIGE', 'HL7 FHIR', 'FHIR', 'SoHO',
    'AGPL-3.0', 'BeeOS', 'BeeBot', 'Swissmedic', 'Kell', 'Duffy', 'Kidd', 'Rare Donor File', 'TIR'],
  en: ['Simulation'],
  de: ['Simulation', 'Label BeeMyBlood Ready'],
  it: ['CRS', 'CE', 'CP', 'PFC', 'nLPD', 'RGPD'],
  rm: ['CRS', 'CE', 'CP', 'PFC', 'nLPD', 'RGPD', 'Label BeeMyBlood Ready'],
};

// Même normalisation que le moteur (i18n.js) : espaces regroupés, espace avant « : ; ? ! » retirée.
const norm = s => s.replace(/\s+/g, ' ').trim();
const canon = s => s.replace(/[  ]+([:;?!])/g, '$1');
const cle = s => canon(norm(s));

// Lecture du tableau TERMES de lexique.js
const src = fs.readFileSync(path.join(site, 'lexique.js'), 'utf8');
const m = /var TERMES = (\[[\s\S]*?\n  \]);/.exec(src);
if (!m) { console.error('Tableau TERMES introuvable dans lexique.js'); process.exit(2); }
const TERMES = Function('return ' + m[1])();

// Textes fixes de la fenêtre du lexique
const INTERFACE = ['Lexique', 'Par ex. plaquettes', 'Rechercher', 'Fermer', 'Aucun terme trouvé.', 'Sigles et termes expliqués'];

function textes() {
  const out = [];
  INTERFACE.forEach(t => out.push({ type: 'interface', terme: t, fr: t }));
  TERMES.forEach(([nom, def]) => {
    out.push({ type: 'nom', terme: nom, fr: nom });
    out.push({ type: 'définition', terme: nom, fr: def });
    const pars = String(def).split('\n\n');
    if (pars.length > 1) pars.forEach((p, i) => out.push({ type: 'paragraphe ' + (i + 1), terme: nom, fr: p }));
  });
  return out;
}

let total = 0;
const liste = textes();
console.log(TERMES.length + ' termes, ' + liste.length + ' textes à traduire par langue.');
LANGUES.forEach(l => {
  const brut = JSON.parse(fs.readFileSync(path.join(site, 'i18n', l + '.json'), 'utf8'));
  const dico = {};
  Object.keys(brut).forEach(k => { dico[cle(k)] = brut[k]; });
  const inv = new Set(INVARIABLES.tous.concat(INVARIABLES[l]));
  const manque = [];
  liste.forEach(x => {
    const k = cle(x.fr), tr = dico[k];
    if (tr === undefined) manque.push(x.type + ' manquant · ' + x.terme + (x.type === 'nom' || x.type === 'interface' ? '' : ' · « ' + k.slice(0, 70) + '… »'));
    else if (cle(tr) === k && !inv.has(k)) manque.push(x.type + ' identique au français · ' + x.terme + (x.type === 'nom' ? '' : ' · « ' + k.slice(0, 70) + '… »'));
  });
  total += manque.length;
  console.log('\n[' + l + '] ' + manque.length + ' à traduire');
  manque.forEach(s => console.log('  - ' + s));
});
process.exit(total ? 1 : 0);
