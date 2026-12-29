'use strict';
/*
 * Délais et critères du don, comparés au condensé des Prescriptions de Transfusion CRS Suisse tenu dans le dépôt
 * (api/condense-prescriptions.json). Un écart est signalé ici, jamais corrigé sans l'avis d'une personne compétente.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { charger, extrait, evaluer, lire } = require('../outils/charger.js');

const condense = JSON.parse(lire('api/condense-prescriptions.json'));
const points = condense.sections.flatMap((s) => s.points.map((p) => p.texte));
const regle = (re) => { const m = points.map((t) => re.exec(t)).find(Boolean); assert.ok(m, `règle introuvable dans le condensé : ${re}`); return m; };
const SEMAINES = +regle(/Sang total : (\d+) semaines au moins/)[1];
const PAR_AN = { H: +regle(/(\d+) dons par an au plus pour un homme/)[1], F: +regle(/homme et (\d+) pour une femme/)[1] };
const HB = { F: +regle(/(\d+) g\/l au moins pour les femmes/)[1], H: +regle(/femmes, (\d+) g\/l pour les hommes/)[1] };
const JOUR = 86400000;

test('condensé : références connues, dates lisibles, public déclaré', () => {
  const cles = new Set(condense.documents.map((d) => d.cle));
  for (const p of [...condense.sections.flatMap((s) => s.points), ...condense.a_venir.points]) {
    // une phrase qui renvoie au protocole de l'établissement, ou qui annonce une source à venir, n'affirme aucune règle : elle n'a pas de source
    const renvoi = /BeeMyBlood (s.en remet au protocole|affichera .* une fois leur source vérifiée)/.test(p.texte);
    assert.ok((p.refs.length || renvoi) && p.refs.every((r) => cles.has(r)), p.texte);
  }
  for (const d of condense.documents) assert.match(d.en_vigueur_des, /^\d{2}\/\d{2}\/\d{4}$/);
  for (const s of condense.sections) assert.ok(s.publics.every((x) => ['donneur', 'pro', 'receveur'].includes(x)));
});

function profil(donnees, maintenant = '2026-12-23T09:00:00+01:00') {
  const ctx = charger('profil.js', ['phenoTexte', 'phenoNote', 'naissIso', 'naissTexte'], { maintenant });
  ctx.localStorage.setItem('bmb-profil:donneur:local', JSON.stringify(donnees));
  return { ctx, v: ctx.BeeProfil.valeurs() };
}

for (const sexe of ['F', 'H', '']) {
  test(`espace donneur : prochain don jamais avant ${SEMAINES} semaines (sexe « ${sexe || 'non indiqué'} »)`, () => {
    for (let i = 0; i < 366; i++) {
      const d = new Date(Date.UTC(2025, 11, 1) + i * JOUR), iso = d.toISOString().slice(0, 10);
      const { v } = profil({ prenom: 'A', dejaDonne: 'oui', dernierDon: iso, sexe }, d.toISOString());
      assert.ok(+v.prochainDonJours >= SEMAINES * 7, `${iso} : ${v.prochainDonJours} jours`);
    }
  });
}

test('espace donneur : le délai affiché tient le nombre maximal de dons par an', () => {
  for (const sexe of ['F', 'H']) {
    let d = new Date('2026-01-05T09:00:00Z'), n = 1;
    const debut = d.getTime();
    for (;;) {
      const { v } = profil({ prenom: 'A', dejaDonne: 'oui', dernierDon: d.toISOString().slice(0, 10), sexe }, d.toISOString());
      d = new Date(d.getTime() + +v.prochainDonJours * JOUR);
      if (d.getTime() - debut >= 365 * JOUR) break;
      n++;
    }
    assert.equal(n, PAR_AN[sexe], sexe);
  }
});

test('espace donneur : le dernier don est le plus récent, un don déclaré deux fois ne compte qu’une fois', () => {
  const { v } = profil({ prenom: 'A', dejaDonne: 'oui', nbDons: 3, dernierDon: '2026-05-01', sexe: 'H', dons: [{ d: '2026-10-01' }, { d: '2026-05-01' }] });
  assert.equal(v.dernierDonIso, '2026-10-01');
  assert.equal(v.nbDons, '4');
});

test('dates de naissance : formats et dates impossibles', () => {
  const { ctx } = profil({});
  assert.equal(ctx.naissIso('07.03.1998'), '1998-03-07');
  for (const x of ['31.02.2000', '00.01.2000', '07.03.1898', '07.03.2999', '7.3.1998', '']) assert.equal(ctx.naissIso(x), '', x);
});

test('phénotype étendu : écriture et profils recherchés', () => {
  const { ctx } = profil({});
  assert.equal(ctx.phenoTexte({ C: '-', c: '+', E: '-', e: '+', K: '-', Fya: '-', Fyb: '-', Jka: '+' }), 'C− c+ E− e+ · K− · Fy(a− b−) · Jk(a+)');
  assert.match(ctx.phenoNote({ groupe: 'O+', pheno: { C: '-', E: '-', c: '+', e: '+' } }), /Ro/);
  assert.equal(ctx.phenoNote({ groupe: 'O−', pheno: { C: '-', E: '-', c: '+', e: '+' } }), ''); // Ro suppose D+
  assert.equal(ctx.phenoNote({ pheno: { Fya: '-' } }), ''); // Fy(b) inconnu : rien n'est affirmé
});

const cycle = charger('pro/cycle.js', ['prochain', 'csv'], { maintenant: '2026-12-23T09:00:00+01:00' });
test('portail professionnel : délai entre deux dons au moins égal au minimum des Prescriptions', () => {
  for (const sexe of ['F', 'H', 'X']) {
    const dernier = new Date('2026-06-01T12:00:00Z');
    assert.ok((cycle.prochain({ dernier, sexe }) - dernier) / JOUR >= SEMAINES * 7, sexe);
  }
});
test('portail professionnel : le délai tient le nombre maximal de dons par an', { todo: '84 et 112 jours laissent passer un don de trop par an (docs/REVUE-CLINIQUE.md, point 1)' }, () => {
  for (const sexe of ['F', 'H']) {
    const delai = (cycle.prochain({ dernier: new Date(0), sexe }) - 0) / JOUR;
    assert.ok(1 + Math.floor(364 / delai) <= PAR_AN[sexe], `${sexe} : ${1 + Math.floor(364 / delai)} dons en 365 jours`);
  }
});
test('portail professionnel : seuils d’hémoglobine et de poids', () => {
  const s = lire('pro/cycle.js');
  const m = /hbMin = d\.sexe==='F'\?(\d+):(\d+)/.exec(s);
  assert.deepEqual([+m[1], +m[2]], [HB.F, HB.H]);
  assert.equal(+/poidsOk = poids >= (\d+)/.exec(s)[1], +regle(/Poids : (\d+) kg/)[1]);
});
test('portail professionnel : exports CSV sans formule', () => {
  assert.equal(cycle.csv([['=HYPERLINK("x")', '+41 79', '-12.5', 'a;b', null]]), `"'=HYPERLINK(""x"")";'+41 79;-12.5;"a;b";`);
});

test('test d’éligibilité : questions conformes au condensé', () => {
  const { ELIG_QS } = evaluer(extrait('donor/assets/pages/eligibilite.js', 'const ELIG_QS=', 'let eligStep'), ['ELIG_QS']);
  const q = (debut) => ELIG_QS.find((x) => x.q.startsWith(debut));
  for (const x of ELIG_QS) {
    assert.ok(x.ok.every((i) => i >= 0 && i < x.opts.length), x.q);
    if (x.ok.length < x.opts.length) assert.ok(x.ko, `pas d’explication : ${x.q}`);
  }
  const admis = (x) => x.ok.map((i) => x.opts[i]);
  assert.ok(!admis(q('Quel âge')).includes('Moins de 18 ans') && !admis(q('Quel âge')).includes('Plus de 65 ans'));
  assert.deepEqual([...admis(q('Combien pesez'))], ['50 kg ou plus']);
  assert.match(q('Avez-vous séjourné').q, /6 derniers mois/);
  assert.match(q('Avez-vous eu une intervention').q, /4 derniers mois/);
  assert.ok(!admis(q('Avez-vous déjà donné')).some((o) => o.includes(`moins de ${SEMAINES} semaines`)));
  assert.match(q('Avez-vous déjà donné').ko, new RegExp(`${SEMAINES} semaines`));
});
