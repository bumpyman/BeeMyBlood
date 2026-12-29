(function(){
  'use strict';
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); }
  function plat(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''); }
  // nom de localité comparable : sans accents, sans parenthèses, sans sigle de canton final, « Saint » et « St » confondus
  function cleNom(s){
    return plat(s).replace(/\([^)]*\)/g,' ').replace(/\b(sainte|ste)\b\.?/g,'ste').replace(/\b(saint|sankt|st)\b\.?/g,'st')
      .replace(/[^a-z0-9]+/g,' ').trim().replace(/ (ge|vd|vs|fr|ne|ju|be)$/,'');
  }
  function locale(){ return window.bmbLocale || 'fr-CH'; }
  var RM_MOIS = ['schaner','favrer','mars','avrigl','matg','zercladur','fanadur','avust','settember','october','november','december'], RM_JOURS = ['du','gli','ma','me','gie','ve','so'];
  var RM_CONNU = (function(){ try { return Intl.DateTimeFormat.supportedLocalesOf(['rm']).length > 0; } catch(e){ return false; } })();
  function jour(iso, semaine){
    var d = iso ? new Date(String(iso).slice(0,10) + 'T12:00:00') : null;
    if(!d || isNaN(d)) return '';
    // romanche : les navigateurs sans données pour cette langue écriraient la date dans une autre langue
    if(window.bmbLangue === 'rm' && !RM_CONNU){ var mois = RM_MOIS[d.getMonth()]; return (semaine ? RM_JOURS[d.getDay()] + ', ' : '') + d.getDate() + (/^[aeiou]/.test(mois) ? ' d’' : ' da ') + mois + ' ' + d.getFullYear(); }
    var o = { day:'numeric', month:'long', year:'numeric' }; if(semaine) o.weekday = 'short';
    return d.toLocaleDateString(locale(), o);
  }
  function nombre(n, dec){ return Number(n).toLocaleString(locale(), { minimumFractionDigits:dec||0, maximumFractionDigits:dec||0 }); }
  function npa(c){ return String(c.localite||'').trim().slice(0,4); }
  function iso(d){ return d.getFullYear() + '-' + ('0'+(d.getMonth()+1)).slice(-2) + '-' + ('0'+d.getDate()).slice(-2); }
  function aujourdhui(){ return iso(new Date()); }

  var CANTONS = ['GE','VD','VS','FR','NE','JU','BE'];
  var ECART_MAX = 730; // jours : au-delà, la date est tenue pour une erreur de saisie du calendrier
  var PAS = 9; // éléments affichés à la fois, puis « Voir la suite »
  var ref = null, pop = null, hist = null, direct = null, directEchec = false;
  var communes = {}, ordre = [], localites = [], parNpa = {};
  var collectes = [], ecartees = [], orphelines = [], lieux = [];
  var etat = 'avec', limite = PAS, carte = null, couche = null, cadres = {};
  var points = [], ptActif = 0; // lieux de la carte, du nord au sud : un seul est dans l'ordre de tabulation, les flèches passent aux autres
  var periode = '', vue = 'dates', B = ['', ''];

  // ---------- période choisie : bornes incluses, au format AAAA-MM-JJ ('' = sans borne) ----------
  function bornes(){
    var a = aujourdhui();
    function plus(jours, mois){ var d = new Date(a + 'T12:00:00'); if(mois) d.setMonth(d.getMonth() + mois); d.setDate(d.getDate() + jours); return iso(d); }
    if(periode === 'semaine'){ var j = new Date(a + 'T12:00:00').getDay(); return [a, plus((7 - j) % 7)]; }   // jusqu'à dimanche
    if(periode === '2s') return [a, plus(13)];
    if(periode === '1m') return [a, plus(0, 1)];
    if(periode === '3m') return [a, plus(0, 3)];
    if(periode === 'dates'){ var du = $('du').value || '', au = $('au').value || ''; return (du && au && au < du) ? [au, du] : [du, au]; }
    return ['', ''];
  }
  function dansPeriode(c){ return (!B[0] || c.date_iso >= B[0]) && (!B[1] || c.date_iso <= B[1]); }

  // ---------- référence : localités, communes, population ----------
  function preparer(){
    Object.keys(ref.communes).forEach(function(k){
      var p = pop.communes[k];
      if(p == null) return; // territoire sans population (forêt domaniale) : hors liste
      communes[k] = { ofs:k, nom:ref.communes[k][0], canton:ref.communes[k][1], pop:p, localites:[], collectes:[], centres:[], texte:'' };
    });
    ref.localites.forEach(function(l){
      var o = { npa:l[0], zz:l[1], nom:l[2], ofs:String(l[3]), part:l[4], lat:l[5], lon:l[6], cle:cleNom(l[2]) };
      localites.push(o);
      (parNpa[o.npa] = parNpa[o.npa] || []).push(o);
      var c = communes[o.ofs]; if(c) c.localites.push(o);
      var canton = (ref.communes[o.ofs] || [])[1];
      if(canton){ var b = cadres[canton] = cadres[canton] || [[90,180],[-90,-180]]; b[0][0] = Math.min(b[0][0], o.lat); b[0][1] = Math.min(b[0][1], o.lon); b[1][0] = Math.max(b[1][0], o.lat); b[1][1] = Math.max(b[1][1], o.lon); }
    });
    ordre = Object.keys(communes).map(function(k){ return communes[k]; });
  }

  // Rattache un lieu du calendrier (« 1233 LULLY ») à une localité du répertoire officiel.
  // 1. code postal connu : localité de même nom, sinon localité principale de ce code postal ;
  // 2. code postal sans territoire (cases postales, entreprise) : localité de même nom dans le canton.
  function rattacher(canton, etiquette){
    var m = /^\s*(\d{4})\s*(.*)$/.exec(etiquette || ''); if(!m) return null;
    var nom = cleNom(m[2]), cand = parNpa[m[1]] || [];
    if(cand.length){
      var exact = cand.filter(function(l){ return l.cle === nom; })[0];
      var proche = exact || cand.filter(function(l){ return nom && l.cle && ((' ' + nom + ' ').indexOf(' ' + l.cle + ' ') >= 0 || (' ' + l.cle + ' ').indexOf(' ' + nom + ' ') >= 0); })[0];
      return { loc: proche || cand[0], mode:'npa' };
    }
    var homonymes = localites.filter(function(l){ return l.cle === nom && (ref.communes[l.ofs] || [])[1] === canton; });
    return homonymes.length ? { loc: homonymes[0], mode:'nom' } : null;
  }

  // ---------- collectes : relevés gardés par la veille, complétés par le calendrier du jour ----------
  function assembler(){
    var vus = {}, mobiles = [], centres = {}, douteuses = [];
    function ajouter(c, douteuse){
      var k = c.url || [c.canton, c.date_iso, c.localite, c.lieu].join('|');
      if(vus[k]) return; vus[k] = c;
      (douteuse ? douteuses : mobiles).push(c);
    }
    function centre(c){
      var k = [c.canton, c.localite, c.lieu].join('|');
      if(!centres[k]) centres[k] = { canton:c.canton, localite:c.localite, lieu:c.lieu, url:c.url };
    }
    if(hist){
      (hist.collectes || []).forEach(function(c){ ajouter(c, false); });
      (hist.ecartees || []).forEach(function(c){ ajouter(c, true); });
      (hist.centres || []).forEach(centre);
    }
    if(direct && direct.collectes){
      var repere = new Date(String(direct.maj || aujourdhui()).slice(0,10) + 'T12:00:00').getTime();
      var loin = function(c){ var d = new Date(c.date_iso + 'T12:00:00').getTime(); return isNaN(d) || (d - repere) / 864e5 > ECART_MAX; };
      var cantons = direct.collectes.cantons || {};
      Object.keys(cantons).forEach(function(code){
        if(CANTONS.indexOf(code) < 0) return;
        (cantons[code].items || []).forEach(function(it){
          if(!it.date_iso || !it.localite) return;
          var c = { canton:code, date_iso:it.date_iso, localite:it.localite, lieu:it.lieu || '', horaire:it.horaire || '', url:it.url || '', source:'Transfusion CRS Suisse' };
          if(it.mobile) ajouter(c, loin(c)); else centre(c);
        });
      });
      (direct.collectes.geneve || []).forEach(function(it){
        if(!it.date_iso) return;
        var c = { canton:'GE', date_iso:it.date_iso, localite:((it.npa || '') + ' ' + (it.localite || '')).trim(), lieu:it.titre || '', adresse:it.adresse || '', horaire:[it.debut, it.fin].filter(Boolean).join(' – '), url:it.url || '', source:'HUG' };
        ajouter(c, loin(c));
      });
    }
    // Genève : une collecte publiée par les HUG et par Transfusion CRS Suisse (même jour, même code postal) compte une fois
    var crs = {};
    mobiles.forEach(function(c){ if(c.canton === 'GE' && c.source !== 'HUG') crs[c.date_iso + '|' + npa(c)] = c; });
    mobiles = mobiles.filter(function(c){
      if(c.source !== 'HUG') return true;
      var j = crs[c.date_iso + '|' + npa(c)]; if(!j) return true;
      if(!j.url_hug) j.url_hug = c.url; if(!j.adresse && c.adresse) j.adresse = c.adresse;
      return false;
    });

    ordre.forEach(function(c){ c.collectes = []; c.centres = []; });
    var parLoc = {}; orphelines = []; ecartees = douteuses;
    function poser(c, fixe){
      var r = rattacher(c.canton, c.localite);
      if(!r || !communes[r.loc.ofs]){ orphelines.push(c); c.ofs = null; return; }
      c.ofs = r.loc.ofs; c.mode = r.mode;
      var k = r.loc.npa + r.loc.zz, l = parLoc[k] = parLoc[k] || { loc:r.loc, commune:communes[r.loc.ofs], collectes:[], centres:[] };
      (fixe ? l.centres : l.collectes).push(c);
      (fixe ? communes[c.ofs].centres : communes[c.ofs].collectes).push(c);
    }
    mobiles.sort(function(a, b){ return a.date_iso < b.date_iso ? -1 : a.date_iso > b.date_iso ? 1 : 0; });
    mobiles.forEach(function(c){ poser(c, false); });
    Object.keys(centres).forEach(function(k){ poser(centres[k], true); });
    collectes = mobiles;
    lieux = Object.keys(parLoc).map(function(k){ return parLoc[k]; });
    ordre.forEach(function(c){
      c.texte = plat(c.nom + ' ' + c.localites.map(function(l){ return l.npa + ' ' + l.nom; }).join(' ') + ' ' + c.collectes.concat(c.centres).map(function(x){ return x.localite + ' ' + x.lieu; }).join(' '));
      var auj = aujourdhui(), suivantes = c.collectes.filter(function(x){ return x.date_iso >= auj; });
      c.n = c.collectes.length;
      c.prochaine = suivantes.length ? suivantes[0].date_iso : '';
      c.derniere = c.n ? c.collectes[c.n - 1].date_iso : '';
      c.taux = (c.n && c.pop > 0) ? c.n / c.pop * 10000 : null;
    });
  }

  // ---------- affichage ----------
  function base(){
    var q = plat($('recherche').value.trim()), k = $('canton').value;
    return ordre.filter(function(c){ return (!k || c.canton === k) && (!q || c.texte.indexOf(q) >= 0); });
  }
  function classe(c){ return c.centres.length ? 'centre' : c.n ? 'avec' : 'sans'; }
  function trier(rows){
    var t = $('tri').value, nom = function(a, b){ return a.nom.localeCompare(b.nom, 'fr'); };
    var rang = { sans:0, avec:1, centre:2 };
    return rows.slice().sort(function(a, b){
      if(t === 'nom') return nom(a, b);
      if(t === 'date') return (a.prochaine ? 0 : 1) - (b.prochaine ? 0 : 1) || (a.prochaine < b.prochaine ? -1 : a.prochaine > b.prochaine ? 1 : 0) || nom(a, b);
      if(t === 'plus') return (b.n - a.n) || ((b.taux || 0) - (a.taux || 0)) || (b.centres.length - a.centres.length) || nom(a, b);
      // « moins de collectes d'abord » : communes sans collecte annoncée (les plus peuplées en tête), puis collectes par habitant croissantes, puis centres fixes
      var ra = rang[classe(a)], rb = rang[classe(b)];
      if(ra !== rb) return ra - rb;
      if(ra === 0) return (b.pop - a.pop) || nom(a, b);
      return ((a.taux == null ? 1e9 : a.taux) - (b.taux == null ? 1e9 : b.taux)) || nom(a, b);
    });
  }
  function nCollectes(n){ return n === 1 ? '1 collecte annoncée' : n + ' collectes annoncées'; }
  // nombre dans son propre élément (jamais traduit), mot à côté (traduit tel quel)
  function compter(n, un, plusieurs){ return '<span data-no-i18n>' + nombre(n) + '</span> ' + (n === 1 ? un : plusieurs); }
  function liens(c, ou){
    var cible = '<span class="sr-only" data-no-i18n>, ' + esc(ou) + '</span>';
    return (c.url ? '<a href="' + esc(c.url) + '" target="_blank" rel="noopener">Page officielle' + cible + '</a>' : '')
      + (c.url_hug ? ' · <a href="' + esc(c.url_hug) + '" target="_blank" rel="noopener">Page des HUG' + cible + '</a>' : '');
  }
  function ligneCollecte(c){
    return '<li><span class="quand" data-no-i18n>' + esc(jour(c.date_iso, true)) + '</span>'
      + (c.horaire ? ' · <span data-no-i18n>' + esc(c.horaire) + '</span>' : '')
      + '<br><span data-no-i18n>' + esc([c.lieu, c.adresse, c.localite].filter(Boolean).join(', ')) + '</span><br>' + liens(c, c.localite + ', ' + jour(c.date_iso)) + '</li>';
  }
  // dates à venir détaillées ; dates passées (gardées par les relevés) résumées en une ligne
  function lignesCollectes(liste, auj){
    var passees = liste.filter(function(c){ return c.date_iso < auj; }).length;
    return liste.filter(function(c){ return c.date_iso >= auj; }).map(ligneCollecte).join('')
      + (passees ? '<li class="passee">' + compter(passees, 'collecte passée', 'collectes passées') + '</li>' : '');
  }
  function ligneCentre(c){
    return '<li><span class="quand">Centre de don fixe</span><br><span data-no-i18n>' + esc([c.lieu, c.localite].filter(Boolean).join(', ')) + '</span><br>' + liens(c, c.lieu) + '</li>';
  }

  function dessinerCarte(rows){
    if(!window.L || !ref) { $('carte').hidden = true; $('legende').hidden = true; $('titreCarte').hidden = true; document.querySelector('.saut').hidden = true; return; }
    if(!carte){
      carte = L.map('carte', { scrollWheelZoom:false, zoomControl:false }).setView([46.6, 6.9], 8);
      L.control.zoom({ zoomInTitle:'Agrandir la carte', zoomOutTitle:'Réduire la carte' }).addTo(carte);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', maxZoom:15 }).addTo(carte);
      couche = L.layerGroup().addTo(carte);
      if(carte.attributionControl) carte.attributionControl.getContainer().setAttribute('data-no-i18n', '');
      carte.on('popupopen', function(e){ var x = e.popup.getElement() && e.popup.getElement().querySelector('.leaflet-popup-close-button'); if(x) x.setAttribute('aria-label', 'Fermer'); });
      // Clavier : la carte est un seul arrêt de tabulation ; les flèches, Début et Fin passent d'un lieu à l'autre, Entrée ouvre le lieu
      $('carte').addEventListener('keydown', function(e){
        var el = e.target && e.target.closest ? e.target.closest('.leaflet-marker-icon') : null, i = -1;
        if(!el) return;
        points.some(function(m, k){ if(m.getElement() === el){ i = k; return true; } return false; });
        if(i < 0) return;
        var pas = { ArrowRight:1, ArrowDown:1, ArrowLeft:-1, ArrowUp:-1 }[e.key], vers = pas ? i + pas : e.key === 'Home' ? 0 : e.key === 'End' ? points.length - 1 : null;
        if(vers == null) return;
        e.preventDefault(); e.stopPropagation(); allerPoint(vers);
      }, true);
      $('carte').addEventListener('focusin', function(e){
        var el = e.target && e.target.closest ? e.target.closest('.leaflet-marker-icon') : null;
        if(el) points.some(function(m, k){ if(m.getElement() === el){ ptActif = k; marquerPoints(); return true; } return false; });
      });
      cadrer();
    }
    couche.clearLayers(); points = [];
    var gardees = {}, auj = aujourdhui(); rows.forEach(function(c){ gardees[c.ofs] = 1; });
    lieux.forEach(function(l){
      if(!gardees[l.commune.ofs]) return;
      var n = l.vis.length, fixe = l.centres.length > 0;
      if(!n && !fixe) return; // aucun lieu à montrer pour la période choisie
      var cote = fixe && !n ? 26 : 24 + 4 * Math.min(Math.max(n, 1) - 1, 4);
      var nom = l.loc.nom, titre = fixe ? (n ? nom + ', centre de don fixe, ' + nCollectes(n) : nom + ', centre de don fixe') : nom + ', ' + nCollectes(n);
      var interieur = n ? n : '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2 2 7v7h4v-4h4v4h4V7z" fill="currentColor"/></svg>';
      var m = L.marker([l.loc.lat, l.loc.lon], { icon:L.divIcon({ className:'', html:'<div class="pt' + (fixe ? ' fixe' : '') + '" style="width:' + cote + 'px;height:' + cote + 'px">' + interieur + '</div>', iconSize:[cote, cote], iconAnchor:[cote/2, cote/2], popupAnchor:[0, -cote/2] }), title:titre, keyboard:true, riseOnHover:true });
      m.bindPopup('<strong data-no-i18n>' + esc(l.loc.npa + ' ' + nom) + '</strong><br>Commune <span data-no-i18n>' + esc(l.commune.nom + ' (' + l.commune.canton + ')') + '</span><ul>'
        + l.centres.map(ligneCentre).join('') + lignesCollectes(l.vis, auj) + '</ul>', { maxWidth:270 });
      m.on('add', function(){ var el = m.getElement(); if(el) el.setAttribute('aria-label', titre); });
      m.addTo(couche); points.push(m);
    });
    points.sort(function(a, b){ var x = a.getLatLng(), y = b.getLatLng(); return (y.lat - x.lat) || (x.lng - y.lng); });
    if(ptActif >= points.length) ptActif = 0;
    marquerPoints();
  }
  function marquerPoints(){ points.forEach(function(m, k){ var el = m.getElement(); if(el) el.tabIndex = k === ptActif ? 0 : -1; }); }
  function allerPoint(i){
    if(!points.length) return;
    ptActif = (i + points.length) % points.length; marquerPoints();
    var m = points[ptActif], el = m.getElement();
    carte.closePopup();
    if(!carte.getBounds().pad(-0.1).contains(m.getLatLng())) carte.panTo(m.getLatLng(), { animate:false });
    if(el) el.focus({ preventScroll:true });
  }
  function cadrer(){
    if(!carte) return;
    var k = $('canton').value, b = k ? cadres[k] : null;
    if(!b){ b = [[90,180],[-90,-180]]; CANTONS.forEach(function(c){ var x = cadres[c]; if(!x) return; b[0][0] = Math.min(b[0][0], x[0][0]); b[0][1] = Math.min(b[0][1], x[0][1]); b[1][0] = Math.max(b[1][0], x[1][0]); b[1][1] = Math.max(b[1][1], x[1][1]); }); }
    carte.invalidateSize();
    carte.fitBounds(b, { animate:false, padding:[10,10] });
  }

  function dessiner(){
    if(!ref || !pop) return;
    var auj = aujourdhui(), k = $('canton').value, q = $('recherche').value.trim();
    B = bornes();
    var bornee = !!(B[0] || B[1]);
    // sans période choisie, on part d'aujourd'hui : les dates passées gardées par les relevés ne comptent plus
    if(!bornee) B = [auj, ''];
    ordre.forEach(function(c){
      c.vis = c.collectes.filter(dansPeriode);
      var suivantes = c.vis.filter(function(x){ return x.date_iso >= auj; });
      c.n = c.vis.length;
      c.prochaine = suivantes.length ? suivantes[0].date_iso : '';
      c.derniere = c.n ? c.vis[c.n - 1].date_iso : '';
      c.taux = (c.n && c.pop > 0) ? c.n / c.pop * 10000 : null;
    });
    lieux.forEach(function(l){ l.vis = l.collectes.filter(dansPeriode); });
    Array.prototype.forEach.call(document.querySelectorAll('#periodes .filtre'), function(b){ b.setAttribute('aria-pressed', (b.dataset.p || '') === periode ? 'true' : 'false'); });
    $('choixDates').hidden = periode !== 'dates';
    Array.prototype.forEach.call(document.querySelectorAll('#vues .filtre'), function(b){ b.setAttribute('aria-pressed', b.dataset.v === vue ? 'true' : 'false'); });
    $('outilsTri').hidden = $('filtres').hidden = vue !== 'communes';
    $('communes').textContent = vue === 'communes' ? 'Communes' : 'Prochaines collectes';
    var rows0 = base();
    var comptes = { '':rows0.length, avec:0, centre:0, sans:0 };
    rows0.forEach(function(c){ comptes[classe(c)]++; if(c.n && c.centres.length) comptes.avec++; });
    Array.prototype.forEach.call(document.querySelectorAll('#filtres .filtre'), function(b){
      var e = b.dataset.e || '';
      b.setAttribute('aria-pressed', e === etat ? 'true' : 'false');
      b.querySelector('small').textContent = comptes[e];
      b.style.opacity = comptes[e] ? '' : '.45';
    });
    var rows = trier(rows0.filter(function(c){ return !etat || (etat === 'avec' ? c.n > 0 : classe(c) === etat); }));

    // période et décompte de la sélection
    var dans = {}; rows0.forEach(function(c){ dans[c.ofs] = 1; });
    var sel = collectes.filter(function(c){ return dansPeriode(c) && (c.ofs ? dans[c.ofs] : (!q && (!k || c.canton === k))); });
    var servies = rows0.filter(function(c){ return c.n > 0; }).length;
    var attente = !collectes.length && !hist && !direct;
    if(attente){
      $('periode').textContent = '';
    } else if(!sel.length){
      $('periode').innerHTML = '<strong>' + (bornee ? 'Aucune collecte annoncée sur cette période' : 'Aucune collecte annoncée') + '</strong> · <span>' + compter(rows0.length, 'commune', 'communes') + '</span>';
    } else {
      $('periode').innerHTML = '<strong>' + compter(sel.length, 'collecte annoncée', 'collectes annoncées') + '</strong> · <span>dans ' + servies + (servies > 1 ? ' communes' : ' commune') + ' sur ' + nombre(rows0.length) + '</span> · <span>période du ' + esc(jour(sel[0].date_iso)) + ' au ' + esc(jour(sel[sel.length - 1].date_iso)) + '</span>';
    }
    $('etatDonnees').innerHTML = attente ? '' : ((directEchec && hist) ? '<span>Calendrier du jour indisponible. Dernier relevé affiché.</span>' : '');

    var total;
    if(vue === 'dates'){
      // une ligne par collecte, dans l'ordre des dates ; sans période choisie, seulement les dates à venir
      var aVenir = bornee ? sel : sel.filter(function(c){ return c.date_iso >= auj; });
      total = aVenir.length;
      $('liste').className = 'lignes';
      $('compte').innerHTML = attente ? (directEchec ? 'Le calendrier n’a pas pu se charger. Rechargez la page.' : 'Chargement…')
        : total ? compter(total, 'collecte', 'collectes') : (bornee ? 'Aucune collecte annoncée sur cette période.' : 'Aucune collecte annoncée.');
      $('liste').innerHTML = attente ? '' : aVenir.slice(0, limite).map(function(c){
        var commune = c.ofs && communes[c.ofs] ? communes[c.ofs].nom + ' (' + communes[c.ofs].canton + ')' : c.localite + ' (' + c.canton + ')';
        return '<li><span class="quand" data-no-i18n>' + esc(jour(c.date_iso, true)) + '</span>'
          + (c.horaire ? ' · <span data-no-i18n>' + esc(c.horaire) + '</span>' : '')
          + '<br><span class="ou" data-no-i18n>' + esc(commune) + '</span> · <span data-no-i18n>' + esc([c.lieu, c.adresse, c.localite].filter(Boolean).join(', ')) + '</span><br>' + liens(c, c.localite + ', ' + jour(c.date_iso)) + '</li>';
      }).join('');
    } else {
      total = rows.length;
      $('liste').className = 'compacte';
      $('compte').innerHTML = attente ? (directEchec ? 'Le calendrier n’a pas pu se charger. Rechargez la page.' : 'Chargement…')
        : total ? compter(total, 'commune', 'communes') : 'Aucune commune pour cette recherche.';
      $('liste').innerHTML = attente ? '' : rows.slice(0, limite).map(function(c){
        var cl = classe(c), html = '<li><details><summary><span class="nomc" data-no-i18n>' + esc(c.nom) + '</span><span class="portee" data-no-i18n>' + esc(c.canton) + '</span>';
        if(c.n) html += '<span class="etat avec">' + compter(c.n, 'collecte', 'collectes') + '</span>';
        if(c.centres.length) html += '<span class="etat centre">Centre de don fixe</span>';
        if(cl === 'sans') html += '<span class="etat sans">Aucune collecte annoncée</span>';
        if(c.prochaine) html += '<span class="apercu">Prochaine date <b data-no-i18n>' + esc(jour(c.prochaine)) + '</b></span>';
        else if(c.derniere) html += '<span class="apercu">Dernière date <b data-no-i18n>' + esc(jour(c.derniere)) + '</b></span>';
        html += '</summary><div class="corps"><p class="chiffres"><span><b data-no-i18n>' + nombre(c.pop) + '</b> habitants</span>';
        if(c.taux != null) html += '<span><b data-no-i18n>' + nombre(c.taux, c.taux >= 100 ? 0 : 1) + '</b> pour 10 000 habitants</span>';
        html += '</p>';
        if(c.n || c.centres.length) html += '<ul class="dates">' + c.centres.map(ligneCentre).join('') + lignesCollectes(c.vis, auj) + '</ul>';
        return html + '</div></details></li>';
      }).join('');
    }
    $('suite').hidden = attente || total <= limite;
    dessinerCarte(rows0);
    methode();
  }

  function methode(){
    var donnees = (direct && direct.maj) || (hist && (hist.donnees_du || hist.releve_le)) || '';
    $('mDonnees').textContent = jour(donnees);
    $('mDepuisBloc').hidden = !hist; if(hist) $('mDepuis').textContent = jour(hist.depuis);
    $('mLoc').textContent = jour(ref.etat);
    $('mPop').textContent = jour(pop.jour_de_reference);
    $('mEcartees').hidden = !ecartees.length;
    $('mEcarteesListe').innerHTML = ecartees.map(function(c){ return '<span data-no-i18n>' + esc(c.localite + ', ' + jour(c.date_iso)) + '</span> (' + liens(c, c.localite) + ')'; }).join(' · ');
    $('mOrphelines').hidden = !orphelines.length;
    $('mOrphelinesListe').innerHTML = orphelines.map(function(c){ return '<span data-no-i18n>' + esc(c.localite + (c.date_iso ? ', ' + jour(c.date_iso) : '')) + '</span> (' + liens(c, c.localite) + ')'; }).join(' · ');
  }

  function rafraichir(){ assembler(); dessiner(); }
  $('filtres').addEventListener('click', function(e){ var b = e.target.closest('.filtre'); if(!b) return; etat = b.dataset.e || ''; limite = PAS; dessiner(); });
  $('recherche').addEventListener('input', function(){ limite = PAS; dessiner(); });
  $('canton').addEventListener('change', function(){ limite = PAS; dessiner(); cadrer(); });
  $('tri').addEventListener('change', function(){ limite = PAS; dessiner(); });
  $('periodes').addEventListener('click', function(e){
    var b = e.target.closest('.filtre'); if(!b) return;
    periode = b.dataset.p || ''; limite = PAS; dessiner();
    if(periode === 'dates' && !$('du').value){ $('du').value = aujourdhui(); $('du').focus(); dessiner(); }
  });
  $('du').addEventListener('change', function(){ limite = PAS; dessiner(); });
  $('au').addEventListener('change', function(){ limite = PAS; dessiner(); });
  $('vues').addEventListener('click', function(e){ var b = e.target.closest('.filtre'); if(!b) return; vue = b.dataset.v; limite = PAS; dessiner(); });
  $('suite').addEventListener('click', function(){
    var avant = $('liste').children.length; limite += PAS; dessiner();
    var suivant = $('liste').children[avant]; if(suivant){ suivant.setAttribute('tabindex', '-1'); suivant.focus(); }
  });
  window.addEventListener('bmb-lang', dessiner);

  function json(url){ return fetch(url).then(function(r){ if(!r.ok) throw new Error(url); return r.json(); }); }
  Promise.all([json('localites.json?v=20261201'), json('population.json?v=20261201'), json('historique.json?t=' + aujourdhui()).catch(function(){ return null; })]).then(function(d){
    ref = d[0]; pop = d[1]; hist = d[2] && d[2].collectes ? d[2] : null;
    preparer(); rafraichir();
    return json('../api/collectes.php').catch(function(){ return json('../api/donnees.php'); }).then(function(x){ direct = x; var pa = document.getElementById('mPartiel'); if(pa) pa.hidden = !!x.complet || !!hist; }).catch(function(){ directEchec = true; }).then(rafraichir);
  }).catch(function(){ $('compte').textContent = 'Les données n’ont pas pu se charger. Rechargez la page.'; });

  // diagnostic pour la veille : window.bmbCollectes.diagnostic()
  window.bmbCollectes = { diagnostic:function(){
    var parCanton = {};
    CANTONS.forEach(function(k){ parCanton[k] = { collectes:0, localites:{}, communes:{}, centres:0, sansCommune:0, parNom:[] }; });
    collectes.forEach(function(c){ var p = parCanton[c.canton]; if(!p) return; p.collectes++; if(c.ofs){ p.communes[c.ofs] = 1; } else p.sansCommune++; if(c.mode === 'nom') p.parNom.push(c.localite); });
    lieux.forEach(function(l){ var p = parCanton[l.commune.canton]; if(!p) return; if(l.collectes.length) p.localites[l.loc.npa + l.loc.zz] = 1; p.centres += l.centres.length; l.centres.forEach(function(c){ if(c.mode === 'nom') p.parNom.push(c.localite); }); });
    Object.keys(parCanton).forEach(function(k){ var p = parCanton[k]; p.localites = Object.keys(p.localites).length; p.communes = Object.keys(p.communes).length; });
    return { parCanton:parCanton, sansCommune:orphelines.map(function(c){ return c.localite; }), ecartees:ecartees.map(function(c){ return c.localite + ' ' + c.date_iso; }),
      horsCanton:collectes.filter(function(c){ return c.ofs && communes[c.ofs].canton !== c.canton; }).map(function(c){ return c.localite + ' (' + c.canton + ' > ' + communes[c.ofs].canton + ')'; }) };
  } };
})();
