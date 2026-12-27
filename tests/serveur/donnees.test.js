'use strict';
/* Données du jour, collectes, page de partage et notification : cache, rafraîchissement forcé, en-tête Host, secret. */
const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { demarrer } = require('../outils/php.js');

const STOCKS = { maj: '2026-12-23', stocks: [{ code: 'geneve', label: 'Genève', court: 'Genève', date: '23.12.2026', groupes: [{ groupe: 'O−', niveau: 'critique', libelle: 'Critique', taux: 15 }] }] };
let s, cache;
before(async () => { s = await demarrer({ reponse: (url) => (/donnees\.php/.test(url) ? JSON.stringify({ stocks: [{ ...STOCKS.stocks[0], groupes: [{ groupe: 'PIEGE', niveau: 'critique' }] }] }) : null) }); cache = path.join(s.racine, 'api', 'cache'); });
after(() => s.fermer());
beforeEach(() => { for (const f of fs.readdirSync(cache)) fs.rmSync(path.join(cache, f)); s.sorties.length = 0; });
// l'âge du cache se compte aussi par rapport au script, rendu ancien pour l'essai
function poserCache(nom, contenu, secondes) {
  const f = path.join(cache, nom), t = Date.now() / 1000;
  fs.writeFileSync(f, JSON.stringify(contenu));
  fs.utimesSync(f, t - secondes, t - secondes);
  for (const x of ['donnees.php', 'collectes.php']) fs.utimesSync(path.join(s.racine, 'api', x), t - 1e6, t - 1e6);
}

test('donnees.php : cache récent servi sans requête, même avec force=1', async () => {
  poserCache('donnees.json', STOCKS, 30);
  for (const u of ['/api/donnees.php', '/api/donnees.php?force=1']) assert.deepEqual((await s.requete(u)).json, STOCKS);
  assert.equal(s.sorties.length, 0);
});
test('donnees.php : force=1 fonctionne après deux minutes, une seule fois pour des appels simultanés', async () => {
  poserCache('donnees.json', STOCKS, 300);
  const premiere = s.requete('/api/donnees.php?force=1');
  await new Promise((ok) => setTimeout(ok, 80));
  const autres = await Promise.all([1, 2, 3].map(() => s.requete('/api/donnees.php?force=1')));
  await premiere;
  for (const r of autres) assert.deepEqual(r.json, STOCKS);
  const sources = new Set(s.sorties);
  assert.ok(sources.size > 0);
  assert.ok(s.sorties.length <= 20, `${s.sorties.length} requêtes sortantes`);
});
test('donnees.php : sources injoignables, dernier relevé servi et nouvel essai espacé', async () => {
  poserCache('donnees.json', STOCKS, 90000);
  assert.deepEqual((await s.requete('/api/donnees.php')).json, STOCKS);
  const n = s.sorties.length;
  assert.ok(n > 0);
  assert.deepEqual((await s.requete('/api/donnees.php')).json, STOCKS);
  assert.equal(s.sorties.length, n);
});
test('donnees.php : dates de collecte connues mais baromètre muet, les derniers stocks restent avec leur date', async () => {
  poserCache('donnees.json', STOCKS, 90000);
  poserCache('cantons.json', { GE: { nom: 'Genève', url: '', lu: Math.floor(Date.now() / 1000), items: [{ canton: 'GE', date_iso: '2099-01-01' }] } }, 0);
  const r = await s.requete('/api/donnees.php');
  assert.equal(r.json.collectes.cantons.GE.items.length, 1);
  assert.deepEqual(r.json.stocks, STOCKS.stocks);
});
test('collectes.php : force=1 ignoré juste après un relevé', async () => {
  poserCache('collectes.json', { complet: true }, 60);
  assert.deepEqual((await s.requete('/api/collectes.php?force=1')).json, { complet: true });
  assert.equal(s.sorties.length, 0);
});

test('partage.php : l’en-tête Host du visiteur ne choisit ni la source des données ni les liens', async () => {
  const r = await s.requete('/stocks/?r=geneve', { entetes: { Host: 'exemple.test' } });
  assert.equal(r.code, 200);
  assert.ok(!r.texte.includes('exemple.test'), 'liens de la page');
  assert.ok(!s.sorties.some((u) => u.includes('exemple.test')), 'requête sortante : ' + s.sorties.join(' '));
  assert.ok(!r.texte.includes('PIEGE'));
  assert.match(r.texte, /<link rel="canonical" href="https:\/\/beemyblood\.ch\/stocks\/">/);
  const w = await s.requete('/stocks/?r=irb', { entetes: { Host: 'www.beemyblood.ch' } });
  assert.match(w.texte, /https:\/\/www\.beemyblood\.ch\/stocks\/\?r=irb/);
});
test('partage.php : région inconnue et texte des données échappé', async () => {
  poserCache('donnees.json', { stocks: [{ ...STOCKS.stocks[0], date: '"><script>x</script>' }] }, 10);
  const r = await s.requete('/stocks/?r=%22%3E%3Cscript%3E');
  assert.ok(!/<script/i.test(r.texte));
  assert.match(r.texte, /à Genève/);
});

test('notif.php : secret obligatoire, message mal formé refusé', async () => {
  assert.equal((await s.requete('/api/notif.php')).code, 405);
  assert.equal((await s.poser('/api/notif.php', {})).code, 403);
  assert.equal((await s.poser('/api/notif.php', {}, { 'X-BMB-Secret': 'faux' })).code, 403);
  assert.equal((await s.poser('/api/notif.php', 'x', { 'X-BMB-Secret': 'secret-de-test' })).code, 400);
});
test('notif.php : sans secret configuré, tout appel est refusé', async () => {
  const t = await demarrer({ config: { notif_secret: '' } });
  try { assert.equal((await t.poser('/api/notif.php', {}, { 'X-BMB-Secret': '' })).code, 403); } finally { t.fermer(); }
});
