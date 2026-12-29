(function () {
  'use strict';
  var G = window.SOHO_GRILLE;
  var CLE = 'bmb_soho_v1';
  var DIMS = { securite: 'Gouvernance et sécurité', vigilance: 'Vigilance et conformité', donnees: 'Données et raccordement', donneur: 'Parcours donneur', anticipation: 'Anticipation', quotidien: 'Quotidien du centre' };
  var STATUTS = [['oui', 'En place'], ['partiel', 'En partie'], ['non', 'Absent'], ['so', 'Sans objet']];
  var PORTE = { toutes: 'Tous les services', etab: 'Établissements SoHO', critique: 'Entités SoHO critiques' };
  var T = function (s) { return window.bmbT ? window.bmbT(s) : s; };
  var $ = function (id) { return document.getElementById(id); };
  var etat = { profil: { type: 'regional', etab: '?', critique: '?' }, rep: {} };
  try { var lu = JSON.parse(localStorage.getItem(CLE) || 'null'); if (lu && lu.rep) etat = lu; } catch (e) {}
  function sauver() { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function idc(d, i) { return d.id + '-' + (i + 1); }
  function applicable(c) { return c.porte === 'toutes' || etat.profil[c.porte === 'etab' ? 'etab' : 'critique'] !== 'non'; }
  function rep(id) { return etat.rep[id] || {}; }
  var TOTAL = 0; G.domaines.forEach(function (d) { TOTAL += d.crit.length; });
  function compter(d) {
    var n = { oui: 0, partiel: 0, non: 0, so: 0, vide: 0, hors: 0 };
    d.crit.forEach(function (c, i) { if (!applicable(c)) { n.hors++; return; } var s = rep(idc(d, i)).s; n[s || 'vide']++; });
    return n;
  }
  function repondus(d) { var r = 0; d.crit.forEach(function (c, i) { if (rep(idc(d, i)).s) r++; }); return r; }
  function ligneCompte(n) { return T('En place {0} · En partie {1} · Absent {2} · À renseigner {3}').replace('{0}', n.oui).replace('{1}', n.partiel).replace('{2}', n.non).replace('{3}', n.vide); }
  function majEntete() { var r = 0; G.domaines.forEach(function (d) { r += repondus(d); }); $('hdr-cpt').textContent = r + ' / ' + TOTAL; }

  // ---------- Étapes : établissement, domaines 1 à 8, profil ----------
  function etapes() {
    var l = [{ id: 'etablissement', nom: 'Décrivez votre établissement', el: 'e-etab' }];
    G.domaines.forEach(function (d, i) { l.push({ id: 'domaine-' + (i + 1), nom: d.nom, dom: d, n: i + 1, el: 'e-dom' }); });
    l.push({ id: 'profil', nom: 'Votre profil', el: 'e-profil' });
    return l;
  }
  var courante = '';
  function aller(id) { if (location.hash.slice(1) === id) afficher(); else location.hash = id; }
  function afficher(focus, seulCompte) {
    var id = location.hash.slice(1), l = etapes(), k = -1;
    l.forEach(function (e, i) { if (e.id === id) k = i; });
    if (k < 0) { courante = ''; $('accueil').hidden = false; $('parcours').hidden = true; $('b-reprendre').hidden = !Object.keys(etat.rep).length; majEntete(); return; }
    var e = l[k], changement = courante !== id; courante = id;
    $('accueil').hidden = true; $('parcours').hidden = false;
    ['e-etab', 'e-dom', 'e-profil'].forEach(function (x) { $(x).hidden = x !== e.el; });
    if (e.dom && !seulCompte) dessinerDomaine(e.dom);
    if (e.id === 'profil' && !seulCompte) calculer();
    $('ouTitre').textContent = e.dom ? T('Domaine {0} sur {1}').replace('{0}', e.n).replace('{1}', G.domaines.length) : T(e.nom);
    $('ouCompte').textContent = e.dom ? repondus(e.dom) + ' / ' + e.dom.crit.length : '';
    $('barre').style.width = Math.round(k / (l.length - 1) * 100) + '%';
    $('listeEtapes').innerHTML = l.map(function (x) {
      var c = x.dom ? '<span class="cpt" data-no-i18n>' + repondus(x.dom) + ' / ' + x.dom.crit.length + '</span>' : '';
      return '<li><button type="button" data-aller="' + x.id + '"' + (x.id === id ? ' aria-current="step"' : '') + '><span' + (x.dom ? ' data-no-i18n' : '') + '>' + (x.dom ? x.n + '. ' + esc(T(x.nom)) : esc(x.nom)) + '</span>' + c + '</button></li>';
    }).join('');
    $('precedent').textContent = T('Précédent');
    $('suivant').hidden = k === l.length - 1;
    $('suivant').textContent = T(e.id === 'etablissement' ? 'Commencer les questions' : (e.n === G.domaines.length ? 'Voir le profil' : 'Suivant'));
    majEntete();
    if (changement && focus !== false) { $('sommaire').open = false; window.scrollTo(0, 0); var h = $(e.el).querySelector('h2'); if (h) h.focus({ preventScroll: true }); }
  }
  function decaler(n) {
    var l = etapes(), k = -1; l.forEach(function (e, i) { if (e.id === courante) k = i; });
    if (k + n < 0) { history.replaceState(null, '', location.pathname + location.search); afficher(); $('b-commencer').focus(); return; }
    if (l[k + n]) aller(l[k + n].id);
  }
  window.addEventListener('hashchange', function () { afficher(); });
  $('precedent').addEventListener('click', function () { decaler(-1); });
  $('suivant').addEventListener('click', function () { decaler(1); });
  $('listeEtapes').addEventListener('click', function (e) { var b = e.target.closest('[data-aller]'); if (b) aller(b.dataset.aller); });
  $('b-commencer').addEventListener('click', function () { aller('etablissement'); });
  $('b-reprendre').addEventListener('click', function () {
    var cible = 'profil';
    for (var k = 0; k < G.domaines.length; k++) { if (compter(G.domaines[k]).vide > 0) { cible = 'domaine-' + (k + 1); break; } }
    aller(cible);
  });

  // ---------- Un domaine ----------
  function dessinerDomaine(d) {
    $('t-dom').textContent = d.ico + ' ' + T(d.nom);
    $('d-desc').textContent = T(d.desc);
    $('d-lien').textContent = T(DIMS[d.dim]); $('d-lien').href = '../maturite/#dim-' + d.dim;
    var h = '';
    d.crit.forEach(function (c, i) {
      var id = idc(d, i), r = rep(id);
      h += '<fieldset class="q" id="q-' + id + '"><legend>' + c.t + '</legend><div class="choix">';
      STATUTS.forEach(function (st) { h += '<label><input type="radio" name="r-' + id + '" value="' + st[0] + '"' + (r.s === st[0] ? ' checked' : '') + '><span>' + st[1] + '</span></label>'; });
      h += '</div><p class="hors-txt" id="h-' + id + '" hidden>D’après votre profil, ce critère ne concerne pas votre établissement. Il sort du profil.</p>';
      h += '<div class="plus"><button type="button" class="lien" aria-expanded="false" aria-controls="dt-' + id + '">Détail et référence</button><button type="button" class="lien" aria-expanded="' + (r.n ? 'true' : 'false') + '" aria-controls="nz-' + id + '">' + (r.n ? 'Note' : 'Ajouter une note') + '</button></div>';
      h += '<div class="detail" id="dt-' + id + '" hidden><p class="s">' + c.s + '</p><p class="meta"><span class="ref" translate="no">' + c.art + '</span><span class="porte">' + PORTE[c.porte] + '</span></p></div>';
      h += '<div id="nz-' + id + '"' + (r.n ? '' : ' hidden') + '><textarea id="n-' + id + '" aria-label="Note pour ce critère" data-no-i18n>' + esc(r.n || '') + '</textarea></div></fieldset>';
    });
    $('crits').innerHTML = h;
    d.crit.forEach(function (c, i) {
      var id = idc(d, i);
      document.querySelectorAll('input[name="r-' + id + '"]').forEach(function (inp) { inp.addEventListener('change', function () { majRep(id, 's', inp.value); majQ(d, i); afficher(false, true); }); });
      $('n-' + id).addEventListener('input', function (e) { majRep(id, 'n', e.target.value); });
      majQ(d, i);
    });
  }
  $('crits').addEventListener('click', function (e) {
    var b = e.target.closest('.lien'); if (!b) return;
    var p = $(b.getAttribute('aria-controls')), o = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', o ? 'true' : 'false'); p.hidden = !o;
    var t = o && p.querySelector('textarea'); if (t) t.focus();
  });
  function majRep(id, cle, v) { etat.rep[id] = etat.rep[id] || {}; etat.rep[id][cle] = v; sauver(); majEntete(); }
  function majQ(d, i) {
    var id = idc(d, i), c = d.crit[i], q = $('q-' + id); if (!q) return;
    var s = rep(id).s, ap = applicable(c);
    q.className = 'q' + (s ? ' r-' + s : '') + (ap ? '' : ' hors');
    $('h-' + id).hidden = ap;
  }

  // profil du service
  ['type', 'etab', 'critique'].forEach(function (k) {
    var el = $(k); el.value = etat.profil[k] || el.value;
    el.addEventListener('change', function () { etat.profil[k] = el.value; sauver(); });
  });

  var MOIS_RM = ['schaner', 'favrer', 'mars', 'avrigl', 'matg', 'zercladur', 'fanadur', 'avust', 'settember', 'october', 'november', 'december'];
  function dateLongue(d) {
    if (window.bmbLangue === 'rm') return d.getDate() + ' da ' + MOIS_RM[d.getMonth()] + ' ' + d.getFullYear();
    return d.toLocaleDateString(window.bmbLocale || 'fr-CH', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  // ---------- Profil (calcul inchangé) ----------
  function calculer() {
    $('res-date').textContent = dateLongue(new Date());
    var typeSel = $('type');
    $('res-service').textContent = typeSel.options[typeSel.selectedIndex].text;
    var p = '';
    G.domaines.forEach(function (d) {
      var n = compter(d), tot = n.oui + n.partiel + n.non + n.vide, w = function (x) { return tot ? (x / tot * 100).toFixed(1) : 0; };
      p += '<div class="prof-l"><span class="prof-n"><span aria-hidden="true">' + d.ico + ' </span>' + d.nom + '</span><span class="barre-p" aria-hidden="true"><span class="b-oui" style="width:' + w(n.oui) + '%"></span><span class="b-partiel" style="width:' + w(n.partiel) + '%"></span><span class="b-non" style="width:' + w(n.non) + '%"></span><span class="b-vide" style="width:' + w(n.vide) + '%"></span></span><span class="prof-t">' + ligneCompte(n) + '</span>';
      if (n.so || n.hors) p += '<span class="prof-t">' + T('Sans objet {0} · Hors profil {1}').replace('{0}', n.so).replace('{1}', n.hors) + '</span>';
      p += '</div>';
    });
    $('res-prof').innerHTML = p;
    // écarts : d'abord les absents, puis en partie ; à égalité, la portée, puis l'ordre de la grille
    var liste = [], rang = { toutes: 0, etab: 1, critique: 2 };
    G.domaines.forEach(function (d, k) { d.crit.forEach(function (c, i) { var s = rep(idc(d, i)).s; if (applicable(c) && (s === 'non' || s === 'partiel')) liste.push({ d: d, c: c, s: s, k: k, i: i }); }); });
    liste.sort(function (a, b) { return (a.s === 'non' ? 0 : 1) - (b.s === 'non' ? 0 : 1) || rang[a.c.porte] - rang[b.c.porte] || a.k - b.k || a.i - b.i; });
    var items = liste.map(function (x) {
      var e = '<li><span class="e-dom">' + x.d.nom + '</span><span class="e-t">' + x.c.t + '</span><span class="meta"><span class="statut ' + x.s + '">' + (x.s === 'non' ? 'Absent' : 'En partie') + '</span><span class="ref" translate="no">' + x.c.art + '</span><span class="porte">' + PORTE[x.c.porte] + '</span></span>';
      e += '<p><b>Réponse numérique</b> <span>' + x.c.cap + '</span></p>';
      if (x.c.bmb) e += '<p><b>Dans BeeMyBlood</b> <span>' + G.bmb[x.c.bmb] + '</span></p>';
      return e + '<p><span>Dimension de maturité</span> <a href="../maturite/#dim-' + x.d.dim + '">' + DIMS[x.d.dim] + '</a></p></li>';
    });
    var vides = 0; G.domaines.forEach(function (d) { vides += compter(d).vide; });
    var h;
    if (!items.length) h = '<ol class="ecarts"><li>' + (vides ? 'Aucun écart parmi les critères renseignés.' : 'Aucun écart déclaré.') + '</li></ol>';
    else {
      h = '<ol class="ecarts">' + items.slice(0, 5).join('') + '</ol>';
      if (items.length > 5) h += '<details class="plie ecarts-suite"><summary data-no-i18n>' + esc(T('Voir les {0} autres écarts').replace('{0}', items.length - 5)) + '</summary><ol class="ecarts" start="6" style="counter-reset:e 5">' + items.slice(5).join('') + '</ol></details>';
    }
    $('res-ecarts').innerHTML = h;
    // détail imprimé
    var lib = { oui: 'En place', partiel: 'En partie', non: 'Absent', so: 'Sans objet' }, t = '';
    G.domaines.forEach(function (d) { d.crit.forEach(function (c, i) { var r = rep(idc(d, i)); t += '<tr><td>' + c.t + ' <span class="ref" translate="no">' + c.art + '</span></td><td>' + (applicable(c) ? (r.s ? lib[r.s] : 'À renseigner') : 'Hors profil') + '</td><td data-no-i18n>' + esc(r.n || '') + '</td></tr>'; }); });
    $('res-detail').innerHTML = t;
  }
  window.addEventListener('bmb-lang', function () { afficher(false); });

  function toast(m) { var el = $('toast'); el.textContent = m; el.classList.add('show'); setTimeout(function () { el.classList.remove('show'); }, 3000); }
  function exporter() {
    var synthese = {}; G.domaines.forEach(function (d) { synthese[d.id] = compter(d); });
    var data = { outil: 'BeeMyBlood Conformité SoHO', grille: G.version, dateGrille: G.date, date: new Date().toISOString(), profil: etat.profil, reponses: etat.rep, synthese: synthese };
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }); var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'beemyblood-conformite-soho-' + new Date().toISOString().slice(0, 10) + '.json'; document.body.appendChild(a); a.click(); a.remove();
    toast(T('Réponses enregistrées dans un fichier.'));
  }
  function importer(f) {
    var lr = new FileReader();
    lr.onload = function () {
      try {
        var d = JSON.parse(lr.result);
        if (!d || d.outil !== 'BeeMyBlood Conformité SoHO' || typeof d.reponses !== 'object') throw new Error('format');
        var propre = {}, ok = {};
        G.domaines.forEach(function (dm) { dm.crit.forEach(function (c, i) { ok[idc(dm, i)] = 1; }); });
        Object.keys(d.reponses).forEach(function (k) { var r = d.reponses[k]; if (!ok[k] || !r) return; propre[k] = {}; if (['oui', 'partiel', 'non', 'so'].indexOf(r.s) >= 0) propre[k].s = r.s; if (typeof r.n === 'string') propre[k].n = r.n.slice(0, 4000); });
        var pf = d.profil || {};
        etat = { profil: { type: ['regional', 'hopital', 'collecte'].indexOf(pf.type) >= 0 ? pf.type : 'regional', etab: ['?', 'oui', 'non'].indexOf(pf.etab) >= 0 ? pf.etab : '?', critique: ['?', 'oui', 'non'].indexOf(pf.critique) >= 0 ? pf.critique : '?' }, rep: propre };
        sauver(); ['type', 'etab', 'critique'].forEach(function (k) { $(k).value = etat.profil[k]; });
        if (courante === 'profil') afficher(false); else aller('profil');
        toast(T(d.grille === G.version ? 'Réponses chargées.' : 'Réponses chargées. Le fichier vient d’une autre version de la grille: vérifiez-les.'));
      } catch (e) { toast(T('Ce fichier ne vient pas de cet outil.')); }
    };
    lr.readAsText(f);
  }
  $('b-imprimer').addEventListener('click', function () { window.print(); });
  $('b-export').addEventListener('click', exporter);
  $('b-import').addEventListener('click', function () { $('f-import').click(); });
  $('b-import2').addEventListener('click', function () { $('f-import').click(); });
  $('f-import').addEventListener('change', function (e) { if (e.target.files[0]) importer(e.target.files[0]); e.target.value = ''; });
  $('b-reinit').addEventListener('click', function () { if (!confirm(T('Effacer toutes les réponses?'))) return; etat = { profil: { type: 'regional', etab: '?', critique: '?' }, rep: {} }; try { localStorage.removeItem(CLE); } catch (e) {} ['type', 'etab', 'critique'].forEach(function (k) { $(k).value = etat.profil[k]; }); aller('etablissement'); });
  // l'impression montre le profil complet, écarts repliés compris
  window.addEventListener('beforeprint', function () { if (courante !== 'profil') { $('e-profil').hidden = false; calculer(); } document.querySelectorAll('.ecarts-suite').forEach(function (d) { d.open = true; }); });
  window.addEventListener('afterprint', function () { if (courante !== 'profil') $('e-profil').hidden = true; });
  afficher();
})();
