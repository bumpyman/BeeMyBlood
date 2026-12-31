(function(){
  'use strict';
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); }
  function plat(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''); }
  var MAILLONS = ['Recrutement','Fidélisation des donneurs','Sécurité des donneurs','Collecte','Stocks et logistique','Compatibilité','Usage clinique','Vigilance et qualité','Outils numériques'];
  var VERDICTS = { 'Efficace':['est-ok','✓'], 'Probablement efficace':['est-probable','↗'], 'Preuves mitigées':['est-alerte','≈'], 'Sans effet démontré':['est-critique','✕'], 'Peu étudié':['est-neutre','?'] };
  var PAS = (window.matchMedia && window.matchMedia('(max-width: 640px)').matches) ? 10 : 30; // fiches affichées à la fois
  var pratiques = [], maillon = '', verifie = '', limite = PAS, trad = {}, tradLangue = 'fr', theme = '';
  // phrase de conclusion de la fiche (champ « cle », numéro de phrase à partir de 0) en gras et en italique ;
  // une traduction qui ne se découpe pas en autant de phrases que le français n'a rien de mis en évidence
  function phrases(s){ return String(s || '').trim().split(/(?<=[.!?])\s+/); }
  function clair(p, texte){
    var ph = phrases(texte), k = (typeof p.cle === 'number') ? p.cle : 0;
    if(ph.length !== phrases(p.en_clair).length || k >= ph.length) k = -1;
    return ph.map(function(x, i){ return i === k ? '<strong class="cle">' + esc(x) + '</strong>' : esc(x); }).join(' ');
  }
  function jour(d){ var j = d ? new Date(d + 'T12:00:00') : null; return (j && !isNaN(j)) ? j.toLocaleDateString(window.bmbLocale || 'fr-CH', { day:'numeric', month:'long', year:'numeric' }) : ''; }

  function dessiner(){
    var q = plat(theme || $('recherche').value.trim()), v = $('verdict').value;
    function tr(p){ var t = trad[p.titre]; return t ? { titre:t.titre || p.titre, en_clair:t.en_clair || p.en_clair, pourquoi:t.pourquoi || p.pourquoi, en_pratique:(t.en_pratique && t.en_pratique.length) ? t.en_pratique : p.en_pratique, resume:t.resume || p.resume, limites:t.limites || p.limites } : p; }
    var base = pratiques.filter(function(p){
      if(v && p.verdict !== v) return false;
      var t = tr(p);
      return !q || plat([t.titre, t.en_clair, t.pourquoi, (t.en_pratique || []).join(' '), t.resume, t.limites, p.titre, p.en_clair, p.resume, (p.mots_cles || []).join(' '), p.maillon, p.references.map(function(r){ return r.citation; }).join(' ')].join(' ')).indexOf(q) >= 0;
    });
    var rows = base.filter(function(p){ return !maillon || p.maillon === maillon; });
    if(q){ var poids = function(p){ var t = tr(p); return plat(t.titre + ' ' + p.titre).indexOf(q) >= 0 ? 0 : plat((p.mots_cles || []).join(' ')).indexOf(q) >= 0 ? 1 : plat(t.en_clair + ' ' + p.en_clair).indexOf(q) >= 0 ? 2 : 3; }; rows = rows.map(function(p, i){ return [poids(p), i, p]; }).sort(function(x, y){ return x[0] - y[0] || x[1] - y[1]; }).map(function(x){ return x[2]; }); }
    Array.prototype.forEach.call(document.querySelectorAll('.filtre'), function(b){
      var m = b.dataset.m || '', n = m ? base.filter(function(p){ return p.maillon === m; }).length : base.length;
      b.setAttribute('aria-pressed', m === maillon ? 'true' : 'false');
      var petit = b.querySelector('small'); if(petit) petit.textContent = n;
      b.style.opacity = n ? '' : '.45';
    });
    Array.prototype.forEach.call(document.querySelectorAll('.theme'), function(b){ b.setAttribute('aria-pressed', theme && b.dataset.q === theme ? 'true' : 'false'); });
    $('compte').textContent = rows.length ? rows.length + (rows.length > 1 ? ' fiches' : ' fiche') : 'Aucune fiche pour cette recherche.';
    $('liste').innerHTML = rows.slice(0, limite).map(function(p){
      var vd = VERDICTS[p.verdict] || ['est-neutre', '?'], t = tr(p);
      return '<article class="fiche"><div class="fiche-tete"><span class="maillon">' + esc(p.maillon) + '</span><span class="verdict ' + vd[0] + '"><span aria-hidden="true">' + vd[1] + '</span><span>' + esc(p.verdict) + '</span></span></div>'
        + '<h2 data-no-i18n>' + esc(t.titre) + '</h2><p class="clair" data-no-i18n>' + clair(p, t.en_clair) + '</p>'
        + '<details class="pratique"><summary>En pratique</summary><ol data-no-i18n>' + (t.en_pratique || []).map(function(g){ return '<li>' + esc(g) + '</li>'; }).join('') + '</ol></details>'
        + '<details><summary>Preuves et sources</summary>'
        + (t.pourquoi ? '<h3>Enjeu</h3><p data-no-i18n>' + esc(t.pourquoi) + '</p>' : '')
        + '<h3>Preuves</h3><p data-no-i18n>' + esc(t.resume) + '</p>'
        + '<h3>Limites</h3><p class="limites" data-no-i18n>' + esc(t.limites) + '</p>'
        + '<h3>Sources</h3><ul>' + p.references.map(function(r){ return '<li><a href="' + esc(r.url) + '" target="_blank" rel="noopener" data-no-i18n>' + esc(r.citation) + '</a>' + (r.type === 'guide' ? '<span class="guide">Guide professionnel</span>' : '') + '</li>'; }).join('') + '</ul>'
        + ((p.revisions && p.revisions.length) ? '<h3>Révisions</h3><ul class="revisions" data-no-i18n>' + p.revisions.map(function(r){ return '<li>' + esc(jour(r.date)) + ' · ' + esc(r.note) + '</li>'; }).join('') + '</ul>' : '')
        + '<p class="meta"><span>Niveau de preuve</span> · <span>' + esc(p.niveau) + '</span> · <span>Fiche revue le</span> <span data-no-i18n>' + esc(jour(p.revise_le || p.verifie)) + '</span></p>'
        + '</details></article>';
    }).join('');
    $('plus').hidden = rows.length <= limite;
  }

  function filtres(){
    var html = '<button class="filtre" type="button" data-m="">Toutes <small>' + pratiques.length + '</small></button>';
    MAILLONS.forEach(function(m){ var n = pratiques.filter(function(p){ return p.maillon === m; }).length; if(n) html += '<button class="filtre" type="button" data-m="' + esc(m) + '">' + esc(m) + ' <small>' + n + '</small></button>'; });
    $('filtres').innerHTML = html;
  }
  function dater(){
    $('dateVerif').textContent = jour(verifie);
    $('noteLangue').hidden = (window.bmbLangue || 'fr') === 'fr' || tradLangue === (window.bmbLangue || 'fr');
  }

  $('filtres').addEventListener('click', function(e){ var b = e.target.closest('.filtre'); if(!b) return; maillon = b.dataset.m || ''; limite = PAS; dessiner(); });
  $('recherche').addEventListener('input', function(){ theme = ''; limite = PAS; dessiner(); });
  var THEMES = [['Premier don','premier don'],['Remerciement','remerci'],['Don utilisé','utilisation du don'],['Groupe sanguin','groupe sanguin'],['Rappels','rappel'],['Jeunes','jeunes'],['Réseaux sociaux','reseaux sociaux'],['Pénurie','penurie'],['Fer','ferritine'],['Malaises','malaise'],['Péremption','peremption'],['Plaquettes','plaquettes'],['Sang rare','sang rare'],['Drépanocytose','drepanocyt'],['Seuils','seuil'],['Hémovigilance','hemovigilance'],['Communes','commune'],['Études suisses','suisse']];
  $('themes').insertAdjacentHTML('beforeend', THEMES.map(function(t){ return '<button class="theme" type="button" data-q="' + t[1] + '">' + t[0] + '</button>'; }).join(''));
  $('themes').addEventListener('click', function(e){ var b = e.target.closest('.theme'); if(!b) return; theme = (theme === b.dataset.q) ? '' : b.dataset.q; $('recherche').value = ''; maillon = ''; limite = PAS; dessiner(); });
  $('verdict').addEventListener('change', function(){ limite = PAS; dessiner(); });
  $('plus').addEventListener('click', function(){ limite += PAS; dessiner(); });
  function traduire(){
    var l = window.bmbLangue || 'fr';
    if(l === 'fr'){ trad = {}; tradLangue = 'fr'; dater(); dessiner(); return; }
    fetch('pratiques.' + l + '.json?v=20261231b').then(function(r){ return r.ok ? r.json() : null; }).then(function(d){
      if(d && d.fiches){ trad = d.fiches; tradLangue = l; } else { trad = {}; tradLangue = 'fr'; }
      dater(); dessiner();
    }).catch(function(){ trad = {}; tradLangue = 'fr'; dater(); dessiner(); });
  }
  window.addEventListener('bmb-lang', traduire);

  fetch('pratiques.json?v=20261231b').then(function(r){ return r.json(); }).then(function(d){
    pratiques = d.pratiques || []; verifie = d.verifie_le || '';
    var m = /[?&]maillon=([^&]+)/.exec(location.search); if(m){ var v = decodeURIComponent(m[1]); if(MAILLONS.indexOf(v) >= 0) maillon = v; }
    try{ var q0 = new URLSearchParams(location.search).get('q'); if(q0) $('recherche').value = q0.slice(0, 120); }catch(e){}
    filtres(); traduire();
  }).catch(function(){ $('compte').textContent = 'Le référentiel n’a pas pu se charger. Rechargez la page.'; });
})();
