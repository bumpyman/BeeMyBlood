'use strict';
/* Un texte venu d'une autre personne, d'un site tiers ou d'un modèle de langage ne s'exécute jamais dans la page. */
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { servir, ouvrirNavigateur } = require('../outils/site.js');

const PIEGE = '<img src=x onerror="window.__piege=1">';
const JOUR = { stocks: [], actualites: [], collectes: { geneve: [{ titre: 'Aula&#39;);window.__piege=1;(&#39;', date: '23.12.2026', date_iso: '2026-12-23', url: 'https://www.hug.ch/x', adresse: PIEGE, localite: 'Genève&quot;);window.__piege=1;(&quot;' }], cantons: {} } };
let site, nav;
before(async () => { site = await servir({ '/api/donnees.php': JOUR, '/donor/api.php': { reply: 'Voici :\n' + PIEGE + '<b>gras</b>' }, '/receiver/api_receiver.php': { reply: '<p>Bonjour</p>' + PIEGE }, '/pro/api.php': { answer: '<p>Bonjour</p>' + PIEGE } }); nav = await ouvrirNavigateur(); });
after(async () => { await nav.fermer(); site.fermer(); });
const etat = (plus) => ({ mon_etat: { connecte: true, email: 'victime@exemple.test', acces: true, nda_signe: true, nom: PIEGE, roles: ['donneur', 'receveur', 'pro'], ...plus } });
const piege = (page) => page.evaluate(() => window.__piege);

test('accès : le nom d’une demande déposée par un tiers reste du texte (page de connexion et pastille du compte)', async () => {
  const o = await nav.page(site.base, { connecte: true, supabase: etat() });
  await o.page.goto(site.base + '/connexion/');
  await o.page.getByRole('heading', { name: /Bonjour/ }).waitFor();
  await o.page.waitForTimeout(300);
  assert.equal(await piege(o.page), undefined);
  assert.match(await o.page.locator('#bmbaTitre').innerText(), /<img src=x/);
  await o.page.goto(site.base + '/receiver/');
  await o.page.locator('.bmba-user').waitFor();
  await o.page.waitForTimeout(300);
  assert.equal(await piege(o.page), undefined);
  await o.fermer();
});

test('accès : une demande en attente affiche l’adresse comme du texte', async () => {
  const o = await nav.page(site.base, { connecte: true, supabase: etat({ acces: false, demande: 'en_attente', email: '<img/src="x"onerror=window.__piege=1>@x.y' }) });
  await o.page.goto(site.base + '/connexion/');
  await o.page.getByText('en attente d’approbation').waitFor();
  await o.page.waitForTimeout(300);
  assert.equal(await piege(o.page), undefined);
  await o.fermer();
});

test('administration : l’espace développeur demandé par le public n’est pas coché d’avance', async () => {
  const demande = { id: '1', statut: 'en_attente', nom: PIEGE, email: 'a@x.y', roles: ['pro', 'developpeur'], cree_le: '2026-12-23' };
  const o = await nav.page(site.base, { connecte: true, supabase: { ...etat({ admin: true }), admin_lister_demandes: [demande] } });
  await o.page.goto(site.base + '/admin/');
  const case_ = (r) => o.page.locator(`#demandes input[data-role="${r}"]`);
  await case_('pro').waitFor();
  assert.equal(await case_('pro').isChecked(), true);
  assert.equal(await case_('developpeur').isChecked(), false);
  assert.equal(await piege(o.page), undefined);
  await o.fermer();
});

test('assistants : la réponse du modèle garde sa mise en forme, pas ses scripts', async () => {
  const o = await nav.page(site.base, { connecte: true, supabase: etat({ nom: 'Test' }) });
  await o.page.goto(site.base + '/donor/pages/faq.html');
  await o.page.evaluate(() => { document.getElementById('beebot-in').value = 'Bonjour'; return window.sendBeeBot(); });
  assert.equal(await o.page.locator('#beebot-msgs .bot b').last().innerText(), 'gras');
  await o.page.goto(site.base + '/donor/pages/beebot.html');
  await o.page.evaluate(() => window.chatReply('Bonjour'));
  await o.page.locator('#chat-msgs .bot b').last().waitFor();
  for (const [u, f] of [['/receiver/', 'formatBotReply'], ['/pro/', 'formatBotReply']]) {
    await o.page.goto(site.base + u);
    const html = await o.page.evaluate(([n, h]) => window[n](h), [f, '<p>Voir <a href="javascript:alert(1)" onclick="x()">ici</a> et <a href="https://www.hug.ch/">là</a></p>' + PIEGE + '<script>1</' + 'script>']);
    assert.ok(!/onerror|onclick|javascript:|<img|<script/.test(html), html);
    assert.match(html, /<a href="https:\/\/www\.hug\.ch\/"[^>]*rel="noopener noreferrer"/);
  }
  await o.page.waitForTimeout(300);
  assert.equal(await piege(o.page), undefined);
  await o.fermer();
});

test('collectes : le titre lu sur un site tiers ne sort pas de l’attribut du bouton d’agenda', async () => {
  const o = await nav.page(site.base);
  await o.page.goto(site.base + '/donor/pages/centres.html');
  await o.page.waitForFunction(() => !!window.bmbCollectesGeneveHtml);
  const n = await o.page.evaluate(() => {
    const d = document.createElement('div'); d.innerHTML = window.bmbCollectesGeneveHtml; document.body.appendChild(d);
    window.open = () => null; window.bmbIcs = function () { window.__args = [].slice.call(arguments); };
    d.querySelectorAll('button[onclick]').forEach((b) => b.click());
    d.querySelectorAll('a[onclick]').forEach((a) => { a.addEventListener('click', (e) => e.preventDefault()); a.click(); });
    return d.querySelectorAll('button[onclick]').length;
  });
  assert.ok(n > 0);
  assert.equal(await piege(o.page), undefined);
  assert.match(await o.page.evaluate(() => window.__args[0]), /^Aula&#39;/);
  await o.fermer();
});
