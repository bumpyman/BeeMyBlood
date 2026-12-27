'use strict';
/* Chaque page publiée s'ouvre sans erreur de script, dans les règles de sécurité et avec les seuls hôtes externes connus. */
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { servir, ouvrirNavigateur, SITE } = require('../outils/site.js');

const pages = fs.readdirSync(SITE, { recursive: true }).filter((f) => f.endsWith('.html') && !f.startsWith('obsolete')).map((f) => f.split(path.sep).join('/')).sort();
// Liste tenue aussi dans docs/COMPOSANTS.md et dans la page Confidentialité
const HOTES = ['https://cdn.jsdelivr.net', 'https://cdnjs.cloudflare.com', 'https://unpkg.com', 'https://fonts.googleapis.com', 'https://fonts.gstatic.com', /^https:\/\/[abc]\.tile\.openstreetmap\.org$/];
let site, nav;
before(async () => { site = await servir(); nav = await ouvrirNavigateur(); });
after(async () => { await nav.fermer(); site.fermer(); });

for (const p of pages) {
  test(p, async () => {
    const o = await nav.page(site.base);
    try {
      const r = await o.page.goto(site.base + '/' + p, { waitUntil: 'load' });
      assert.equal(r.status(), 200);
      await o.page.waitForTimeout(400);
      // les bibliothèques externes sont bloquées pendant l'essai : leur absence n'est pas une erreur du site
      assert.deepEqual(o.erreurs.filter((e) => !/^L is not defined$/.test(e)), []);
      assert.ok((await o.page.title()).trim(), 'titre de page');
      assert.ok(await o.page.evaluate(() => document.documentElement.lang), 'langue de la page');
      const inconnus = [...o.externes].filter((h) => !HOTES.some((x) => (x instanceof RegExp ? x.test(h) : x === h)));
      assert.deepEqual(inconnus, [], 'hôte externe non déclaré');
      assert.deepEqual(o.console.filter((m) => /Content Security Policy/.test(m)), []);
    } finally { await o.fermer(); }
  });
}

test('questionnaire : les deux pages du formulaire officiel s’affichent', async () => {
  const o = await nav.page(site.base);
  try {
    await o.page.goto(site.base + '/donor/pages/questionnaire.html');
    const images = await o.page.evaluate(() => window.qhugPages().then((l) => l.map((x) => x.length)));
    assert.equal(images.length, 2);
    assert.ok(images.every((n) => n > 50000));
  } finally { await o.fermer(); }
});
