'use strict';
/* Moteur du jumeau numérique : invariants qui doivent tenir quel que soit le scénario. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { charger, plat } = require('../outils/charger.js');

const regions = { geneve: { name: 'Genève', need: 700, stock: {} } };
const J = charger('pro/jumeau.js', ['replication', 'scenarioDefaut', 'agreger', 'stats', 'quantile', 'effets', 'stockInitial', 'tauxDepart', 'flux', 'Tas', 'GROUPES', 'PARTS', 'EPISODES'], { globales: { regions, selectedRegion: 'geneve' } });
const scenario = (plus = {}) => Object.assign(J.scenarioDefaut(), { horizon: 60, chauffe: 20 }, plus);
const episode = (type, p = {}) => ({ type, p: Object.assign(Object.fromEntries(J.EPISODES[type].champs.map((c) => [c[0], c[2]])), p) });
const somme = (o) => Object.values(o).reduce((a, b) => a + b, 0);

const SCENARIOS = {
  reference: scenario(),
  'tous les épisodes': scenario({ horizon: 120, episodes: Object.keys(J.EPISODES).map((t) => episode(t)) }),
  'aucun don': scenario({ donsJour: 0 }),
  'aucune commande urgente servie par substitution': scenario({ substitution: 'jamais' }),
};

for (const [nom, sc] of Object.entries(SCENARIOS)) {
  test(`invariants : ${nom}`, () => {
    const r = J.replication(sc, 0, null, true);
    // loi de Little : l'intégrale du stock égale le temps passé en stock par les poches
    const ecart = Math.abs(r.little.integ - r.little.ageOut - r.little.ageIn) / Math.max(1, r.little.integ);
    assert.ok(ecart < 1e-6, `écart de Little : ${ecart}`);
    for (const p of [1, 2, 3, 4]) assert.ok(r.service[p] >= 0 && r.service[p] <= 1, `taux de service ${p} : ${r.service[p]}`);
    for (const g of J.GROUPES) {
      assert.ok(r.cMin[g] >= 0 && r.cMin[g] <= r.couv[g] + 1e-9, `couverture ${g}`);
      assert.ok(r.missing[g] >= 0 && r.sous[g] <= sc.horizon);
    }
    assert.equal(r.mesure.length, sc.horizon);
    assert.ok(r.trace.heures.flat().every((n) => Number.isInteger(n) && n >= 0));
  });
}

test('même numéro de tirage, mêmes résultats ; autre réplication, autres résultats', () => {
  const sc = scenario();
  assert.deepEqual(plat(J.replication(sc, 3, null, false)), plat(J.replication(sc, 3, null, false)));
  assert.notDeepEqual(plat(J.replication(sc, 3, null, false).mesure), plat(J.replication(sc, 4, null, false).mesure));
});

test('substitution : « jamais » ne sert aucune poche d’un autre groupe', () => {
  assert.equal(J.replication(scenario({ substitution: 'jamais', donsJour: 40 }), 0, null, false).subst, 0);
  assert.ok(J.replication(scenario({ substitution: 'toujours', donsJour: 60 }), 0, null, false).subst > 0);
});

test('sans don, le stock s’épuise et les poches manquent', () => {
  const r = J.replication(scenario({ donsJour: 0 }), 0, null, false);
  assert.equal(r.dons, 0);
  assert.equal(somme(r.mesure.at(-1)), 0);
  assert.ok(somme(r.missing) > 0);
});

test('plus de dons, moins de poches manquantes (mêmes tirages)', () => {
  const manque = (dons) => somme(J.replication(scenario({ donsJour: dons }), 0, null, false).missing);
  assert.ok(manque(60) > manque(100));
});

test('aucune poche en stock au-delà de la durée de conservation', () => {
  // conservation très courte : le stock d'un groupe ne dépasse jamais ce qui a été qualifié pendant cette durée
  const court = J.replication(scenario({ dureeVie: 3, demandeJour: 5 }), 0, null, false);
  const long = J.replication(scenario({ dureeVie: 42, demandeJour: 5 }), 0, null, false);
  assert.ok(court.perim > long.perim);
  assert.ok(Math.max(...court.mesure.map(somme)) < 3 * 110 * 1.6);
});

test('épisodes : effets limités à leur période, réponse à la rupture propre au groupe', () => {
  const sc = scenario({ episodes: [episode('ete', { debut: 10, duree: 5, dons: -50 }), episode('rupture', { jour: 12, groupe: 4, reponse: -70 })] });
  assert.equal(J.effets(sc, 9).dons, 1);
  assert.equal(J.effets(sc, 10).dons, 0.5);
  assert.equal(J.effets(sc, 15).dons, 1);
  assert.deepEqual(plat(J.effets(sc, 12).ruptures), ['B−']);
  assert.ok(Math.abs(J.effets(sc, 12).extraDons['-B−'] - 0.3) < 1e-9);
});

test('statistiques : moyenne, quantiles et intervalle de confiance à 95 %', () => {
  const s = J.stats([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.ok(Math.abs(s.moy - 5.5) < 1e-12);
  assert.ok(Math.abs(s.ic - 2.262 * 3.02765 / Math.sqrt(10)) < 1e-3); // t(0,975 ; 9) = 2,262
  assert.equal(J.quantile([1, 2, 3, 4], 0.5), 2.5);
  assert.equal(J.quantile([], 0.5), 0);
});

test('file d’événements : ordre du temps, puis ordre d’arrivée', () => {
  const t = new J.Tas(), r = J.flux(1, 0).dons;
  for (let i = 0; i < 500; i++) t.push(Math.floor(r() * 20), 'x', i);
  let avant = { t: -1, s: -1 };
  while (t.size()) { const e = t.pop(); assert.ok(e.t > avant.t || (e.t === avant.t && e.s > avant.s)); avant = e; }
});

test('baromètre : un groupe « non communiqué » n’est pas un groupe à zéro', () => {
  assert.equal(J.tauxDepart({ niveau: 'inconnu', couleur: 'grey', taux: 0 }), 70);
  assert.equal(J.tauxDepart({ niveau: 'critique', couleur: 'red', taux: 15 }), 15);
  assert.equal(J.tauxDepart({ couleur: 'yellow' }), 55);
  const s = J.stockInitial(scenario(), { 'O−': 0, 'A+': 70 });
  assert.equal(s['O−'], 0);
  assert.ok(s['A+'] > 0);
});

test('commandes urgentes : volume conservé, rythme presque égal 7 jours sur 7', () => {
  // le profil urgent garde le volume de la semaine et de la journée du profil programmé par défaut
  const sc = scenario({ horizon: 140, chauffe: 0, donsJour: 200 });
  const moy = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  assert.ok(Math.abs(moy(sc.profilUrgences) - moy(sc.profilDemande)) < 0.005);
  assert.ok(Math.min(...sc.profilUrgences) > 0.8, 'les urgences restent proches de leur niveau le week-end');
  // nombre de commandes par priorité : parts proches de 5, 20, 60 et 15 %
  const n = [0, 0, 0, 0, 0];
  for (let rep = 0; rep < 5; rep++) { const d = J.replication(sc, rep, null, false).demandes; for (const p of [1, 2, 3, 4]) n[p] += d[p]; }
  const total = n[1] + n[2] + n[3] + n[4];
  assert.ok(Math.abs((n[1] + n[2]) / total - 0.25) < 0.02, `part urgente : ${(n[1] + n[2]) / total}`);
  assert.ok(Math.abs(n[3] / total - 0.60) < 0.02 && Math.abs(n[1] / total - 0.05) < 0.01);
  // sans profil urgent enregistré (scénario sauvegardé avant cette version), le moteur prend le profil par défaut
  const ancien = Object.assign({}, sc); delete ancien.profilUrgences;
  assert.deepEqual(plat(J.replication(ancien, 0, null, false).mesure), plat(J.replication(sc, 0, null, false).mesure));
});
