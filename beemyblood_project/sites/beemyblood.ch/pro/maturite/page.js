// ---------- Grille de maturité, version 1.1 (critères, stades et calculs inchangés) ----------
var DIMS = [
  {id:'donnees', ico:'🔗', nom:'Données et raccordement', desc:'Comment vos données sortent du système de production et y reviennent.', zero:['Les données restent enfermées dans le logiciel de production', 'Toute extraction se demande à l’éditeur du logiciel, souvent contre paiement.'], crit:[
    ['Les données de stock, de dons et de commandes peuvent être extraites du système de production', 'Au moins sous forme de fichier, par une personne du service.'],
    ['Des exports structurés sont produits à intervalle régulier', 'Fichiers avec un format stable, au moins chaque semaine.'],
    ['Un dictionnaire des données est tenu à jour', 'Chaque champ exporté est défini, avec son unité et sa source.'],
    ['Les publications ouvertes sont automatisées', 'Stocks par groupe et dates de collecte publiés sans ressaisie.'],
    ['Une interface de lecture aux formats ouverts est en service', 'HL7 FHIR ou HL7 v2, identifiants ISBT 128, documentée.'],
    ['Des écritures encadrées reviennent dans le système de production', 'Recommandations ou réservations soumises à validation humaine, connecteur validé.'],
    ['L’échange fonctionne dans les deux sens, validé et audité', 'Connecteur validé GAMP 5, suite de tests de conformité exécutée à chaque version.'],
  ]},
  {id:'donneur', ico:'🩸', nom:'Parcours donneur', desc:'Réservation, rappels, retour d’impact, fidélisation.', zero:['Le donneur s’informe par téléphone ou sur place', 'Horaires et lieux de collecte absents du web, ou périmés.'], crit:[
    ['Les horaires et lieux de collecte sont publiés en ligne', 'Page à jour, consultable sur téléphone.'],
    ['La réservation en ligne est possible', 'Par un outil propre ou par le canal national.'],
    ['Un rappel est envoyé avant chaque rendez-vous', 'Courriel ou message, au moins la veille.'],
    ['Le donneur reçoit un retour sur l’usage de son don', 'Message ou tableau de bord après qualification.'],
    ['Les rappels sont réglés sur le besoin', 'Prochaine date d’aptitude, retour des inactifs, appel ciblé par groupe.'],
    ['Le retour au deuxième don et les absences sont mesurés et suivis', 'Indicateurs mensuels avec objectif.'],
    ['Le parcours est personnalisé selon le profil du donneur', 'Phénotype, historique, préférences de notification, et résultats mesurés sur une cohorte.'],
  ]},
  {id:'quotidien', ico:'🗂️', nom:'Quotidien du centre', desc:'Agenda, accueil, consentement, journal, rapports.', zero:['L’activité du centre se gère sur papier', 'Agenda, questionnaire et registre tenus à la main.'], crit:[
    ['Un agenda partagé gère les créneaux et les lits', 'Outil unique pour toute l’équipe.'],
    ['Le questionnaire médical peut être préparé à l’avance par le donneur', 'En ligne ou sur tablette à l’accueil.'],
    ['Un journal des opérations est tenu et consultable', 'Qui a fait quoi et quand, pour chaque don.'],
    ['Les rapports d’activité sont produits sans ressaisie', 'Clôture de journée et exports en un clic.'],
    ['Le consentement est recueilli et conservé électroniquement', 'Signature confirmée, horodatée, retrouvable.'],
    ['Le journal est infalsifiable', 'Chaque écriture porte l’empreinte de la précédente ; un contrôle détecte toute modification.'],
    ['L’attente en salle est rendue lisible aux donneurs et pilotée', 'Écran de salle par codes, temps d’attente mesuré et réduit.'],
  ]},
  {id:'anticipation', ico:'📈', nom:'Anticipation', desc:'Prévision des stocks, scénarios, décisions comparées.', zero:['Le stock se compte à la main, à la demande', 'Le niveau par groupe se connaît après un inventaire.'], crit:[
    ['Le stock par groupe est connu chaque jour', 'Chiffre disponible le matin, sans recalcul manuel.'],
    ['Des seuils d’alerte par groupe déclenchent une action', 'Seuils écrits, appliqués de la même façon par tous.'],
    ['Les jours de couverture sont calculés automatiquement', 'Stock rapporté à la demande habituelle, par groupe.'],
    ['Une prévision à sept jours est produite et consultée', 'Fondée sur l’historique et la saisonnalité.'],
    ['La prévision porte sa marge d’incertitude et sa précision est mesurée', 'Erreur suivie dans le temps, marge affichée.'],
    ['Des scénarios sont comparés avant de décider', 'Collecte supplémentaire, appel ciblé, événement : effets comparés à conditions égales.'],
    ['Le jumeau numérique est calibré sur les données réelles et alerte à quatorze jours', 'Signaux hospitaliers intégrés, recalibration périodique documentée.'],
  ]},
  {id:'phenotype', ico:'🧬', nom:'Phénotypes et équité', desc:'Donneurs rares, appariement, indicateurs d’équité.', zero:['Seuls le groupe ABO et le Rhésus sont enregistrés', 'Le phénotype étendu se détermine au cas par cas, pour un patient.'], crit:[
    ['Les phénotypes étendus des donneurs réguliers sont enregistrés', 'Au-delà du groupe et du Rhésus, pour une part définie des donneurs.'],
    ['Les donneurs rares sont identifiés et inscrits au registre national', 'Procédure écrite, inscription vérifiée.'],
    ['La recherche de poches compatibles par profil est possible sans appel téléphonique', 'Recherche par marqueurs dans un outil.'],
    ['Le recrutement cible les communautés où les phénotypes manquent', 'Actions datées, avec relais communautaires.'],
    ['Un score de rareté oriente le suivi des donneurs', 'Priorité de rappel et de fidélisation selon la rareté.'],
    ['L’appariement des poches aux patients transfusés régulièrement est assisté', 'Proposition multicritère, décision humaine.'],
    ['Les indicateurs d’équité sont publiés', 'Couverture du registre, délai de réunion des poches, substitutions, en ligne.'],
  ]},
  {id:'vigilance', ico:'🛡️', nom:'Vigilance et conformité', desc:'Traçabilité, déclarations, préparation aux exigences SoHO.', zero:['L’étiquetage et le suivi des poches sont manuels', 'Reconstituer un parcours demande de croiser plusieurs registres papier.'], crit:[
    ['Chaque poche est identifiée au standard ISBT 128', 'Étiquetage et lecture par code-barres.'],
    ['Le chemin donneur, poche, patient peut être reconstitué', 'En moins d’une journée, sur demande.'],
    ['Les réactions et incidents sont déclarés selon une procédure écrite', 'Formulaire Swissmedic rempli à partir des données du dossier.'],
    ['Le chemin donneur, poche, patient est reconstitué en un clic', 'Traçabilité immédiate dans un outil.'],
    ['Les déclarations sont préparées automatiquement', 'Champs préremplis, complétude vérifiée.'],
    ['Les exports réglementaires sont produits au format exigé', 'Registres et alertes prêts pour une inspection.'],
    ['La conformité aux exigences SoHO est démontrée', 'Inspection blanche réussie, plan d’urgence et alerte rapide en place.'],
  ]},
  {id:'securite', ico:'🔐', nom:'Gouvernance et sécurité', desc:'Protection des données, identité, hébergement, audit.', zero:['Les comptes sont partagés entre collègues', 'Les accès tiennent à un mot de passe commun.'], crit:[
    ['Chaque utilisateur a son propre compte', 'Fin des comptes partagés.'],
    ['Les droits d’accès sont définis par rôle et revus chaque année', 'Liste des rôles, revue datée.'],
    ['Une convention de données existe pour chaque échange avec l’extérieur', 'Finalités, minimisation, durée de conservation.'],
    ['Les données sont hébergées en Suisse ou dans un cadre équivalent', 'Contrat d’hébergement vérifié.'],
    ['L’authentification est forte', 'Second facteur ou identité électronique.'],
    ['Les accès et les actions sont journalisés et audités', 'Revue périodique des journaux, écarts traités.'],
    ['Le service est certifié ou audité par un tiers', 'ISO 27001 ou audit indépendant équivalent, renouvelé.'],
  ]},
  {id:'patients', ico:'💛', nom:'Patients et communautés', desc:'Information, co-conception, transparence.', zero:['L’information des patients est orale', 'Elle dépend de la personne présente ce jour-là.'], crit:[
    ['Les patients transfusés disposent d’une information écrite sur leur parcours', 'Document ou page à jour.'],
    ['Un canal permet aux patients et aux associations de poser des questions', 'Adresse, permanence ou assistant en ligne.'],
    ['Les associations de patients et de donneurs sont consultées', 'Au moins une rencontre par an, compte rendu.'],
    ['Des outils sont co-conçus avec les patients et les donneurs', 'Ateliers documentés, partenaires patients associés.'],
    ['Un espace numérique dédié aux patients transfusés est en usage', 'Parcours, droits, préparation des traitements.'],
    ['Les partenaires patients sont rémunérés et associés aux décisions', 'Rôle formalisé, participation aux comités.'],
    ['Les indicateurs du service sont publiés dans un observatoire accessible à tous', 'Mise à jour au moins trimestrielle.'],
  ]},
];
// Ligne de mots-clés sous le titre : la description quand elle en est déjà une, sinon une ligne écrite pour l'en-tête
var MOTS = { donnees: 'Extraction, exports, formats ouverts, échange dans les deux sens' };
var CLE = 'bmb_maturite_v1', CLE_ETAB = 'bmb_maturite_etab';
var etat = {};
try { etat = JSON.parse(localStorage.getItem(CLE) || '{}'); } catch (e) { etat = {}; }
var T = function (s) { return window.bmbT ? window.bmbT(s) : s; };
function $(id) { return document.getElementById(id); }

// ---------- Calcul (inchangé) ----------
function stade(id) { var a = etat[id] || []; var s = 0; for (var i = 0; i < 7; i++) { if (a[i]) s = i + 1; else break; } return s; }
function stadeGlobal() { return Math.min.apply(null, DIMS.map(function (d) { return stade(d.id); })); }
function majEntete() { $('hdr-stage').textContent = stadeGlobal() + ' / 7'; }
function coche(id, i, v) { etat[id] = etat[id] || [false, false, false, false, false, false, false]; etat[id][i] = v; try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) {} majDim(id); majEntete(); afficher(false, true); }
function majDim(id) {
  var s = stade(id), a = etat[id] || []; $('dim-stade').textContent = s;
  for (var i = 0; i < 7; i++) { var li = $('li-' + id + '-' + (i + 1)); if (!li) continue; li.classList.toggle('ok', i < s); li.classList.toggle('skip', !!a[i] && i >= s); }
}

// ---------- Étapes : huit dimensions, puis le résultat ----------
function etapes() { var l = DIMS.map(function (d, i) { return { id: 'dim-' + d.id, d: d, n: i + 1 }; }); l.push({ id: 'resultat', nom: 'Résultat' }); return l; }
var courante = '';
function aller(id) { if (location.hash.slice(1) === id) afficher(); else location.hash = id; }
function afficher(focus, seulCompte) {
  var l = etapes(), id = location.hash.slice(1), k = 0;
  l.forEach(function (e, i) { if (e.id === id) k = i; });
  var e = l[k], changement = courante !== e.id; courante = e.id;
  $('e-dim').hidden = !e.d; $('resultats').hidden = !!e.d; $('appel').hidden = !e.d;
  if (e.d && !seulCompte) dessinerDim(e.d);
  if (!e.d && !seulCompte) calculer();
  $('ouTitre').textContent = e.d ? T('Dimension {0} sur {1}').replace('{0}', e.n).replace('{1}', DIMS.length) : T('Résultat');
  $('ouCompte').textContent = e.d ? T('stade {0} sur 7').replace('{0}', stade(e.d.id)) : '';
  $('barre').style.width = Math.round(k / (l.length - 1) * 100) + '%';
  $('listeEtapes').innerHTML = l.map(function (x) {
    var c = x.d ? '<span class="cpt" data-no-i18n>' + T('stade {0} sur 7').replace('{0}', stade(x.d.id)) + '</span>' : '';
    return '<li><button type="button" data-aller="' + x.id + '"' + (x.id === e.id ? ' aria-current="step"' : '') + '><span data-no-i18n>' + (x.d ? x.n + '. ' + T(x.d.nom) : T(x.nom)) + '</span>' + c + '</button></li>';
  }).join('');
  $('precedent').textContent = T('Précédent'); $('precedent').hidden = k === 0;
  $('suivant').hidden = k === l.length - 1;
  $('suivant').textContent = T(e.n === DIMS.length ? 'Voir mon résultat' : 'Suivant');
  majEntete();
  if (changement && focus !== false) { $('sommaire').open = false; var h = e.d ? $('dim-titre') : $('res-titre'); var y = $('ouTitre').getBoundingClientRect().top + window.scrollY - 90; if (window.scrollY > y) window.scrollTo(0, Math.max(0, y)); h.focus({ preventScroll: true }); }
}
function decaler(n) { var l = etapes(), k = 0; l.forEach(function (e, i) { if (e.id === courante) k = i; }); if (l[k + n]) aller(l[k + n].id); }
window.addEventListener('hashchange', function () { afficher(); });
$('precedent').addEventListener('click', function () { decaler(-1); });
$('suivant').addEventListener('click', function () { decaler(1); });
$('listeEtapes').addEventListener('click', function (ev) { var b = ev.target.closest('[data-aller]'); if (b) aller(b.dataset.aller); });

function dessinerDim(d) {
  $('dim-ico').textContent = d.ico;
  $('dim-titre').textContent = T(d.nom);
  $('dim-mots').textContent = T(MOTS[d.id] || d.desc);
  $('dim-zero').textContent = T(d.zero[0]) + '. ' + T(d.zero[1]);
  var h = '';
  d.crit.forEach(function (c, i) {
    var id = d.id + '-' + (i + 1), chk = (etat[d.id] || [])[i] ? ' checked' : '';
    h += '<li id="li-' + id + '"><label class="ligne" for="' + id + '"><span class="n">' + (i + 1) + '</span><input type="checkbox" id="' + id + '"' + chk + ' onchange="coche(\'' + d.id + '\',' + i + ',this.checked)"><span class="txt">' + c[0] + '</span></label>'
      + '<button type="button" class="det-b" aria-expanded="false" aria-controls="det-' + id + '">Voir le détail</button><p class="det" id="det-' + id + '" hidden>' + c[1] + '</p></li>';
  });
  $('crit').innerHTML = h;
  majDim(d.id);
}
$('crit').addEventListener('click', function (ev) { var b = ev.target.closest('.det-b'); if (!b) return; var o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', o ? 'true' : 'false'); $(b.getAttribute('aria-controls')).hidden = !o; });

var PHRASES = ['Le numérique reste à construire : les données existent mais ne sortent pas du système de production.', 'Premiers exports en place. Le prochain palier consiste à rendre ces exports réguliers et documentés.', 'L’établissement publie et exporte. Les outils en ligne pour les donneurs et le journal des opérations sont les prochains chantiers.', 'Base solide. Le raccordement en lecture et la prévision ouvrent le stade suivant.', 'L’établissement lit ses données par formats ouverts et anticipe. Consentement électronique, marge d’incertitude et indicateurs suivis mènent au stade 5.', 'Établissement avancé. Scénarios comparés, écritures encadrées et appariement assisté conduisent au stade 6.', 'Établissement de référence. Il reste l’échange validé dans les deux sens, la conformité SoHO démontrée et la publication des indicateurs.', 'Établissement exemplaire. La filière a besoin de votre retour d’expérience.'];
function fr(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '’'); }
// date du résultat dans la langue choisie ; le navigateur ne connaît pas les mois en romanche
var MOIS_RM = ['schaner', 'favrer', 'mars', 'avrigl', 'matg', 'zercladur', 'fanadur', 'avust', 'settember', 'october', 'november', 'december'];
function dateLongue(d) {
  if (window.bmbLangue === 'rm') return d.getDate() + ' da ' + MOIS_RM[d.getMonth()] + ' ' + d.getFullYear();
  return d.toLocaleDateString(window.bmbLocale || 'fr-CH', { day: 'numeric', month: 'long', year: 'numeric' });
}
window.addEventListener('bmb-lang', function () { afficher(false); });
function calculer() {
  var g = stadeGlobal();
  $('res-stage').firstChild.textContent = g;
  $('res-stage-lbl').textContent = 'stade global sur 7';
  $('res-date').textContent = dateLongue(new Date());
  $('res-phrase').textContent = PHRASES[g];
  var bars = ''; DIMS.forEach(function (d) { var s = stade(d.id); bars += '<div class="bar"><span>' + d.ico + ' ' + d.nom + '</span><div class="tr"><div class="fl" style="width:' + (s / 7 * 100) + '%"></div></div><b>' + s + '</b></div>'; });
  $('res-bars').innerHTML = bars;
  // écarts, triés par stade croissant
  var tri = DIMS.slice().sort(function (a, b2) { return stade(a.id) - stade(b2.id); }); var gaps = '';
  tri.forEach(function (d) { var s = stade(d.id); if (s >= 7) return; var c = d.crit[s]; gaps += '<li><b>' + d.nom + ' · vers le stade ' + (s + 1) + '</b> ' + c[0] + '<small>' + c[1] + (s === 0 ? ' Point de départ : ' + d.zero[0].charAt(0).toLowerCase() + d.zero[0].slice(1) + '.' : '') + '</small></li>'; });
  // les trois dimensions les plus en retard d'abord, les autres repliées
  var lg = gaps.split('</li>').filter(Boolean).map(function (x) { return x + '</li>'; });
  $('res-gaps').innerHTML = lg.length ? lg.slice(0, 3).join('') : '<li>Toutes les dimensions sont au stade 7.</li>';
  $('res-gaps-suite').hidden = lg.length <= 3; $('res-gaps-plus').innerHTML = lg.slice(3).join('');
  $('res-gaps-sum').textContent = T('Voir les {0} autres dimensions').replace('{0}', Math.max(0, lg.length - 3));
  radar(DIMS.map(function (d) { return stade(d.id); }));
  var poches = +$('poches').value || 0, rdv = +$('rdv').value || 0, postes = +$('postes').value || 0;
  var ecart = function (id) { return (7 - stade(id)) / 7; };
  var lev = [
    ['Achats hors canton évités', 'Une poche sur cinq achetée à 267 francs, un cinquième évitable, pondéré par l’écart en anticipation', poches * 0.2 * 0.2 * 267 * ecart('anticipation')],
    ['Absences aux rendez-vous réduites', 'Un rendez-vous sur dix manqué, un tiers évitable, 150 francs le créneau, pondéré par l’écart du parcours donneur', rdv * 0.1 * (1 / 3) * 150 * ecart('donneur')],
    ['Péremption réduite', 'Un point de péremption en moins à 200 francs la poche, pondéré par l’écart en anticipation et en données', poches * 0.01 * 200 * (ecart('anticipation') + ecart('donnees')) / 2],
    ['Temps administratif libéré', 'Une heure par jour et par poste, 250 jours, 60 francs, pondérée par l’écart du quotidien', postes * 250 * 60 * ecart('quotidien')],
  ];
  var tot = 0, rows = ''; lev.forEach(function (x) { tot += x[2]; rows += '<tr><td>' + x[0] + '</td><td style="color:var(--slate-400)">' + x[1] + '</td><td class="num">' + fr(x[2]) + ' fr.</td></tr>'; });
  $('res-val').innerHTML = rows; $('res-val-tot').textContent = fr(tot) + ' fr. par an';
}
function radar(v) {
  var n = v.length, cx = 190, cy = 190, R = 140, s = '';
  for (var k = 1; k <= 7; k++) { var pts = []; for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; pts.push((cx + R * k / 7 * Math.cos(a)).toFixed(1) + ',' + (cy + R * k / 7 * Math.sin(a)).toFixed(1)); } s += '<polygon points="' + pts.join(' ') + '" fill="none" stroke="' + (k === 7 ? 'var(--field-line)' : 'rgba(var(--gold-rgb),.16)') + '" stroke-width="1"/>'; }
  var poly = [];
  for (var j = 0; j < n; j++) { var a2 = -Math.PI / 2 + j * 2 * Math.PI / n; var x = cx + R * Math.cos(a2), y = cy + R * Math.sin(a2); s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="rgba(var(--gold-rgb),.16)"/>'; var lx = cx + (R + 22) * Math.cos(a2), ly = cy + (R + 22) * Math.sin(a2); s += '<text x="' + lx.toFixed(1) + '" y="' + (ly + 5).toFixed(1) + '" text-anchor="middle" font-size="15">' + DIMS[j].ico + '</text>'; poly.push((cx + R * v[j] / 7 * Math.cos(a2)).toFixed(1) + ',' + (cy + R * v[j] / 7 * Math.sin(a2)).toFixed(1)); }
  s += '<polygon points="' + poly.join(' ') + '" fill="rgba(var(--gold-rgb),.28)" stroke="var(--gold)" stroke-width="2.5" stroke-linejoin="round"/>';
  poly.forEach(function (p) { var c = p.split(','); s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="4" fill="var(--gold-light)"/>'; });
  $('radar').innerHTML = s;
}

// ---------- Valeurs de l'établissement (calcul de la valeur récupérable) ----------
try { var ve = JSON.parse(localStorage.getItem(CLE_ETAB) || 'null'); if (ve) ['type', 'poches', 'rdv', 'postes'].forEach(function (k) { if (ve[k] != null && ve[k] !== '') $(k).value = ve[k]; }); } catch (e) {}
function sauverEtab() { var o = {}; ['type', 'poches', 'rdv', 'postes'].forEach(function (k) { o[k] = $(k).value; }); try { localStorage.setItem(CLE_ETAB, JSON.stringify(o)); } catch (e) {} }
['type', 'poches', 'rdv', 'postes'].forEach(function (k) { $(k).addEventListener(k === 'type' ? 'change' : 'input', function () { sauverEtab(); calculer(); }); });

// ---------- Fichier ----------
function exporter() {
  var data = { grille: '1.1', date: new Date().toISOString(), type: $('type').value, poches: $('poches').value, rdv: $('rdv').value, postes: $('postes').value, stades: {}, reponses: etat };
  DIMS.forEach(function (d) { data.stades[d.id] = stade(d.id); }); data.stadeGlobal = stadeGlobal();
  var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }); var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'beemyblood-maturite-' + new Date().toISOString().slice(0, 10) + '.json'; document.body.appendChild(a); a.click(); a.remove();
  toast(T('Réponses enregistrées dans un fichier.'));
}
// Reprend un fichier produit par « Enregistrer mes réponses » : seules les cases des huit dimensions et les valeurs de l'établissement sont lues
function importer(f) {
  var lr = new FileReader();
  lr.onload = function () {
    try {
      var d = JSON.parse(lr.result);
      if (!d || !/^1\.\d+$/.test(String(d.grille || '')) || !d.reponses || typeof d.reponses !== 'object') throw new Error('format');
      var propre = {};
      DIMS.forEach(function (dm) { var a = d.reponses[dm.id]; if (Array.isArray(a)) propre[dm.id] = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return a[i] === true; }); });
      etat = propre; try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) {}
      if (['regional', 'hopital', 'collecte'].indexOf(d.type) >= 0) $('type').value = d.type;
      ['poches', 'rdv', 'postes'].forEach(function (k) { if (d[k] != null && /^\d{1,9}$/.test(String(d[k]))) $(k).value = d[k]; });
      sauverEtab();
      if (courante === 'resultat') afficher(false); else aller('resultat');
      toast(T('Réponses chargées.'));
    } catch (e) { toast(T('Ce fichier ne vient pas de cet outil.')); }
  };
  lr.readAsText(f);
}
$('f-import').addEventListener('change', function (e) { if (e.target.files[0]) importer(e.target.files[0]); e.target.value = ''; });
function reinit() { if (!confirm(T('Effacer toutes les réponses ?'))) return; etat = {}; try { localStorage.removeItem(CLE); } catch (e) {} aller('dim-' + DIMS[0].id); }
function toast(t) { var e = $('toast'); e.textContent = t; e.classList.add('show'); setTimeout(function () { e.classList.remove('show'); }, 2500); }
window.addEventListener('beforeprint', function () { if (courante !== 'resultat') { $('resultats').hidden = false; calculer(); } $('res-gaps-suite').open = true; });
window.addEventListener('afterprint', function () { if (courante !== 'resultat') $('resultats').hidden = true; });
afficher(false);
