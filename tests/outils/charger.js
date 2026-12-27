'use strict';
/*
 * Charge un script du site hors du navigateur pour en tester la logique.
 * Le site n'a pas d'étape de construction : le fichier testé est celui qui est mis en ligne. Seule la dernière
 * ligne « })(); » est complétée, en mémoire, pour lire les fonctions internes nommées dans « noms ».
 */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// BMB_SITE : autre copie du site, pour vérifier qu'un test échoue bien sur une version antérieure
const SITE = process.env.BMB_SITE || path.join(__dirname, '..', '..', 'beemyblood_project', 'sites', 'beemyblood.ch');
const lire = (f) => fs.readFileSync(path.join(SITE, f), 'utf8');

function fauxElement() {
  const el = { style: {}, dataset: {}, children: [], textContent: '', innerHTML: '', hidden: false,
    classList: { contains: () => false, add() {}, remove() {}, toggle() {} },
    appendChild() {}, setAttribute() {}, getAttribute: () => null, addEventListener() {}, querySelectorAll: () => [], querySelector: () => null, insertBefore() {} };
  return el;
}

// maintenant : date figée (ISO) ; globales : variables que la page fournit au script
function contexte({ maintenant, globales = {} } = {}) {
  const memoire = new Map();
  const VraieDate = Date;
  class DateFigee extends VraieDate {
    constructor(...a) { if (a.length) super(...a); else super(maintenant); }
    static now() { return new VraieDate(maintenant).getTime(); }
  }
  const document = { readyState: 'loading', documentElement: fauxElement(), head: fauxElement(), body: fauxElement(), currentScript: null,
    createElement: fauxElement, createTextNode: () => ({}), getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {} };
  const g = { document, console, setTimeout: () => 0, clearTimeout() {}, addEventListener() {}, Date: maintenant ? DateFigee : Date,
    localStorage: { getItem: (k) => (memoire.has(k) ? memoire.get(k) : null), setItem: (k, v) => memoire.set(k, String(v)), removeItem: (k) => memoire.delete(k) },
    location: { hostname: 'localhost', search: '', hash: '', pathname: '/' }, navigator: {}, ...globales };
  g.window = g;
  return vm.createContext(g);
}

function charger(fichier, noms, options) {
  const ctx = contexte(options);
  const source = lire(fichier);
  const fin = source.lastIndexOf('})();');
  if (fin < 0) throw new Error(fichier + ' : fin de module introuvable');
  vm.runInContext(source.slice(0, fin) + `;globalThis.__interne={${noms.join(',')}};\n})();`, ctx, { filename: fichier });
  return Object.assign(ctx, ctx.__interne);
}

// Extrait d'une page HTML : du premier repère inclus au second exclu
function extrait(fichier, debut, fin) {
  const s = lire(fichier), a = s.indexOf(debut);
  if (a < 0) throw new Error(`${fichier} : repère « ${debut} » introuvable`);
  const b = s.indexOf(fin, a + debut.length);
  if (b < 0) throw new Error(`${fichier} : repère « ${fin} » introuvable`);
  return s.slice(a, b);
}
function evaluer(code, noms, options) {
  const ctx = contexte(options);
  vm.runInContext(code + `\n;globalThis.__interne={${noms.join(',')}};`, ctx);
  return Object.assign(ctx, ctx.__interne);
}
// Les objets créés dans un autre contexte n'ont pas les mêmes prototypes : copie simple avant comparaison
const plat = (x) => JSON.parse(JSON.stringify(x));

module.exports = { SITE, lire, charger, extrait, evaluer, plat };
