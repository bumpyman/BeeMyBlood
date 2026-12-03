/* BeeMyBlood : formulaire « Devenir bénévole » de la page projet (#benevole).
   Enregistre la proposition par la fonction Supabase benevole_proposer (supabase/2026-12-02-benevoles.sql).
   Tant que cette fonction n'existe pas, ou si l'envoi échoue, prépare un courriel prérempli à contact@beemyblood.ch
   et le dit à la personne : jamais de fausse confirmation.
   Licence AGPL-3.0, voir le fichier LICENSE du dépôt. */
(function(){
  'use strict';
  var SUPABASE_URL = 'https://uyrpozgbfklqfltnduvv.supabase.co';
  var SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5cnBvemdiZmtscWZsdG5kdXZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg4NjEwNDMsImV4cCI6MjEwNDQzNzA0M30.pKHaT9sBOvWgnNTISgfJ4Gc5N-yiiEmShGl-acPZgVE';
  var SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
  var CONTACT = 'contact@beemyblood.ch';
  var form = document.getElementById('bvForm');
  if(!form) return;
  function $(id){ return document.getElementById(id); }

  // Le formulaire reste replié tant qu'on ne le demande pas : lien « Devenir bénévole » de l'accueil (projet/#benevole) ou de cette page.
  var zone = $('benevole');
  function ouvrir(){
    zone.hidden = false;
    var t = $('bvTitre'); t.scrollIntoView({ block:'start' }); t.focus({ preventScroll:true });
  }
  if(location.hash === '#benevole') ouvrir();
  window.addEventListener('hashchange', function(){ if(location.hash === '#benevole') ouvrir(); });
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href$="#benevole"]'); if(!a) return;
    e.preventDefault();
    // un second clic sur le bouton de cette page replie le formulaire (ce qui a été saisi reste en place)
    if(!zone.hidden && a.getAttribute('aria-controls') === 'benevole'){ zone.hidden = true; a.setAttribute('aria-expanded', 'false'); if(history.replaceState) history.replaceState(null, '', location.pathname + location.search); return; }
    ouvrir(); if(a.getAttribute('aria-controls') === 'benevole') a.setAttribute('aria-expanded', 'true');
    if(location.hash !== '#benevole' && history.replaceState) history.replaceState(null, '', '#benevole');
  });

  function T(s){ return window.bmbT ? window.bmbT(s) : s; }
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  var MESSAGES = {
    nom_manquant: 'Indiquez votre prénom et votre nom.',
    courriel_invalide: 'Vérifiez votre adresse de courriel.',
    region_manquante: 'Choisissez votre canton ou votre région.',
    role_manquant: 'Cochez au moins une chose que vous aimeriez faire.',
    accord_manquant: 'Cochez la case d’accord pour que l’équipe puisse vous écrire.',
    deja_recu: 'Nous avons déjà reçu votre proposition. L’équipe vous écrira.',
    depot_sature: 'Trop d’envois en ce moment. Réessayez dans une heure.',
    trop_long: 'Votre message est trop long.'
  };

  // Familles repliables sur téléphone ; ouvertes sur un grand écran
  var familles = Array.prototype.slice.call(form.querySelectorAll('.bv-famille'));
  if(window.matchMedia && window.matchMedia('(max-width: 600px)').matches) familles.forEach(function(d){ d.open = false; });
  function compter(){
    familles.forEach(function(d){
      var n = d.querySelectorAll('input[name="role"]:checked').length;
      d.querySelector('.bv-compte').textContent = n ? T(n + ' choix') : '';
    });
  }
  form.addEventListener('change', function(e){ if(e.target.name === 'role') { compter(); if(roles().length) effacerErreur('bvRolesErr', null); } });
  $('bvAutre').addEventListener('input', function(){ if(this.value.trim()) $('bvAutreCase').checked = true; compter(); });
  $('bvLangueAutre').addEventListener('input', function(){ if(this.value.trim()) $('bvLangueAutreCase').checked = true; compter(); });
  $('bvExpertiseAutre').addEventListener('input', function(){ if(this.value.trim()) $('bvExpertiseAutreCase').checked = true; compter(); });
  // Les précisions libres (autre langue, autre domaine d'expertise, autre chose) partent dans le même champ « autre ».
  function autre(){
    var parts = [], l = $('bvLangueAutre').value.trim(), e = $('bvExpertiseAutre').value.trim(), a = $('bvAutre').value.trim();
    if(l) parts.push('Langue : ' + l); if(e) parts.push('Expertise : ' + e); if(a) parts.push(a);
    return parts.join(' ; ').slice(0, 200);
  }
  window.addEventListener('bmb-lang', compter);

  function roles(){ return Array.prototype.map.call(form.querySelectorAll('input[name="role"]:checked'), function(i){ return i.value; }); }
  function temps(){ var c = form.querySelector('input[name="temps"]:checked'); return c ? c.value : ''; }
  function valeurs(){
    return {
      nom: $('bvNom').value.trim(), courriel: $('bvCourriel').value.trim().toLowerCase(), region: $('bvRegion').value,
      roles: roles(), autre: autre(), temps: temps(), disponibilite: $('bvDispo').value.trim(),
      message: $('bvMessage').value.trim(), consentement: $('bvAccord').checked, langue: window.bmbLangue || document.documentElement.lang || 'fr'
    };
  }

  // Erreurs : message sous le champ, résumé en tête du formulaire avec un lien vers chaque champ
  function poserErreur(idErr, champ, code){
    var p = $(idErr); p.textContent = T(MESSAGES[code]); p.hidden = false;
    if(champ) champ.setAttribute('aria-invalid', 'true');
  }
  function effacerErreur(idErr, champ){ var p = $(idErr); p.textContent = ''; p.hidden = true; if(champ) champ.removeAttribute('aria-invalid'); }
  function valider(v){
    var err = [];
    [['bvNomErr', $('bvNom')], ['bvCourrielErr', $('bvCourriel')], ['bvRegionErr', $('bvRegion')], ['bvRolesErr', null], ['bvAccordErr', $('bvAccord')]].forEach(function(x){ effacerErreur(x[0], x[1]); });
    if(v.nom.length < 2){ poserErreur('bvNomErr', $('bvNom'), 'nom_manquant'); err.push(['bvNom', 'nom_manquant']); }
    if(!/^[^@\s<>"']+@[^@\s<>"']+\.[^@\s<>"']+$/.test(v.courriel)){ poserErreur('bvCourrielErr', $('bvCourriel'), 'courriel_invalide'); err.push(['bvCourriel', 'courriel_invalide']); }
    if(!v.region){ poserErreur('bvRegionErr', $('bvRegion'), 'region_manquante'); err.push(['bvRegion', 'region_manquante']); }
    if(!v.roles.length){ poserErreur('bvRolesErr', null, 'role_manquant'); err.push(['bvRoles', 'role_manquant']); }
    if(!v.consentement){ poserErreur('bvAccordErr', $('bvAccord'), 'accord_manquant'); err.push(['bvAccord', 'accord_manquant']); }
    var boite = $('bvErreurs');
    if(err.length){
      $('bvErreursListe').innerHTML = err.map(function(e){ return '<li><a href="#' + e[0] + '" data-champ="' + e[0] + '">' + esc(T(MESSAGES[e[1]])) + '</a></li>'; }).join('');
      boite.hidden = false; boite.focus();
    } else { boite.hidden = true; $('bvErreursListe').innerHTML = ''; }
    return !err.length;
  }
  $('bvErreursListe').addEventListener('click', function(e){
    var a = e.target.closest('a[data-champ]'); if(!a) return;
    e.preventDefault();
    var id = a.dataset.champ, cible = $(id);
    if(id === 'bvRoles'){ familles[0].open = true; cible = familles[0].querySelector('input[name="role"]'); }
    if(cible){ cible.scrollIntoView({ block:'center' }); cible.focus({ preventScroll:true }); }
  });

  // Courriel prérempli : libellés dans la langue de la page, codes des rôles entre parenthèses
  function libelleRole(code){
    var i = form.querySelector('input[name="role"][value="' + code + '"]');
    var b = i && i.parentNode.querySelector('b');
    var fam = i && i.closest('.bv-famille').querySelector('summary span').textContent;
    return (b ? b.textContent : code) + (code.indexOf('langue_') === 0 || code.indexOf('expertise_') === 0 ? ' (' + fam + ')' : '');
  }
  function lienCourriel(v){
    var regionTexte = v.region ? $('bvRegion').options[$('bvRegion').selectedIndex].textContent : '';
    var tempsTexte = v.temps ? form.querySelector('input[name="temps"][value="' + v.temps + '"]').parentNode.textContent.trim() : '';
    var lignes = [
      T('Bonjour,'), '', T('Je souhaite devenir bénévole pour BeeMyBlood.'), '',
      T('Prénom et nom') + ' : ' + v.nom,
      T('Courriel') + ' : ' + v.courriel,
      T('Canton ou région') + ' : ' + regionTexte, '',
      T('Ce que j’aimerais faire') + ' :'
    ].concat(v.roles.map(function(c){ return '- ' + libelleRole(c) + ' [' + c + ']'; }));
    if(v.autre) lignes.push(T('Précisez') + ' : ' + v.autre);
    lignes.push('');
    if(tempsTexte) lignes.push(T('Temps que vous pourriez donner') + ' : ' + tempsTexte);
    if(v.disponibilite) lignes.push(T('Vos disponibilités') + ' : ' + v.disponibilite);
    if(v.message) lignes.push('', T('Message') + ' :', v.message);
    lignes.push('', T('J’accepte d’être contacté·e par l’équipe BeeMyBlood au sujet du bénévolat.'));
    return 'mailto:' + CONTACT + '?subject=' + encodeURIComponent(T('Devenir bénévole') + ' : ' + v.nom) + '&body=' + encodeURIComponent(lignes.join('\n'));
  }
  function proposerCourriel(v, raison){
    var href = lienCourriel(v), st = $('bvStatut');
    st.innerHTML = '<p>' + esc(T(raison)) + '</p><p style="margin-top:8px"><a href="' + esc(href) + '">' + esc(T('Ouvrir le courriel prérempli')) + '</a></p>';
    st.focus();
    try { window.location.href = href; } catch(e){}
  }

  // Client Supabase : celui de la page s'il existe, sinon la bibliothèque est chargée au premier envoi
  var chargement = null;
  function client(){
    if(window.supabase && window.supabase.createClient) return Promise.resolve(window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON, { auth:{ persistSession:false, autoRefreshToken:false, detectSessionInUrl:false } }));
    if(!chargement) chargement = new Promise(function(resolve, reject){
      var s = document.createElement('script'); s.src = SUPABASE_JS; s.async = true;
      s.onload = function(){ resolve(); }; s.onerror = function(){ chargement = null; reject(new Error('chargement')); };
      document.head.appendChild(s);
    });
    return chargement.then(function(){ if(!window.supabase || !window.supabase.createClient) throw new Error('chargement'); return client(); });
  }
  function fonctionAbsente(err){
    return !!err && (err.code === 'PGRST202' || err.status === 404 || /could not find the function|does not exist/i.test(err.message || ''));
  }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    $('bvStatut').innerHTML = '';
    var v = valeurs();
    if(!valider(v)) return;
    var bouton = $('bvEnvoyer'); bouton.disabled = true; bouton.textContent = T('Envoi…');
    var p = { nom:v.nom, courriel:v.courriel, region:v.region, roles:v.roles, autre:v.autre, temps:v.temps, disponibilite:v.disponibilite, message:v.message, consentement:true, langue:v.langue };
    function fin(){ bouton.disabled = false; bouton.textContent = T('Proposer mon aide'); }
    client().then(function(sb){ return sb.rpc('benevole_proposer', { p:p }); }).then(function(r){
      fin();
      if(r.error){
        if(fonctionAbsente(r.error)) return proposerCourriel(v, 'L’inscription en ligne n’est pas encore ouverte : votre messagerie prépare un courriel à contact@beemyblood.ch avec vos réponses, il vous reste à l’envoyer.');
        var code = (String(r.error.message || '').match(/[a-z_]+/) || [''])[0];
        if(MESSAGES[code]){ var st = $('bvStatut'); st.innerHTML = '<p>' + esc(T(MESSAGES[code])) + '</p>'; st.focus(); return; }
        return proposerCourriel(v, 'L’envoi n’a pas abouti : votre messagerie prépare un courriel à contact@beemyblood.ch avec vos réponses, il vous reste à l’envoyer.');
      }
      form.reset(); compter();
      var ok = $('bvStatut'); ok.innerHTML = '<p>' + esc(T('Merci. Votre proposition est bien arrivée. L’équipe vous écrira par courriel.')) + '</p>'; ok.focus();
    }).catch(function(){
      fin();
      proposerCourriel(v, 'L’envoi n’a pas abouti : votre messagerie prépare un courriel à contact@beemyblood.ch avec vos réponses, il vous reste à l’envoyer.');
    });
  });
  compter();
})();
