'use strict';
/* Le script de l'espace donneur est rangé par sujet, en dix fichiers. Ils partagent leurs fonctions : l'ordre de chargement compte. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { SITE, lire } = require('../outils/charger.js');

const ORDRE = ['outils', 'navigation', 'plein-ecran', 'accueil', 'affichage', 'stocks', 'beebot', 'centres', 'accessibilite', 'langue'];
const pages = ['donor/index.html', ...fs.readdirSync(path.join(SITE, 'donor/pages')).filter((f) => f.endsWith('.html') && f !== 'profil.html').map((f) => 'donor/pages/' + f)];

for (const p of pages) {
  test(`${p} charge les dix fichiers, dans l’ordre et à la même version`, () => {
    const vus = [...lire(p).matchAll(/<script src="(?:\.\.\/)?assets\/([\w-]+)\.js\?v=(\w+)"><\/script>/g)].filter((m) => ORDRE.includes(m[1]));
    assert.deepEqual(vus.map((m) => m[1]), ORDRE);
    assert.equal(new Set(vus.map((m) => m[2])).size, 1);
  });
}

test('chaque fichier reste court et commence par son sujet', () => {
  for (const f of ORDRE) {
    const texte = lire(`donor/assets/${f}.js`);
    assert.match(texte, /^\/\* .+ \*\/\n/, f);
    assert.ok(texte.split('\n').length <= 350, `${f}.js dépasse 350 lignes : le ranger par sujet`);
  }
});
