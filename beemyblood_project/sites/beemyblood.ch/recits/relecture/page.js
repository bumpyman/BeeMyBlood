(function(){
  'use strict';
  var SUPABASE_URL = 'https://uyrpozgbfklqfltnduvv.supabase.co';
  var SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5cnBvemdiZmtscWZsdG5kdXZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg4NjEwNDMsImV4cCI6MjEwNDQzNzA0M30.pKHaT9sBOvWgnNTISgfJ4Gc5N-yiiEmShGl-acPZgVE';
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); }
  function dt(s){ return s ? new Date(s).toLocaleDateString(window.bmbLocale || 'fr-CH', { day:'numeric', month:'long', year:'numeric' }) : ''; }
  if(!window.supabase || !window.supabase.createClient){ $('lead').textContent = 'La page n’a pas pu se charger. Rechargez-la.'; return; }
  var sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON, { auth:{ persistSession:true, autoRefreshToken:true, detectSessionInUrl:true } });
  var ROLES = { receveur:'A reçu du sang', proche:'Proche', donneur:'Donne son sang', empeche:'Ne peut pas donner', soignant:'Soigne', benevole:'Bénévole' };
  var ETATS = { en_attente:'En attente', publie:'Publié', refuse:'Refusé', retire:'Retiré' };
  var recits = [], filtre = 'en_attente', courriel = '', options = null, ouvert = '';
  // Un courriel de notification ouvre cette page sur un témoignage précis (?recit=…&action=publier|modifier|refuser).
  // Rien n'est décidé à l'ouverture : le témoignage est mis en avant et le bouton correspondant reçoit le focus.
  var cible = (function(){ var q = new URLSearchParams(location.search); return { id:(q.get('recit') || '').replace(/[^0-9a-f-]/gi, ''), action:q.get('action') || '', vu:false, liste:false }; })();
  function viser(){
    if(!cible.id || cible.vu || !cible.liste) return;
    var r = recits.filter(function(x){ return x.id === cible.id; })[0];
    if(!r){ cible.vu = true; $('annonce').textContent = T('Le témoignage ouvert depuis le courriel est introuvable.'); return; }
    if(cible.action === 'modifier' && options === null) return;
    cible.vu = true; filtre = r.statut;
    if(cible.action === 'modifier' && options && options.modifier) ouvert = r.id;
    dessiner();
    var art = document.querySelector('article[data-recit="' + r.id + '"]');
    var b = (ouvert === r.id && $('modifT-' + r.id)) || document.querySelector('button[data-id="' + r.id + '"][data-a="' + (cible.action === 'refuser' ? 'refuse' : 'publie') + '"]') || document.querySelector('button[data-id="' + r.id + '"]');
    if(art) art.scrollIntoView({ block:'center' });
    if(b) b.focus();
  }
  // Communes proposées au dépôt (même liste que recits/recits.js) : centre de la commune, jamais une adresse
  var LIEUX = [
    ['Genève',46.2044,6.1432],['Carouge',46.1817,6.1390],['Lancy',46.1840,6.1220],['Meyrin',46.2340,6.0800],['Vernier',46.2170,6.0850],['Onex',46.1830,6.1010],['Thônex',46.1880,6.1990],['Versoix',46.2830,6.1620],
    ['Nyon',46.3833,6.2396],['Morges',46.5113,6.4985],['Lausanne',46.5197,6.6323],['Renens',46.5390,6.5880],['Vevey',46.4628,6.8419],['Montreux',46.4312,6.9107],['Yverdon-les-Bains',46.7785,6.6411],['Aigle',46.3180,6.9640],
    ['Monthey',46.2550,6.9540],['Martigny',46.1028,7.0728],['Sion',46.2331,7.3606],['Sierre',46.2919,7.5354],
    ['Fribourg',46.8065,7.1620],['Bulle',46.6190,7.0570],['Neuchâtel',46.9900,6.9293],['La Chaux-de-Fonds',47.1035,6.8328],['Delémont',47.3650,7.3440],['Porrentruy',47.4150,7.0750],['Bienne',47.1368,7.2468]
  ];
  var ROLES_LONGS = { receveur:'J’ai reçu du sang', proche:'Un proche a reçu du sang', donneur:'Je donne mon sang', empeche:'Je ne peux malheureusement pas donner', soignant:'Je soigne', benevole:'Je suis bénévole' };
  var ERREURS_MODIF = { titre_manquant:'Le titre demande au moins trois signes.', texte_trop_court:'Le texte demande au moins quelques phrases.', texte_trop_long:'Le texte dépasse 1200 signes.', prenom_manquant:'Indiquez un prénom ou un pseudonyme.', commune_manquante:'Choisissez une commune.', description_photo_manquante:'Décrivez la photo en une phrase.', accord_personne_manquant:'Cochez l’accord de la personne : le titre, le texte ou la photo ont changé.', photo:'La photo n’a pas pu être envoyée. Essayez une autre image.', non_autorise:'Votre compte ne peut pas modifier ce témoignage.' };
  function T(s){ return window.bmbT ? window.bmbT(s) : s; }
  function photoUrl(chemin){ return SUPABASE_URL + '/storage/v1/object/public/recits/' + chemin; }

  function dessiner(){
    var rows = recits.filter(function(r){ return r.statut === filtre; });
    Array.prototype.forEach.call(document.querySelectorAll('.filtre'), function(b){
      var n = recits.filter(function(r){ return r.statut === b.dataset.f; }).length;
      b.setAttribute('aria-pressed', b.dataset.f === filtre ? 'true' : 'false');
      b.textContent = { en_attente:'En attente', publie:'Publiés', refuse:'Refusés', retire:'Retirés' }[b.dataset.f] + ' (' + n + ')';
    });
    $('liste').innerHTML = rows.length ? rows.map(function(r){
      var photo = r.photo_chemin ? '<img src="' + SUPABASE_URL + '/storage/v1/object/public/recits/' + esc(r.photo_chemin) + '" alt="' + esc(r.photo_alt || 'Photo sans description') + '">' : '<div class="sans-photo">Sans photo</div>';
      var actions = (r.statut !== 'publie' ? '<button class="btn plein" type="button" data-a="publie" data-id="' + r.id + '">Publier</button>' : '')
        + (r.statut === 'en_attente' ? '<button class="btn refus" type="button" data-a="refuse" data-id="' + r.id + '">Refuser</button>' : '')
        + (r.statut === 'publie' ? '<button class="btn refus" type="button" data-a="retire" data-id="' + r.id + '">Retirer du site</button>' : '')
        + (options && options.modifier && (r.statut === 'en_attente' || r.statut === 'publie') ? '<button class="btn" type="button" data-modifier="' + r.id + '" aria-expanded="' + (ouvert === r.id) + '" aria-controls="modif-' + r.id + '">Modifier</button>' : '');
      var partage = Object.prototype.hasOwnProperty.call(r, 'accord_photo_partage') && r.photo_chemin
        ? '<p class="qui">' + (r.accord_photo_partage ? 'Photo acceptée sur les images de partage.' : 'Photo refusée sur les images de partage.') + '</p>' : '';
      return '<article class="boite relu' + (cible.vu && r.id === cible.id ? ' cible' : '') + '" data-recit="' + r.id + '"><div>' + photo + (r.photo_chemin ? '<p class="qui" style="margin-top:6px">' + esc(r.photo_alt || 'Description absente') + '</p>' : '') + '</div><div>'
        + '<div class="etat">' + esc(ETATS[r.statut]) + ' · reçu le ' + dt(r.cree_le) + '</div>'
        + '<h2>' + esc(r.titre) + '</h2>'
        + '<p class="qui">' + esc(r.prenom) + ' · ' + esc(ROLES[r.role] || r.role) + ' · ' + esc(r.commune) + ' · <a href="mailto:' + esc(r.courriel) + '">' + esc(r.courriel) + '</a></p>'
        + '<p class="texte">' + esc(r.texte) + '</p>'
        + partage
        + traductions(r)
        + (r.note ? '<p class="qui">Note : ' + esc(r.note) + '</p>' : '')
        + '<div class="actions">' + actions + '</div></div>'
        + (ouvert === r.id ? formulaire(r) : '') + '</article>';
    }).join('') : '<p class="info">Aucun témoignage dans cette liste.</p>';
  }

  // Formulaire de correction (après supabase/2026-12-02-recits-relecture-modification.sql)
  function formulaire(r){
    var id = r.id, communes = LIEUX.map(function(l){ return l[0]; }).concat(['Suisse romande']);
    if(communes.indexOf(r.commune) < 0) communes.unshift(r.commune);
    var avecPartage = options && options.accord_photo_partage && Object.prototype.hasOwnProperty.call(r, 'accord_photo_partage');
    return '<form class="modif" id="modif-' + id + '" data-id="' + id + '" aria-labelledby="modifT-' + id + '" novalidate>'
      + '<h3 id="modifT-' + id + '" tabindex="-1">Modifier ce témoignage</h3>'
      + '<p class="aide"><span>Courriel de la personne, jamais publié :</span> <a href="mailto:' + esc(r.courriel) + '">' + esc(r.courriel) + '</a></p>'
      + '<div class="champ"><label for="mTitre-' + id + '">Titre</label><input type="text" id="mTitre-' + id + '" maxlength="80" value="' + esc(r.titre) + '"></div>'
      + '<div class="champ"><label for="mTexte-' + id + '">Texte</label><textarea id="mTexte-' + id + '" maxlength="1200" aria-describedby="mCompte-' + id + '">' + esc(r.texte) + '</textarea><div class="compte" id="mCompte-' + id + '">' + String(r.texte || '').length + ' / 1200</div></div>'
      + '<div class="champ"><label for="mPrenom-' + id + '">Prénom ou pseudonyme</label><input type="text" id="mPrenom-' + id + '" maxlength="40" value="' + esc(r.prenom) + '"></div>'
      + '<div class="champ"><label for="mCommune-' + id + '">Commune</label><select id="mCommune-' + id + '">' + communes.map(function(c){ return '<option value="' + esc(c) + '"' + (c === r.commune ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select></div>'
      + '<div class="champ"><label for="mRole-' + id + '">Lien avec le don</label><select id="mRole-' + id + '">' + Object.keys(ROLES_LONGS).map(function(k){ return '<option value="' + k + '"' + (k === r.role ? ' selected' : '') + '>' + esc(ROLES_LONGS[k]) + '</option>'; }).join('') + '</select></div>'
      + '<fieldset><legend>Photo</legend>'
      + (r.photo_chemin ? '<img class="apercu-photo" src="' + photoUrl(esc(r.photo_chemin)) + '" alt="' + esc(r.photo_alt || '') + '"><label class="coche"><input type="checkbox" id="mRetirer-' + id + '"><span>Retirer cette photo</span></label>' : '<p class="aide">Ce témoignage n’a pas de photo.</p>')
      + '<div class="champ"><label for="mPhoto-' + id + '">' + (r.photo_chemin ? 'Remplacer la photo' : 'Ajouter une photo') + '</label><p class="aide" id="mPhotoAide-' + id + '">La photo est réduite sur cet appareil avant l’envoi, sans ses données de localisation.</p><input type="file" id="mPhoto-' + id + '" accept="image/jpeg,image/png,image/webp" aria-describedby="mPhotoAide-' + id + '"><img class="apercu-photo" id="mApercu-' + id + '" alt="" hidden></div>'
      + '<div class="champ"><label for="mAlt-' + id + '">Description de la photo</label><p class="aide" id="mAltAide-' + id + '">Une phrase pour les personnes qui ne voient pas l’image. Obligatoire quand il y a une photo.</p><input type="text" id="mAlt-' + id + '" maxlength="160" value="' + esc(r.photo_alt || '') + '" aria-describedby="mAltAide-' + id + '"></div>'
      + (avecPartage ? '<label class="coche"><input type="checkbox" id="mPartage-' + id + '"' + (r.accord_photo_partage ? ' checked' : '') + '><span>La personne accepte que la photo figure sur les images de partage.</span></label>' : '')
      + '</fieldset>'
      + '<label class="coche"><input type="checkbox" id="mAccord-' + id + '"><span>La personne a donné son accord pour ces changements.</span></label>'
      + '<p class="aide">Obligatoire dès que le titre, le texte ou la photo changent.</p>'
      + '<div class="champ"><label for="mNote-' + id + '">Note interne</label><p class="aide" id="mNoteAide-' + id + '">Pour l’équipe seulement. Jamais publiée.</p><textarea id="mNote-' + id + '" maxlength="400" style="min-height:70px" aria-describedby="mNoteAide-' + id + '"></textarea></div>'
      + '<p class="erreur" id="mErreur-' + id + '" role="alert"></p>'
      + '<div class="actions"><button class="btn plein" type="submit">Enregistrer</button><button class="btn" type="button" data-annuler="' + id + '">Annuler</button></div>'
      + '</form>';
  }
  var fichiers = {};
  function reduire(f){
    return new Promise(function(resolve, reject){
      var img = new Image(), url = URL.createObjectURL(f);
      img.onload = function(){
        var max = 1600, k = Math.min(1, max / Math.max(img.width, img.height));
        var c = document.createElement('canvas'); c.width = Math.round(img.width*k); c.height = Math.round(img.height*k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        // Réencodage JPEG : le fichier envoyé ne garde aucune métadonnée de l'appareil (dont la position GPS)
        c.toBlob(function(b){ b ? resolve(b) : reject(new Error('photo')); }, 'image/jpeg', .82);
      };
      img.onerror = function(){ URL.revokeObjectURL(url); reject(new Error('photo')); };
      img.src = url;
    });
  }
  function uuid(){ return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c){ var r = Math.random()*16|0; return (c==='x' ? r : (r&3|8)).toString(16); }); }

  function enregistrer(form){
    var id = form.dataset.id, r = recits.filter(function(x){ return x.id === id; })[0]; if(!r) return;
    function v(n){ return $(n + '-' + id); }
    var err = v('mErreur'); err.textContent = '';
    Array.prototype.forEach.call(form.querySelectorAll('[aria-invalid]'), function(e){ e.removeAttribute('aria-invalid'); });
    function erreur(code, champ){ err.textContent = T(ERREURS_MODIF[code] || 'La modification n’a pas pu être enregistrée. Réessayez.'); if(champ){ champ.setAttribute('aria-invalid', 'true'); champ.focus(); } }
    var p = {}, critique = false;
    var titre = v('mTitre').value.trim(), texte = v('mTexte').value.trim(), prenom = v('mPrenom').value.trim();
    if(titre.length < 3) return erreur('titre_manquant', v('mTitre'));
    if(texte.length < 40) return erreur('texte_trop_court', v('mTexte'));
    if(texte.length > 1200) return erreur('texte_trop_long', v('mTexte'));
    if(prenom.length < 2) return erreur('prenom_manquant', v('mPrenom'));
    if(titre !== r.titre){ p.titre = titre; critique = true; }
    if(texte !== String(r.texte || '').trim()){ p.texte = texte; critique = true; }
    if(prenom !== r.prenom) p.prenom = prenom;
    var commune = v('mCommune').value;
    if(commune !== r.commune){ var l = LIEUX.filter(function(x){ return x[0] === commune; })[0]; p.commune = commune; p.lat = l ? l[1] : null; p.lng = l ? l[2] : null; }
    if(v('mRole').value !== r.role) p.role = v('mRole').value;
    var fichier = fichiers[id] || null, retirer = !!(v('mRetirer') && v('mRetirer').checked);
    var photoFinale = fichier ? 'nouvelle' : (retirer ? null : r.photo_chemin);
    var alt = v('mAlt').value.trim();
    if(fichier || retirer) critique = true;
    if(photoFinale && alt.length < 3) return erreur('description_photo_manquante', v('mAlt'));
    if(photoFinale && alt !== (r.photo_alt || '')) p.photo_alt = alt;
    if(!fichier && retirer) p.photo = null;
    var partage = v('mPartage');
    if(partage && photoFinale && partage.checked !== !!r.accord_photo_partage){ p.accord_photo_partage = partage.checked; critique = true; }
    if(partage && fichier){ p.accord_photo_partage = partage.checked; }
    var note = v('mNote').value.trim(); if(note) p.note = note;
    p.accord_personne = v('mAccord').checked;
    if(critique && !p.accord_personne) return erreur('accord_personne_manquant', v('mAccord'));
    var bouton = form.querySelector('button[type="submit"]'); bouton.disabled = true;
    var envoye = null;
    var suite = Promise.resolve();
    if(fichier){
      suite = reduire(fichier).then(function(blob){
        var chemin = 'relecture/' + uuid() + '.jpg';
        return sb.storage.from('recits').upload(chemin, blob, { contentType:'image/jpeg', upsert:false }).then(function(x){ if(x.error) throw new Error('photo'); envoye = chemin; p.photo = chemin; });
      });
    }
    suite.then(function(){ return sb.rpc('recit_modifier', { p_id:id, p:p }); }).then(function(x){
      if(x.error) throw x.error;
      var ancienne = x.data && x.data.ancienne_photo;
      if(ancienne) sb.storage.from('recits').remove([ancienne]).catch(function(){});
      delete fichiers[id]; ouvert = '';
      return charger().then(function(){ $('annonce').textContent = T('Modifications enregistrées.'); var b = document.querySelector('[data-modifier="' + id + '"]'); if(b) b.focus(); });
    }).catch(function(ex){
      bouton.disabled = false;
      if(envoye) sb.storage.from('recits').remove([envoye]).catch(function(){});
      var code = (String((ex && ex.message) || '').match(/[a-z_]+/) || [''])[0];
      erreur(code);
    });
  }

  $('liste').addEventListener('click', function(e){
    var m = e.target.closest('button[data-modifier]');
    if(m){ ouvert = ouvert === m.dataset.modifier ? '' : m.dataset.modifier; delete fichiers[m.dataset.modifier]; $('annonce').textContent = ''; dessiner(); var t = ouvert && $('modifT-' + ouvert); if(t) t.focus(); else { var b = document.querySelector('[data-modifier="' + m.dataset.modifier + '"]'); if(b) b.focus(); } return; }
    var a = e.target.closest('button[data-annuler]');
    if(a){ var idA = a.dataset.annuler; ouvert = ''; delete fichiers[idA]; dessiner(); var b2 = document.querySelector('[data-modifier="' + idA + '"]'); if(b2) b2.focus(); }
  });
  $('liste').addEventListener('submit', function(e){ var f = e.target.closest('form.modif'); if(!f) return; e.preventDefault(); enregistrer(f); });
  $('liste').addEventListener('input', function(e){ var t = e.target; if(t.id && t.id.indexOf('mTexte-') === 0){ var c = $('mCompte-' + t.id.slice(7)); if(c) c.textContent = t.value.length + ' / 1200'; } });
  $('liste').addEventListener('change', function(e){
    var t = e.target; if(!t.id || t.id.indexOf('mPhoto-') !== 0) return;
    var id = t.id.slice(7), f = t.files && t.files[0], ap = $('mApercu-' + id);
    if(!f){ delete fichiers[id]; ap.hidden = true; return; }
    var url = URL.createObjectURL(f);
    ap.onload = function(){ fichiers[id] = f; ap.alt = $('mAlt-' + id).value; ap.hidden = false; };
    ap.onerror = function(){ URL.revokeObjectURL(url); delete fichiers[id]; ap.hidden = true; $('mErreur-' + id).textContent = T('Cette image ne peut pas être lue. Essayez une autre photo.'); };
    ap.src = url;
  });

  function charger(){
    if(options === null) sb.rpc('recits_relecture_options').then(function(o){ var avant = !!(options && options.modifier); options = (!o.error && o.data) ? o.data : false; if(!!(options && options.modifier) !== avant && recits.length) dessiner(); viser(); }, function(){ options = false; viser(); });
    return sb.rpc('recits_relecture_lister').then(function(r){
      if(r.error) throw r.error;
      if(r.data === null){ $('espace').hidden = true; $('lead').textContent = 'Votre adresse ' + courriel + ' n’est pas encore inscrite pour la relecture. Écrivez à contact@beemyblood.ch.'; return; }
      recits = r.data || []; $('lead').textContent = 'Lisez chaque témoignage, écrivez à son auteur en cas de doute, puis décidez.'; $('espace').hidden = false; cible.liste = true; dessiner(); viser();
    }).catch(function(){ $('lead').textContent = 'La relecture ouvre bientôt.'; });
  }

  function ouvrir(session){
    courriel = (session.user && session.user.email) || '';
    $('connexion').hidden = true; $('quitter').hidden = false; charger();
  }

  // Traductions d'un témoignage publié (après supabase/2026-12-14-recits-traductions.sql) : préparées par api/traduire-recit.php
  var LANGUES = { fr:'Français', en:'English', de:'Deutsch', it:'Italiano', rm:'Rumantsch' };
  function traductions(r){
    if(r.statut !== 'publie' || !Object.prototype.hasOwnProperty.call(r, 'traductions')) return '';
    var t = r.traductions || {}, ls = Object.keys(t);
    var corps = ls.map(function(l){ var x = t[l] || {}; return '<h3 lang="' + l + '" data-no-i18n>' + esc(LANGUES[l] || l) + '</h3><p lang="' + l + '" data-no-i18n><b>' + esc(x.titre) + '</b></p><p class="texte" lang="' + l + '" data-no-i18n>' + esc(x.texte) + '</p>' + (x.photo_alt ? '<p class="qui" lang="' + l + '" data-no-i18n>' + esc(x.photo_alt) + '</p>' : ''); }).join('');
    return '<div class="trad">' + (ls.length ? '<details><summary>Traductions</summary>' + corps + '</details>' : '<p class="qui">Pas encore de traduction.</p>')
      + '<p><button class="btn" type="button" data-traduire="' + r.id + '">' + (ls.length ? 'Refaire les traductions' : 'Préparer les traductions') + '</button> <span class="qui" role="status" id="tr-' + r.id + '"></span></p></div>';
  }
  function traduire(id){
    var z = $('tr-' + id); if(z) z.textContent = T('Traductions en cours, environ une minute…');
    return sb.auth.getSession().then(function(s){
      var j = (s.data && s.data.session && s.data.session.access_token) || '';
      return fetch('../../api/traduire-recit.php', { method:'POST', headers:{ 'Content-Type':'application/json', 'X-BMB-Jeton':j }, body:JSON.stringify({ id:id }), cache:'no-store' });
    }).then(function(r){ return r.json(); }).then(function(x){
      if(!x.ok) throw new Error(x.erreur || '');
      return charger();
    }).catch(function(){ var z2 = $('tr-' + id); if(z2) z2.textContent = T('Les traductions n’ont pas pu être préparées. Réessayez plus tard.'); });
  }

  $('filtres').addEventListener('click', function(e){ var b = e.target.closest('.filtre'); if(!b) return; filtre = b.dataset.f; dessiner(); });
  $('liste').addEventListener('click', function(e){ var b = e.target.closest('button[data-traduire]'); if(!b) return; b.disabled = true; traduire(b.dataset.traduire).then(function(){ b.disabled = false; }); });
  $('liste').addEventListener('click', function(e){
    var b = e.target.closest('button[data-a]'); if(!b) return;
    var note = '';
    if(b.dataset.a !== 'publie'){ note = prompt('Motif, pour l’équipe seulement :'); if(note === null) return; }
    b.disabled = true;
    sb.rpc('recit_decider', { p_id:b.dataset.id, p_statut:b.dataset.a, p_note:note }).then(function(r){ if(r.error) throw r.error; return charger(); }).then(function(){ if(b.dataset.a === 'publie') traduire(b.dataset.id); }).catch(function(){ b.disabled = false; alert('La décision n’a pas pu être enregistrée. Réessayez.'); });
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
