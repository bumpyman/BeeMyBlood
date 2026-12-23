'use strict';
/*
 * Sert le site en local, avec les en-têtes de .htaccess, et ouvre des pages coupées d'internet :
 * chaque requête vers un autre hôte est notée puis bloquée, sauf les doublures fournies par le test.
 */
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');
const { SITE } = require('./charger.js');

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.vtt': 'text/vtt', '.pdf': 'application/pdf', '.ttf': 'font/ttf' };
const entetes = Object.fromEntries([...fs.readFileSync(path.join(SITE, '.htaccess'), 'utf8').matchAll(/^\s*Header always set (\S+) "(.*)"$/gm)].map((m) => [m[1], m[2]]));

function servir(donnees = {}) {
  const s = http.createServer((q, r) => {
    const chemin = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (donnees[chemin] !== undefined) { r.writeHead(200, { ...entetes, 'Content-Type': 'application/json' }); r.end(JSON.stringify(donnees[chemin])); return; }
    let f = path.normalize(path.join(SITE, chemin));
    if (!f.startsWith(SITE)) { r.writeHead(403).end(); return; }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f) || f.endsWith('.php')) { r.writeHead(404, entetes).end(); return; }
    r.writeHead(200, { ...entetes, 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(r);
  });
  return new Promise((ok) => s.listen(0, '127.0.0.1', () => ok({ base: `http://127.0.0.1:${s.address().port}`, fermer: () => { s.close(); s.closeAllConnections(); } })));
}

// Doublure de supabase-js : rpc rend la réponse prévue pour chaque fonction, sans réseau
const supabaseFactice = (reponses, connecte) => `window.supabase={createClient:function(){var R=${JSON.stringify(reponses)};return{
  auth:{getSession:function(){return Promise.resolve({data:{session:${connecte ? '{user:{}}' : 'null'}}})},onAuthStateChange:function(){},signOut:function(){return Promise.resolve()},signInWithOtp:function(){return Promise.resolve({})}},
  rpc:function(n){return Promise.resolve(n in R?{data:R[n]}:{error:{message:'fonction absente'}})},
  storage:{from:function(){return{getPublicUrl:function(c){return{data:{publicUrl:'/'+c}}}}}}}}};`;

async function ouvrirNavigateur() {
  const nav = await chromium.launch();
  return {
    fermer: () => nav.close(),
    page: async (base, { supabase = {}, connecte = false, options = {} } = {}) => {
      const ctx = await nav.newContext({ locale: 'fr-CH', ...options });
      const page = await ctx.newPage();
      const externes = new Set(), erreurs = [], console_ = [];
      page.on('pageerror', (e) => erreurs.push(e.message));
      page.on('console', (m) => console_.push(m.text()));
      await ctx.route('**/*', (route) => {
        const u = route.request().url();
        if (u.startsWith(base) || /^(data|blob):/.test(u)) return route.continue();
        externes.add(new URL(u).origin);
        if (/supabase-js/.test(u)) return route.fulfill({ contentType: 'text/javascript', body: supabaseFactice(supabase, connecte) });
        return route.abort();
      });
      return { page, externes, erreurs, console: console_, fermer: () => ctx.close() };
    },
  };
}
module.exports = { servir, ouvrirNavigateur, SITE };
