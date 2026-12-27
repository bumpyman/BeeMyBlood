'use strict';
/*
 * Lance une copie des scripts PHP du site avec le serveur de développement de PHP, coupée d'internet :
 * toute requête sortante passe par un relais local qui la note et y répond lui-même. Aucun service réel n'est joint.
 */
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { SITE } = require('./charger.js');

const CONFIG = { anthropic_api_key: 'cle-de-test', anthropic_workspace_id: 'wrkspc_test', model: 'modele-de-test', notif_secret: 'secret-de-test' };
const ecouter = (serveur) => new Promise((ok) => serveur.listen(0, '127.0.0.1', () => ok(serveur.address().port)));

async function demarrer({ config = {}, reponse = () => null } = {}) {
  const racine = fs.mkdtempSync(path.join(os.tmpdir(), 'bmb-php-'));
  for (const d of ['api', 'stocks']) fs.cpSync(path.join(SITE, d), path.join(racine, d), { recursive: true });
  for (const f of ['api.php', 'donor/api.php', 'pro/api.php', 'receiver/api_receiver.php']) {
    fs.mkdirSync(path.dirname(path.join(racine, f)), { recursive: true });
    fs.copyFileSync(path.join(SITE, f), path.join(racine, f));
  }
  fs.rmSync(path.join(racine, 'api', 'cache'), { recursive: true, force: true });
  fs.mkdirSync(path.join(racine, 'api', 'cache'));
  fs.mkdirSync(path.join(racine, 'tmp'));
  fs.writeFileSync(path.join(racine, 'config.php'), `<?php return json_decode('${JSON.stringify({ ...CONFIG, ...config })}', true);`);

  const sorties = []; // adresses demandées par le serveur
  const relais = http.createServer((q, r) => {
    sorties.push(q.url);
    const c = reponse(q.url);
    r.writeHead(c ? 200 : 502, { 'Content-Type': 'application/json' });
    r.end(c || '');
  });
  relais.on('connect', (q, s) => { sorties.push('https://' + q.url); s.end('HTTP/1.1 502 Bad Gateway\r\n\r\n'); });
  const portRelais = await ecouter(relais);

  const appels = []; // appels reçus par la doublure de l'API Anthropic
  let suivante = { code: 200, corps: { content: [{ type: 'text', text: 'Bonjour' }], model: 'modele-de-test' } };
  const claude = http.createServer((q, r) => {
    let b = '';
    q.on('data', (d) => { b += d; });
    q.on('end', () => { appels.push({ entetes: q.headers, corps: JSON.parse(b) }); r.writeHead(suivante.code, { 'Content-Type': 'application/json' }); r.end(JSON.stringify(suivante.corps)); });
  });
  const portClaude = await ecouter(claude);

  const libre = http.createServer(); const port = await ecouter(libre); await new Promise((ok) => libre.close(ok));
  const proxy = `http://127.0.0.1:${portRelais}`;
  let journal = '';
  const php = spawn('php', ['-d', 'sys_temp_dir=' + path.join(racine, 'tmp'), '-S', `127.0.0.1:${port}`, '-t', racine], {
    env: { PATH: process.env.PATH, http_proxy: proxy, https_proxy: proxy, HTTPS_PROXY: proxy, no_proxy: '127.0.0.1', NO_PROXY: '127.0.0.1', BMB_TEST_API: `http://127.0.0.1:${portClaude}/v1/messages`, PHP_CLI_SERVER_WORKERS: '4' } });
  php.stderr.on('data', (d) => { journal += d; });
  for (let i = 0; i < 100; i++) { try { await fetch(`http://127.0.0.1:${port}/api/garde.php`); break; } catch { await new Promise((ok) => setTimeout(ok, 50)); } }

  // node:http plutôt que fetch : les en-têtes Host et Origin doivent pouvoir être choisis
  const requete = (chemin, { methode = 'GET', corps, entetes = {} } = {}) => new Promise((ok, ko) => {
    const q = http.request({ host: '127.0.0.1', port, path: chemin, method: methode, headers: entetes }, (r) => {
      const m = []; r.on('data', (d) => m.push(d)); r.on('end', () => { const texte = Buffer.concat(m).toString('utf8'); let json = null; try { json = JSON.parse(texte); } catch {} ok({ code: r.statusCode, entetes: r.headers, texte, json }); });
    });
    q.on('error', ko);
    if (corps !== undefined) q.write(typeof corps === 'string' ? corps : JSON.stringify(corps));
    q.end();
  });
  return {
    racine, port, sorties, appels, requete, journal: () => journal,
    poser: (chemin, corps, entetes) => requete(chemin, { methode: 'POST', corps, entetes: { 'Content-Type': 'application/json', ...entetes } }),
    claudeRepond: (code, corps) => { suivante = { code, corps }; },
    oublierDebit: () => fs.rmSync(path.join(racine, 'tmp'), { recursive: true, force: true }) || fs.mkdirSync(path.join(racine, 'tmp')),
    fermer: () => { php.kill(); relais.close(); claude.close(); claude.closeAllConnections(); relais.closeAllConnections(); fs.rmSync(racine, { recursive: true, force: true }); },
  };
}
module.exports = { demarrer };
