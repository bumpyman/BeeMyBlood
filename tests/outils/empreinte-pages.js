'use strict';
/*
 * Empreinte des pages : preuve qu'un changement de structure ne change rien pour la personne.
 *
 *   node tests/outils/empreinte-pages.js <copie du site avant> [donor | pro | receiver | public]
 *
 * Chaque page est ouverte deux fois (avant, après), à la même heure arrêtée, avec le même hasard et les mêmes données. On compare le contenu,
 * les fonctions disponibles, les erreurs et une capture, au chargement puis après les mêmes actions : menus, fenêtres, thème, BeeBot, autre langue, téléphone.
 */
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const NIVEAUX = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((groupe, i) => ({ groupe, niveau: ['critique', 'bas', 'bon'][i % 3] }));
const DONNEES = {
  stocks: [{ code: 'geneve', region: 'Genève', groupes: NIVEAUX }, { code: 'vaud', region: 'Vaud', groupes: [...NIVEAUX].reverse() }],
  actualites: [{ titre: 'Exemple d’actualité', url: 'https://exemple.test/a', source: 'Exemple', date: '2026-12-20' }],
  collectes: { geneve: [{ titre: 'Salle d’exemple', date: '23.12.2026', date_iso: '2026-12-23', horaire: '14h00 à 18h30', url: 'https://www.hug.ch/x', adresse: 'Rue de l’Exemple 1', localite: 'Genève' }], cantons: {} },
  centres: { evenements: [{ titre: 'Événement d’exemple', date: '2026-12-28', url: 'https://www.hug.ch/e' }], annonces: [] },
};
// Les actions jouées dans chaque espace, l'une après l'autre. « tout » presse chaque bouton de la page qui ne quitte pas celle-ci.
const LANGUE = { langue: () => { if (window.bmbI18n) window.bmbI18n.set('en'); } };
const vues = (noms, aller) => Object.fromEntries(noms.map((n) => [n, `(${aller})(${JSON.stringify(n)})`]));
const PARCOURS = {
  donor: {
    chargement: () => {},
    menus: () => { document.querySelectorAll('.nav-group-btn,.acc-toggle,.nav-notif').forEach((e) => e.click()); },
    clavier: () => { for (const key of ['Escape', 'Tab', 'Enter']) document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })); },
    theme: () => { setTheme('light'); showToast('Essai'); startTour(); },
    onglets: () => { endTour(); document.querySelectorAll('.canton-btn').forEach((e) => e.click()); showOnboard(); nextOnboard(); },
    beebot: async () => { closeOnboard(); toggleBeeBot(); document.getElementById('beebot-in').value = 'Puis-je donner avec un tatouage ?'; await sendBeeBot(); },
    page: () => { document.querySelectorAll('main button').forEach((e) => e.click()); },
    ...LANGUE,
  },
  pro: {
    chargement: () => {},
    ...vues(['dashboard', 'collectes', 'route', 'match', 'stocks', 'equity', 'carto', 'campagnes', 'protocoles', 'botpro', 'twin'], (n) => { if (typeof window.switchTab === 'function') window.switchTab(n); }),
    region: () => { if (typeof changeRegion === 'function') { changeRegion(Object.keys(regions)[1]); renderAll(); doOptimizeRoute(); doPslSearch(); } },
    beebot: async () => { if (typeof proSend === 'function') { document.getElementById('proBotInput').value = 'délai entre deux dons'; await proSend(); } },
    phenotypes: () => { if (typeof twinSimuler === 'function') { initTwinMap(); twinSimuler(); } },
    ...LANGUE,
  },
  receiver: {
    chargement: () => {},
    ...vues(['suivi', 'snap', 'bot', 'chelation', 'profil', 'symptomes', 'twin', 'parcours', 'timeline', 'accomp', 'zen', 'communaute', 'droits', 'params', 'signaler'], (n) => { if (typeof window.go === 'function') window.go(n); }),
    ...LANGUE,
  },
};
const actions = (dossier) => PARCOURS[dossier] || { chargement: () => {}, boutons: () => { document.querySelectorAll('main button, body > section button').forEach((e) => { if (e.type !== 'submit') e.click(); }); }, ...LANGUE };

// Le temps avance par petits pas, avec une pause réelle entre deux : une réponse du serveur ou un observateur finit son travail avant le pas suivant.
async function reposer(page) {
  for (let i = 0; i < 12; i++) {
    await page.clock.runFor(300);
    await page.evaluate(() => new Promise((fin) => { const c = new MessageChannel(); let n = 0; c.port1.onmessage = () => (++n < 20 ? c.port2.postMessage(0) : fin()); c.port2.postMessage(0); }));
  }
  await page.waitForLoadState('networkidle');
}

async function empreinte(dossier) {
  const { servir, ouvrirNavigateur, SITE } = require('./site.js');
  const site = await servir({ '/api/donnees.php': DONNEES, '/donor/api.php': { reply: 'Voici une <b>réponse</b>.' } });
  const nav = await ouvrirNavigateur();
  const racine = dossier === 'public' ? '' : dossier;
  const pages = fs.readdirSync(path.join(SITE, racine), { recursive: true }).filter((f) => f.endsWith('.html')).map((f) => path.posix.join(racine, f.split(path.sep).join('/')))
    .filter((f) => dossier !== 'public' || !/^(donor|pro|receiver|obsolete)\//.test(f)).sort();
  const resultat = {};
  const lire = async (p, taille) => {
    const o = await nav.page(site.base, { options: { viewport: taille, reducedMotion: 'reduce' } });
    await o.page.clock.install({ time: new Date('2026-12-22T10:00:00+01:00') });
    await o.page.addInitScript(() => { let g = 7; Math.random = () => { g = (g * 16807) % 2147483647; return g / 2147483647; }; window.__avant = new Set(Object.keys(window)); });
    await o.page.goto(`${site.base}/${p}`, { waitUntil: 'networkidle' });
    const cle = `${p} ${taille.width}`;
    for (const [nom, action] of Object.entries(actions(dossier))) {
      const erreur = await o.page.evaluate(action).then(() => '', (e) => e.message.split('\n')[0]);
      await reposer(o.page);
      const vu = await o.page.evaluate(() => {
        const copie = document.documentElement.cloneNode(true);
        copie.querySelectorAll('script').forEach((s) => s.remove());
        return { html: copie.outerHTML.replace(/\s*\n\s*/g, '\n'), noms: Object.keys(window).filter((k) => !window.__avant.has(k)).sort() };
      });
      const image = await o.page.screenshot({ animations: 'disabled' });
      resultat[`${cle} ${nom}`] = { html: vu.html.replaceAll(site.base, ''), noms: vu.noms.join(' '), erreur, erreurs: o.erreurs.join(' | ').replaceAll(site.base, ''), image: crypto.createHash('sha256').update(image).digest('hex') };
    }
    await o.fermer();
  };
  const travaux = pages.flatMap((p) => [{ width: 1280, height: 900 }, { width: 390, height: 844 }].map((t) => [p, t]));
  await Promise.all([0, 1, 2, 3].map(async () => { for (let t; (t = travaux.shift());) { for (let essai = 1; ; essai++) { try { await lire(...t); break; } catch (e) { process.stderr.write(`${t[0]} : ${e.message.split('\n')[0]}\n`); if (essai === 3) throw e; } } } }));   // quatre pages à la fois
  await nav.fermer(); site.fermer();
  return resultat;
}

/*
 * Quelques éléments du site dépendent de l'ordre d'arrivée des données : deux passages de la même copie diffèrent un peu. Chaque copie est donc ouverte
 * plusieurs fois, et la règle est : ce qui est là à chaque passage avant est là après, et rien n'apparaît après qui n'ait jamais été vu avant.
 */
const PASSAGES = 3;
const morceaux = (etat) => new Set([...etat.html.split(/(?=<)/).map((x) => 'contenu ' + x.trim()), ...etat.noms.split(' ').map((x) => 'fonction ' + x), 'erreur ' + etat.erreur, 'erreurs ' + etat.erreurs]);
function comparer(avants, apres) {
  const A = avants.map(morceaux), B = apres.map(morceaux);
  const manque = [...A[0]].filter((x) => A.every((s) => s.has(x)) && !B.some((s) => s.has(x)));
  const nouveau = [...B[0]].filter((x) => B.every((s) => s.has(x)) && !A.some((s) => s.has(x)));
  const image = apres.some((e) => avants.some((a) => a.image === e.image));
  return [...manque.map((x) => '- ' + x), ...nouveau.map((x) => '+ ' + x), ...(image ? [] : ['image différente à chaque passage'])];
}

async function principal() {
  const [avant, dossier = 'donor'] = process.argv.slice(2);
  if (avant === '--calcul') { process.stdout.write(JSON.stringify(await empreinte(dossier))); return; }
  if (!avant) throw new Error('indiquer la copie du site avant le changement');
  const calcul = (BMB_SITE) => JSON.parse(execFileSync(process.execPath, [__filename, '--calcul', dossier], { env: { ...process.env, ...(BMB_SITE ? { BMB_SITE } : {}) }, maxBuffer: 2 ** 30, stdio: ['ignore', 'pipe', 'inherit'] }));
  const a = [], b = [];
  for (let i = 0; i < PASSAGES; i++) { a.push(calcul(path.resolve(avant))); b.push(calcul('')); }
  const cles = Object.keys(a[0]).sort();
  if (cles.join() !== Object.keys(b[0]).sort().join()) throw new Error('les deux copies n’ont pas les mêmes pages');
  let ecarts = 0;
  for (const cle of cles) {
    const e = comparer(a.map((x) => x[cle]), b.map((x) => x[cle]));
    if (!e.length) continue;
    ecarts++;
    if (ecarts <= 15) console.log(cle + '\n   ' + e.slice(0, 6).map((x) => x.slice(0, 220)).join('\n   '));
  }
  const erreurs = new Set(b.flatMap((x) => Object.values(x)).flatMap((v) => [v.erreur, v.erreurs]).filter(Boolean));
  console.log(`${cles.length} états, ${PASSAGES} passages de chaque copie, ${ecarts} différence(s) ; erreurs de page : ${[...erreurs].join(' | ') || 'aucune'}`);
  process.exitCode = ecarts ? 1 : 0;
}
principal().catch((e) => { console.error(e.message.split('\n')[0]); process.exitCode = 1; });
