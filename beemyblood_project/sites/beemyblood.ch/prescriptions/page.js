(function(){
  'use strict';
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); }
  function T(s){ return window.bmbT ? window.bmbT(s) : s; }
  function plat(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''); }
  function jour(d){
    if(!d) return '';
    var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(d); if(m) d = m[3] + '-' + m[2] + '-' + m[1];
    var j = new Date(d + 'T12:00:00');
    return isNaN(j) ? '' : j.toLocaleDateString(window.bmbLocale || 'fr-CH', { day:'numeric', month:'long', year:'numeric' });
  }
  var PUBLICS = { donneur:'Don de sang', receveur:'Patient·es', pro:'Professionnel·les' };
  var PAS = (window.matchMedia && window.matchMedia('(max-width: 640px)').matches) ? 6 : 10; // sections affichées à la fois
  var c = null, docs = {}, sections = [], pub = '', limite = PAS;

  function source(refs, passage){
    var l = (refs || []).filter(function(k){ return docs[k]; }).map(function(k){
      var d = docs[k];
      return '<span>' + esc(d.titre) + '</span><span data-no-i18n>, n° ' + esc(d.numero) + (d.version ? ', v' + esc(d.version) : '') + ', ' + esc(d.en_vigueur_des.replace(/\//g, '.')) + '</span>';
    });
    if(!l.length) return '<span class="source">Position de BeeMyBlood</span>';
    return '<span class="source">' + l.join(' · ') + (passage ? ' <span data-no-i18n>(' + esc(passage) + ')</span>' : '') + '</span>';
  }

  function dessiner(){
    var q = plat($('recherche').value.trim());
    var rows = sections.filter(function(s){
      if(pub && s.publics.indexOf(pub) < 0) return false;
      return !q || plat(s.titre + ' ' + T(s.titre) + ' ' + s.points.map(function(p){ return p.texte + ' ' + T(p.texte); }).join(' ')).indexOf(q) >= 0;
    });
    Array.prototype.forEach.call(document.querySelectorAll('.filtre'), function(b){ b.setAttribute('aria-pressed', (b.dataset.p || '') === pub ? 'true' : 'false'); });
    $('compte').textContent = rows.length ? (rows.length > 1 ? rows.length + ' sections' : '1 section') : 'Aucune section pour cette recherche.';
    $('liste').innerHTML = rows.slice(0, limite).map(function(s){
      var pts = s.points.filter(function(p){ return !q || plat(p.texte + ' ' + T(p.texte)).indexOf(q) >= 0 || plat(s.titre + ' ' + T(s.titre)).indexOf(q) >= 0; });
      var refs = {}; s.points.forEach(function(p){ (p.refs || []).forEach(function(k){ if(docs[k]) refs[k] = 1; }); });
      var n = Object.keys(refs).length;
      return '<article class="fiche' + (s.aVenir ? ' a-venir' : '') + '"><div class="fiche-tete">'
        + (s.aVenir ? '<span class="maillon">À venir</span>' : s.publics.map(function(p){ return '<span class="public' + (p === 'pro' ? ' pro' : '') + '">' + esc(PUBLICS[p] || p) + '</span>'; }).join(''))
        + '</div>' + (s.aVenir ? '<h2>Changements à venir</h2><p class="resume">En vigueur dès le <span data-no-i18n>' + esc(jour(s.date)) + '</span></p>' : '<h2>' + esc(s.titre) + '</h2>')
        + '<p class="resume">' + (s.points.length > 1 ? s.points.length + ' points' : '1 point') + ' · ' + (n > 1 ? n + ' documents' : '1 document') + '</p>'
        + '<details' + (q ? ' open' : '') + '><summary>Lire les points</summary><ol class="points">'
        + pts.map(function(p){ return '<li><span>' + esc(p.texte) + '</span>' + source(p.refs, p.passage) + '</li>'; }).join('')
        + '</ol>' + (s.lu_le ? '<p class="lu">Lu à la source le <span data-no-i18n>' + esc(jour(s.lu_le)) + '</span></p>' : '') + '</details></article>';
    }).join('');
    $('plus').hidden = rows.length <= limite;
  }

  function dater(){
    $('dateVerif').textContent = jour(c.verifie_le);
  }

  $('filtres').addEventListener('click', function(e){ var b = e.target.closest('.filtre'); if(!b) return; pub = b.dataset.p || ''; limite = PAS; dessiner(); });
  $('recherche').addEventListener('input', function(){ limite = PAS; dessiner(); });
  $('plus').addEventListener('click', function(){ limite += PAS; dessiner(); });
  window.addEventListener('bmb-lang', function(){ if(c){ dater(); dessiner(); } });

  fetch('../api/condense-prescriptions.json?v=20261214').then(function(r){ return r.json(); }).then(function(d){
    c = d;
    (d.documents || []).forEach(function(x){ docs[x.cle] = x; });
    sections = (d.sections || []).slice();
    if(d.a_venir && d.a_venir.points && d.a_venir.points.length){
      sections.unshift({ titre:'Changements à venir', date:d.a_venir.date.split('/').reverse().join('-'), publics:d.a_venir.publics || [], points:d.a_venir.points, aVenir:true });
    }
    $('docs').innerHTML = (d.documents || []).map(function(x){
      return '<li><span>' + esc(x.titre) + '</span><span data-no-i18n>, n° ' + esc(x.numero) + (x.version ? ', v' + esc(x.version) : '') + ', ' + esc(x.en_vigueur_des.replace(/\//g, '.')) + '</span>' + (x.statut ? ' <span class="statut">' + esc(x.statut) + '</span>' : '') + '</li>';
    }).join('');
    try{ var q0 = new URLSearchParams(location.search).get('q'); if(q0) $('recherche').value = q0.slice(0, 120); }catch(e){}
    dater(); dessiner();
  }).catch(function(){ $('compte').textContent = 'Le résumé n’a pas pu se charger. Rechargez la page.'; });
})();
