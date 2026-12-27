/* BeeMyBlood : page Témoignages. Carte et galerie, lecture au fil des témoignages, fiche partageable,
   image de partage, dépôt en étapes avec brouillon gardé sur l'appareil.
   Licence AGPL-3.0, voir le fichier LICENSE du dépôt. */
(function(){
  'use strict';
  var SUPABASE_URL = 'https://uyrpozgbfklqfltnduvv.supabase.co';
  var SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5cnBvemdiZmtscWZsdG5kdXZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg4NjEwNDMsImV4cCI6MjEwNDQzNzA0M30.pKHaT9sBOvWgnNTISgfJ4Gc5N-yiiEmShGl-acPZgVE';
  var sb = (window.supabase && window.supabase.createClient) ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON, { auth:{ persistSession:false, autoRefreshToken:false, detectSessionInUrl:false } }) : null;
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); }
  function T(s){ return window.bmbT ? window.bmbT(s) : s; }
  var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Lieux proposés : centre de la commune, jamais une adresse
  var LIEUX = [
    ['Genève',46.2044,6.1432],['Carouge',46.1817,6.1390],['Lancy',46.1840,6.1220],['Meyrin',46.2340,6.0800],['Vernier',46.2170,6.0850],['Onex',46.1830,6.1010],['Thônex',46.1880,6.1990],['Versoix',46.2830,6.1620],
    ['Nyon',46.3833,6.2396],['Morges',46.5113,6.4985],['Lausanne',46.5197,6.6323],['Renens',46.5390,6.5880],['Vevey',46.4628,6.8419],['Montreux',46.4312,6.9107],['Yverdon-les-Bains',46.7785,6.6411],['Aigle',46.3180,6.9640],
    ['Monthey',46.2550,6.9540],['Martigny',46.1028,7.0728],['Sion',46.2331,7.3606],['Sierre',46.2919,7.5354],
    ['Fribourg',46.8065,7.1620],['Bulle',46.6190,7.0570],['Neuchâtel',46.9900,6.9293],['La Chaux-de-Fonds',47.1035,6.8328],['Delémont',47.3650,7.3440],['Porrentruy',47.4150,7.0750],['Bienne',47.1368,7.2468]
  ];
  var ROLES = { receveur:'a reçu du sang', proche:'proche d’une personne transfusée', donneur:'donne son sang', empeche:'ne peut pas donner son sang', soignant:'soigne', benevole:'bénévole' };
  var THEMES = { receveur:'Ont reçu du sang', proche:'Proches', donneur:'Donneur·se·s', empeche:'Ne peuvent pas donner', soignant:'Soignant·e·s', benevole:'Bénévoles' };
  var ORDRE = ['receveur','proche','donneur','empeche','soignant','benevole'];

  // Questions du mode guidé, écrites à l'avance pour chaque lien avec le don
  var QUESTIONS = {
    receveur:['Quand avez-vous eu besoin de sang, et pourquoi?','Comment avez-vous vécu ce moment?','Qu’est-ce que cela a changé pour vous?','Que diriez-vous aux personnes qui donnent leur sang?'],
    proche:['Qui a eu besoin de sang, et pourquoi?','Comment avez-vous vécu ces moments?','Que s’est-il passé ensuite?','Que voudriez-vous dire aux personnes qui donnent?'],
    donneur:['Quand avez-vous donné pour la première fois, et pourquoi?','Comment se passe un don pour vous?','Qu’est-ce qui vous fait revenir?','Que diriez-vous à une personne qui hésite?'],
    empeche:['Qu’est-ce qui vous empêche de donner, si vous souhaitez le dire?','Comment le vivez-vous?','Comment aidez-vous autrement?','Que voudriez-vous dire aux personnes qui peuvent donner?'],
    soignant:['Racontez un moment où une transfusion a compté.','Que se passe-t-il dans votre service quand les stocks baissent?','Que voudriez-vous que le public sache?'],
    benevole:['Où et comment aidez-vous?','Une rencontre vous a-t-elle marqué·e?','Pourquoi continuez-vous?']
  };
  var DEBUTS = ['Je me souviens du jour où','Personne ne m’avait dit que','Ce jour-là,','Depuis,','Aux personnes qui donnent, je voudrais dire'];

  // Exemples fictifs, affichés seulement sur demande
  var EXEMPLES = [
    { prenom:'Claire', role:'proche', commune:'Lausanne', titre:'Trois poches pendant la chimiothérapie', texte:'Notre fille Léa avait sept ans quand sa leucémie a été découverte. Pendant le traitement, ses globules et ses plaquettes s’effondraient. Chaque transfusion lui rendait des couleurs en quelques heures. Nous n’avons jamais su qui avait donné.', teinte:'#7a3b4a' },
    { prenom:'Marc', role:'receveur', commune:'Sion', titre:'Un samedi sur la route du col', texte:'Je me souviens du virage, puis du plafond des urgences. On m’a dit plus tard que huit poches avaient été nécessaires dans la nuit. Depuis, je donne à chaque collecte de mon village.', teinte:'#3b5a7a' },
    { prenom:'Aïcha', role:'receveur', commune:'Genève', titre:'Mon échange a été reporté deux fois', texte:'Je vis avec une drépanocytose. Mon corps a développé des anticorps, alors il me faut un sang très proche du mien. Deux fois cette année, l’hôpital a dû attendre des poches compatibles. Chaque report, c’est une crise qui peut revenir.', teinte:'#7a5a2b' },
    { prenom:'Sophie', role:'receveur', commune:'Fribourg', titre:'La naissance de Noé', texte:'L’accouchement se passait bien, puis l’hémorragie a commencé. L’équipe a transfusé en quelques minutes. J’ai tenu mon fils dans mes bras le lendemain matin.', teinte:'#4a6b4f' },
    { prenom:'Elena', role:'receveur', commune:'Vevey', titre:'Toutes les trois semaines', texte:'Avec ma thalassémie, je reçois deux poches toutes les trois semaines depuis l’enfance. Je planifie mon travail et mes vacances autour de ces rendez-vous. Quand le stock baisse, j’y pense plus que les autres.', teinte:'#5a4a7a' },
    { prenom:'Jean-Pierre', role:'donneur', commune:'Neuchâtel', titre:'Mon centième don', texte:'J’ai commencé à vingt ans, avec les collègues de l’usine. Le centième don, je l’ai fait avec ma petite-fille, qui donnait pour la première fois.', teinte:'#6b3b6b' }
  ].map(function(e, i){ var l = LIEUX.filter(function(x){ return x[0]===e.commune; })[0]; e.lat=l[1]; e.lng=l[2]; e.fictif=true; e.id='ex'+i; return e; });

  var PARAMS = new URLSearchParams(location.search);
  var demande = PARAMS.get('recit') || '';
  var reels = [], recits = [], courant = 0, filtre = '', mode = 'carte';
  var carte = null, marqueurs = [], carteFil = null, marqueursFil = [], filActif = -1;
  var exemples = document.documentElement.classList.contains('bmb-demo') || /^ex\d$/.test(demande);
  var version = false; // vrai quand supabase/2026-12-02-recits-participation.sql a été exécuté

  function illustration(r){
    var initiale = esc((r.prenom||'?').charAt(0).toUpperCase());
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+(r.teinte||'#3a3a52')+'"/><stop offset="1" stop-color="#12121e"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><text x="200" y="185" font-family="Georgia,serif" font-size="130" font-weight="700" text-anchor="middle" fill="rgba(240,236,226,.85)">'+initiale+'</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function photoUrl(r){ return r.photo ? SUPABASE_URL + '/storage/v1/object/public/recits/' + r.photo : ''; }
  function image(r){ return photoUrl(r) || illustration(r); }
  // Témoignage dans la langue du site : traduction enregistrée (supabase/2026-12-14-recits-traductions.sql), sinon l'original.
  // « Lire l'original » (vueOriginale) rend le texte d'origine pour tous les témoignages.
  var vueOriginale = false;
  var SOURCES = { fr:'Traduit du français', en:'Traduit de l’anglais', de:'Traduit de l’allemand', it:'Traduit de l’italien', rm:'Traduit du romanche' };
  function vue(r){
    var l = window.bmbLangue || 'fr', src = r.langue || 'fr', x = (!vueOriginale && l !== src && r.traductions) ? r.traductions[l] : null;
    if(x && x.titre && x.texte) return { titre:x.titre, texte:x.texte, photo_alt:x.photo_alt || r.photo_alt, traduit:true, src:src, l:l };
    return { titre:r.titre, texte:r.texte, photo_alt:r.photo_alt, traduit:false, src:src, l:src, traduisible:!!(r.traductions && r.traductions[l] && l !== src) };
  }
  function mentionTrad(v){
    if(v.traduit) return '<span>' + SOURCES[v.src] + '</span> · <button type="button" class="lien-trad" data-original="1">Lire l’original</button>';
    if(v.traduisible) return '<button type="button" class="lien-trad" data-original="0">Lire la traduction</button>';
    return '';
  }
  function altPhoto(r){ var v = vue(r); return r.photo ? (v.photo_alt || 'Photo proposée par ' + r.prenom) : ''; }
  function qui(r){ return r.prenom + ', ' + (ROLES[r.role] || ''); }

  // Adresse d'une fiche de témoignage, ou de la page
  function adresse(r){
    var u = location.origin + location.pathname, q = [];
    if(r) q.push('recit=' + encodeURIComponent(r.id));
    var l = window.bmbLangue; if(l && l !== 'fr') q.push('lang=' + l);
    return u + (q.length ? '?' + q.join('&') : '');
  }

  // ------------------------------------------------------------------ lecture
  function tous(){ return exemples ? EXEMPLES : reels; }
  function afficher(){
    var base = tous();
    if(filtre && !base.some(function(r){ return r.role === filtre; })) filtre = '';
    recits = filtre ? base.filter(function(r){ return r.role === filtre; }) : base;
    var plein = base.length > 0;
    $('lecture').hidden = !plein; $('vide').hidden = plein; $('bandeauEx').hidden = !(exemples && plein);
    $('scene').hidden = !plein || mode !== 'carte'; $('galerie').hidden = !plein || mode !== 'carte'; $('fil').hidden = !plein || mode !== 'fil';
    if(!plein){ return; }
    filtres(base);
    Array.prototype.forEach.call(document.querySelectorAll('[data-mode]'), function(b){ b.setAttribute('aria-pressed', String(b.dataset.mode === mode)); });
    if(mode === 'carte') vueCarte(); else vueFil();
  }

  function filtres(base){
    var n = {}; base.forEach(function(r){ n[r.role] = (n[r.role]||0) + 1; });
    var h = '<button class="filtre" type="button" data-filtre="" aria-pressed="'+(!filtre)+'">'+esc('Tous les témoignages')+' <small>'+base.length+'</small></button>';
    ORDRE.forEach(function(k){ if(n[k]) h += '<button class="filtre" type="button" data-filtre="'+k+'" aria-pressed="'+(filtre===k)+'">'+esc(THEMES[k])+' <small>'+n[k]+'</small></button>'; });
    $('filtres').innerHTML = h;
  }

  function epingle(r, actif){ return L.divIcon({ className:'', html:'<div class="epingle'+(actif?' active':'')+'"></div>', iconSize:[28,28], iconAnchor:[14,28] }); }
  function fond(c){ L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', maxZoom:14 }).addTo(c); }
  function aller(c, r, z){ if(typeof r.lat !== 'number') return; if(reduit) c.setView([r.lat, r.lng], z); else c.flyTo([r.lat, r.lng], z, { duration:.8 }); }

  function vueCarte(){
    if(!carte){ carte = L.map('carte', { scrollWheelZoom:false }).setView([46.55, 6.85], 8); fond(carte); }
    marqueurs.forEach(function(m){ if(m) carte.removeLayer(m); }); marqueurs = [];
    recits.forEach(function(r, i){
      if(typeof r.lat !== 'number' || typeof r.lng !== 'number'){ marqueurs.push(null); return; }
      var m = L.marker([r.lat, r.lng], { icon: epingle(r), title:vue(r).titre, alt:vue(r).titre + ', ' + r.commune, keyboard:true });
      m.on('click', function(){ choisir(i, true, true); }); m.addTo(carte); marqueurs.push(m);
    });
    $('galerie').innerHTML = recits.map(function(r, i){
      return '<button class="vignette" type="button" data-i="'+i+'"><div class="v-img" style="background-image:url(&quot;'+image(r)+'&quot;)"></div><div class="v-txt"><b'+(vue(r).traduit?' lang="'+vue(r).l+'" data-no-i18n':'')+'>'+esc(vue(r).titre)+'</b>'+esc(r.prenom)+', <span>'+esc(r.commune)+'</span></div></button>';
    }).join('');
    setTimeout(function(){ carte.invalidateSize(); choisir(Math.min(courant, recits.length-1), false, false); }, 60);
  }

  function choisir(i, defiler, majUrl){
    if(!recits.length) return;
    courant = (i + recits.length) % recits.length;
    var r = recits[courant];
    $('rPhoto').innerHTML = '<img src="'+image(r)+'" alt="'+esc(altPhoto(r))+'">' + (r.fictif ? '<span class="fictif">Exemple fictif</span>' : '');
    $('rLieu').textContent = r.commune;
    var v = vue(r);
    $('rTitre').textContent = v.titre;
    $('rTexte').textContent = v.texte;
    [$('rTitre'), $('rTexte')].forEach(function(e){ if(v.traduit){ e.setAttribute('lang', v.l); e.setAttribute('data-no-i18n', ''); } else { e.removeAttribute('lang'); e.removeAttribute('data-no-i18n'); } });
    var mt = mentionTrad(v); $('rTrad').innerHTML = mt; $('rTrad').hidden = !mt;
    $('rQui').textContent = qui(r);
    $('rang').textContent = (courant+1) + ' / ' + recits.length;
    $('rRetour').textContent = '';
    var retrait = $('rRetrait'); retrait.hidden = !!r.fictif;
    retrait.href = 'mailto:contact@beemyblood.ch?subject=' + encodeURIComponent('Témoignage ' + r.id + ' · ' + r.titre);
    Array.prototype.forEach.call(document.querySelectorAll('.vignette'), function(v, k){ if(k===courant) v.setAttribute('aria-current','true'); else v.removeAttribute('aria-current'); });
    marqueurs.forEach(function(m, k){ if(m && m.getElement()){ var e = m.getElement().querySelector('.epingle'); if(e) e.classList.toggle('active', k===courant); } });
    if(carte) aller(carte, r, 10);
    if(majUrl && window.history && history.replaceState) history.replaceState(null, '', adresse(r));
    if(defiler && window.innerWidth < 820) $('rTitre').scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block:'center' });
  }

  // Au fil des témoignages : la carte suit la lecture
  function carteFicheHtml(r, i){
    return '<li><article class="fil-recit" data-i="'+i+'" aria-labelledby="filT'+i+'">' +
      '<div class="recit-photo"><img src="'+image(r)+'" alt="'+esc(altPhoto(r))+'" loading="lazy">' + (r.fictif ? '<span class="fictif">Exemple fictif</span>' : '') + '</div>' +
      '<div class="recit-corps"><div class="recit-lieu">'+esc(r.commune)+'</div><h3 id="filT'+i+'"'+(vue(r).traduit?' lang="'+vue(r).l+'" data-no-i18n':'')+'>'+esc(vue(r).titre)+'</h3>' +
      '<p class="recit-texte"'+(vue(r).traduit?' lang="'+vue(r).l+'" data-no-i18n':'')+'>'+esc(vue(r).texte)+'</p>' + (mentionTrad(vue(r)) ? '<p class="recit-trad">'+mentionTrad(vue(r))+'</p>' : '') + '<p class="recit-qui">'+esc(qui(r))+'</p>' +
      '<div class="recit-actions"><button class="btn" type="button" data-partager="'+i+'">Partager</button><button class="btn" type="button" data-image="'+i+'">Image à partager</button></div>' +
      '<p class="recit-retour" role="status"></p></div></article></li>';
  }
  function vueFil(){
    mesurer();
    $('filListe').innerHTML = '<li><div class="fil-recit fil-intro"><h3>Les témoignages, commune après commune</h3><p>Faites défiler la page. La carte suit votre lecture.</p></div></li>' + recits.map(carteFicheHtml).join('');
    if(!carteFil){ carteFil = L.map('carteFil', { scrollWheelZoom:false, zoomControl:true }).setView([46.55, 6.85], 8); fond(carteFil); }
    marqueursFil.forEach(function(m){ if(m) carteFil.removeLayer(m); }); marqueursFil = [];
    recits.forEach(function(r, i){
      if(typeof r.lat !== 'number'){ marqueursFil.push(null); return; }
      var m = L.marker([r.lat, r.lng], { icon: epingle(r), title:vue(r).titre, alt:vue(r).titre + ', ' + r.commune, keyboard:true });
      m.on('click', function(){ var a = document.querySelector('.fil-recit[data-i="'+i+'"]'); if(a) a.scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block:'center' }); });
      m.addTo(carteFil); marqueursFil.push(m);
    });
    filActif = -2;
    setTimeout(function(){ carteFil.invalidateSize(); suivreLecture(); }, 60);
  }
  function vueEnsemble(){
    var pts = recits.filter(function(r){ return typeof r.lat === 'number'; }).map(function(r){ return [r.lat, r.lng]; });
    if(pts.length > 1) carteFil.fitBounds(pts, { padding:[30,30], animate:!reduit }); else carteFil.setView([46.55, 6.85], 8);
  }
  function suivreLecture(){
    if(mode !== 'fil' || $('fil').hidden || !carteFil) return;
    var etroit = window.innerWidth < 820;
    var ligne = etroit ? ($('carteFil').getBoundingClientRect().bottom + 90) : window.innerHeight * 0.45;
    var choisi = -1;
    Array.prototype.forEach.call(document.querySelectorAll('.fil-recit[data-i]'), function(a){ if(a.getBoundingClientRect().top <= ligne) choisi = +a.dataset.i; });
    if(choisi === filActif) return;
    filActif = choisi;
    Array.prototype.forEach.call(document.querySelectorAll('.fil-recit[data-i]'), function(a){ a.classList.toggle('actif', +a.dataset.i === choisi); });
    marqueursFil.forEach(function(m, k){ if(m) m.setIcon(epingle(recits[k], k === choisi)); });
    if(choisi < 0) vueEnsemble(); else aller(carteFil, recits[choisi], 10);
  }
  var attente = false;
  window.addEventListener('scroll', function(){ if(attente) return; attente = true; requestAnimationFrame(function(){ attente = false; suivreLecture(); }); }, { passive:true });
  function mesurer(){
    var nav = document.querySelector('body > nav'), h = nav ? nav.getBoundingClientRect().height : 60;
    document.documentElement.style.setProperty('--haut-nav', Math.round(h) + 'px');
    var etroit = window.innerWidth < 820;
    var hf = etroit ? Math.round(window.innerHeight * 0.36) : Math.min(680, Math.round(window.innerHeight - h - 40));
    document.documentElement.style.setProperty('--haut-fil', Math.max(180, hf) + 'px');
  }
  window.addEventListener('resize', function(){ mesurer(); if(carteFil && mode === 'fil') carteFil.invalidateSize(); });

  // ------------------------------------------------------------------ partage
  function dire(el, texte, lien){
    el.textContent = texte;
    if(lien){ el.appendChild(document.createTextNode(' ')); var a = document.createElement('a'); a.href = lien; a.textContent = lien; el.appendChild(a); }
  }
  function partager(r, retour){
    var url = adresse(r);
    var donnees = r ? { title: vue(r).titre + ' · BeeMyBlood', text: vue(r).titre + ' (' + r.prenom + ', ' + T(r.commune) + ')', url:url } : { title: T('Témoignages') + ' · BeeMyBlood', text: T('Donner du sang, en recevoir, en attendre. La Suisse romande témoigne.'), url:url };
    if(navigator.share){
      navigator.share(donnees).catch(function(e){ if(!e || e.name !== 'AbortError') copier(url, retour); });
      return;
    }
    copier(url, retour);
  }
  function copier(url, retour){
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(function(){ dire(retour, 'Lien copié. Vous pouvez le coller dans un message.'); }, function(){ dire(retour, 'Adresse à copier', url); });
    } else dire(retour, 'Adresse à copier', url);
  }

  var dlgOrigine = null, dlgFichiers = null, dlgRecit = null;
  function ouvrirImage(r, bouton){
    var dlg = $('dlgImage');
    if(!window.BeeRecitImage || !dlg.showModal) return;
    dlgOrigine = bouton; dlgRecit = r; dlgFichiers = null;
    $('imgCarre').removeAttribute('src'); $('imgVertical').removeAttribute('src');
    $('partagerImage').hidden = true;
    dlg.showModal();
    var photo = (version && r.photo && r.photo_partage === true) ? photoUrl(r) : '';
    var donnees = { titre:vue(r).titre, texte:vue(r).texte, qui:qui(r), commune:r.commune, teinte:r.teinte, fictif:!!r.fictif };
    BeeRecitImage.produire(donnees, photo).then(function(res){
      var nom = 'recit-' + String(r.titre).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0, 40);
      [['carre', 'imgCarre', 'dlCarre', 'Aperçu de l’image carrée'], ['vertical', 'imgVertical', 'dlVertical', 'Aperçu de l’image verticale']].forEach(function(f){
        var url = res[f[0]].toDataURL('image/png');
        $(f[1]).src = url; $(f[1]).alt = f[3]; $(f[2]).href = url; $(f[2]).setAttribute('download', nom + '-' + f[0] + '.png');
      });
      var blobs = ['carre','vertical'].map(function(k){ return new Promise(function(ok){ res[k].toBlob(ok, 'image/png'); }); });
      Promise.all(blobs).then(function(b){
        dlgFichiers = b.filter(Boolean).map(function(x, k){ return new File([x], nom + (k ? '-vertical' : '-carre') + '.png', { type:'image/png' }); });
        if(navigator.canShare && dlgFichiers.length && navigator.canShare({ files:[dlgFichiers[0]] })) $('partagerImage').hidden = false;
      });
    });
  }
  $('partagerImage').addEventListener('click', function(){
    if(!dlgFichiers || !navigator.share) return;
    navigator.share({ files:[dlgFichiers[0]], title:dlgRecit.titre, text:adresse(dlgRecit) }).catch(function(){});
  });
  $('fermerDlg').addEventListener('click', function(){ $('dlgImage').close(); });
  $('dlgImage').addEventListener('close', function(){ if(dlgOrigine && document.contains(dlgOrigine)) dlgOrigine.focus(); });

  // ------------------------------------------------------------------ événements de lecture
  $('prec').addEventListener('click', function(){ choisir(courant-1, false, true); });
  $('suiv').addEventListener('click', function(){ choisir(courant+1, false, true); });
  $('galerie').addEventListener('click', function(e){ var b = e.target.closest('.vignette'); if(b) choisir(+b.dataset.i, true, true); });
  $('voirEx').addEventListener('click', function(){ exemples = true; courant = 0; filtre = ''; afficher(); });
  $('quitterEx').addEventListener('click', function(){ exemples = false; courant = 0; filtre = ''; if(/^ex\d$/.test(demande) && history.replaceState){ demande = ''; history.replaceState(null, '', adresse(null)); } afficher(); });
  $('filtres').addEventListener('click', function(e){ var b = e.target.closest('[data-filtre]'); if(!b) return; filtre = b.dataset.filtre; courant = 0; afficher(); var n = document.querySelector('[data-filtre="'+filtre+'"]'); if(n) n.focus(); });
  Array.prototype.forEach.call(document.querySelectorAll('[data-mode]'), function(b){ b.addEventListener('click', function(){ if(mode === b.dataset.mode) return; mode = b.dataset.mode; afficher(); b.focus(); }); });
  $('rPartager').addEventListener('click', function(){ partager(recits[courant], $('rRetour')); });
  $('rImage').addEventListener('click', function(){ ouvrirImage(recits[courant], this); });
  $('filListe').addEventListener('click', function(e){
    var b = e.target.closest('[data-partager],[data-image]'); if(!b) return;
    var i = +(b.dataset.partager || b.dataset.image), r = recits[i];
    if(b.dataset.partager !== undefined) partager(r, b.closest('.recit-corps').querySelector('.recit-retour')); else ouvrirImage(r, b);
  });
  $('partagerPage').addEventListener('click', function(){ partager(null, $('videRetour')); });
  document.addEventListener('keydown', function(e){
    if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || !recits.length || mode !== 'carte' || $('dlgImage').open || e.target.closest('#proposer')) return;
    if(e.key==='ArrowRight') choisir(courant+1, false, true); if(e.key==='ArrowLeft') choisir(courant-1, false, true);
  });

  // Témoignages publiés, puis fiche demandée dans l'adresse
  function charger(){
    var fin = function(){
      if(demande){
        var i = -1; tous().forEach(function(r, k){ if(String(r.id) === demande) i = k; });
        afficher();
        if(i >= 0){ choisir(i, false, false); setTimeout(function(){ $('scene').scrollIntoView({ behavior:'auto', block:'start' }); }, 120); }
      } else afficher();
    };
    if(!sb){ fin(); return; }
    sb.rpc('recits_publies').then(function(r){ reels = (!r.error && Array.isArray(r.data)) ? r.data : []; fin(); }, fin);
    sb.rpc('recits_participation').then(function(r){ version = !r.error && !!r.data; majPhoto(); }, function(){});
  }

  window.addEventListener('bmb-lang', function(){ if(tous().length){ filtres(tous()); afficher(); } majBoutons(); });
  // « Lire l'original » / « Lire la traduction » : bascule pour toute la page
  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('.lien-trad'); if(!b) return;
    vueOriginale = b.dataset.original === '1';
    if(tous().length) afficher();
  });

  // ------------------------------------------------------------------ dépôt en étapes
  var ETAPES = 6, etape = 0, fichier = null, apercuUrl = '', ecriture = 'guide', reponses = {};
  var CLE = 'bmb-recit-brouillon';
  var ERREURS = { courriel_invalide:'Vérifiez votre adresse de courriel.', prenom_manquant:'Indiquez un prénom ou un pseudonyme.', titre_manquant:'Donnez un titre à votre témoignage.', texte_trop_court:'Votre témoignage demande au moins quelques phrases.', accord_manquant:'Cochez l’accord de publication.', accord_photo_manquant:'Confirmez l’accord des personnes visibles sur la photo.', trop_de_propositions:'Trois de vos témoignages attendent déjà leur relecture.',
    role_manquant:'Choisissez votre lien avec le don du sang.', commune_manquante:'Choisissez une commune.', photo_lecture:'Cette image ne peut pas être lue. Essayez une autre photo.' };

  $('fCommune').innerHTML = '<option value="">Choisir une commune</option>' + LIEUX.map(function(l){ return '<option value="'+esc(l[0])+'">'+esc(l[0])+'</option>'; }).join('') + '<option value="autre">Autre lieu de Suisse romande</option>';
  function compter(){ $('compte').textContent = $('fTexte').value.length + ' / 1200'; }
  $('fTexte').addEventListener('input', compter);
  if(window.matchMedia && window.matchMedia('(pointer: coarse)').matches) $('btnCamera').hidden = false;
  $('btnCamera').addEventListener('click', function(){ $('fCamera').click(); });
  $('btnFichier').addEventListener('click', function(){ $('fPhoto').click(); });

  function role(){ var c = document.querySelector('input[name="role"]:checked'); return c ? c.value : ''; }
  function message(texte, type, champ){
    var m = $('message'); m.className = 'message ' + (type || ''); m.textContent = texte || '';
    Array.prototype.forEach.call(document.querySelectorAll('[aria-invalid]'), function(e){ e.removeAttribute('aria-invalid'); });
    if(champ){ champ.setAttribute('aria-invalid', 'true'); champ.focus(); }
  }

  // Photo : aperçu local ; la réduction et le retrait des métadonnées se font à l'envoi
  function prendrePhoto(f){
    if(!f) return;
    var url = URL.createObjectURL(f), img = $('photoImg');
    img.onload = function(){ fichier = f; if(apercuUrl) URL.revokeObjectURL(apercuUrl); apercuUrl = url; majPhoto(); };
    img.onerror = function(){ URL.revokeObjectURL(url); message(ERREURS.photo_lecture, 'err'); };
    img.src = url;
  }
  $('fPhoto').addEventListener('change', function(){ prendrePhoto(this.files[0]); this.value = ''; });
  $('fCamera').addEventListener('change', function(){ prendrePhoto(this.files[0]); this.value = ''; });
  $('retirerPhoto').addEventListener('click', function(){ fichier = null; if(apercuUrl) URL.revokeObjectURL(apercuUrl); apercuUrl = ''; $('photoImg').removeAttribute('src'); $('fAccordPhoto').checked = false; $('fAccordPartage').checked = false; majPhoto(); $('btnFichier').focus(); });
  $('fAlt').addEventListener('input', function(){ $('photoImg').alt = this.value; });
  function majPhoto(){
    var a = !!fichier;
    $('photoApercu').hidden = !a; $('champAlt').hidden = !a; $('cocheP').hidden = !a; $('cochePartage').hidden = !(a && version);
    $('photoImg').alt = $('fAlt').value;
    majBoutons();
  }

  // Mode guidé : questions selon le lien choisi, assemblées en un témoignage que la personne relit
  function preparerGuide(){
    var r = role() || 'receveur', q = QUESTIONS[r];
    $('questions').innerHTML = q.map(function(t, i){
      return '<div class="question"><label for="q'+i+'">'+esc(t)+'</label><textarea id="q'+i+'" data-q="'+i+'" maxlength="600">'+esc((reponses[r]||[])[i] || '')+'</textarea></div>';
    }).join('');
    $('debutsListe').innerHTML = DEBUTS.map(function(d){ return '<button class="debut" type="button">'+esc(d + (/,$/.test(d) ? ' …' : '…'))+'</button>'; }).join('');
    majEcriture();
  }
  function majEcriture(){
    Array.prototype.forEach.call(document.querySelectorAll('[data-ecriture]'), function(b){ b.setAttribute('aria-pressed', String(b.dataset.ecriture === ecriture)); });
    $('guide').hidden = ecriture !== 'guide'; $('debuts').hidden = ecriture !== 'libre';
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-ecriture]'), function(b){ b.addEventListener('click', function(){ ecriture = b.dataset.ecriture; majEcriture(); sauver(); }); });
  $('questions').addEventListener('input', function(e){ var t = e.target; if(!t.dataset || t.dataset.q === undefined) return; var r = role() || 'receveur'; reponses[r] = reponses[r] || []; reponses[r][+t.dataset.q] = t.value; });
  function assemblage(){ var r = role() || 'receveur'; return (reponses[r] || []).map(function(x){ return String(x||'').trim(); }).filter(Boolean).join('\n\n'); }
  $('assembler').addEventListener('click', function(){
    var t = assemblage();
    if(!t){ message('Répondez au moins à une question.', 'err', document.querySelector('#questions textarea')); return; }
    var zone = $('fTexte');
    if(zone.value.trim() && zone.value.trim() !== t && !window.confirm('Remplacer le texte déjà écrit par vos réponses?')) return;
    zone.value = t.slice(0, 1200); compter(); message(''); sauver(); zone.focus();
  });
  $('debutsListe').addEventListener('click', function(e){
    var b = e.target.closest('.debut'); if(!b) return;
    var z = $('fTexte'), d = b.textContent.replace(/\s?…$/, '') + ' ';
    z.value = (z.value && !/\s$/.test(z.value) ? z.value + '\n\n' : z.value) + d; compter(); z.focus(); z.setSelectionRange(z.value.length, z.value.length); sauver();
  });

  // Aperçu de ce qui sera public
  function apercu(){
    var r = { prenom:$('fPrenom').value.trim(), role:role(), commune:communeChoisie(), titre:$('fTitre').value.trim(), texte:$('fTexte').value.trim() };
    var h = (fichier && apercuUrl ? '<img src="'+apercuUrl+'" alt="'+esc($('fAlt').value)+'">' : '') +
      '<div class="recit-corps"><div class="recit-lieu">'+esc(r.commune)+'</div><p class="apercu-h">'+esc(r.titre)+'</p><p class="recit-texte">'+esc(r.texte)+'</p><p class="recit-qui">'+esc(qui(r))+'</p></div>';
    $('apercu').innerHTML = h;
  }
  function communeChoisie(){ var v = $('fCommune').value; return v && v !== 'autre' ? v : 'Suisse romande'; }

  function majBoutons(){
    var b = $('envoyer');
    if(b.disabled) return;
    b.textContent = (etape === 0 ? 'Commencer' : etape === ETAPES ? 'Envoyer mon témoignage' : (etape === 5 && !fichier ? 'Continuer sans photo' : 'Continuer'));
  }
  function allerEtape(n, focus){
    etape = n;
    Array.prototype.forEach.call(document.querySelectorAll('.etape'), function(e){ e.hidden = +e.dataset.etape !== n; });
    var p = n >= 1 && n <= ETAPES;
    $('progression').hidden = !p;
    if(p){ $('etapeTexte').textContent = 'Étape ' + n + ' sur ' + ETAPES; $('barre').style.width = Math.round(n / ETAPES * 100) + '%'; }
    $('retour').hidden = !p; $('actions').hidden = n > ETAPES;
    if(n === 4) preparerGuide();
    if(n === ETAPES) apercu();
    message('');
    majBoutons();
    if(focus){
      var h = document.querySelector('.etape[data-etape="'+n+'"] h3');
      var haut = $('proposer').getBoundingClientRect().top;
      if(haut < 0 || haut > window.innerHeight * 0.6) $('proposer').scrollIntoView({ behavior:'auto', block:'start' });
      if(h) h.focus({ preventScroll:true });
    }
    if(n >= 1 && n <= ETAPES) sauver();
  }

  function valider(n){
    if(n === 1 && !role()) return message(ERREURS.role_manquant, 'err', document.querySelector('input[name="role"]')), false;
    if(n === 2 && !$('fCommune').value) return message(ERREURS.commune_manquante, 'err', $('fCommune')), false;
    if(n === 3 && $('fPrenom').value.trim().length < 2) return message(ERREURS.prenom_manquant, 'err', $('fPrenom')), false;
    if(n === 4){
      if(!$('fTexte').value.trim() && assemblage()){ $('fTexte').value = assemblage().slice(0, 1200); compter(); }
      if($('fTexte').value.trim().length < 40) return message(ERREURS.texte_trop_court, 'err', $('fTexte')), false;
      if($('fTitre').value.trim().length < 3) return message(ERREURS.titre_manquant, 'err', $('fTitre')), false;
    }
    if(n === 5 && fichier && !$('fAccordPhoto').checked) return message(ERREURS.accord_photo_manquant, 'err', $('fAccordPhoto')), false;
    if(n === 6){
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test($('fCourriel').value.trim())) return message(ERREURS.courriel_invalide, 'err', $('fCourriel')), false;
      if(!$('fAccord').checked) return message(ERREURS.accord_manquant, 'err', $('fAccord')), false;
    }
    return true;
  }

  $('retour').addEventListener('click', function(){ allerEtape(Math.max(0, etape - 1), true); });
  $('formulaire').addEventListener('submit', function(e){
    e.preventDefault();
    if(etape < ETAPES){ if(valider(etape)) allerEtape(etape + 1, true); return; }
    if(!valider(ETAPES)) return;
    envoyer();
  });

  // Brouillon : gardé dans ce navigateur seulement (ni courriel ni photo)
  function lireBrouillon(){ try { return JSON.parse(localStorage.getItem(CLE) || 'null'); } catch(e){ return null; } }
  function sauver(){
    var b = { role:role(), commune:$('fCommune').value, prenom:$('fPrenom').value, titre:$('fTitre').value, texte:$('fTexte').value, alt:$('fAlt').value, ecriture:ecriture, reponses:reponses, etape:Math.min(etape, 5), maj:Date.now() };
    var plein = b.role || b.prenom || b.titre || b.texte || Object.keys(reponses).length;
    try { if(plein) localStorage.setItem(CLE, JSON.stringify(b)); } catch(e){}
  }
  function effacerBrouillon(){ try { localStorage.removeItem(CLE); } catch(e){} }
  var minuterie = null;
  $('formulaire').addEventListener('input', function(e){ if(e.target.id === 'fCourriel' || e.target.type === 'file') return; clearTimeout(minuterie); minuterie = setTimeout(sauver, 400); });
  $('formulaire').addEventListener('change', function(e){ if(e.target.name === 'role') sauver(); });
  function proposerBrouillon(){
    var b = lireBrouillon();
    if(!b || !(b.role || b.prenom || b.titre || b.texte)) { $('brouillon').hidden = true; return; }
    var d = new Date(b.maj || Date.now());
    $('brouillonTexte').textContent = 'Un brouillon commencé le ' + d.toLocaleDateString(window.bmbLocale || 'fr-CH', { day:'numeric', month:'long' }) + ' est gardé sur cet appareil.';
    $('brouillon').hidden = false;
  }
  $('reprendre').addEventListener('click', function(){
    var b = lireBrouillon(); if(!b) return;
    Array.prototype.forEach.call(document.querySelectorAll('input[name="role"]'), function(x){ x.checked = x.value === b.role; });
    $('fCommune').value = b.commune || ''; $('fPrenom').value = b.prenom || ''; $('fTitre').value = b.titre || ''; $('fTexte').value = b.texte || ''; $('fAlt').value = b.alt || '';
    ecriture = b.ecriture === 'libre' ? 'libre' : 'guide'; reponses = b.reponses || {}; compter();
    $('brouillon').hidden = true;
    allerEtape(Math.max(1, Math.min(5, b.etape || 1)), true);
  });
  $('effacer').addEventListener('click', function(){ effacerBrouillon(); $('brouillon').hidden = true; $('envoyer').focus(); });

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

  function envoyer(){
    var p = { langue:(window.bmbLangue || 'fr'), prenom:$('fPrenom').value.trim(), role:role(), commune:communeChoisie(), courriel:$('fCourriel').value.trim(), titre:$('fTitre').value.trim(), texte:$('fTexte').value.trim(), photo_alt:fichier ? $('fAlt').value.trim() : '', accord_publication:$('fAccord').checked, accord_photo:!!fichier && $('fAccordPhoto').checked, accord_photo_partage:!!fichier && version && $('fAccordPartage').checked };
    var lieu = LIEUX.filter(function(l){ return l[0]===p.commune; })[0]; if(lieu){ p.lat = lieu[1]; p.lng = lieu[2]; }
    if(!sb) return message('Le dépôt est momentanément indisponible. Écrivez à contact@beemyblood.ch.', 'err');
    var bouton = $('envoyer'); bouton.disabled = true; bouton.textContent = 'Envoi…';
    var suite = Promise.resolve();
    if(fichier){
      suite = reduire(fichier).then(function(blob){
        var chemin = 'propositions/' + uuid() + '.jpg';
        return sb.storage.from('recits').upload(chemin, blob, { contentType:'image/jpeg', upsert:false }).then(function(r){ if(r.error) throw new Error('photo'); p.photo = chemin; });
      });
    }
    suite.then(function(){ return sb.rpc('recit_proposer', { p:p }); }).then(function(r){
      if(r.error) throw r.error;
      effacerBrouillon();
      $('formulaire').reset(); reponses = {}; fichier = null; if(apercuUrl) URL.revokeObjectURL(apercuUrl); apercuUrl = ''; compter(); majPhoto();
      bouton.disabled = false;
      allerEtape(ETAPES + 1, true);
    }).catch(function(err){
      var code = (err && err.message) || '';
      bouton.disabled = false; majBoutons();
      message(ERREURS[code] || (code === 'photo' ? 'La photo n’a pas pu être envoyée. Essayez une autre image ou envoyez le témoignage seul.' : 'Le dépôt est momentanément indisponible. Écrivez à contact@beemyblood.ch.'), 'err');
    });
  }
  $('merciPartager').addEventListener('click', function(){ partager(null, $('merciRetour')); });
  $('autreRecit').addEventListener('click', function(){ $('merciRetour').textContent = ''; allerEtape(1, true); });

  // Arrivée par l'adresse de dépôt (recits/?proposer) ou par un lien « Proposer un témoignage »
  function versDepot(){
    if(etape > ETAPES) allerEtape(0, false);
    $('proposer').scrollIntoView({ behavior:'auto', block:'start' });
    $('proposerTitre').focus({ preventScroll:true });
  }
  Array.prototype.forEach.call(document.querySelectorAll('a[href="#proposer"]'), function(a){
    a.addEventListener('click', function(e){ e.preventDefault(); var m = a.closest('details'); if(m) m.open = false; versDepot(); if(history.replaceState) history.replaceState(null, '', location.pathname + location.search + '#proposer'); });
  });

  mesurer();
  allerEtape(0, false);
  proposerBrouillon();
  charger();
  // Arrivée directe sur le dépôt : la carte et la galerie se chargent ensuite et repoussent le formulaire,
  // on y revient donc deux fois, sauf si la personne a déjà fait défiler la page elle-même.
  if(PARAMS.has('proposer') || location.hash === '#proposer'){
    var aBouge = false;
    ['wheel', 'touchmove', 'keydown', 'mousedown'].forEach(function(ev){ window.addEventListener(ev, function(){ aBouge = true; }, { passive:true, once:true }); });
    [150, 900, 2200].forEach(function(t){ setTimeout(function(){ if(!aBouge) versDepot(); }, t); });
  }
})();
