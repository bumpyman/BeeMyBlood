'use strict';
/* Un sigle expliqué (HUG, CTS…) ne coupe jamais la traduction de sa phrase, dans les deux sens. */
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { servir, ouvrirNavigateur } = require('../outils/site.js');

const JOUR = { stocks: [], actualites: [], centres: {}, collectes: { geneve: [{ titre: 'Salle', date: '23.12.2026', date_iso: '2026-12-23', url: 'https://www.hug.ch/x', localite: 'Genève' }], cantons: {} } };
let site, nav;
before(async () => { site = await servir({ '/api/donnees.php': JOUR }); nav = await ouvrirNavigateur(); });
after(async () => { await nav.fermer(); site.fermer(); });

const langue = (page, l) => page.evaluate((x) => new Promise((fin) => { window.addEventListener('bmb-lang', () => setTimeout(fin, 700), { once: true }); window.bmbI18n.set(x); }), l);
const note = (page) => page.evaluate(() => document.querySelector('#notif-dd .ni-sub').textContent);
const sigles = (page) => page.evaluate(() => document.querySelectorAll('abbr.bmb-term').length);

test('la notification de collecte se traduit après l’explication du sigle, puis revient en français', async () => {
  const o = await nav.page(site.base);
  await o.page.goto(site.base + '/donor/pages/faq.html');
  await o.page.waitForTimeout(3200);
  assert.match(await note(o.page), /calendrier officiel des HUG/);
  assert.ok(await sigles(o.page) > 0, 'les sigles sont expliqués');
  await langue(o.page, 'en');
  assert.match(await note(o.page), /official HUG calendar/);
  assert.ok(await sigles(o.page) > 0, 'les sigles restent expliqués en anglais');
  await langue(o.page, 'fr');
  assert.match(await note(o.page), /calendrier officiel des HUG/);
  await o.fermer();
});

test('espace receveur : un texte réécrit au changement de langue se traduit en entier', async () => {
  const o = await nav.page(site.base);
  await o.page.goto(site.base + '/receiver/');
  await o.page.waitForTimeout(1500);
  await langue(o.page, 'en');
  const texte = await o.page.evaluate(() => { const c = document.body.cloneNode(true); c.querySelectorAll('script,style').forEach((s) => s.remove()); return c.textContent; });
  assert.doesNotMatch(texte, /23 ans de transfusions|Quelqu'un connaît un bon dentiste/);
  assert.match(texte, /23 years of transfusions/);
  await o.fermer();
});
