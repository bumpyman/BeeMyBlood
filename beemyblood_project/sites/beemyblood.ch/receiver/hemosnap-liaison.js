/*
 * BeeMyBlood — Espace receveur : HemoSnap relié à Trévor (Coach Drépano)
 * Le navigateur de la personne envoie ses photos du bout du doigt au serveur de Trévor. Trévor fait tout le calcul et applique son verrou :
 * une estimation revient seulement si la fonction de recherche HemoSnap est ouverte pour cette personne. Ce fichier ne calcule rien.
 * Le jeton de liaison reste dans ce navigateur (localStorage) ; le serveur de BeeMyBlood ne voit ni le code, ni le jeton, ni les photos.
 * Réglage : attribut data-trevor de la balise <script> (adresse du serveur de Trévor, https). Vide : rien ne s'affiche, la vue reste une présentation.
 * Contrat du serveur : docs/API_HEMOSNAP_WEB.md dans le dépôt de Trévor.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
(function(){
  'use strict';
  var SCRIPT = document.currentScript;
  var BASE = String((SCRIPT && SCRIPT.getAttribute('data-trevor')) || '').trim().replace(/\/+$/, '');
  if(!/^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(BASE) && !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(BASE)) return; // réglage vide ou invalide : fonction inactive
  var APP = 'https://coachdrepa.no/app/', CLE = 'bmb-trevor-jeton', NB = 3, MAX = 10 * 1024 * 1024, TYPES = ['image/jpeg', 'image/png'];
  var RAISONS = {
    unreadable: 'Trévor n’a pas pu lire cette photo. Reprenez une photo nette du doigt posé sur l’objectif.',
    dark: 'Photo trop sombre. Vérifiez que le flash est allumé et que le doigt couvre l’objectif.',
    bright: 'Photo trop claire. Appuyez un peu moins fort, puis recommencez.',
    not_finger: 'Trévor ne reconnaît pas un doigt éclairé par le flash. Posez la pulpe du doigt sur l’objectif et le flash : la photo doit paraître rouge.',
    too_red: 'Photo presque entièrement rouge. Posez le doigt sans appuyer. Un doigt plus fin, comme l’annulaire, convient mieux.',
    retake: 'Photo à refaire. Posez la pulpe du doigt sur l’objectif et le flash, sans appuyer, puis reprenez la photo.'
  };
  // mode : « estimation » si Trévor ouvre HemoSnap pour cette personne (étude autorisée), sinon « essai » : Trévor vérifie seulement la qualité des photos
  var etat = { etape: lire() ? 'accord' : 'lier', jeton: lire(), mode: 'essai', photos: [], accord: false, occupe: false, msg: '', res: null };
  var camera = null;

  function lire(){ try { return localStorage.getItem(CLE) || ''; } catch(e){ return ''; } }
  function garder(j){ try { if(j) localStorage.setItem(CLE, j); else localStorage.removeItem(CLE); } catch(e){} }
  function T(s){ return typeof window.bmbT === 'function' ? window.bmbT(s) : s; }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function nombre(v){ var n = Number(v); return isFinite(n) ? n.toLocaleString(window.bmbLocale || 'fr-CH', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : ''; }
  function boite(){ return document.getElementById('rs-snap-liaison'); }
  function lampePossible(){ try { return !!(window.ImageCapture && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && navigator.mediaDevices.getSupportedConstraints && navigator.mediaDevices.getSupportedConstraints().torch); } catch(e){ return false; } }

  function appel(chemin, options){
    var o = options || {}, h = { 'Accept-Language': 'fr' };
    if(etat.jeton) h.Authorization = 'Bearer ' + etat.jeton;
    if(o.json){ h['Content-Type'] = 'application/json'; o.body = JSON.stringify(o.json); }
    return fetch(BASE + chemin, { method: o.method || 'GET', headers: h, body: o.body, credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer' })
      .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(b){ return { statut: r.status, corps: b || {} }; }); });
  }

  // ---------- affichage, une étape à la fois ----------
  var NUM = { lier: 1, accord: 2, photos: 3, resultat: 4 };
  var TITRES = { lier: 'Relier votre compte Trévor', accord: 'Accord pour l’envoi', photos: 'Prendre 3 photos', resultat: 'Réponse de Trévor' };
  function lien(){ return '<div style="margin-top:.6rem;display:flex;gap:.5rem;flex-wrap:wrap"><a class="btn bo bs2" href="' + APP + '" target="_blank" rel="noopener">Découvrir Trévor sur Android →</a></div>'; }
  // la zone de message est posée une fois et reste en place : un lecteur d'écran annonce chaque nouveau message
  function cadre(){
    var c = boite(); if(!c) return null;
    if(!document.getElementById('hs-carte')) c.innerHTML = '<div class="cd" style="border-color:rgba(var(--gold-rgb),.35)"><div id="hs-carte"></div><div id="hs-msg" role="status" aria-live="polite" style="font-size:.9rem;line-height:1.6;margin-top:.6rem;color:var(--txt)"></div><div id="hs-pied"></div></div>';
    return document.getElementById('hs-carte');
  }
  function rendre(focus){
    var c = cadre(); if(!c) return;
    var e = etat.etape, h = '<h3>📸 Mesurer avec HemoSnap</h3>'
      + '<p style="font-size:.88rem;color:var(--td);margin:.2rem 0 .6rem">Étape ' + NUM[e] + ' sur 4</p>'
      + '<h4 id="hs-titre" tabindex="-1" style="font-size:1rem;margin-bottom:.5rem">' + TITRES[e] + '</h4>';
    if(e === 'lier') h += etapeLier();
    if(e === 'accord') h += etapeAccord();
    if(e === 'photos') h += etapePhotos();
    if(e === 'resultat') h += etapeResultat();
    c.innerHTML = h;
    document.getElementById('hs-pied').innerHTML = etat.jeton ? '<div style="margin-top:.8rem;border-top:1px solid var(--db);padding-top:.6rem"><button type="button" class="btn bo bs2" data-hs="delier">🔗 Délier mon compte Trévor</button></div>' : '';
    if(focus){ var t = document.getElementById('hs-titre'); if(t) t.focus(); }
    annoncer(etat.msg ? T(etat.msg) : '');
    if(camera){ var v = document.getElementById('hs-video'); if(v && v.srcObject !== camera.flux){ v.srcObject = camera.flux; v.play && v.play().catch(function(){}); } }
  }
  function etapeLier(){
    return '<p style="font-size:.9rem;color:var(--td);line-height:1.6">Dans Trévor, écrivez /lier_app. Trévor vous donne un code de 6 chiffres, valable 10 minutes.</p>'
      + '<form id="hs-form-lier" style="margin-top:.6rem"><div class="fg fg-l"><label for="hs-code">Code de liaison</label><input class="fi" id="hs-code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" required></div>'
      + '<button type="submit" class="btn bp"' + (etat.occupe ? ' disabled' : '') + '>🔗 Relier</button></form>';
  }
  function etapeAccord(){
    return (etat.mode === 'estimation'
        ? '<p style="font-size:.9rem;color:var(--td);line-height:1.6">Vos photos partent de ce navigateur vers le serveur de Trévor, en Suisse, qui calcule l’estimation. Le serveur de BeeMyBlood reste à l’écart de cet envoi.</p>'
        : '<p style="font-size:.9rem;color:var(--td);line-height:1.6">Essai de capture : vos photos partent de ce navigateur vers le serveur de Trévor, en Suisse, qui vérifie seulement leur qualité. Trévor ne les conserve pas. Le serveur de BeeMyBlood reste à l’écart de cet envoi.</p>')
      + '<label style="display:flex;gap:.6rem;align-items:flex-start;margin:.6rem 0;font-size:.92rem;cursor:pointer"><input type="checkbox" id="hs-accord" style="width:22px;height:22px;flex:none;accent-color:var(--gold)"' + (etat.accord ? ' checked' : '') + '><span>J’accepte l’envoi de mes photos à Trévor.</span></label>'
      + '<button type="button" class="btn bp" data-hs="accord">Continuer</button>';
  }
  function etapePhotos(){
    var n = etat.photos.length, h = '<ol style="margin:0 0 .6rem 1.1rem;font-size:.9rem;line-height:1.7;color:var(--td)"><li>Posez le bout d’un doigt sur l’objectif arrière et sur le flash.</li><li>Allumez le flash de l’appareil photo, ou la lampe du téléphone. Le doigt doit paraître rouge.</li><li>Prenez la photo, sans bouger le doigt.</li></ol>';
    h += '<p style="font-size:.92rem;font-weight:600;margin-bottom:.4rem">' + (n < NB ? 'Photo ' + (n + 1) + ' sur ' + NB : '3 photos prises') + '</p>';
    if(n){ h += '<ul style="list-style:none;margin:0 0 .6rem;padding:0;font-size:.9rem">' + etat.photos.map(function(p, i){ return '<li style="display:flex;gap:.5rem;align-items:center;margin-bottom:.3rem">✓ <span>Photo ' + (i + 1) + '</span><button type="button" class="btn bo bs2" data-hs="retirer" data-i="' + i + '" aria-label="' + esc(T('Retirer la photo ' + (i + 1))) + '">✕</button></li>'; }).join('') + '</ul>'; }
    if(n < NB){
      if(camera){
        h += '<video id="hs-video" muted playsinline autoplay aria-hidden="true" style="width:120px;height:90px;object-fit:cover;border-radius:8px;background:#000;display:block;margin-bottom:.5rem"></video>'
          + '<div style="display:flex;gap:.5rem;flex-wrap:wrap"><button type="button" class="btn bp" data-hs="cliche">📸 Prendre la photo ' + (n + 1) + '</button><button type="button" class="btn bo bs2" data-hs="lampe-off">Éteindre la lampe</button></div>';
      } else {
        h += '<div class="fg"><label for="hs-fichier" style="display:block;font-size:.92rem;margin-bottom:.3rem">Prendre la photo ' + (n + 1) + '</label><input class="fi" id="hs-fichier" type="file" accept="image/jpeg,image/png" capture="environment"></div>';
        if(lampePossible()) h += '<button type="button" class="btn bo bs2" data-hs="lampe">🔦 Utiliser la lampe du téléphone</button>';
      }
    } else {
      h += '<button type="button" class="btn bp"' + (etat.occupe ? ' disabled' : '') + ' data-hs="envoyer">📤 Envoyer à Trévor</button>';
    }
    return h;
  }
  function refus(){
    return '<p style="font-size:.95rem;line-height:1.6">HemoSnap n’est ouvert que dans le cadre d’une étude autorisée.</p>' + lien();
  }
  // essai de capture : un verdict par photo, aucun chiffre
  function essai(r){
    var h = '<ul style="list-style:none;margin:0 0 .6rem;padding:0;font-size:.92rem;line-height:1.6">' + r.photos.map(function(p, i){
      return '<li style="margin-bottom:.4rem"><strong>Photo ' + (i + 1) + '</strong><br><span>' + (p.usable ? '✓ Photo utilisable' : esc(RAISONS[p.reason] || RAISONS.retake)) + '</span></li>';
    }).join('') + '</ul>';
    if(r.tout) return h + '<p style="font-size:.95rem;line-height:1.6">Vos 3 photos sont utilisables. L’estimation n’est ouverte que dans le cadre d’une étude autorisée.</p>' + lien()
      + '<button type="button" class="btn bo bs2" style="margin-top:.5rem" data-hs="refaire">↩️ Refaire un essai</button>';
    return h + '<button type="button" class="btn bp" data-hs="reprendre">📸 Reprendre les photos à refaire</button>';
  }
  function etapeResultat(){
    var r = etat.res || {};
    if(r.type === 'refus') return refus();
    if(r.type === 'essai') return essai(r);
    if(r.type !== 'estimation') return '<button type="button" class="btn bo bs2" data-hs="refaire">↩️ Refaire une mesure</button>';
    var e = r.est, n = Number(e.n_points) || 0;
    return '<p style="font-size:1.35rem;font-weight:800;font-family:var(--fd);margin:.2rem 0">Environ ' + nombre(e.hb) + ' g/dL</p>'
      + '<p style="font-size:.92rem;color:var(--td)">Fourchette : de ' + nombre(e.low) + ' à ' + nombre(e.high) + ' g/dL</p>'
      + '<p style="font-size:.9rem;color:var(--td)">' + (n === 1 ? 'Calibrée avec 1 valeur de laboratoire.' : 'Calibrée avec ' + n + ' valeurs de laboratoire.') + '</p>'
      + '<div style="margin:.6rem 0;padding:.5rem;background:rgba(var(--warn-rgb),.06);border:1px solid rgba(var(--warn-rgb),.3);border-radius:8px;font-size:.88rem;color:var(--org);line-height:1.6">⚠️ Fonction expérimentale, pas encore validée scientifiquement, moins fiable sur peau foncée. Elle ne remplace pas une prise de sang. En cas de doute, parlez-en à votre médecin.</div>'
      + '<p style="font-size:.88rem;color:var(--tm)">Trévor enregistre ce résultat dans votre compte Trévor.</p>'
      + '<button type="button" class="btn bo bs2" style="margin-top:.5rem" data-hs="refaire">↩️ Refaire une mesure</button>';
  }

  // ---------- actions ----------
  function aller(etape, msg){ etat.etape = etape; etat.msg = msg || ''; rendre(true); }
  // vidée puis remplie un instant plus tard, pour que le lecteur d'écran annonce aussi un message répété ; un seul message en attente à la fois
  var minuterie = null;
  function annoncer(texte){
    var m = document.getElementById('hs-msg'); if(!m) return;
    clearTimeout(minuterie);
    if(m.textContent === texte) return;
    m.textContent = '';
    if(texte) minuterie = setTimeout(function(){ m.textContent = texte; }, 60);
  }
  function dire(msg){ etat.msg = msg; annoncer(T(msg)); }
  function reseau(){ etat.occupe = false; dire('Trévor ne répond pas. Vérifiez votre connexion, puis réessayez.'); rendre(false); }
  function delier(){ arreterLampe(); garder(''); etat = { etape: 'lier', jeton: '', mode: 'essai', photos: [], accord: false, occupe: false, msg: 'Votre compte Trévor est délié de ce navigateur.', res: null }; rendre(true); }

  // ouvert pour cette personne ? Trévor répond vrai seulement au niveau « visible » de son mode recherche
  // focus : vrai après un geste de la personne ; à l'ouverture de la vue, le focus reste où il est
  function verifier(focus){
    etat.occupe = true;
    var vers = function(etape, msg){ etat.etape = etape; etat.msg = msg || ''; rendre(!!focus); };
    appel('/api/phone/hemosnap/photos').then(function(r){
      etat.occupe = false;
      if(r.statut === 401){ garder(''); etat.jeton = ''; vers('lier', 'Le lien avec Trévor a expiré. Reliez de nouveau votre compte.'); return; }
      if(r.statut === 429){ vers(etat.etape, 'Trop d’essais en peu de temps. Réessayez plus tard.'); return; }
      if(r.statut !== 200){ reseau(); return; }
      etat.mode = r.corps.open === true ? 'estimation' : 'essai';   // fermé : essai de capture, Trévor vérifie seulement la qualité
      vers(etat.accord ? 'photos' : 'accord');
    }, reseau);
  }
  function lier(code){
    etat.occupe = true; rendre(false);
    appel('/api/phone/pair', { method: 'POST', json: { code: code } }).then(function(r){
      etat.occupe = false;
      if(r.statut === 200 && r.corps.token){ etat.jeton = String(r.corps.token); garder(etat.jeton); verifier(true); return; }
      if(r.statut === 429){ aller('lier', 'Trop d’essais en peu de temps. Réessayez plus tard.'); return; }
      aller('lier', 'Code inconnu ou expiré. Demandez un nouveau code dans Trévor avec /lier_app.');
    }, reseau);
  }
  function ajouterPhoto(f){
    if(!f) return;
    if(TYPES.indexOf(String(f.type).toLowerCase()) < 0){ dire('Format non pris en charge. Utilisez une photo JPEG ou PNG.'); return; }
    if(f.size > MAX){ dire('Cette photo est trop lourde. Reprenez-la.'); return; }
    if(etat.photos.length < NB) etat.photos.push(f);
    if(etat.photos.length >= NB) arreterLampe();
    aller('photos', etat.photos.length < NB ? 'Photo ' + etat.photos.length + ' reçue.' : '3 photos prises. Vous pouvez les envoyer.');
  }
  function envoyer(){
    if(etat.photos.length < 1 || etat.occupe) return;
    etat.occupe = true; dire('Envoi en cours…');
    var fd = new FormData();
    etat.photos.forEach(function(p, i){ fd.append('photo', p, 'photo' + (i + 1) + (p.type === 'image/png' ? '.png' : '.jpg')); });
    appel('/api/phone/hemosnap/photos', { method: 'POST', body: fd }).then(function(r){
      etat.occupe = false;
      var b = r.corps, code = b.error;
      if(r.statut === 200 && b.ok && b.mode === 'capture_only' && b.photos){
        // les photos utilisables restent dans ce navigateur le temps de reprendre les autres ; rien n'est gardé après
        etat.res = { type: 'essai', photos: b.photos, tout: b.usable === true && b.photos.length === NB };
        etat.photos = b.photos.map(function(p, i){ return p.usable ? etat.photos[i] : null; });
        if(etat.res.tout) etat.photos = [];
        etat.mode = 'essai'; aller('resultat'); return;
      }
      if(r.statut === 200 && b.ok && b.estimate){ etat.photos = []; etat.res = { type: 'estimation', est: b.estimate }; aller('resultat'); return; }
      if(r.statut === 401){ etat.photos = []; garder(''); etat.jeton = ''; aller('lier', 'Le lien avec Trévor a expiré. Reliez de nouveau votre compte.'); return; }
      if(r.statut === 403){ etat.photos = []; etat.res = { type: 'refus' }; aller('resultat'); return; }
      if(code === 'photo_refused' && b.photos){
        var garde = [], motifs = [];
        b.photos.forEach(function(p, i){ if(p.ok && etat.photos[i]) garde.push(etat.photos[i]); else motifs.push(T('Photo ' + (i + 1)) + ' : ' + T(RAISONS[p.reason] || RAISONS.unreadable)); });
        etat.photos = garde; aller('photos'); dire(motifs.join(' ')); return;
      }
      etat.photos = [];
      if(code === 'needs_calibration'){ etat.res = { type: 'autre' }; aller('resultat', 'Trévor a besoin d’une valeur d’hémoglobine de laboratoire pour calibrer la mesure. Faites ce calibrage dans Trévor, puis recommencez ici.'); return; }
      if(code === 'out_of_range'){ aller('photos', 'Ces photos donnent une valeur hors de la plage plausible. Trévor ne l’enregistre pas. Reprenez les 3 photos, doigt posé sans trop appuyer.'); return; }
      if(r.statut === 429){ aller('photos', 'Trop d’essais en peu de temps. Réessayez plus tard.'); return; }
      if(r.statut === 413){ aller('photos', 'Une photo est trop lourde. Reprenez les photos.'); return; }
      if(r.statut === 415){ aller('photos', 'Format non pris en charge. Utilisez une photo JPEG ou PNG.'); return; }
      reseau();
    }, function(){ reseau(); });
  }

  // lampe : seulement si le navigateur sait l'allumer (API torch) ; sinon la personne allume le flash dans l'appareil photo
  function allumerLampe(){
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false }).then(function(flux){
      var piste = flux.getVideoTracks()[0], caps = piste && piste.getCapabilities ? piste.getCapabilities() : {};
      if(!piste || !caps.torch){ flux.getTracks().forEach(function(t){ t.stop(); }); dire('Ce navigateur ne peut pas allumer la lampe. Allumez le flash dans l’appareil photo.'); return; }
      return piste.applyConstraints({ advanced: [{ torch: true }] }).then(function(){ camera = { flux: flux, piste: piste, capture: new window.ImageCapture(piste) }; aller('photos', 'Lampe allumée.'); });
    }).catch(function(){ arreterLampe(); dire('La caméra n’est pas accessible. Utilisez le bouton de photo et allumez le flash.'); rendre(false); });
  }
  function arreterLampe(){ if(camera){ camera.flux.getTracks().forEach(function(t){ t.stop(); }); camera = null; } }
  function cliche(){
    if(!camera) return;
    camera.capture.takePhoto().then(function(blob){
      camera && camera.piste.applyConstraints({ advanced: [{ torch: true }] }).catch(function(){});
      ajouterPhoto(blob);
    }).catch(function(){ dire('La photo n’a pas pu être prise. Réessayez.'); });
  }

  document.addEventListener('click', function(ev){
    var b = ev.target.closest && ev.target.closest('[data-hs]'); if(!b || !boite() || !boite().contains(b)) return;
    var a = b.getAttribute('data-hs');
    if(a === 'accord'){ var c = document.getElementById('hs-accord'); if(!c || !c.checked){ dire('Cochez la case pour accepter l’envoi.'); return; } etat.accord = true; aller('photos'); }
    if(a === 'retirer'){ etat.photos.splice(+b.getAttribute('data-i'), 1); aller('photos'); }
    if(a === 'envoyer') envoyer();
    if(a === 'lampe') allumerLampe();
    if(a === 'lampe-off'){ arreterLampe(); aller('photos'); }
    if(a === 'cliche') cliche();
    if(a === 'refaire'){ etat.res = null; etat.photos = []; verifier(true); }
    if(a === 'reprendre'){ etat.res = null; etat.photos = etat.photos.filter(Boolean); aller('photos', 'Reprenez les photos à refaire.'); }
    if(a === 'delier' && confirm('Délier votre compte Trévor de ce navigateur ?')) delier();
  });
  document.addEventListener('change', function(ev){ if(ev.target && ev.target.id === 'hs-fichier' && ev.target.files) ajouterPhoto(ev.target.files[0]); });
  document.addEventListener('submit', function(ev){
    if(!ev.target || ev.target.id !== 'hs-form-lier') return;
    ev.preventDefault();
    var code = String((document.getElementById('hs-code') || {}).value || '').replace(/\D/g, '');
    if(code.length !== 6){ dire('Saisissez les 6 chiffres du code.'); return; }
    lier(code);
  });
  window.addEventListener('bmb-lang', function(){ if(etat.etape === 'resultat') rendre(false); }); // nombres écrits selon la langue
  window.addEventListener('pagehide', arreterLampe);
  // Trévor n'est contacté qu'à l'ouverture de la vue HemoSnap, jamais au simple chargement de l'espace
  function demarrer(){
    rendre(false);
    var c = boite(); if(!etat.jeton || !c) return;
    if(!window.IntersectionObserver){ verifier(false); return; }
    var io = new IntersectionObserver(function(es){ if(es.some(function(e){ return e.isIntersecting; })){ io.disconnect(); if(etat.jeton) verifier(false); } });
    io.observe(c);
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer); else demarrer();
})();
