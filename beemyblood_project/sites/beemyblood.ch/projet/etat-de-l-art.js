/* L'état de l'art : faits vérifiés dans des sources publiques (projet/etat-de-l-art.json, écrit par outils-veille/publier_etat_de_l_art.py).
   Les faits sont rédigés en français et traduits dans f.t quand la traduction est à jour ; les libellés suivent la langue de la page. */
(function(){
  var ruche = document.getElementById('eaRuche'), zone = document.getElementById('eaFaits'), titre = document.getElementById('eaTitre');
  if(!ruche || !zone) return;
  // Outils de BeeMyBlood : nom, adresse, état (ligne, test, proto)
  var OUTILS = {
    chiffres:['Chiffres clés','../chiffres/','ligne'], collectes:['Carte des collectes','../collectes/','ligne'], stocks:['Baromètre des stocks','../','ligne'],
    eligibilite:['Test d’éligibilité','../donor/pages/eligibilite.html','ligne'], maturite:['Maturité numérique de votre établissement','../pro/maturite/','ligne'],
    soho:['Guide de préparation au règlement SoHO','../pro/soho/','ligne'], receveur:['Espace receveur·se','../receiver/','test'],
    pro:['Portail professionnel','../pro/','proto'], jumeau:['Jumeau numérique','../pro/','proto'], recherche:['Recherche de produits sanguins','../pro/','proto']
  };
  var ETATS = { ligne:'En ligne', test:'Test sur invitation', proto:'Prototype' };
  var CERT = { 'élevée':['Certitude élevée','elevee'], 'modérée':['Certitude modérée','moderee'], 'faible':['Certitude faible','faible'], 'très faible':['Certitude très faible','faible'] };
  var data = null, courant = -1; // aucune étape ouverte au départ
  // Recherche et filtres : sans étape choisie, les défis trouvés s'affichent toutes étapes confondues, 10 à la fois
  var filtre = { q:'', niveau:'', outil:'' }, PAR_PAGE = 10, montres = PAR_PAGE, minuterie;
  var champQ = document.getElementById('eaQ'), selNiveau = document.getElementById('eaNiveau'), selOutil = document.getElementById('eaOutil'),
      btnEffacer = document.getElementById('eaEffacer'), compte = document.getElementById('eaCompte');
  function T(t){ return (window.bmbT || String)(t); }
  function el(balise, classe, texte){ var x = document.createElement(balise); if(classe) x.className = classe; if(texte != null) x.textContent = texte; return x; }
  // comparaison sans majuscules ni accents
  function norm(s){ s = String(s == null ? '' : s).toLowerCase(); return s.normalize ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : s; }
  // texte du défi dans la langue choisie (f.t, écrit par le générateur), sinon en français
  function traduit(f){ var l = window.bmbLangue || 'fr'; return l !== 'fr' && f.t && f.t[l] ? f.t[l] : null; }
  function actif(){ return !!(filtre.q || filtre.niveau || filtre.outil); }
  function garde(f){
    var outil = OUTILS[f.o];
    if(filtre.niveau && (filtre.niveau === 'terrain' ? f.or !== 'terrain' : (f.or === 'terrain' || f.cert !== filtre.niveau))) return false;
    if(filtre.outil === 'ligne' && !(outil && outil[2] === 'ligne')) return false;
    if(filtre.outil === 'proto' && !(outil && outil[2] !== 'ligne')) return false;
    if(filtre.outil === 'aucun' && outil) return false;
    if(!filtre.q) return true;
    var foin = norm([traduit(f) || f.c, T(f.e), f.s && f.s.t, f.s && f.s.ed, f.sp && f.sp.t, outil ? T(outil[0]) : ''].join(' '));
    return norm(filtre.q).split(/\s+/).every(function(m){ return foin.indexOf(m) >= 0; });
  }
  function carte(f, avecEtape){
    var a = el('article', 'ea-fait'), tr = traduit(f);
    if(avecEtape) a.appendChild(el('p', 'ea-etape', T(f.e)));
    var t = el('p', 'ea-texte', tr || f.c); t.lang = tr ? (window.bmbLangue || 'fr') : 'fr'; a.appendChild(t);
    var p = el('div', 'ea-puces'), c = CERT[f.cert] || [f.cert, 'faible'];
    // défi rapporté par le terrain : une seule pastille, sans niveau de certitude
    if(f.or === 'terrain') p.appendChild(el('span', 'ea-puce terrain', T('Rapporté par le terrain')));
    else {
      p.appendChild(el('span', 'ea-puce', T(f.p === 'ch' ? 'Source suisse' : 'Source internationale')));
      p.appendChild(el('span', 'ea-puce ' + c[1], T(c[0])));
    }
    a.appendChild(p);
    var o = el('p', 'ea-outil'), outil = OUTILS[f.o];
    o.appendChild(el('span', null, T('Outil de BeeMyBlood:')));
    if(outil){ var l = el('a', null, T(outil[0])); l.href = outil[1]; o.appendChild(l); o.appendChild(el('span', 'ea-etat ' + outil[2], T(ETATS[outil[2]]))); }
    else o.appendChild(el('span', null, T('pas encore d’outil')));
    a.appendChild(o);
    var s = el('p', 'ea-source');
    s.appendChild(document.createTextNode(T('Source:') + ' '));
    function lienSource(x){ var l = el('a', null, x.ed + (x.a ? ', ' + x.a : '')); l.href = x.u; l.target = '_blank'; l.rel = 'noopener'; return l; }
    if(f.or === 'terrain'){
      // entretiens sans nom ni lien ; un chiffre éventuel renvoie à sa source publique (f.sp)
      s.appendChild(document.createTextNode(T(f.s.t) + (f.s.a ? ', ' + f.s.a : '') + '.'));
      if(f.sp){ s.appendChild(document.createTextNode(' ' + T('Chiffre:') + ' ')); s.appendChild(lienSource(f.sp)); s.appendChild(document.createTextNode('. ' + f.sp.t)); }
    } else {
      s.appendChild(lienSource(f.s));
      s.appendChild(document.createTextNode('. ' + f.s.t));
    }
    a.appendChild(s);
    return a;
  }
  function afficher(){
    var e = courant >= 0 ? data.etapes[courant] : null, retenus = data.faits.filter(garde), filtrage = actif();
    [].forEach.call(ruche.children, function(b, k){
      var n = retenus.filter(function(f){ return f.e === data.etapes[k]; }).length, nb = b.querySelector('b');
      b.setAttribute('aria-pressed', k === courant ? 'true' : 'false');
      b.classList.toggle('vide', n === 0);
      if(nb && nb.firstChild) nb.firstChild.nodeValue = String(n);
    });
    if(btnEffacer) btnEffacer.hidden = !filtrage;
    if(compte) compte.textContent = filtrage ? T(retenus.length + (retenus.length > 1 ? ' défis sur ' : ' défi sur ') + data.faits.length) : '';
    // pendant une recherche, le compte annonce le résultat ; la liste n'est pas relue à chaque lettre
    zone.setAttribute('aria-live', filtrage ? 'off' : 'polite');
    zone.textContent = '';
    if(!e && !filtrage) return;
    // toutes étapes confondues : dans l'ordre de la chaîne
    var faits = e ? retenus.filter(function(f){ return f.e === e; }) : retenus.slice().sort(function(x, y){ return data.etapes.indexOf(x.e) - data.etapes.indexOf(y.e); });
    zone.appendChild(el('h3', null, T(e || 'Défis trouvés')));
    if(!faits.length){ zone.appendChild(el('p', 'ea-note', T('Aucun défi ne correspond.'))); return; }
    if((window.bmbLangue || 'fr') !== 'fr' && faits.some(function(f){ return !traduit(f); })) zone.appendChild(el('p', 'ea-note', T('Ces défis sont affichés en français.')));
    faits.slice(0, montres).forEach(function(f){ zone.appendChild(carte(f, !e)); });
    if(faits.length > montres){
      var plus = el('button', 'ea-effacer', T('Afficher plus')); plus.type = 'button';
      plus.addEventListener('click', function(){ montres += PAR_PAGE; afficher(); });
      zone.appendChild(plus);
    }
  }
  // un second clic sur la même étape referme la liste
  function montrer(i){ courant = i === courant ? -1 : i; montres = PAR_PAGE; afficher(); }
  function lireFiltres(){
    filtre.q = champQ ? champQ.value.trim() : ''; filtre.niveau = selNiveau ? selNiveau.value : ''; filtre.outil = selOutil ? selOutil.value : '';
    montres = PAR_PAGE; if(data) afficher();
  }
  if(champQ) champQ.addEventListener('input', function(){ clearTimeout(minuterie); minuterie = setTimeout(lireFiltres, 200); });
  [selNiveau, selOutil].forEach(function(x){ if(x) x.addEventListener('change', lireFiltres); });
  if(btnEffacer) btnEffacer.addEventListener('click', function(){
    if(champQ) champQ.value = ''; if(selNiveau) selNiveau.value = ''; if(selOutil) selOutil.value = '';
    lireFiltres(); if(champQ) champQ.focus();
  });
  function dessiner(){
    titre.textContent = T('Notre état des lieux de la problématique compte ' + data.faits.length + ' problèmes non résolus');
    ruche.textContent = '';
    data.etapes.forEach(function(e, i){
      var n = data.faits.filter(function(f){ return f.e === e; }).length;
      var b = el('button', 'alveole'); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
      var h = el('span', 'hexa'), nb = el('b', null, String(n)); nb.appendChild(el('small', null, T('défis'))); h.appendChild(nb);
      b.appendChild(h); b.appendChild(el('span', 'nom', T(e)));
      b.addEventListener('click', function(){ montrer(i); });
      ruche.appendChild(b);
    });
    afficher();
  }
  window.addEventListener('bmb-lang', function(){ if(data) dessiner(); });
  fetch('etat-de-l-art.json?v=20261231a').then(function(r){ return r.ok ? r.json() : null; }).then(function(d){
    if(!d || !d.faits || !d.faits.length){ var s = document.getElementById('etat-de-l-art'); if(s) s.hidden = true; return; }
    data = d; dessiner();
    if(location.hash === '#etat-de-l-art'){ var det = document.querySelector('#etat-de-l-art details'); if(det){ det.open = true; det.scrollIntoView(); } }
  }).catch(function(){ var s = document.getElementById('etat-de-l-art'); if(s) s.hidden = true; });
})();
