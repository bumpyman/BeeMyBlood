'use strict';
/*
 * Parties communes des pages : écrites une fois ici, posées dans chaque page.
 *
 *   node beemyblood_project/gabarits/assembler.js              pose les parties communes dans les pages
 *   node beemyblood_project/gabarits/assembler.js --verifier   échoue si une page a été modifiée à la main entre ses repères
 *
 * Analogie Java : un fragment JSP inclus à la compilation. Les pages mises en ligne restent des fichiers HTML complets : rien ne change au chargement.
 *
 * Dans une page, une partie commune se trouve entre « <!-- commun:menu --> » et « <!-- /commun:menu --> ».
 * Dans un gabarit :
 *   {{ton don|votre don}}       tutoiement, ou vouvoiement pour les pages de VOUVOIEMENT
 *   {{courant:page.html}}       marque un lien quand cette page est affichée
 * Les onglets et les entrées du menu (nav-tab, mob-item) reçoivent seuls leur état « page affichée ». Les chemins s'écrivent comme depuis donor/pages/.
 */
const fs = require('node:fs');
const path = require('node:path');

const ESPACE = path.join(__dirname, '..', 'sites', 'beemyblood.ch', 'donor');
const GABARITS = path.join(__dirname, 'donneur');
const VOUVOIEMENT = new Set(['eligibilite.html']);

const gabarit = (nom) => fs.readFileSync(path.join(GABARITS, nom + '.html'), 'utf8').replace(/\n$/, '');

function rendre(nom, page) {
  const accueil = page === 'index.html';
  const ici = accueil ? '../index.html' : path.basename(page);
  const texte = gabarit(nom)
    .replace(/\{\{courant:([\w.-]+)\}\}/g, (_, p) => (p === ici ? ' aria-current="page"' : ''))
    .replace(/\{\{([^{}|]*)\|([^{}|]*)\}\}/g, (_, tu, vous) => (VOUVOIEMENT.has(ici) ? vous : tu))
    .replace(/<a class="((?:nav-tab|mob-item)[^"]*)" href="([^"]+)"/g, (tout, classe, lien) => (lien === ici ? `<a class="${classe} active" href="${lien}" aria-current="page"` : tout));
  if (!accueil) return texte;
  // la page d'accueil de l'espace est un dossier plus haut
  return texte
    .replace(/((?:href="|bmbGuard\(event,'))([a-z-]+\.html)/g, '$1pages/$2')
    .replaceAll('../index.html', 'index.html')
    .replaceAll('src="../assets/', 'src="assets/')
    .replaceAll('../../', '../');
}

function assembler(html, page) {
  return html.replace(/<!-- commun:(\w+) -->\n[\s\S]*?<!-- \/commun:\1 -->/g, (_, nom) => `<!-- commun:${nom} -->\n${rendre(nom, page)}\n<!-- /commun:${nom} -->`);
}

const pages = () => ['index.html', ...fs.readdirSync(path.join(ESPACE, 'pages')).filter((f) => f.endsWith('.html')).map((f) => 'pages/' + f)];

function principal(verifier) {
  const ecarts = [];
  for (const page of pages()) {
    const fichier = path.join(ESPACE, page), avant = fs.readFileSync(fichier, 'utf8'), apres = assembler(avant, page);
    if (avant === apres) continue;
    ecarts.push(page);
    if (!verifier) fs.writeFileSync(fichier, apres);
  }
  if (verifier && ecarts.length) console.error(`Partie commune modifiée dans la page : ${ecarts.join(', ')}. Modifier beemyblood_project/gabarits/donneur/, puis lancer « npm run gabarits ».`);
  else console.log(verifier ? 'Parties communes à jour.' : `${ecarts.length} page(s) mises à jour.`);
  return verifier && ecarts.length ? 1 : 0;
}

module.exports = { assembler, pages, rendre, ESPACE };
if (require.main === module) process.exitCode = principal(process.argv.includes('--verifier'));
