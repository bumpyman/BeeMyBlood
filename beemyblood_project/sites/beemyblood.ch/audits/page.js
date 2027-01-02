(function(){
  'use strict';
  var SUPABASE_URL = 'https://uyrpozgbfklqfltnduvv.supabase.co';
  var SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5cnBvemdiZmtscWZsdG5kdXZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg4NjEwNDMsImV4cCI6MjEwNDQzNzA0M30.pKHaT9sBOvWgnNTISgfJ4Gc5N-yiiEmShGl-acPZgVE';
  var CLE = 'bmb-audit';
  // Les codes des réponses (en_place…) restent ceux de la version 1.0 : fichiers, stockage et base les lisent tels quels.
  var STATUTS = [['en_place','Oui'],['en_partie','En partie'],['absent','Non'],['sans_objet','Ne s’applique pas']];
  var LIB = { en_place:'Oui', en_partie:'En partie', absent:'Non', sans_objet:'Ne s’applique pas', '':'Sans réponse' };
  var VERDICTS = { 'Efficace':['est-ok','✓'], 'Probablement efficace':['est-probable','↗'], 'Preuves mitigées':['est-alerte','≈'], 'Sans effet démontré':['est-critique','✕'], 'Peu étudié':['est-neutre','?'] };
  var CANTONS = { GE:'Genève', VD:'Vaud', VS:'Valais', FR:'Fribourg', NE:'Neuchâtel', JU:'Jura', BE:'Berne' };
  var CLES = { rCommune:'commune', rCanton:'canton', rDate:'date', rOrganisation:'organisation', rFonctions:'fonctions', rBenevole:'benevole' };
  function $(id){ return document.getElementById(id); }
  function T(s){ return window.bmbT ? window.bmbT(s) : s; }
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function lire(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function ecrire(k, v){ try{ localStorage.setItem(k, v); return true; }catch(e){ return false; } }
  function oublier(k){ try{ localStorage.removeItem(k); }catch(e){} }
  var MOIS_RM = ['schaner','favrer','mars','avrigl','matg','zercladur','fanadur','avust','settember','october','november','december'];
  function jour(d){
    var j = d ? new Date(d + 'T12:00:00') : null; if(!j || isNaN(j)) return '';
    if(window.bmbLangue === 'rm') return j.getDate() + ' da ' + MOIS_RM[j.getMonth()] + ' ' + j.getFullYear();
    return j.toLocaleDateString(window.bmbLocale || 'fr-CH', { day:'numeric', month:'long', year:'numeric' });
  }

  var grille = null, trad = null, verdicts = {}, communes = [];
  function vide(){ return { grille:'1.1', rencontre:{ commune:'', canton:'', date:'', organisation:'', fonctions:'', benevole:'' }, reponses:{}, synthese:{ forces:'', pistes:'' }, modifie_le:'' }; }
  var etat = vide();
  try{ var s = JSON.parse(lire(CLE) || 'null'); if(s && typeof s === 'object') etat = nettoyer(s) || vide(); }catch(e){}

  // Ne garde d'un état lu (stockage ou fichier, versions 1.0 et 1.1) que les champs attendus, de taille bornée
  function nettoyer(d){
    if(!d || typeof d !== 'object' || !/^1\.\d+$/.test(String(d.grille || ''))) return null;
    function txt(v, n){ return typeof v === 'string' ? v.slice(0, n) : ''; }
    var r = d.rencontre || {}, sy = d.synthese || {}, e = vide();
    e.grille = String(d.grille);
    e.rencontre = { commune:txt(r.commune,80), canton:(CANTONS[r.canton] ? r.canton : ''), date:(/^\d{4}-\d{2}-\d{2}$/.test(r.date || '') ? r.date : ''), organisation:txt(r.organisation,120), fonctions:txt(r.fonctions,160), benevole:txt(r.benevole,60) };
    e.synthese = { forces:txt(sy.forces,2000), pistes:txt(sy.pistes,2000) };
    var rep = d.reponses || {};
    Object.keys(rep).slice(0, 200).forEach(function(k){
      if(!/^[a-z]+-\d{1,2}$/.test(k)) return;
      var v = rep[k] || {}, st = LIB[v.statut] && v.statut ? v.statut : '';
      if(st || v.note) e.reponses[k] = { statut:st, note:txt(v.note,600) };
    });
    e.modifie_le = txt(d.modifie_le, 40);
    return e;
  }
  function sauver(){
    etat.modifie_le = new Date().toISOString();
    if(grille) etat.grille = grille.version;
    if(!ecrire(CLE, JSON.stringify(etat))) dire('messageFichier', 'Ce navigateur ne garde pas les réponses. Enregistrez-les avant de fermer la page.', 'err');
  }
  function commence(){ return !!(etat.rencontre.commune || Object.keys(etat.reponses).length); }

  function tDim(d, champ){ return (trad && trad.dimensions[d.id] && trad.dimensions[d.id][champ]) || d[champ]; }
  function tCrit(c){ return (trad && trad.criteres[c.id]) || c.texte; }
  function tFiche(f){ return (trad && trad.fiches[f]) || f; }
  function badge(f){
    var v = verdicts[f]; if(!v) return '';
    var vd = VERDICTS[v] || ['est-neutre','?'];
    return '<span class="verdict ' + vd[0] + '"><span aria-hidden="true">' + vd[1] + '</span><span>' + esc(v) + '</span></span>';
  }
  function compte(d){ return d.criteres.filter(function(c){ return (etat.reponses[c.id] || {}).statut; }).length; }

  // ---------- Étapes : accueil, commune, thèmes 1 à 8, rapport, envoi ----------
  function etapes(){
    var l = [{ id:'commune', nom:'Notez la commune visitée' }];
    (grille ? grille.dimensions : []).forEach(function(d, i){ l.push({ id:'theme-' + (i + 1), nom:tDim(d,'titre'), dim:d, n:i + 1 }); });
    l.push({ id:'rapport', nom:'Votre rapport' }, { id:'envoi', nom:'Envoyer à l’équipe (facultatif)' });
    return l;
  }
  var courante = '';
  function aller(id){ if(location.hash.slice(1) === id) afficher(); else location.hash = id; }
  // focus false : pas de défilement ni de focus ; seulCompte : l'écran reste tel quel, seuls les compteurs changent
  function afficher(focus, seulCompte){
    var id = location.hash.slice(1), l = etapes(), k = -1;
    l.forEach(function(e, i){ if(e.id === id) k = i; });
    if(k < 0 || !grille){ courante = ''; $('accueil').hidden = false; $('parcours').hidden = true; $('reprendreVisite').hidden = !commence(); return; }
    var e = l[k], changement = courante !== id; courante = id;
    $('accueil').hidden = true; $('parcours').hidden = false;
    ['commune','theme','rapport','envoi'].forEach(function(x){ $('e-' + x).hidden = x !== (e.dim ? 'theme' : e.id); });
    if(e.dim && !seulCompte) dessinerTheme(e.dim);
    if(e.id === 'rapport' && !seulCompte) dessinerResume();
    // progression
    var titre = e.dim ? T('Thème {0} sur {1}').replace('{0}', e.n).replace('{1}', grille.dimensions.length) : T(e.nom);
    $('ouTitre').textContent = titre;
    $('ouCompte').textContent = e.dim ? compte(e.dim) + ' / ' + e.dim.criteres.length : '';
    $('barre').style.width = Math.round(k / (l.length - 1) * 100) + '%';
    $('listeEtapes').innerHTML = l.map(function(x){
      var c = x.dim ? '<span class="cpt" data-no-i18n>' + compte(x.dim) + ' / ' + x.dim.criteres.length + '</span>' : '';
      return '<li><button type="button" data-aller="' + x.id + '"' + (x.id === id ? ' aria-current="step"' : '') + '><span' + (x.dim ? ' data-no-i18n' : '') + '>' + esc(x.dim ? x.n + '. ' + x.nom : x.nom) + '</span>' + c + '</button></li>';
    }).join('');
    $('precedent').textContent = T('Précédent');
    $('suivant').hidden = k === l.length - 1;
    $('suivant').textContent = T(e.id === 'commune' ? 'Commencer les questions' : (e.n === grille.dimensions.length ? 'Voir votre rapport' : (e.id === 'rapport' ? 'Envoyer à l’équipe' : 'Suivant')));
    if(changement && focus !== false){ $('sommaire').open = false; window.scrollTo(0, 0); var h = document.querySelector('#parcours .ecran:not([hidden]) h2'); if(h) h.focus({ preventScroll:true }); }
  }
  function decaler(n){
    var l = etapes(), k = -1; l.forEach(function(e, i){ if(e.id === courante) k = i; });
    if(k + n < 0){ location.hash = ''; history.replaceState(null, '', location.pathname + location.search); afficher(); $('commencer').focus(); return; }
    if(l[k + n]) aller(l[k + n].id);
  }
  window.addEventListener('hashchange', function(){ afficher(); });
  $('precedent').addEventListener('click', function(){ decaler(-1); });
  $('suivant').addEventListener('click', function(){ decaler(1); });
  $('listeEtapes').addEventListener('click', function(e){ var b = e.target.closest('[data-aller]'); if(b) aller(b.dataset.aller); });
  $('commencer').addEventListener('click', function(){ aller('commune'); });
  $('reprendreVisite').addEventListener('click', function(){
    var cible = 'commune';
    if(etat.rencontre.commune && grille){ cible = 'rapport'; for(var i = 0; i < grille.dimensions.length; i++){ if(compte(grille.dimensions[i]) < grille.dimensions[i].criteres.length){ cible = 'theme-' + (i + 1); break; } } }
    aller(cible);
  });

  // ---------- Un thème ----------
  function dessinerTheme(d){
    $('tTheme').textContent = tDim(d,'titre');
    $('introTheme').textContent = tDim(d,'intro');
    $('questions').innerHTML = d.criteres.map(function(c){
      var r = etat.reponses[c.id] || {};
      return '<fieldset class="q" data-c="' + c.id + '"><legend data-no-i18n>' + esc(tCrit(c)) + '</legend>'
        + '<div class="rep">' + STATUTS.map(function(s){ return '<label><input type="radio" name="c-' + c.id + '" value="' + s[0] + '"' + (r.statut === s[0] ? ' checked' : '') + '><span>' + s[1] + '</span></label>'; }).join('') + '</div>'
        + '<div class="plus"><button type="button" class="lien" aria-expanded="false" aria-controls="p-' + c.id + '">Pourquoi cette question ?</button>'
        + '<button type="button" class="lien" aria-expanded="' + (r.note ? 'true' : 'false') + '" aria-controls="z-' + c.id + '">' + (r.note ? 'Note' : 'Ajouter une note') + '</button></div>'
        + '<div class="pourquoi" id="p-' + c.id + '" hidden><p>Elle vient de ces bonnes pratiques du Référentiel BeeMyBlood. Le verdict dit ce que montrent les études.</p><ul>'
        + c.fiches.map(function(f){ return '<li><a href="../referentiel/?q=' + encodeURIComponent(f) + '" data-no-i18n>' + esc(tFiche(f)) + '</a>' + badge(f) + '</li>'; }).join('') + '</ul></div>'
        + '<div class="zone-note" id="z-' + c.id + '"' + (r.note ? '' : ' hidden') + '><label for="n-' + c.id + '">Note</label><textarea id="n-' + c.id + '" data-c="' + c.id + '" maxlength="600" data-no-i18n>' + esc(r.note || '') + '</textarea></div>'
        + '</fieldset>';
    }).join('');
  }
  $('questions').addEventListener('click', function(e){
    var b = e.target.closest('.lien'); if(!b) return;
    var p = $(b.getAttribute('aria-controls')), o = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', o ? 'true' : 'false'); p.hidden = !o;
    if(o && p.classList.contains('zone-note')) p.querySelector('textarea').focus();
  });

  // ---------- Rapport ----------
  function dessinerResume(){
    if(!grille) return;
    var oui = [], partie = [], non = [], n = 0, total = 0;
    grille.dimensions.forEach(function(d){ d.criteres.forEach(function(c){
      total++; var st = (etat.reponses[c.id] || {}).statut || ''; if(st) n++;
      if(st === 'en_place') oui.push(c); if(st === 'en_partie') partie.push(c); if(st === 'absent') non.push(c);
    }); });
    var qui = [];
    if(etat.rencontre.commune) qui.push('<span data-no-i18n>' + esc(etat.rencontre.commune) + '</span>');
    if(etat.rencontre.date) qui.push('<span data-no-i18n>' + esc(jour(etat.rencontre.date)) + '</span>');
    $('resumeQui').innerHTML = (qui.length ? qui.join(' · ') + ' · ' : '') + '<span data-no-i18n>' + esc(T('{0} questions répondues sur {1}.').replace('{0}', n).replace('{1}', total)) + '</span>';
    function liste(rows){ return '<ul>' + rows.map(function(c){ return '<li data-no-i18n>' + esc(tCrit(c)) + '</li>'; }).join('') + '</ul>'; }
    $('listeOui').innerHTML = oui.length ? liste(oui) : '<p class="vide">Rien pour le moment.</p>';
    // Deux ou trois pistes d'abord : ce qui est déjà en partie fait, puis ce qui manque ; le reste est replié.
    var pistes = partie.concat(non), tete = pistes.slice(0, 3), reste = pistes.slice(3);
    $('listePistes').innerHTML = pistes.length ? liste(tete) + (reste.length ? '<details><summary data-no-i18n>' + esc(T('Voir les {0} autres pistes').replace('{0}', reste.length)) + '</summary>' + liste(reste) + '</details>' : '') : '<p class="vide">Rien pour le moment.</p>';
    $('sForces').value = etat.synthese.forces || '';
    $('sPistes').value = etat.synthese.pistes || '';
  }

  // ---------- Version imprimée ----------
  function imprimable(){
    if(!grille) return;
    var r = etat.rencontre, lignes = [['Commune', r.commune], ['Canton', r.canton ? CANTONS[r.canton] : ''], ['Date de la visite', jour(r.date)], ['Qui vous a reçu ?', r.fonctions], ['Autre organisation présente', r.organisation], ['Bénévole', r.benevole]];
    var h = '<table><tbody>' + lignes.filter(function(x){ return x[1]; }).map(function(x){ return '<tr><th scope="row">' + T(x[0]) + '</th><td data-no-i18n>' + esc(x[1]) + '</td></tr>'; }).join('') + '</tbody></table>';
    var oui = [], pistes = [];
    grille.dimensions.forEach(function(d){ d.criteres.forEach(function(c){ var st = (etat.reponses[c.id] || {}).statut; if(st === 'en_place') oui.push(c); if(st === 'en_partie' || st === 'absent') pistes.push(c); }); });
    function liste(rows){ return rows.length ? '<ul>' + rows.map(function(c){ return '<li data-no-i18n>' + esc(tCrit(c)) + '</li>'; }).join('') + '</ul>' : '<p>' + T('Rien pour le moment.') + '</p>'; }
    h += '<h2>' + T('Ce que la commune fait déjà') + '</h2>' + liste(oui) + '<h2>' + T('Pistes à discuter') + '</h2>' + liste(pistes);
    if(etat.synthese.forces) h += '<h2>' + T('Points forts à faire connaître') + '</h2><p class="texte" data-no-i18n>' + esc(etat.synthese.forces) + '</p>';
    if(etat.synthese.pistes) h += '<h2>' + T('Pistes retenues avec la commune') + '</h2><p class="texte" data-no-i18n>' + esc(etat.synthese.pistes) + '</p>';
    h += '<h2>' + T('Toutes les réponses') + '</h2>';
    grille.dimensions.forEach(function(d){
      h += '<h3 data-no-i18n>' + esc(tDim(d,'titre')) + '</h3><table><tbody>' + d.criteres.map(function(c){ var x = etat.reponses[c.id] || {}; return '<tr><td data-no-i18n>' + esc(tCrit(c)) + (x.note ? '<br><em>' + esc(x.note) + '</em>' : '') + '</td><td style="width:24%" data-no-i18n>' + esc(T(LIB[x.statut || ''])) + '</td></tr>'; }).join('') + '</tbody></table>';
    });
    $('imprimable').innerHTML = h;
  }
  window.addEventListener('beforeprint', imprimable);

  // ---------- Saisie ----------
  function remplirChamps(){ Object.keys(CLES).forEach(function(id){ $(id).value = etat.rencontre[CLES[id]] || ''; }); listeCommunes(); }
  function listeCommunes(){
    var c = $('rCanton').value;
    $('listeCommunes').innerHTML = communes.filter(function(x){ return !c || x[1] === c; }).map(function(x){ return '<option value="' + esc(x[0]) + '">'; }).join('');
  }
  document.addEventListener('input', function(e){
    var el = e.target;
    if(CLES[el.id]){ etat.rencontre[CLES[el.id]] = el.value; if(el.id === 'rCanton') listeCommunes(); sauver(); return; }
    if(el.id === 'sForces' || el.id === 'sPistes'){ etat.synthese[el.id === 'sForces' ? 'forces' : 'pistes'] = el.value; sauver(); return; }
    if(el.tagName === 'TEXTAREA' && el.dataset.c){ var r = etat.reponses[el.dataset.c] || (etat.reponses[el.dataset.c] = { statut:'', note:'' }); r.note = el.value; sauver(); }
  });
  document.addEventListener('change', function(e){
    var el = e.target;
    if(el.id === 'rCanton' || el.id === 'rDate'){ etat.rencontre[CLES[el.id]] = el.value; if(el.id === 'rCanton') listeCommunes(); sauver(); return; }
    if(el.type === 'radio' && el.name.indexOf('c-') === 0){
      var id = el.name.slice(2), r = etat.reponses[id] || (etat.reponses[id] = { statut:'', note:'' });
      r.statut = el.value; sauver(); afficher(false, true);
    }
  });

  // ---------- Fichier ----------
  function dire(id, texte, type){ var m = $(id); m.className = 'message ' + type; m.textContent = T(texte); }
  $('imprimer').addEventListener('click', function(){ imprimable(); window.print(); });
  $('exporter').addEventListener('click', function(){
    var nom = 'audit-' + ((etat.rencontre.commune || 'commune').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'commune') + '-' + (etat.rencontre.date || new Date().toISOString().slice(0,10)) + '.json';
    if(grille) etat.grille = grille.version;
    var blob = new Blob([JSON.stringify(etat, null, 1)], { type:'application/json' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nom; document.body.appendChild(a); a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    dire('messageFichier', 'Le fichier est enregistré dans vos téléchargements.', 'ok');
  });
  Array.prototype.forEach.call(document.querySelectorAll('.importer'), function(champ){
    champ.addEventListener('change', function(){
      var f = champ.files[0], msg = courante ? 'messageFichier' : 'messageAccueil'; if(!f) return;
      if(f.size > 200000){ dire(msg, 'Ce fichier ne vient pas de cette page.', 'err'); champ.value = ''; return; }
      var lecteur = new FileReader();
      lecteur.onload = function(){
        var d = null; try{ d = nettoyer(JSON.parse(lecteur.result)); }catch(e){ d = null; }
        champ.value = '';
        if(!d){ dire(msg, 'Ce fichier ne vient pas de cette page.', 'err'); return; }
        if(commence() && !confirm(T('Remplacer les réponses en cours par celles du fichier ?'))) return;
        etat = d; sauver(); remplirChamps();
        if(courante) afficher(false); else aller('rapport');
        dire('messageFichier', 'Les réponses sont reprises.', 'ok');
      };
      lecteur.readAsText(f);
    });
  });
  $('effacer').addEventListener('click', function(){
    if(!confirm(T('Effacer toutes les réponses ? Enregistrez-les d’abord si vous voulez les garder.'))) return;
    etat = vide(); oublier(CLE); remplirChamps(); dessinerResume();
    dire('messageFichier', 'Toutes les réponses sont effacées.', 'ok');
  });

  // ---------- Envoi à l'équipe : connexion par code reçu par courriel, puis fonction audit_envoyer ----------
  var sb = (window.supabase && window.supabase.createClient) ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON, { auth:{ persistSession:true, autoRefreshToken:true, detectSessionInUrl:true } }) : null;
  var courriel = '';
  function bientot(){ $('envoiBientot').hidden = false; $('envoiConnexion').hidden = true; $('envoiPret').hidden = true; }
  function ouvrir(session){ courriel = (session && session.user && session.user.email) || courriel; $('qui').textContent = courriel; $('envoiConnexion').hidden = true; $('envoiPret').hidden = false; }
  function preparerEnvoi(){
    if(!sb){ bientot(); return; }
    // Le script SQL des annonces et des audits est-il exécuté ? La lecture publique des annonces suffit à le savoir.
    sb.rpc('annonces_publiees').then(function(r){
      if(r.error){ bientot(); return; }
      sb.auth.getSession().then(function(s){ if(s.data && s.data.session) ouvrir(s.data.session); else $('envoiConnexion').hidden = false; }, function(){ $('envoiConnexion').hidden = false; });
    }, bientot);
  }
  $('cEnvoyer').addEventListener('click', function(){
    var email = $('cCourriel').value.trim().toLowerCase(), bouton = this;
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ $('cInfo').textContent = T('Vérifiez votre adresse de courriel.'); return; }
    bouton.disabled = true; courriel = email;
    sb.auth.signInWithOtp({ email:email, options:{ shouldCreateUser:true, emailRedirectTo: location.href.split('#')[0] + '#envoi' } }).then(function(r){
      bouton.disabled = false;
      if(r.error){ $('cInfo').textContent = T('Le code n’a pas pu être envoyé. Réessayez dans une minute.'); return; }
      $('etapeCourriel').hidden = true; $('etapeCode').hidden = false; $('cInfo').textContent = T('Un code vient d’être envoyé à votre adresse.'); $('cCode').focus();
    }, function(){ bouton.disabled = false; $('cInfo').textContent = T('Le code n’a pas pu être envoyé. Réessayez dans une minute.'); });
  });
  $('cValider').addEventListener('click', function(){
    var token = $('cCode').value.replace(/\s/g, '');
    if(!token){ $('cInfo').textContent = T('Saisissez le code reçu.'); return; }
    sb.auth.verifyOtp({ email:courriel, token:token, type:'email' })
      .then(function(r){ if(!r.error) return r; return sb.auth.verifyOtp({ email:courriel, token:token, type:'signup' }).then(function(r2){ return r2.error ? r : r2; }); })
      .then(function(r){
        if(r.error || !r.data || !r.data.session){ $('cInfo').textContent = T('Ce code n’est plus valable. Demandez-en un nouveau.'); $('etapeCourriel').hidden = false; $('etapeCode').hidden = true; return; }
        $('cInfo').textContent = ''; ouvrir(r.data.session); $('accordCommune').focus();
      });
  });
  $('deconnecter').addEventListener('click', function(){ sb.auth.signOut().then(function(){ $('envoiPret').hidden = true; $('envoiConnexion').hidden = false; $('etapeCourriel').hidden = false; $('etapeCode').hidden = true; $('cCode').value = ''; dire('messageEnvoi', 'Vous êtes déconnecté·e.', 'ok'); }); });
  var ERREURS = { commune_manquante:'Indiquez la commune visitée, à la première étape.', trop_envois:'Vous avez déjà fait plusieurs envois aujourd’hui. Réessayez demain.', non_connecte:'Votre session a expiré. Reconnectez-vous.', trop_long:'Votre rapport est trop long pour être envoyé. Raccourcissez les notes.' };
  $('envoyer').addEventListener('click', function(){
    if(!etat.rencontre.commune.trim()){ dire('messageEnvoi', ERREURS.commune_manquante, 'err'); return; }
    if(!Object.keys(etat.reponses).some(function(k){ return etat.reponses[k].statut; })){ dire('messageEnvoi', 'Répondez à au moins une question avant l’envoi.', 'err'); return; }
    if(!$('accordCommune').checked){ dire('messageEnvoi', 'Cochez la case qui confirme que la commune est informée.', 'err'); return; }
    var bouton = this; bouton.disabled = true; bouton.textContent = T('Envoi…');
    var p = JSON.parse(JSON.stringify(etat)); p.grille = grille ? grille.version : '1.1';
    sb.rpc('audit_envoyer', { p:p }).then(function(r){
      if(r.error) throw r.error;
      dire('messageEnvoi', 'Merci. Votre rapport est bien arrivé. L’équipe vous écrit si elle souhaite faire connaître une bonne pratique de cette commune.', 'ok');
    }).catch(function(err){
      var code = (err && err.message) || '';
      dire('messageEnvoi', ERREURS[code] || 'L’envoi n’a pas abouti. Enregistrez vos réponses et joignez le fichier à un courriel à contact@beemyblood.ch.', 'err');
    }).then(function(){ bouton.disabled = false; bouton.textContent = T('Envoyer à l’équipe'); });
  });

  // ---------- Chargement : questions, verdicts du Référentiel, communes, traductions ----------
  function traduire(){
    var l = window.bmbLangue || 'fr';
    $('dateGrille').textContent = grille ? jour(grille.date) : '';
    if(l === 'fr'){ trad = null; afficher(false); return; }
    fetch('grille.' + l + '.json?v=20261211a').then(function(r){ return r.ok ? r.json() : null; }).then(function(d){ trad = d; }, function(){ trad = null; }).then(function(){ afficher(false); });
  }
  window.addEventListener('bmb-lang', traduire);
  remplirChamps();
  fetch('grille.json?v=20261211a').then(function(r){ if(!r.ok) throw new Error('grille'); return r.json(); }).then(function(g){
    grille = g; traduire(); afficher();
    return fetch('../referentiel/pratiques.json?v=20270102a').then(function(r){ return r.ok ? r.json() : null; }).then(function(d){
      ((d && d.pratiques) || []).forEach(function(p){ verdicts[p.titre] = p.verdict; });
      afficher(false);
    }, function(){});
  }).catch(function(){ dire('etatChargement', 'Les questions n’ont pas pu se charger. Rechargez la page.', 'err'); });
  fetch('../collectes/localites.json?v=20261203').then(function(r){ return r.ok ? r.json() : null; }).then(function(d){
    if(!d || !d.communes) return;
    communes = Object.keys(d.communes).map(function(k){ return d.communes[k]; }).sort(function(a, b){ return a[0].localeCompare(b[0], 'fr'); });
    listeCommunes();
  }).catch(function(){});
  afficher();
  preparerEnvoi();
})();
