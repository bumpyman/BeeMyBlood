(function(){
  'use strict';
  var SUPABASE_URL = 'https://uyrpozgbfklqfltnduvv.supabase.co';
  var SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5cnBvemdiZmtscWZsdG5kdXZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg4NjEwNDMsImV4cCI6MjEwNDQzNzA0M30.pKHaT9sBOvWgnNTISgfJ4Gc5N-yiiEmShGl-acPZgVE';
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function T(s){ return window.bmbT ? window.bmbT(s) : s; }
  function dt(s){ return s ? new Date(s).toLocaleDateString(window.bmbLocale || 'fr-CH', { day:'numeric', month:'long', year:'numeric' }) : ''; }
  function jour(s){ return s ? new Date(s + 'T12:00:00').toLocaleDateString(window.bmbLocale || 'fr-CH', { day:'numeric', month:'long', year:'numeric' }) : ''; }
  if(!window.supabase || !window.supabase.createClient){ $('lead').textContent = 'La page n’a pas pu se charger. Rechargez-la.'; return; }
  var sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON, { auth:{ persistSession:true, autoRefreshToken:true, detectSessionInUrl:true } });
  var TYPES = { campagne:'Campagne commune', lieu:'Lieu de collecte', benevoles:'Bénévoles', materiel:'Matériel', evenement:'Stand lors d’un événement', relais:'Relais d’un appel au don', autre:'Autre' };
  var ETATS = { en_attente:'En attente', publie:'Publiée', refuse:'Refusée', retire:'Retirée' };
  var annonces = [], filtre = 'en_attente', courriel = '';
  // Un courriel de notification ouvre cette page sur une annonce précise (?annonce=…&action=publier|refuser).
  // Rien n'est décidé à l'ouverture : l'annonce est mise en avant et le bouton correspondant reçoit le focus.
  var cible = (function(){ var q = new URLSearchParams(location.search); return { id:(q.get('annonce') || '').replace(/[^0-9a-f-]/gi, ''), action:q.get('action') || '', vu:false }; })();
  function viser(){
    if(!cible.id || cible.vu) return;
    cible.vu = true;
    var a = annonces.filter(function(x){ return x.id === cible.id; })[0];
    if(!a){ $('lead').textContent = 'L’annonce ouverte depuis le courriel est introuvable.'; return; }
    filtre = a.statut; dessiner();
    var art = document.querySelector('article[data-annonce="' + a.id + '"]');
    var b = document.querySelector('button[data-id="' + a.id + '"][data-a="' + (cible.action === 'refuser' ? 'refuse' : 'publie') + '"]') || document.querySelector('button[data-id="' + a.id + '"]');
    if(art) art.scrollIntoView({ block:'center' });
    if(b) b.focus();
  }

  function dessiner(){
    var rows = annonces.filter(function(a){ return a.statut === filtre; });
    Array.prototype.forEach.call(document.querySelectorAll('.filtre'), function(b){
      var n = annonces.filter(function(a){ return a.statut === b.dataset.f; }).length;
      b.setAttribute('aria-pressed', b.dataset.f === filtre ? 'true' : 'false');
      b.textContent = { en_attente:'En attente', publie:'Publiées', refuse:'Refusées', retire:'Retirées' }[b.dataset.f] + ' (' + n + ')';
    });
    var auj = new Date().toISOString().slice(0,10);
    $('liste').innerHTML = rows.length ? rows.map(function(a){
      var actions = (a.statut !== 'publie' ? '<button class="btn plein" type="button" data-a="publie" data-id="' + esc(a.id) + '">Publier</button>' : '')
        + (a.statut === 'en_attente' ? '<button class="btn refus" type="button" data-a="refuse" data-id="' + esc(a.id) + '">Refuser</button>' : '')
        + (a.statut === 'publie' ? '<button class="btn refus" type="button" data-a="retire" data-id="' + esc(a.id) + '">Retirer du site</button>' : '');
      return '<article class="boite relu"' + (cible.vu && a.id === cible.id ? ' style="outline:3px solid var(--gold);outline-offset:4px"' : '') + ' data-annonce="' + esc(a.id) + '">'
        + '<div class="etat"><span>' + esc(ETATS[a.statut]) + '</span> · <span>' + esc(TYPES[a.type] || a.type) + '</span> · <span>reçue le ' + dt(a.cree_le) + '</span>' + (a.fin < auj ? ' · <span>expirée</span>' : '') + '</div>'
        + '<h2>' + esc(a.titre) + '</h2>'
        + '<p class="qui">' + esc(a.organisation) + ' · ' + esc(a.canton) + (a.commune ? ' · ' + esc(a.commune) : '') + ' · <span>du ' + jour(a.debut) + ' au ' + jour(a.fin) + '</span></p>'
        + '<p class="texte">' + esc(a.texte) + '</p>'
        + (a.lien ? '<p class="qui"><span>Lien :</span> <a href="' + esc(a.lien) + '" target="_blank" rel="noopener nofollow">' + esc(a.lien) + '</a></p>' : '')
        + '<p class="qui"><span>Contact publié :</span> ' + (a.contact ? '<span data-no-i18n>' + esc(a.contact) + '</span>' : '<span>aucun, mise en relation par l’équipe</span>') + '</p>'
        + '<p class="qui"><span>Déposée par</span> <a href="mailto:' + esc(a.courriel) + '">' + esc(a.courriel) + '</a> (jamais publié)</p>'
        + (a.note ? '<p class="qui">Note : ' + esc(a.note) + '</p>' : '')
        + '<div class="actions">' + actions + '</div></article>';
    }).join('') : '<p class="info">Aucune annonce dans cette liste.</p>';
  }

  function charger(){
    return sb.rpc('annonces_relecture_lister').then(function(r){
      if(r.error) throw r.error;
      if(r.data === null){ $('espace').hidden = true; $('lead').textContent = 'Votre adresse ' + courriel + ' n’est pas encore inscrite pour la relecture. Écrivez à contact@beemyblood.ch.'; return; }
      annonces = r.data || []; $('lead').textContent = 'Lisez chaque annonce, écrivez à son auteur en cas de doute, puis décidez.'; $('espace').hidden = false; dessiner(); viser();
    }).catch(function(){ $('lead').textContent = 'La relecture des annonces ouvre bientôt.'; });
  }
  function ouvrir(session){ courriel = (session.user && session.user.email) || ''; $('connexion').hidden = true; $('quitter').hidden = false; charger(); }

  $('filtres').addEventListener('click', function(e){ var b = e.target.closest('.filtre'); if(!b) return; filtre = b.dataset.f; dessiner(); });
  $('liste').addEventListener('click', function(e){
    var b = e.target.closest('button[data-a]'); if(!b) return;
    var note = '';
    if(b.dataset.a !== 'publie'){ note = prompt(T('Motif, pour l’équipe seulement :')); if(note === null) return; }
    b.disabled = true;
    sb.rpc('annonce_decider', { p_id:b.dataset.id, p_statut:b.dataset.a, p_note:note }).then(function(r){ if(r.error) throw r.error; return charger(); }).catch(function(){ b.disabled = false; alert(T('La décision n’a pas pu être enregistrée. Réessayez.')); });
  });
  $('quitter').addEventListener('click', function(){ sb.auth.signOut().then(function(){ location.reload(); }); });
  $('cEnvoyer').addEventListener('click', function(){
    var email = $('cCourriel').value.trim().toLowerCase();
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ $('cInfo').textContent = 'Vérifiez votre adresse de courriel.'; return; }
    this.disabled = true; var bouton = this; courriel = email;
    sb.auth.signInWithOtp({ email:email, options:{ shouldCreateUser:true, emailRedirectTo: location.href.split('#')[0] } }).then(function(r){
      bouton.disabled = false;
      if(r.error){ $('cInfo').textContent = 'Le code n’a pas pu être envoyé. Réessayez dans une minute.'; return; }
      $('etapeCourriel').hidden = true; $('etapeCode').hidden = false; $('cInfo').textContent = 'Un code vient d’être envoyé à ' + email + '.'; $('cCode').focus();
    });
  });
  $('cValider').addEventListener('click', function(){
    var token = $('cCode').value.replace(/\s/g, '');
    if(!token){ $('cInfo').textContent = 'Saisissez le code reçu.'; return; }
    sb.auth.verifyOtp({ email:courriel, token:token, type:'email' })
      .then(function(r){ if(!r.error) return r; return sb.auth.verifyOtp({ email:courriel, token:token, type:'signup' }).then(function(r2){ return r2.error ? r : r2; }); })
      .then(function(r){ if(r.error || !r.data || !r.data.session){ $('cInfo').textContent = 'Ce code n’est plus valable. Demandez-en un nouveau.'; $('etapeCourriel').hidden = false; $('etapeCode').hidden = true; return; } ouvrir(r.data.session); });
  });
  sb.auth.getSession().then(function(s){ if(s.data && s.data.session) ouvrir(s.data.session); else $('connexion').hidden = false; });
})();
