'use strict';
/* Les parties communes de l'espace donneur viennent d'un seul modèle ; chaque page garde son onglet actif et sa façon de parler. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { assembler, pages, rendre, ESPACE } = require('../../beemyblood_project/gabarits/assembler.js');

const avecMenu = pages().filter((p) => p !== 'pages/profil.html');

test('chaque page est à jour : modifier le modèle, puis « npm run gabarits »', () => {
  assert.equal(avecMenu.length, 17);
  for (const p of avecMenu) {
    const html = fs.readFileSync(path.join(ESPACE, p), 'utf8');
    const attendues = ['menu', 'tutoriel', 'pied', 'scripts'].filter((n) => !(n === 'tutoriel' && p === 'pages/eligibilite.html'));
    assert.deepEqual([...html.matchAll(/<!-- commun:(\w+) -->/g)].map((m) => m[1]), attendues, p);
    assert.ok(assembler(html, p) === html, `${p} : partie commune modifiée dans la page`);
    assert.doesNotMatch(html, /\{\{/, p);
  }
});

test('une seule entrée du menu est active, celle de la page', () => {
  for (const p of avecMenu) {
    const actifs = [...rendre('menu', p).matchAll(/<a class="(nav-tab|mob-item)[^"]* active" href="([^"]+)" aria-current="page"/g)].map((m) => m[2]);
    const ici = { 'pages/parametres.html': 1, 'pages/questionnaire.html': 0 }[p] ?? 2;   // les paramètres n'ont pas d'entrée dans le menu du téléphone ; le questionnaire s'ouvre depuis le test d'éligibilité
    assert.deepEqual(actifs, Array(ici).fill(path.basename(p)), p);
  }
});

test('la page Éligibilité vouvoie, les autres tutoient', () => {
  assert.match(rendre('pied', 'pages/eligibilite.html'), /Que voulez-vous savoir/);
  assert.match(rendre('pied', 'pages/faq.html'), /Que veux-tu savoir/);
});

test('la page d’accueil de l’espace a des liens qui existent', () => {
  const liens = [...(rendre('menu', 'index.html') + rendre('scripts', 'index.html')).matchAll(/(?:href|src)="([\w./-]+?)(?:[?#][^"]*)?"/g)].map((m) => m[1]);
  assert.ok(liens.length > 40);
  for (const l of new Set(liens)) assert.ok(fs.existsSync(path.join(ESPACE, l)), l);
});
