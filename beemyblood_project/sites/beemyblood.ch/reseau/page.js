(function(){
  'use strict';
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); }
  function plat(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''); }
  var CATEGORIES = ['Services de transfusion','Autorités et régulateurs','Hôpitaux','Sociétés professionnelles','Organisations de patients','Bénévolat et société civile','Applications pour les donneurs','Formation','Collectivités et services publics','Sport et événements','Fournisseurs et industrie','Partenaires privés','Organismes internationaux'];
  var PAYS = { FRA:'France', ITA:'Italie Italia Italy', DEU:'Allemagne Deutschland Germany', AUT:'Autriche Österreich Austria', LIE:'Liechtenstein' };
  var PAS = (window.matchMedia && window.matchMedia('(max-width: 640px)').matches) ? 15 : 60; // éléments affichés à la fois
  var acteurs = [], categorie = '', verifie = '', roles = {}, limite = PAS;

  function dessiner(){
    var q = plat($('recherche').value.trim()), c = $('canton').value.split(' ').filter(Boolean);
    var base = acteurs.filter(function(a){
      if(c.length && !a.portee.some(function(p){ return c.indexOf(p) >= 0; })) return false;
      return !q || plat(a.nom + ' ' + a.role + ' ' + (roles[a.nom] || '') + ' ' + a.categorie + ' ' + a.portee.map(function(p){ return PAYS[p] || ''; }).join(' ')).indexOf(q) >= 0;
    });
    var rows = base.filter(function(a){ return !categorie || a.categorie === categorie; });
    Array.prototype.forEach.call(document.querySelectorAll('.filtre'), function(b){
      var m = b.dataset.m || '', n = m ? base.filter(function(a){ return a.categorie === m; }).length : base.length;
      b.setAttribute('aria-pressed', m === categorie ? 'true' : 'false');
      var petit = b.querySelector('small'); if(petit) petit.textContent = n;
      b.style.opacity = n ? '' : '.45';
    });
    $('compte').textContent = rows.length ? rows.length + (rows.length > 1 ? ' organisations' : ' organisation') : 'Aucune organisation pour cette recherche.';
    $('plus').hidden = rows.length <= limite;
    $('liste').innerHTML = rows.slice(0, limite).map(function(a){
      return '<article class="fiche lien-carte"><div class="fiche-tete"><span class="maillon">' + esc(a.categorie) + '</span>'
        + a.portee.map(function(p){ return '<span class="portee" data-no-i18n>' + esc(p) + '</span>'; }).join('')
        + (/possible/i.test(a.role) ? '<span class="relais">Relais possible</span>' : '') + '</div>'
        + '<h2 data-no-i18n><a href="' + esc(a.url) + '" target="_blank" rel="noopener">' + esc(a.nom) + '</a></h2>'
        + '<p class="role" data-no-i18n>' + esc(roles[a.nom] || a.role) + '</p></article>';
    }).join('');
  }
  function filtres(){
    var html = '<button class="filtre" type="button" data-m="">Toutes <small>' + acteurs.length + '</small></button>';
    CATEGORIES.forEach(function(m){ var n = acteurs.filter(function(a){ return a.categorie === m; }).length; if(n) html += '<button class="filtre" type="button" data-m="' + esc(m) + '">' + esc(m) + ' <small>' + n + '</small></button>'; });
    $('filtres').innerHTML = html;
  }
  function dater(){
    var j = verifie ? new Date(verifie + 'T12:00:00') : null;
    $('dateVerif').textContent = (j && !isNaN(j)) ? j.toLocaleDateString(window.bmbLocale || 'fr-CH', { day:'numeric', month:'long', year:'numeric' }) : '';
  }
  $('filtres').addEventListener('click', function(e){ var b = e.target.closest('.filtre'); if(!b) return; categorie = b.dataset.m || ''; limite = PAS; dessiner(); });
  $('recherche').addEventListener('input', function(){ limite = PAS; dessiner(); });
  $('canton').addEventListener('change', function(){ limite = PAS; dessiner(); });
  $('plus').addEventListener('click', function(){
    var premier = limite; limite += PAS; dessiner();
    var suite = $('liste').children[premier]; var lien = suite && suite.querySelector('a'); if(lien) lien.focus();
  });
  function traduire(){
    var l = window.bmbLangue || 'fr';
    if(l === 'fr'){ roles = {}; dater(); dessiner(); return; }
    fetch('acteurs.' + l + '.json?v=20261231a').then(function(r){ return r.ok ? r.json() : null; }).then(function(d){ roles = (d && d.roles) || {}; dater(); dessiner(); }).catch(function(){ roles = {}; dater(); dessiner(); });
  }
  window.addEventListener('bmb-lang', traduire);
  fetch('acteurs.json?v=20270101a').then(function(r){ return r.json(); }).then(function(d){
    var ROMANDIE = ['GE','VD','VS','FR','NE','JU','BE'], VOISINS = ['FRA','ITA','DEU','AUT','LIE'];
    function rang(a){
      if(a.portee.some(function(p){ return ROMANDIE.indexOf(p) >= 0; })) return 0;
      if(a.portee.indexOf('CH') >= 0) return 1;
      if(a.portee.indexOf('INT') >= 0) return 4 + VOISINS.length;
      var v = VOISINS.indexOf(a.portee[0]);
      return v >= 0 ? 3 + v : 2;
    }
    acteurs = (d.acteurs || []).slice().sort(function(x, y){ return CATEGORIES.indexOf(x.categorie) - CATEGORIES.indexOf(y.categorie) || rang(x) - rang(y) || x.nom.localeCompare(y.nom, 'fr'); });
    verifie = d.verifie_le || '';
    try{ var q0 = new URLSearchParams(location.search).get('q'); if(q0) $('recherche').value = q0.slice(0, 120); }catch(e){}
    filtres(); traduire();
  }).catch(function(){ $('compte').textContent = 'Le répertoire n’a pas pu se charger. Rechargez la page.'; });
})();
