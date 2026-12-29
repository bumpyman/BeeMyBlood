(function(){
  'use strict';
  var SUPABASE_URL = 'https://uyrpozgbfklqfltnduvv.supabase.co';
  var SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5cnBvemdiZmtscWZsdG5kdXZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg4NjEwNDMsImV4cCI6MjEwNDQzNzA0M30.pKHaT9sBOvWgnNTISgfJ4Gc5N-yiiEmShGl-acPZgVE';
  var sb = (window.supabase && window.supabase.createClient) ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON, { auth:{ persistSession:false, autoRefreshToken:false, detectSessionInUrl:false } }) : null;
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function plat(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim(); }
  function iso(d){ return d.getFullYear() + '-' + ('0' + (d.getMonth()+1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function plus(n){ var d = new Date(); d.setDate(d.getDate() + n); return iso(d); }
  function jour(s){ var j = s ? new Date(s + 'T12:00:00') : null; return (j && !isNaN(j)) ? j.toLocaleDateString(window.bmbLocale || 'fr-CH', { day:'numeric', month:'long', year:'numeric' }) : ''; }

  var TYPES = [
    ['campagne','Campagne commune','Campagnes'],
    ['lieu','Lieu de collecte','Lieux'],
    ['benevoles','Bénévoles','Bénévoles'],
    ['materiel','Matériel','Matériel'],
    ['evenement','Stand lors d’un événement','Événements'],
    ['relais','Faire circuler un appel au don','Appels à faire circuler'],
    ['autre','Autre','Autres']
  ];
  var LIB = {}; TYPES.forEach(function(t){ LIB[t[0]] = t[1]; });
  var CANTONS = ['GE','VD','VS','FR','NE','JU','BE','CH'];

  // Exemples fictifs, affichés seulement sur demande. Les dates suivent le jour de consultation.
  var EXEMPLES = [
    { type:'benevoles', titre:'Deux personnes pour l’accueil d’une collecte', texte:'Notre section accueille une collecte un samedi matin. Nous cherchons deux personnes pour l’accueil et la collation, de 8 h à 12 h.', organisation:'Section de samaritains (exemple)', canton:'VD', commune:'Morges', debut:plus(20), fin:plus(20) },
    { type:'evenement', titre:'Un stand au tournoi de football des écoles', texte:'Le tournoi réunit plusieurs centaines de familles. Une association du don de sang peut y tenir un stand d’information toute la journée.', organisation:'Club de football (exemple)', canton:'FR', commune:'Bulle', debut:plus(45), fin:plus(46) },
    { type:'campagne', titre:'Campagne commune avant les fêtes', texte:'Trois communes voisines veulent annoncer ensemble les collectes de décembre, avec la même affiche et le même texte. Nous cherchons d’autres communes et un graphiste bénévole.', organisation:'Commune (exemple)', canton:'NE', commune:'', debut:plus(5), fin:plus(70) }
  ].map(function(e, i){ e.id = 'ex' + i; e.fictif = true; return e; });

  var reelles = [], exemples = document.documentElement.classList.contains('bmb-demo'), type = '', ouvert = false, acteurs = {};

  function visibles(){
    var base = exemples ? EXEMPLES : reelles, auj = plus(0), c = $('canton').value, p = $('periode').value;
    return base.filter(function(a){
      if(a.fin < auj) return false;
      if(c && a.canton !== c) return false;
      if(p !== ''){ var limite = plus(+p); if(a.debut > limite) return false; if(p === '0' && a.debut > auj) return false; }
      return true;
    });
  }

  function lienReseau(org){
    var nom = acteurs[plat(org)];
    return nom ? '<a href="../reseau/?q=' + encodeURIComponent(nom) + '">Voir dans le Réseau</a>' : '';
  }
  function contact(a){
    if(a.fictif) return '';
    var c = String(a.contact || '').trim();
    if(c){
      var lien = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c) ? 'mailto:' + c : (/^\+?[0-9 ().-]{6,}$/.test(c) ? 'tel:' + c.replace(/[^0-9+]/g, '') : '');
      return '<span class="contact"><span>Contact</span> · ' + (lien ? '<a href="' + esc(lien) + '" data-no-i18n>' + esc(c) + '</a>' : '<span data-no-i18n>' + esc(c) + '</span>') + '</span>';
    }
    return '<a href="mailto:contact@beemyblood.ch?subject=' + encodeURIComponent('Annonce : ' + a.titre) + '">Répondre par l’équipe BeeMyBlood</a>';
  }
  function periode(a){ return a.debut === a.fin ? '<span data-no-i18n>' + esc(jour(a.debut)) + '</span>' : 'Du ' + esc(jour(a.debut)) + ' au ' + esc(jour(a.fin)); }

  function dessiner(){
    var tous = visibles(), rows = tous.filter(function(a){ return !type || a.type === type; });
    var base = exemples ? EXEMPLES : reelles;
    $('filtres').innerHTML = '<button class="filtre" type="button" data-t="" aria-pressed="' + (type === '' ? 'true' : 'false') + '">Toutes <small>' + tous.length + '</small></button>'
      + TYPES.map(function(t){ var n = tous.filter(function(a){ return a.type === t[0]; }).length; return '<button class="filtre" type="button" data-t="' + t[0] + '" aria-pressed="' + (type === t[0] ? 'true' : 'false') + '"' + (n ? '' : ' style="opacity:.45"') + '>' + t[2] + ' <small>' + n + '</small></button>'; }).join('');
    $('filtres').hidden = !base.length;
    $('bandeauEx').hidden = !exemples;
    $('vide').hidden = base.length > 0;
    $('compte').textContent = !base.length ? '' : rows.length ? rows.length + (rows.length > 1 ? ' annonces' : ' annonce') : 'Aucune annonce pour ces critères.';
    $('liste').innerHTML = rows.map(function(a){
      var lieu = a.commune || '';
      return '<article class="fiche annonce"><div class="fiche-tete"><span class="maillon">' + esc(LIB[a.type] || '') + '</span><span class="portee" data-no-i18n>' + esc(a.canton) + '</span>' + (a.fictif ? '<span class="fictif">Exemple fictif</span>' : '') + '</div>'
        + '<h2 data-no-i18n>' + esc(a.titre) + '</h2>'
        + '<p class="periode">' + periode(a) + '</p>'
        + '<p class="texte" data-no-i18n>' + esc(a.texte) + '</p>'
        + '<p class="qui"><span data-no-i18n>' + esc(a.organisation) + (lieu ? ', ' + esc(lieu) : '') + '</span>' + (a.fictif ? '' : lienReseau(a.organisation)) + '</p>'
        + '<div class="liens">' + (a.lien && /^https?:\/\//.test(a.lien) ? '<a href="' + esc(a.lien) + '" target="_blank" rel="noopener nofollow ugc">Lien de l’annonce</a>' : '') + contact(a) + '</div>'
        + '</article>';
    }).join('');
  }

  $('filtres').addEventListener('click', function(e){ var b = e.target.closest('.filtre'); if(!b) return; type = b.dataset.t || ''; dessiner(); var n = $('filtres').querySelector('[data-t="' + type + '"]'); if(n) n.focus(); });
  $('canton').addEventListener('change', dessiner);
  $('periode').addEventListener('change', dessiner);
  $('voirEx').addEventListener('click', function(){ exemples = true; type = ''; dessiner(); $('quitterEx').focus(); });
  $('quitterEx').addEventListener('click', function(){ exemples = false; type = ''; dessiner(); $('voirEx').focus(); });
  window.addEventListener('bmb-lang', dessiner);

  function bientot(){
    ouvert = false;
    $('bientot').hidden = false; $('formulaire').hidden = true;
    $('videTitre').textContent = 'Le tableau des annonces ouvre bientôt';
    $('videTexte').textContent = 'Le dépôt des annonces ouvre bientôt. En attendant, écrivez à contact@beemyblood.ch.';
    $('videDeposer').hidden = true;
  }
  function charger(){
    if(!sb){ bientot(); dessiner(); return; }
    sb.rpc('annonces_publiees').then(function(r){
      if(r.error || !Array.isArray(r.data)){ bientot(); }
      else { ouvert = true; reelles = r.data.filter(function(a){ return a && a.titre && a.debut && a.fin; }); }
      dessiner();
    }, function(){ bientot(); dessiner(); });
  }

  // Réseau : relier une annonce à la fiche de l'organisation quand le nom correspond
  fetch('../reseau/acteurs.json?v=20261203').then(function(r){ return r.ok ? r.json() : null; }).then(function(d){
    ((d && d.acteurs) || []).forEach(function(a){ acteurs[plat(a.nom)] = a.nom; });
    dessiner();
  }).catch(function(){});

  // Communes proposées selon le canton
  var communes = [];
  function listeCommunes(){ var c = $('fCanton').value; $('listeCommunes').innerHTML = communes.filter(function(x){ return c === 'CH' || x[1] === c; }).map(function(x){ return '<option value="' + esc(x[0]) + '">'; }).join(''); }
  fetch('../collectes/localites.json?v=20261203').then(function(r){ return r.ok ? r.json() : null; }).then(function(d){
    if(!d || !d.communes) return;
    communes = Object.keys(d.communes).map(function(k){ return d.communes[k]; }).sort(function(a, b){ return a[0].localeCompare(b[0], 'fr'); });
    listeCommunes();
  }).catch(function(){});
  $('fCanton').addEventListener('change', listeCommunes);

  // Formulaire
  $('fDebut').min = plus(0); $('fFin').min = plus(0);
  $('fDebut').addEventListener('change', function(){ if(this.value) $('fFin').min = this.value; });
  $('fTexte').addEventListener('input', function(){ $('compte2').textContent = this.value.length + ' / 800'; });
  // champ : le message est relié au champ concerné (aria-describedby, aria-invalid) et le focus y est placé
  function dire(texte, type, champ){
    var m = $('message'); m.className = 'message ' + type; m.textContent = texte;
    Array.prototype.forEach.call(document.querySelectorAll('#formulaire [aria-invalid]'), function(x){
      x.removeAttribute('aria-invalid');
      var d = (x.getAttribute('aria-describedby') || '').split(' ').filter(function(i){ return i && i !== 'message'; }).join(' ');
      if(d) x.setAttribute('aria-describedby', d); else x.removeAttribute('aria-describedby');
    });
    if(champ && type === 'err'){
      var c = $(champ);
      c.setAttribute('aria-invalid', 'true');
      c.setAttribute('aria-describedby', ((c.getAttribute('aria-describedby') || '') + ' message').trim());
      c.focus();
    } else m.scrollIntoView({ behavior:'smooth', block:'nearest' });
  }
  var ERREURS = {
    courriel_invalide:'Vérifiez votre adresse de courriel.', titre_manquant:'Donnez un titre à votre annonce.', texte_trop_court:'Décrivez votre annonce en quelques phrases.',
    organisation_manquante:'Indiquez votre organisation, ou « bénévole ».', periode_invalide:'Vérifiez les dates. La fin doit suivre le début, dans un délai d’un an.',
    lien_invalide:'Le lien doit commencer par https://', contact_manquant:'Indiquez le contact à publier, ou décochez la case.', accord_manquant:'Cochez l’accord de publication.',
    trop_de_propositions:'Plusieurs de vos annonces attendent déjà leur relecture.', depot_sature:'Beaucoup d’annonces arrivent en ce moment. Réessayez dans une heure.', trop_long:'L’annonce est trop longue.'
  };
  $('formulaire').addEventListener('submit', function(e){
    e.preventDefault();
    var p = { type:$('fType').value, titre:$('fTitre').value.trim(), texte:$('fTexte').value.trim(), organisation:$('fOrganisation').value.trim(), canton:$('fCanton').value, commune:$('fCommune').value.trim(), debut:$('fDebut').value, fin:$('fFin').value, lien:$('fLien').value.trim(), courriel:$('fCourriel').value.trim(), contact_public:$('fContactPublic').checked, accord:$('fAccord').checked };
    if($('fContactPublic').checked) p.contact = $('fContact').value.trim();
    var auj = plus(0), max = p.debut ? new Date(p.debut + 'T12:00:00') : null; if(max){ max.setDate(max.getDate() + 366); max = iso(max); }
    if(p.organisation.length < 2) return dire(ERREURS.organisation_manquante, 'err', 'fOrganisation');
    if(p.titre.length < 3) return dire(ERREURS.titre_manquant, 'err', 'fTitre');
    if(p.texte.length < 20) return dire(ERREURS.texte_trop_court, 'err', 'fTexte');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(p.debut) || !/^\d{4}-\d{2}-\d{2}$/.test(p.fin) || p.fin < p.debut || p.fin < auj || p.fin > max) return dire(ERREURS.periode_invalide, 'err', 'fDebut');
    if(p.lien && !/^https?:\/\/[^\s<>"]+$/.test(p.lien)) return dire(ERREURS.lien_invalide, 'err', 'fLien');
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(p.courriel)) return dire(ERREURS.courriel_invalide, 'err', 'fCourriel');
    if(p.contact_public && !p.contact) return dire(ERREURS.contact_manquant, 'err', 'fContact');
    if(!p.accord) return dire(ERREURS.accord_manquant, 'err', 'fAccord');
    if(!sb || !ouvert) return dire('Le dépôt des annonces ouvre bientôt. En attendant, écrivez à contact@beemyblood.ch.', 'err');
    var bouton = $('envoyer'); bouton.disabled = true; bouton.textContent = 'Envoi…';
    sb.rpc('annonce_proposer', { p:p }).then(function(r){
      if(r.error) throw r.error;
      $('formulaire').reset(); $('compte2').textContent = '0 / 800'; listeCommunes();
      dire('Merci. Votre annonce est bien arrivée. L’équipe la relit avant de la publier.', 'ok');
    }).catch(function(err){
      var code = (err && err.message) || '';
      dire(ERREURS[code] || 'Le dépôt est momentanément indisponible. Écrivez à contact@beemyblood.ch.', 'err');
    }).then(function(){ bouton.disabled = false; bouton.textContent = 'Envoyer l’annonce'; });
  });

  charger();
})();
