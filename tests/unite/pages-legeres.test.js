'use strict';
/* Une page contient son texte ; son code vit dans des fichiers, rangés par sujet. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { SITE, lire } = require('../outils/charger.js');

const fichiers = (ext) => fs.readdirSync(SITE, { recursive: true }).map((f) => f.split(path.sep).join('/')).filter((f) => f.endsWith(ext) && !f.startsWith('obsolete/') && !f.includes('pdfjs/'));

test('aucune page ne contient plus de vingt lignes de script d’affilée', () => {
  const longs = [];
  for (const p of fichiers('.html')) for (const m of lire(p).matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) if (m[1].split('\n').length > 21) longs.push(p);
  assert.deepEqual(longs, [], 'sortir ce code dans un fichier à côté de la page');
});

test('chaque script chargé par une page existe', () => {
  for (const p of fichiers('.html')) {
    for (const m of lire(p).matchAll(/<script[^>]*\bsrc="(?!https?:)([^"?]+)/g)) {
      const f = m[1].startsWith('/') ? m[1].slice(1) : path.posix.join(path.posix.dirname(p), m[1]);
      assert.ok(fs.existsSync(path.join(SITE, f)), `${p} : ${m[1]}`);
    }
  }
});

test('« demarrage.js » se charge après les fichiers qu’il utilise', () => {
  for (const [page, dossier] of [['pro/index.html', 'portail'], ['donor/pages/hemorush.html', 'hemorush']]) {
    const noms = [...lire(page).matchAll(new RegExp(`src="[^"]*${dossier}/([\\w-]+)\\.js`, 'g'))].map((m) => m[1]);
    assert.ok(noms.length > 4 && noms.at(-1) === 'demarrage', page);
  }
});
