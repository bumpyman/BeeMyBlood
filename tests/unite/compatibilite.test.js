'use strict';
/*
 * Compatibilité ABO et RhD des concentrés érythrocytaires.
 * La règle est reconstruite à partir des antigènes : une poche ne doit porter aucun antigène A, B ou D
 * que la personne n'a pas. Les trois tables du site doivent donner exactement ce résultat.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { charger, extrait, evaluer } = require('../outils/charger.js');

const GROUPES = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];
const antigenes = (g) => [...g.replace(/[O+-]/g, ''), ...(g.endsWith('+') ? ['D'] : [])];
const compatible = (poche, personne) => antigenes(poche).every((a) => antigenes(personne).includes(a));
const ascii = (g) => g.replace('−', '-');

test('la règle de référence donne les repères connus', () => {
  assert.deepEqual(GROUPES.filter((p) => compatible(p, 'O-')), ['O-']);
  assert.deepEqual(GROUPES.filter((p) => compatible(p, 'AB+')), GROUPES);
  assert.equal(GROUPES.flatMap((p) => GROUPES.filter((r) => compatible(p, r))).length, 27);
});

test('jumeau numérique : table COMPAT (personne → poches admises)', () => {
  const { COMPAT, PARTS } = charger('pro/jumeau.js', ['COMPAT', 'PARTS']);
  assert.deepEqual(Object.keys(COMPAT).map(ascii).sort(), [...GROUPES].sort());
  for (const [r, poches] of Object.entries(COMPAT)) {
    for (const p of GROUPES) assert.equal(poches.map(ascii).includes(p), compatible(p, ascii(r)), `${p} vers ${r}`);
    assert.equal(poches[0], r, 'le groupe identique est servi en premier');
  }
  const total = Object.values(PARTS).reduce((a, b) => a + b, 0);
  assert.ok(total >= 99 && total <= 100, `parts des groupes : ${total} %`);
});

test('HémoRush : table COMPAT (poche → personnes) et questions du quiz', () => {
  const code = extrait('donor/assets/hemorush/donnees.js', 'const COMPAT=', 'const GROUPS=');
  const { COMPAT } = evaluer(code, ['COMPAT']);
  for (const p of GROUPES) for (const r of GROUPES) assert.equal(COMPAT[p].includes(r), compatible(p, r), `${p} vers ${r}`);
  const page = extrait('donor/assets/hemorush/donnees.js', "{q:'Quel groupe est donneur universel de globules rouges ?'", '];');
  const { QUIZ } = evaluer('const QUIZ=[' + page + '];', ['QUIZ']);
  const reponse = (debut) => { const q = QUIZ.find((x) => x.q.startsWith(debut)); return q.opts[q.answer]; };
  assert.equal(reponse('Quel groupe est donneur universel'), 'O-');
  assert.equal(reponse('Quel groupe est receveur universel'), 'AB+');
  assert.equal(reponse('Un patient O- peut UNIQUEMENT'), 'O-');
  assert.deepEqual(reponse('Un patient B+ peut recevoir').split(', ').sort(), GROUPES.filter((p) => compatible(p, 'B+')).sort());
});

test('espace receveur : matrice affichée', () => {
  const cible = { innerHTML: '' };
  const code = extrait('receiver/page.js', 'function bCompat(){', '\n\nfunction buildHist');
  const ctx = evaluer(code, ['bCompat'], {});
  ctx.document.getElementById = () => cible;
  ctx.bCompat();
  const cases = [...cible.innerHTML.matchAll(/<div class="cc c([syn])">/g)].map((m) => m[1] !== 'n');
  assert.equal(cases.length, 64);
  GROUPES.forEach((r, i) => GROUPES.forEach((p, j) => assert.equal(cases[i * 8 + j], compatible(p, r), `${p} vers ${r}`)));
});

// À trancher par une personne compétente : voir docs/REVUE-CLINIQUE.md, point 4.
test('phénotypes : la fréquence de Fy(a−b−) reste sous 1 % en Suisse', { todo: 'antigènes traités comme indépendants (docs/REVUE-CLINIQUE.md, point 4)' }, () => {
  const code = extrait('pro/portail/phenotypes.js', 'const twinAboFreq', 'const twinScenarios') + extrait('pro/portail/phenotypes.js', 'function twinProbabilite()', 'function twinPhenoLabel()');
  const ctx = evaluer(code, ['twinProbabilite', 'twinGroupes']);
  ctx.document.getElementById = () => ({ value: '' });
  ctx.twinGroupes.Duffy.actif = true;
  const p = ctx.twinProbabilite();
  assert.ok(p < 0.01, `probabilité calculée : ${(p * 100).toFixed(1)} %`);
});
