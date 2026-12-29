/* La chaîne transfusionnelle étape par étape. Les nombres viennent du Référentiel (referentiel/resume.json, écrit par outils-veille/resumer_referentiel.py) :
   fiches par étape et par verdict, et une fiche d'exemple. Les outils de BeeMyBlood et leur état sont tenus ici, à la main. */
(function(){
  var ruche = document.getElementById('ruche'), fiche = document.getElementById('etapeFiche'); if(!ruche || !fiche) return;
  var CLASSES = ['c-efficace','c-probable','c-mitige','c-sans','c-peu'];
  var ETATS = { ligne:'En ligne', test:'Test sur invitation', proto:'Prototype' };
  var OUTILS = {
    'Recrutement': [['Témoignages','recits/','ligne'],['Test d’éligibilité','donor/pages/eligibilite.html','ligne'],['Chiffres clés','chiffres/','ligne']],
    'Fidélisation des donneurs': [['Espace donneur·se','donor/','test']],
    'Sécurité des donneurs': [['Test d’éligibilité','donor/pages/eligibilite.html','ligne'],['Espace donneur·se','donor/','test']],
    'Collecte': [['Carte des collectes','collectes/','ligne'],['Audit d’une commune','audits/','ligne'],['Entraide','annonces/','ligne']],
    'Stocks et logistique': [['Baromètre des stocks','#contenu','ligne'],['Jumeau numérique','pro/','proto']],
    'Compatibilité': [['Espace receveur·se','receiver/','test'],['Recherche de produits sanguins','pro/','proto']],
    'Usage clinique': [['Référentiel','referentiel/?maillon=Usage%20clinique','ligne']],
    'Vigilance et qualité': [['Guide de préparation au règlement SoHO','pro/soho/','ligne'],['Journal d’audit','pro/','proto']],
    'Outils numériques': [['Maturité numérique de votre établissement','pro/maturite/','ligne']]
  };
  var data = null, courant = -1; // aucune étape ouverte au départ : la page reste courte
  function T(t){ return (window.bmbT || String)(t); }
  function esc(t){ return String(t).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
  function somme(a){ return a.reduce(function(x, y){ return x + y; }, 0); }
  function ouvrir(i, garder){
    // un second clic sur la même étape referme la fiche
    if(i === courant && !garder){ courant = -1; fiche.hidden = true; fiche.innerHTML = ''; [].forEach.call(ruche.children, function(b){ b.setAttribute('aria-pressed', 'false'); }); return; }
    courant = i;
    var e = data.etapes[i], n = somme(e.v), l = window.bmbLangue || 'fr';
    [].forEach.call(ruche.children, function(b, k){ b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    var pile = '', cles = '';
    e.v.forEach(function(x, k){
      if(x) pile += '<i class="' + CLASSES[k] + '" style="flex:' + x + '"></i>';
      cles += '<li><i class="' + CLASSES[k] + '"></i><span>' + esc(T(data.verdicts[k])) + '</span><b>' + x + '</b></li>';
    });
    var outils = (OUTILS[e.nom] || []).map(function(o){
      return '<li><a href="' + esc(o[1]) + '"><span>' + esc(T(o[0])) + '</span><span class="ef-etat ' + o[2] + '">' + esc(T(ETATS[o[2]])) + '</span></a></li>';
    }).join('');
    var ex = e.exemple || {}, texte = (ex.en_clair || {})[l] || (ex.en_clair || {}).fr || '', titreEx = (ex.titres || {})[l] || ex.titre || '';
    // la phrase de conclusion (champ « cle » de la fiche, repris par le résumé) ressort en gras et en italique ; si la traduction ne se découpe pas comme le français, rien n'est mis en évidence
    var phrases = texte.trim().split(/(?<=[.!?])\s+/), fr = ((ex.en_clair || {}).fr || '').trim().split(/(?<=[.!?])\s+/), cle = (phrases.length === fr.length) ? (ex.cle || 0) : -1;
    var corpsEx = phrases.map(function(ph, k){ return k === cle ? '<strong class="ef-cle">' + esc(ph) + '</strong>' : esc(ph); }).join(' ');
    fiche.innerHTML = '<h3>' + esc(T(e.nom)) + '</h3>'
      + '<div><h4>' + esc(T('Verdict des études')) + '</h4><p class="ef-phrase">' + esc(T('Le Référentiel compte ' + n + ' fiches pour cette étape.')) + '</p>'
      + '<div class="ef-pile" aria-hidden="true">' + pile + '</div><ul class="ef-cles">' + cles + '</ul>'
      + (texte ? '<div class="ef-exemple"><em>' + esc(T('Exemple de fiche')) + '</em>' + (titreEx ? '<b class="ef-ex-titre">' + esc(titreEx) + '</b>' : '') + corpsEx + '<br><span class="ef-verdict">' + esc(T(ex.verdict)) + '</span></div>' : '')
      + '<a class="ef-lien" href="referentiel/?maillon=' + encodeURIComponent(e.nom) + '">' + esc(T('Voir les ' + n + ' fiches →')) + '</a></div>'
      + '<div><h4>' + esc(T('Outils de BeeMyBlood qui soutiennent cette étape')) + '</h4><ul class="ef-outils">' + outils + '</ul>'
      + '<ul class="ef-legende">' + [['ligne','ouvert à tous'],['test','accès sur demande'],['proto','données fictives']].map(function(x){ return '<li><span class="ef-etat ' + x[0] + '">' + esc(T(ETATS[x[0]])) + '</span><span>' + esc(T(x[1])) + '</span></li>'; }).join('') + '</ul></div>';
    fiche.hidden = false;
  }
  function dessiner(){
    ruche.innerHTML = data.etapes.map(function(e, i){
      return '<button type="button" class="alveole" data-i="' + i + '" aria-pressed="false"><span class="hexa"><b>' + somme(e.v) + '<small>' + esc(T('fiches')) + '</small></b></span><span class="nom">' + esc(T(e.nom)) + '</span></button>';
    }).join('');
    if(courant >= 0) ouvrir(courant, true);
  }
  ruche.addEventListener('click', function(e){ var b = e.target.closest('.alveole'); if(b) ouvrir(+b.dataset.i); });
  window.addEventListener('bmb-lang', function(){ if(data) dessiner(); });
  fetch('referentiel/resume.json?v=20261229a').then(function(r){ return r.ok ? r.json() : null; }).then(function(d){
    if(!d || !d.etapes || !d.etapes.length) return;
    data = d; dessiner();
  }).catch(function(){});
})();
