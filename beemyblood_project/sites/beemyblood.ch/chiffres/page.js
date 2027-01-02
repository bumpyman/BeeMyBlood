(function(){
  'use strict';
  function $(id){ return document.getElementById(id); }
  // Drapeaux affichés à côté de chaque région (repère visuel ; fichiers et sources dans drapeaux/SOURCES.md).
  // Suisse centrale : cantons où le service a un centre de don (Lucerne, Schwyz, Nidwald, Zoug).
  var DRAPEAUX = { ch:['ch'], zh:['zh'], tir:['be','vd','vs'], fr:['fr'], nej:['ne','ju'], ge:['ge'], gr:['gr'], sg:['sg','ar','ai'], zs:['lu','sz','nw','zg'], ti:['ti'], nw:['ag','so','bs','bl'] };
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); }
  function plat(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''); }
  function T(s){ return window.bmbT ? window.bmbT(s) : s; }
  function locale(){ var l = window.bmbLocale || 'fr-CH'; return l === 'rm-CH' ? 'de-CH' : l; }

  var D = null, svc = {}, ordre = [];
  var THEMES = { dons:'Dons', donneurs:'Donneurs', nouveaux:'Premiers dons et nouveaux donneurs', age:'Âge', age_sexe:'Âge et sexe', lieux:'Lieux de collecte', localites:'Par localité', part:'Part de la population', population:'Rapporté à la population', besoins:'Besoins', securite:'Sécurité des personnes qui donnent' };
  var CLES = { ch:['ch-dons-2025','ch-poches-2025','ch-regulier-2025','ch-mobile-2025'], zh:['zh-dons-2025','zh-mobile-2025','zh-horscanton-2025'], tir:['tir-sc-2025','tir-reguliers-2025','tir-nouveaux-2025'],
    fr:['fr-dons-2025','fr-actifs-2025','fr-premiers-2025'], nej:['nej-sc-2025','nej-actifs-2025','nej-nouveaux-2025'], ge:['ge-prelevees-2025','ge-var-2024','ge-besoin-sang-2026','ge-besoin-nouveaux-2025'],
    gr:['gr-dons-2025','gr-actifs-2025','gr-sc-equipes-2025'], sg:['sg-prel-2025','sg-donneurs-2025','sg-premiers-2025'], zs:['zs-sc-2025','zs-actifs-2025','zs-premiers-2025'],
    ti:['ti-dons-2025','ti-actifs-2025','ti-nouveaux-2025'], nw:['nw-pop','nw-lieux'] };

  function nombre(v){
    var abs = Math.abs(v), dec = (Math.round(abs) === abs) ? 0 : (Math.round(abs*10) === abs*10 ? 1 : 2);
    var s = new Intl.NumberFormat(locale(), { minimumFractionDigits:dec, maximumFractionDigits:dec }).format(abs);
    return (v < 0 ? '−' : '') + s;
  }
  // valeur et unité, en un texte que le moteur de traduction reconnaît (« {0} dons »)
  function valeur(c){ return c.unite === '%' ? nombre(c.valeur) + ' %' : nombre(c.valeur) + ' ' + c.unite; }
  // romanche : les navigateurs n’ont pas toujours les noms de mois ; la date reste alors en chiffres
  function jour(d){ var j = d ? new Date(d + 'T12:00:00') : null; if(!j || isNaN(j)) return ''; return window.bmbLangue === 'rm' ? j.getDate() + '.' + (j.getMonth() + 1) + '.' + j.getFullYear() : j.toLocaleDateString(locale(), { day:'numeric', month:'long', year:'numeric' }); }
  function par(id){ return D.chiffres.filter(function(c){ return c.id === id; })[0]; }
  function typeHtml(c){
    var k = c.type === 'calcul BeeMyBlood' ? 'calc' : c.type === 'enquête' ? 'enq' : '';
    var lib = c.type === 'calcul BeeMyBlood' ? 'Calcul BeeMyBlood' : c.type === 'enquête' ? 'Enquête' : 'Publié';
    return '<span class="type ' + k + '">' + lib + '</span>';
  }
  function sourceHtml(c){
    return '<span class="src"><a href="' + esc(c.source.url) + '" target="_blank" rel="noopener" data-no-i18n>' + esc(c.source.editeur + ', ' + c.source.titre) + '</a><span class="pg" data-no-i18n>' + esc(c.source.page) + '</span></span>';
  }
  function barres(cible, items){
    var max = Math.max.apply(null, items.map(function(i){ return Math.abs(i.v); }).concat([1]));
    $(cible).innerHTML = items.map(function(i){
      return '<li><div class="lib"><span>' + i.lib + '</span><b>' + esc(i.txt) + '</b></div><div class="piste" aria-hidden="true"><div class="barre" style="width:' + (Math.abs(i.v) / max * 100).toFixed(1) + '%"></div></div></li>';
    }).join('');
  }
  function tableau(cible, entetes, lignes, legende){
    $(cible).innerHTML = (legende ? '<caption>' + legende + '</caption>' : '') + '<thead><tr>' + entetes.map(function(h){ return '<th scope="col"' + (h.nb ? ' class="nb"' : '') + '>' + h.t + '</th>'; }).join('') + '</tr></thead><tbody>'
      + lignes.map(function(l){ return '<tr>' + l.map(function(x, k){ return (k === 0 ? '<th scope="row">' : '<td' + (entetes[k].nb ? ' class="nb"' : '') + '>') + x + (k === 0 ? '</th>' : '</td>'); }).join('') + '</tr>'; }).join('') + '</tbody>';
  }
  var ENT = [{t:'Région'},{t:'Groupe'},{t:'Indicateur'},{t:'Valeur',nb:true},{t:'Année',nb:true},{t:'Source'}];
  function ligne(c){ return [esc(c.region), esc(c.groupe), esc(c.indicateur) + '<span class="def" data-no-i18n>' + esc(c.definition) + '</span>', esc(valeur(c)), esc(c.annee), sourceHtml(c)]; }

  // ---------- Par région ----------
  // 2 régions à la fois, dans l’ordre du fichier (aucun classement), ou une seule région choisie dans la liste.
  var regPage = 0, PAR_PAGE = 2;
  function cartesRegions(){
    var choix = $('regChoix').value, n = D.services.length, pages = Math.ceil(n / PAR_PAGE);
    if(regPage >= pages) regPage = pages - 1;
    var debut = regPage * PAR_PAGE;
    var vues = choix ? D.services.filter(function(s){ return s.id === choix; }) : D.services.slice(debut, debut + PAR_PAGE);
    $('regPages').hidden = !!choix;
    var fin = Math.min(debut + PAR_PAGE, n);
    $('regEtat').textContent = fin - debut > 1 ? 'Régions ' + (debut + 1) + ' et ' + fin + ' sur ' + n : 'Région ' + (debut + 1) + ' sur ' + n;
    var actif = document.activeElement;
    $('regPrec').disabled = regPage === 0;
    $('regSuiv').disabled = regPage >= pages - 1;
    if(actif && actif.disabled) (actif === $('regPrec') ? $('regSuiv') : $('regPrec')).focus();
    return vues;
  }
  function regions(){
    $('services').innerHTML = cartesRegions().map(function(s){
      var cles = (CLES[s.id] || []).map(par).filter(Boolean);
      var aDons = s.publie.indexOf('dons') >= 0;
      var dr = (DRAPEAUX[s.id] || []).map(function(c){ return '<img src="drapeaux/' + c + '.svg" alt="" width="22" height="22" loading="lazy">'; }).join('');
      return '<li class="service"><h3>' + (dr ? '<span class="drapeaux" aria-hidden="true">' + dr + '</span>' : '') + esc(s.nom) + '</h3><p class="qui" data-no-i18n>' + esc(s.service) + '</p><p class="perim">' + esc(s.perimetre) + '</p>'
        + (cles.length ? '<ul class="cles">' + cles.map(function(c){ return '<li><b>' + esc(valeur(c)) + '</b><br><span>' + esc(c.indicateur) + '</span> · <span data-no-i18n>' + esc(c.annee) + '</span></li>'; }).join('') + '</ul>' : '')
        + (aDons ? '' : '<p class="vide">Aucun nombre annuel de dons publié en ligne.</p>') + '</li>';
    }).join('');
    var COLS = [['dons','Dons'],['donneurs','Donneurs'],['nouveaux','Premiers dons'],['age','Âge'],['sexe','Sexe'],['localites','Par localité']];
    function a(s, k){
      var cs = D.chiffres.filter(function(c){ return c.service === s.id && c.type !== 'enquête'; });
      if(k === 'age') return cs.some(function(c){ return c.theme === 'age' || c.theme === 'age_sexe'; });
      if(k === 'sexe') return cs.some(function(c){ return /Femmes|Hommes/.test(c.groupe); });
      if(k === 'dons') return cs.some(function(c){ return c.theme === 'dons' && (c.unite === 'dons' || c.unite === 'poches') && c.valeur > 0; });
      return cs.some(function(c){ return c.theme === k; });
    }
    tableau('dispo', [{t:'Région'}].concat(COLS.map(function(c){ return {t:c[1]}; })), D.services.map(function(s){
      return [esc(s.nom)].concat(COLS.map(function(c){ return a(s, c[0]) ? '<span class="oui"><span aria-hidden="true">✓ </span>Publié</span>' : '<span class="non">Non trouvé</span>'; }));
    }));
  }

  // ---------- Rapporté à la population ----------
  function population(){
    var r = ['ch-ratio-dons-2025','fr-ratio-dons-2025','sg-ratio-dons-2025'].map(par);
    barres('grRatio', r.map(function(c){ return { lib:esc(c.region), txt:valeur(c), v:c.valeur }; }));
    tableau('tabRatio', [{t:'Région'},{t:'Dons'},{t:'Population',nb:true},{t:'Dons pour 1000 habitants',nb:true},{t:'Source'}], r.map(function(c){
      var n = par(c.calcul.numerateur);
      return [esc(c.region), esc(valeur(n)) + '<span class="def" data-no-i18n>' + esc(n.definition) + '</span>', esc(nombre(c.calcul.denominateur_valeur)), esc(nombre(c.valeur)), sourceHtml(n)];
    }));
    var p = ['fr-ratio-actifs-2025','sg-ratio-donneurs-2025'].map(par);
    tableau('tabPart', [{t:'Région'},{t:'Personnes qui donnent'},{t:'Habitants de 18 à 75 ans',nb:true},{t:'Part',nb:true},{t:'Source'}], p.map(function(c){
      var n = par(c.calcul.numerateur);
      return [esc(c.region), esc(valeur(n)) + '<span class="def" data-no-i18n>' + esc(n.definition) + '</span>', esc(nombre(c.calcul.denominateur_valeur)), esc(valeur(c)), sourceHtml(n)];
    }));
  }

  // ---------- Groupes ----------
  function groupes(){
    var sx = ['ti-actifs-f-2024','ti-actifs-h-2024','ti-actifs-f-2025','ti-actifs-h-2025'].map(par);
    barres('grSexe', sx.map(function(c){ return { lib:'<span>' + esc(c.groupe) + '</span> · <span data-no-i18n>' + c.annee + '</span>', txt:valeur(c), v:c.valeur }; }));
    tableau('tabSexe', ENT, sx.map(ligne));
    var ag = ['fr-m20-f-2025','fr-m20-h-2025','fr-p70-f-2025','fr-p70-h-2025'].map(par);
    barres('grAge', ag.map(function(c){ return { lib:'<span>' + esc(c.groupe) + '</span> · <span data-no-i18n>' + c.annee + '</span>', txt:valeur(c), v:c.valeur }; }));
    tableau('tabAge', ENT, ['fr-m20-f-2024','fr-m20-h-2024','fr-p70-f-2024','fr-p70-h-2024'].map(par).concat(ag).map(ligne));
    tableau('tabAgeMoyen', ENT, D.chiffres.filter(function(c){ return c.theme === 'age'; }).sort(rangRegion).map(ligne));
    tableau('tabPremiers', ENT, D.chiffres.filter(function(c){ return c.theme === 'nouveaux' && (c.annee === 2025); }).sort(rangRegion).map(ligne));
    var en = ['zhaw-tous','zhaw-h3345','zhaw-f1832'].map(par);
    barres('grEnquete', en.map(function(c){ return { lib:esc(c.groupe), txt:valeur(c), v:c.valeur }; }));
    tableau('tabEnquete', ENT, en.map(ligne));
  }
  function rangRegion(a, b){ return ordre.indexOf(a.service) - ordre.indexOf(b.service) || String(a.groupe).localeCompare(String(b.groupe)) || a.annee - b.annee; }

  // ---------- Évolution ----------
  var series = [];
  function preparerSeries(){
    var g = {};
    D.chiffres.forEach(function(c){
      if(['dons','donneurs','nouveaux','besoins','securite'].indexOf(c.theme) < 0 || typeof c.annee !== 'number' || c.unite === '%') return;
      var k = c.service + '|' + c.indicateur + '|' + c.groupe;
      (g[k] = g[k] || []).push(c);
    });
    series = Object.keys(g).map(function(k){ return g[k].sort(function(a, b){ return a.annee - b.annee; }); }).filter(function(s){ return s.length >= 2; })
      .sort(function(a, b){ return ordre.indexOf(a[0].service) - ordre.indexOf(b[0].service) || b.length - a.length; });
  }
  function optionsSeries(){
    var v = $('serie').value || '0';
    $('serie').innerHTML = series.map(function(s, i){ return '<option value="' + i + '" data-no-i18n>' + esc(T(s[0].region) + ' : ' + T(s[0].indicateur)) + '</option>'; }).join('');
    $('serie').value = v;
  }
  function serie(){
    var s = series[+$('serie').value || 0]; if(!s) return;
    barres('grSerie', s.map(function(c){ return { lib:'<span data-no-i18n>' + c.annee + '</span>', txt:valeur(c), v:c.valeur }; }));
    $('legSerie').innerHTML = '<span>' + esc(s[0].region) + '</span> · <span>' + esc(s[0].indicateur) + '</span>. <span data-no-i18n>' + esc(s[s.length - 1].definition) + '</span>';
    tableau('tabSerie', ENT, s.map(ligne));
  }

  // ---------- Localités ----------
  var triLoc = { col:'valeur', sens:-1 }, locLimite = 10;
  function localites(){
    var srv = $('locService').value, an = +$('locAnnee').value, q = plat($('locRecherche').value.trim());
    var rows = D.chiffres.filter(function(c){ return c.theme === 'localites' && (!srv || c.service === srv) && c.annee === an && (!q || plat(c.localite).indexOf(q) >= 0); });
    rows.sort(function(a, b){
      var x = triLoc.col === 'valeur' ? a.valeur - b.valeur : triLoc.col === 'region' ? a.region.localeCompare(b.region, 'fr') : a.localite.localeCompare(b.localite, 'fr');
      return x * triLoc.sens || a.localite.localeCompare(b.localite, 'fr');
    });
    function th(col, lib, nb){ var s = triLoc.col === col ? (triLoc.sens > 0 ? 'ascending' : 'descending') : 'none';
      return '<th scope="col"' + (nb ? ' class="nb"' : '') + ' aria-sort="' + s + '"><button class="tri" type="button" data-loc="' + col + '">' + lib + '<span class="sens" aria-hidden="true">' + (s === 'ascending' ? '▲' : s === 'descending' ? '▼' : '↕') + '</span></button></th>'; }
    $('tabLoc').innerHTML = '<thead><tr>' + th('localite', 'Lieu') + th('region', 'Région') + th('valeur', 'Dons', true) + '<th scope="col">Source</th></tr></thead><tbody>'
      + rows.slice(0, locLimite).map(function(c){ return '<tr><th scope="row" data-no-i18n>' + esc(c.localite) + (c.note ? '<span class="def">' + esc(c.note) + '</span>' : '') + '</th><td>' + esc(c.region) + '</td><td class="nb">' + esc(nombre(c.valeur)) + '</td><td>' + sourceHtml(c) + '</td></tr>'; }).join('') + '</tbody>';
    var n = rows.length;
    $('locCompte').textContent = n > locLimite ? n + ' lieux, ' + locLimite + ' affichés' : n + (n > 1 ? ' lieux' : ' lieu');
    $('locSuite').hidden = n <= locLimite;
  }

  // ---------- Tableau complet ----------
  var tri = { col:'region', sens:1 }, limite = 10;
  var COLONNES = [['region','Région'],['groupe','Groupe'],['indicateur','Indicateur'],['valeur','Valeur',1],['annee','Année',1],['type','Type'],['source','Source'],['verifie_le','Vérifié le']];
  function filtrees(){
    var q = plat($('recherche').value.trim()), r = $('fRegion').value, th = $('fTheme').value, an = $('fAnnee').value;
    return D.chiffres.filter(function(c){
      if(r && c.service !== r) return false;
      if(th && c.theme !== th) return false;
      if(an && String(c.annee) !== an) return false;
      if(!q) return true;
      return plat([c.region, T(c.region), c.groupe, T(c.groupe), c.indicateur, T(c.indicateur), c.definition, c.localite, c.source.editeur, c.source.titre, c.annee].join(' ')).indexOf(q) >= 0;
    });
  }
  function cle(c, col){
    if(col === 'region') return ordre.indexOf(c.service);
    if(col === 'source') return c.source.editeur;
    if(col === 'indicateur') return T(c.indicateur) + ' ' + (c.localite || '');
    if(col === 'groupe') return T(c.groupe);
    return c[col];
  }
  function tous(){
    var rows = filtrees().map(function(c, i){ return [c, i]; });
    rows.sort(function(a, b){
      var x = cle(a[0], tri.col), y = cle(b[0], tri.col);
      var d = (typeof x === 'number' && typeof y === 'number') ? x - y : String(x).localeCompare(String(y), 'fr', { numeric:true });
      return d * tri.sens || a[1] - b[1];
    });
    rows = rows.map(function(x){ return x[0]; });
    $('tabTous').innerHTML = '<caption>Un chiffre par ligne, avec sa définition et sa source.</caption><thead><tr>' + COLONNES.map(function(k){
      var s = tri.col === k[0] ? (tri.sens > 0 ? 'ascending' : 'descending') : 'none';
      return '<th scope="col"' + (k[2] ? ' class="nb"' : '') + ' aria-sort="' + s + '"><button class="tri" type="button" data-col="' + k[0] + '">' + k[1] + '<span class="sens" aria-hidden="true">' + (s === 'ascending' ? '▲' : s === 'descending' ? '▼' : '↕') + '</span></button></th>';
    }).join('') + '</tr></thead><tbody>' + rows.slice(0, limite).map(function(c){
      return '<tr><th scope="row">' + esc(c.region) + '</th><td>' + esc(c.groupe) + '</td><td>' + esc(c.indicateur) + (c.localite ? ' · <span data-no-i18n>' + esc(c.localite) + '</span>' : '')
        + '<span class="def" data-no-i18n>' + esc(c.definition) + (c.note ? ' ' + esc(c.note) : '') + (c.calcul ? ' ' + esc(c.calcul.formule) + '.' : '') + '</span></td>'
        + '<td class="nb">' + esc(valeur(c)) + '</td><td class="nb">' + esc(c.annee) + '</td><td>' + typeHtml(c) + '</td><td>' + sourceHtml(c) + '</td><td data-no-i18n>' + esc(jour(c.verifie_le)) + '</td></tr>';
    }).join('') + '</tbody>';
    var n = rows.length;
    $('compte').textContent = !n ? 'Aucun chiffre pour cette recherche.' : n > limite ? n + ' chiffres, ' + limite + ' affichés' : n + (n > 1 ? ' chiffres' : ' chiffre');
    $('suite').hidden = n <= limite;
  }

  function filtresInit(){
    $('regChoix').insertAdjacentHTML('beforeend', D.services.map(function(s){ return '<option value="' + s.id + '">' + esc(s.nom) + '</option>'; }).join(''));
    $('fRegion').insertAdjacentHTML('beforeend', D.services.map(function(s){ return '<option value="' + s.id + '">' + esc(s.nom) + '</option>'; }).join(''));
    var th = Object.keys(THEMES).filter(function(k){ return D.chiffres.some(function(c){ return c.theme === k; }); });
    $('fTheme').insertAdjacentHTML('beforeend', th.map(function(k){ return '<option value="' + k + '">' + THEMES[k] + '</option>'; }).join(''));
    var ans = D.chiffres.map(function(c){ return String(c.annee); }).filter(function(a, i, t){ return t.indexOf(a) === i; }).sort().reverse();
    $('fAnnee').insertAdjacentHTML('beforeend', ans.map(function(a){ return '<option value="' + a + '" data-no-i18n>' + a + '</option>'; }).join(''));
    var srvLoc = D.services.filter(function(s){ return D.chiffres.some(function(c){ return c.theme === 'localites' && c.service === s.id; }); });
    $('locService').insertAdjacentHTML('beforeend', srvLoc.map(function(s){ return '<option value="' + s.id + '">' + esc(s.nom) + '</option>'; }).join(''));
    var al = D.chiffres.filter(function(c){ return c.theme === 'localites'; }).map(function(c){ return c.annee; }).filter(function(a, i, t){ return t.indexOf(a) === i; }).sort().reverse();
    $('locAnnee').innerHTML = al.map(function(a){ return '<option value="' + a + '" data-no-i18n>' + a + '</option>'; }).join('');
    var vus = {};
    $('listeSources').innerHTML = D.chiffres.map(function(c){ return c.source; }).filter(function(s){ if(vus[s.url]) return false; vus[s.url] = 1; return true; })
      .map(function(s){ return '<li><a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.editeur + ', ' + s.titre) + '</a></li>'; }).join('');
    $('listeEcartes').innerHTML = D.ecartes.map(function(e){ return '<li>' + esc(e.element) + '. ' + esc(e.raison) + ' <a href="' + esc(e.source) + '" target="_blank" rel="noopener">Source</a></li>'; }).join('');
  }

  function tout(){
    Array.prototype.forEach.call(document.querySelectorAll('.dateVerif'), function(e){ e.textContent = jour(D.verifie_le); });
    $('noteLangue').hidden = (window.bmbLangue || 'fr') === 'fr';
    regions(); population(); groupes(); optionsSeries(); serie(); localites(); tous();
    $('etat').textContent = 'Chiffres publics, vérifiés le ' + jour(D.verifie_le) + '.';
  }

  $('serie').addEventListener('change', serie);
  $('regChoix').addEventListener('change', regions);
  $('regPrec').addEventListener('click', function(){ regPage--; regions(); });
  $('regSuiv').addEventListener('click', function(){ regPage++; regions(); });
  ['locService','locAnnee'].forEach(function(id){ $(id).addEventListener('change', function(){ locLimite = 10; localites(); }); });
  $('locRecherche').addEventListener('input', function(){ locLimite = 10; localites(); });
  $('locSuite').addEventListener('click', function(){ locLimite += 10; localites(); });
  $('tabLoc').addEventListener('click', function(e){ var b = e.target.closest('[data-loc]'); if(!b) return; var c = b.dataset.loc; triLoc = { col:c, sens: triLoc.col === c ? -triLoc.sens : (c === 'valeur' ? -1 : 1) }; localites(); var nb = $('tabLoc').querySelector('[data-loc="' + c + '"]'); if(nb) nb.focus(); });
  ['recherche'].forEach(function(id){ $(id).addEventListener('input', function(){ limite = 10; tous(); }); });
  ['fRegion','fTheme','fAnnee'].forEach(function(id){ $(id).addEventListener('change', function(){ limite = 10; tous(); }); });
  $('tabTous').addEventListener('click', function(e){ var b = e.target.closest('[data-col]'); if(!b) return; var c = b.dataset.col; tri = { col:c, sens: tri.col === c ? -tri.sens : (c === 'valeur' ? -1 : 1) }; tous(); var nb = $('tabTous').querySelector('[data-col="' + c + '"]'); if(nb) nb.focus(); });
  $('suite').addEventListener('click', function(){ limite += 10; tous(); });
  window.addEventListener('bmb-lang', function(){ if(D) tout(); });

  fetch('chiffres.json?v=20270102a').then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); }).then(function(d){
    D = d; ordre = D.services.map(function(s){ return s.id; });
    D.services.forEach(function(s){ svc[s.id] = s; });
    preparerSeries(); filtresInit(); tout();
  }).catch(function(){ $('etat').textContent = 'Les chiffres n’ont pas pu se charger. Rechargez la page.'; });
})();
