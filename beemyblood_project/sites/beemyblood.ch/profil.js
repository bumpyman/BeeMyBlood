/*
 * BeeMyBlood — Profil de la personne (espaces donneur et receveur)
 * L’espace affiche les données que la personne saisit elle-même, juste après le tutoriel d’accueil.
 * Les données restent dans le navigateur. Une personne connectée les retrouve sur ses autres appareils (fonctions Supabase profil_lire / profil_enregistrer).
 * Après « Enregistrer » : un message dit où le profil est enregistré ; sans compte, une fenêtre propose de demander un accès (préremplie, refusable pour la visite).
 * À la connexion, le profil saisi sans compte est repris dans le compte s’il est plus récent que celui du compte.
 * Inclure après acces.js : <script src="profil.js" data-espace="donneur" defer></script>
 * Affichage : tout élément portant data-profil="champ" reçoit la valeur correspondante ; data-profil-vide="texte" fixe le texte affiché quand le champ est vide.
 * Mode démonstration : les blocs fictifs portent data-demo et restent masqués tant que la personne ne l’active pas
 * (BeeProfil.demo.definir(true), ou tout élément portant data-bmb-demo="on" / "off"). Les blocs construits sur les données réelles portent data-reel.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
(function(){
  'use strict';
  var script = document.currentScript || document.querySelector('script[src*="profil.js"]');
  var ESPACE = (script && script.getAttribute('data-espace')) || 'donneur';
  var TU = ESPACE === 'donneur';
  var GROUPES = ['O−','O+','A−','A+','B−','B+','AB−','AB+'];
  // Phénotype étendu : antigènes des systèmes Rhésus, Kell, Duffy, Kidd, MNS, Lutheran et Dombrock, tels qu’ils figurent sur une carte de groupe.
  // Le champ libre « autres » accueille tout antigène absent de cette liste.
  var PHENO = [['Rhésus',[['C','C'],['c','c'],['E','E'],['e','e'],['Cw','Cʷ']]],['Kell',[['K','K'],['k','k'],['Kpa','Kpᵃ'],['Kpb','Kpᵇ']]],['Duffy',[['Fya','Fyᵃ'],['Fyb','Fyᵇ']]],['Kidd',[['Jka','Jkᵃ'],['Jkb','Jkᵇ']]],['MNS',[['M','M'],['N','N'],['S','S'],['s','s']]],['Lutheran',[['Lua','Luᵃ'],['Lub','Luᵇ']]],['Dombrock',[['Doa','Doᵃ'],['Dob','Doᵇ']]]];
  var CHAMPS = {
    donneur: [
      { id:'prenom', l:'Prénom', t:'text', req:1, ac:'given-name' },
      { id:'nom', l:'Nom', t:'text', ac:'family-name', aide:'Facultatif. Il préremplit le questionnaire médical.' },
      { id:'pseudo', l:'Pseudonyme', t:'text', aide:'Affiché à la place de ton nom dans les défis.' },
      { id:'naissance', l:'Date de naissance', t:'naissance', ac:'bday', aide:'Au format JJ.MM.AAAA, par exemple 07.03.1998. Elle préremplit le questionnaire médical.' },
      { id:'sexe', l:'Sexe', t:'select', o:[['','Je préfère ne pas répondre'],['F','Femme'],['H','Homme']], aide:'Il fixe le délai entre deux dons : quatre mois pour une femme, trois pour un homme.' },
      { id:'groupe', l:'Groupe sanguin', t:'select', o:[['','Je ne le connais pas encore']].concat(GROUPES.map(function(g){ return [g,g]; })) },
      { id:'commune', l:'Commune ou code postal', t:'text', ac:'postal-code', aide:'Pour te proposer les collectes proches.' },
      { id:'dejaDonne', l:'As-tu déjà donné ton sang ?', t:'select', req:1, o:[['','Choisir'],['non','Pas encore'],['oui','Oui']] },
      { id:'nbDons', l:'Dons effectués avant d’utiliser BeeMyBlood', t:'number', min:0, max:400, si:'dejaDonne', aide:'Les dons que tu enregistres ensuite dans « Mes dons » s’ajoutent à ce nombre.' },
      { id:'dernierDon', l:'Date du dernier don', t:'date', si:'dejaDonne' },
      { id:'premierAn', l:'Année du premier don', t:'number', min:1950, max:2100, si:'dejaDonne' },
      { id:'pheno', l:'Phénotype étendu', t:'pheno', aide:'Facultatif. Il figure sur ta carte de donneur à partir de quelques dons. Laisse vide ce que tu ne connais pas.' },
      { id:'alerteGroupe', l:'M’avertir quand mon groupe est recherché', t:'check' },
      { id:'rappels', l:'Me rappeler la date à partir de laquelle je peux redonner', t:'check' }
    ],
    receveur: [
      { id:'prenom', l:'Prénom', t:'text', req:1, ac:'given-name' },
      { id:'nom', l:'Nom', t:'text', ac:'family-name' },
      { id:'naissance', l:'Date de naissance', t:'naissance', ac:'bday', aide:'Au format JJ.MM.AAAA, par exemple 07.03.1998.' },
      { id:'pathologie', l:'Maladie suivie', t:'select', o:[['','Choisir'],['Drépanocytose','Drépanocytose'],['Bêta-thalassémie majeure','Bêta-thalassémie majeure'],['Thalassémie intermédiaire','Thalassémie intermédiaire'],['Autre maladie du sang','Autre maladie du sang'],['Autre','Autre']] },
      { id:'groupe', l:'Groupe sanguin', t:'select', o:[['','Je ne le connais pas']].concat(GROUPES.map(function(g){ return [g,g]; })) },
      { id:'pheno', l:'Phénotype étendu', t:'pheno', aide:'Facultatif. Il figure sur votre carte de groupe sanguin ou dans votre dossier transfusionnel. Laissez vide ce que vous ne connaissez pas.' },
      { id:'anticorps', l:'Anticorps connus', t:'text', aide:'Par exemple anti-E, anti-K. Votre carte de groupe ou votre hématologue les indique.' },
      { id:'medecin', l:'Médecin ou service référent', t:'text', aide:'Nom et numéro de téléphone, pour votre carte d’urgence.' },
      { id:'centre', l:'Centre de suivi', t:'text', aide:'Par exemple HUG, CHUV.' },
      { id:'rythme', l:'Rythme des transfusions, en semaines', t:'number', min:1, max:52 },
      { id:'prochaine', l:'Prochaine transfusion prévue', t:'date' },
      { id:'urgence', l:'Personne à prévenir', t:'text', aide:'Nom et numéro de téléphone.' }
    ]
  };
  var champs = CHAMPS[ESPACE] || CHAMPS.donneur;
  var ID_CHAMPS = {}; champs.forEach(function(c){ ID_CHAMPS[c.id] = 1; });

  // ---------- Mode démonstration ----------
  try{ if(localStorage.getItem('bmb-demo') === '1') document.documentElement.classList.add('bmb-demo'); }catch(e){}
  var demo = {
    actif: function(){ return document.documentElement.classList.contains('bmb-demo'); },
    definir: function(on){ try{ if(on) localStorage.setItem('bmb-demo','1'); else localStorage.removeItem('bmb-demo'); }catch(e){} location.reload(); }
  };
  (function(){ // règles d’affichage, aussi présentes dans les feuilles de style des espaces pour s’appliquer dès le chargement
    var s = document.createElement('style'); s.id = 'bmb-demo-css';
    s.textContent = 'html:not(.bmb-demo) [data-demo]{display:none!important}html.bmb-demo [data-reel]{display:none!important}'
      + '.bmb-demo-bandeau{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;margin:0 0 14px;padding:10px 14px;border-radius:12px;border:1px dashed var(--gold,#F2A93B);background:rgba(var(--gold-rgb,242,169,59),.1);color:inherit;font-size:14px;line-height:1.45;text-align:center}'
      + '.bmb-demo-bandeau button{min-height:40px;padding:8px 14px;border-radius:10px;border:1px solid var(--gold,#F2A93B);background:var(--gold,#F2A93B);color:var(--on-gold,var(--dark,#1A1A1A));font:inherit;font-size:14px;font-weight:700;cursor:pointer}';
    document.head.appendChild(s);
  })();
  function bandeau(){
    if(!demo.actif() || document.querySelector('.bmb-demo-bandeau')) return;
    var hote = document.querySelector('[data-demo-bandeau]') || document.querySelector('.view.active') || document.querySelector('main') || document.body;
    var b = document.createElement('div'); b.className = 'bmb-demo-bandeau'; b.setAttribute('role','status');
    b.innerHTML = '<span>🎭 <strong>Mode démonstration.</strong> Les personnes, les chiffres et les événements affichés sont fictifs.'+(TU ? ' Les stocks et les collectes marqués « officiel » restent réels.' : '')+'</span><button type="button" data-bmb-demo="off">Revenir à mes données</button>';
    hote.insertBefore(b, hote.firstChild);
  }

  // ---------- Stockage ----------
  function courriel(){ try{ var e = window.BeeAcces && window.BeeAcces.etat && window.BeeAcces.etat(); return (e && e.email) || ''; }catch(x){ return ''; } }
  function cle(qui){ return 'bmb-profil:' + ESPACE + ':' + (qui || 'local'); }
  function lireCle(k){ try{ var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; }catch(e){ return null; } }
  function lire(){ var e = courriel(), p = (e && lireCle(cle(e))) || lireCle(cle()) || {}; if(p.pathologie === 'Thalassémie β majeure') p.pathologie = 'Bêta-thalassémie majeure'; return p; } // ancienne graphie des profils déjà enregistrés
  // La copie « local » du navigateur retient à quel compte elle appartient : '' = saisie sans être connecté, à reprendre dans le compte à la connexion.
  // null = copie enregistrée avant cette règle.
  function proprio(){ try{ return localStorage.getItem(cle() + ':compte'); }catch(e){ return null; } }
  function stocker(p, e){ try{ localStorage.setItem(cle(), JSON.stringify(p)); localStorage.setItem(cle() + ':compte', e || ''); if(e) localStorage.setItem(cle(e), JSON.stringify(p)); }catch(x){} }
  // enregistre dans ce navigateur, puis dans le compte si la personne est connectée ; envoi : promesse du résultat côté compte (null en cas d’échec ou sans compte)
  function sauver(p){
    p.maj = new Date().toISOString();
    var e = courriel(); stocker(p, e);
    return { p:p, compte:!!e, envoi: serveur('profil_enregistrer', { p_espace:ESPACE, p_donnees:p }) };
  }
  function ecrire(p){ return sauver(p).p; }
  function serveur(fn, args){
    try{
      var sb = window.BeeAcces && window.BeeAcces.client && window.BeeAcces.client();
      if(!sb || !courriel()) return Promise.resolve(null);
      return sb.rpc(fn, args).then(function(r){ return r && !r.error ? r.data : null; }, function(){ return null; });
    }catch(e){ return Promise.resolve(null); }
  }
  function complet(){ var p = lire(); return champs.filter(function(c){ return c.req; }).every(function(c){ return p[c.id] !== undefined && p[c.id] !== ''; }); }

  // ---------- Valeurs calculées ----------
  function dateFr(d, court){ d = new Date(d); return isNaN(d) ? '' : d.toLocaleDateString(window.bmbLocale || 'fr-CH', court ? { day:'numeric', month:'long' } : { day:'numeric', month:'long', year:'numeric' }); }
  function phenoTexte(ph){
    if(!ph) return '';
    var s = function(k){ return ph[k] === '+' ? '+' : ph[k] === '-' ? '−' : ''; }, out = [];
    var suite = function(ks){ return ks.filter(s).map(function(k){ return k + s(k); }).join(' '); };
    var paire = function(nom, a, b){ if(s(a) || s(b)) out.push(nom + '(' + [s(a) ? 'a' + s(a) : '', s(b) ? 'b' + s(b) : ''].filter(Boolean).join(' ') + ')'); };
    if(suite(['C','c','E','e','Cw'])) out.push(suite(['C','c','E','e','Cw']));
    if(suite(['K','k'])) out.push(suite(['K','k']));
    paire('Kp','Kpa','Kpb');
    paire('Fy','Fya','Fyb'); paire('Jk','Jka','Jkb');
    if(suite(['M','N','S','s'])) out.push(suite(['M','N','S','s']));
    paire('Lu','Lua','Lub'); paire('Do','Doa','Dob');
    if(ph.autres) out.push(String(ph.autres));
    return out.join(' · ');
  }
  function phenoNote(p){
    var ph = p.pheno || {}, n = [];
    if(ph.Fya === '-' && ph.Fyb === '-') n.push('Fy(a− b−) est un profil rare en Europe et fréquent chez les personnes d’origine africaine. Il est recherché pour les personnes vivant avec une drépanocytose qui reçoivent des transfusions régulières.');
    if(/\+$/.test(p.groupe || '') && ph.C === '-' && ph.E === '-' && ph.c === '+' && ph.e === '+') n.push('Le profil Rhésus D+ C− E− c+ e+, appelé Ro, est lui aussi très demandé pour ces patients.');
    return n.join(' ');
  }
  // Date de naissance : enregistrée au format AAAA-MM-JJ. Les profils créés avant ce champ ne contiennent que l’année.
  function naissTexte(v){ var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? m[3] + '.' + m[2] + '.' + m[1] : ''; }
  function naissIso(t){
    var m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(t || ''); if(!m) return '';
    var j = +m[1], mo = +m[2], a = +m[3], d = new Date(a, mo - 1, j);
    if(d.getFullYear() !== a || d.getMonth() !== mo - 1 || d.getDate() !== j || a < 1900 || d > new Date()) return '';
    return m[3] + '-' + m[2] + '-' + m[1];
  }
  // Masque de saisie JJ.MM.AAAA : seuls les chiffres sont gardés, les points se placent d’eux-mêmes, « 7. » devient « 07. »
  function masqueDate(el, ev){
    var efface = ev && /^delete/.test(ev.inputType || ''), fin = /\D$/.test(el.value), parts = el.value.split(/\D+/).filter(function(x, i, l){ return x !== '' || i < l.length - 1; }).slice(0, 3);
    parts = parts.map(function(x, i){ return (i < 2 && x.length === 1 && (i < parts.length - 1 || fin)) ? '0' + x : x; });
    var c = parts.join('').slice(0, 8), t = c.slice(0, 2);
    if(c.length > 2 || (c.length === 2 && !efface)) t += '.' + c.slice(2, 4);
    if(c.length > 4 || (c.length === 4 && !efface)) t += '.' + c.slice(4);
    if(t !== el.value) el.value = t;
  }
  function valeurs(){
    var p = lire(), v = {}, an = new Date().getFullYear();
    Object.keys(p).forEach(function(k){ v[k] = p[k]; });
    v.nomComplet = [p.prenom, p.nom].filter(Boolean).join(' ');
    v.initiales = ((p.prenom||'').charAt(0) + (p.nom||'').charAt(0)).toUpperCase();
    v.affichage = p.pseudo || p.prenom || '';
    var nm = /^(\d{4})(?:-(\d{2})-(\d{2}))?$/.exec(p.naissance || ''); v.age = '';
    if(nm){ var age = an - (+nm[1]), auj = new Date(); if(nm[2] && (auj.getMonth() + 1 < +nm[2] || (auj.getMonth() + 1 === +nm[2] && auj.getDate() < +nm[3]))) age--; v.age = age + ' ans'; v.naissanceTexte = naissTexte(p.naissance); }
    v.phenoTexte = phenoTexte(p.pheno);
    if(ESPACE === 'donneur'){
      // dons : ceux d’avant BeeMyBlood (déclarés dans le profil) et ceux enregistrés ensuite dans « Mes dons »
      var ds = (p.dons || []).map(function(x){ return x.d; }).filter(Boolean);
      var base = p.dejaDonne === 'oui' ? (p.nbDons !== undefined && p.nbDons !== '' ? (+p.nbDons || 0) : 1) : 0;
      var n = (p.dejaDonne || ds.length) ? base + ds.filter(function(d){ return d !== p.dernierDon; }).length : '';
      v.nbDons = n === '' ? '' : String(n);
      v.vies = n === '' ? '' : (n ? '~' + (n*3) : '0');
      var fem = p.sexe === 'F', masc = p.sexe === 'H', aDonne = p.dejaDonne === 'oui' || ds.length > 0;
      v.statut = aDonne ? (fem ? 'Donneuse active' : masc ? 'Donneur actif' : 'Donneur·se actif·ve') : (p.dejaDonne === 'non' ? (fem ? 'Future donneuse' : masc ? 'Futur donneur' : 'Futur·e donneur·se') : '');
      var dates = ds.concat(p.dernierDon && p.dejaDonne === 'oui' ? [p.dernierDon] : []).sort();
      if(dates.length){
        var dernier = dates[dates.length - 1], d = new Date(dernier); d.setMonth(d.getMonth() + (masc ? 3 : 4));
        v.dernierDonIso = dernier;
        v.prochainDon = dateFr(d);
        v.prochainDonJours = String(Math.max(0, Math.ceil((d - new Date()) / 86400000)));
        v.dernierDonTexte = dateFr(dernier);
      }
      // ancienneté : depuis le premier don connu
      var premier = dates.length ? new Date(dates[0]) : null, anPremier = +p.premierAn || 0;
      if(anPremier && p.dejaDonne === 'oui' && (!premier || anPremier < premier.getFullYear())){
        var a = an - anPremier; if(a >= 1){ v.ancienneteNb = String(a); v.ancienneteUnite = a > 1 ? 'ans' : 'an'; }
      } else if(premier){
        var m = (an - premier.getFullYear()) * 12 + (new Date().getMonth() - premier.getMonth());
        if(m >= 24){ v.ancienneteNb = String(Math.floor(m / 12)); v.ancienneteUnite = 'ans'; } else if(m >= 1){ v.ancienneteNb = String(m); v.ancienneteUnite = 'mois'; }
      }
      v.anciennete = v.ancienneteNb ? v.ancienneteNb + ' ' + v.ancienneteUnite + ' de don' : '';
      v.phenoNote = phenoNote(p);
      v.resume = [v.age, p.commune, v.statut].filter(Boolean).join(' · ');
      v.groupeTexte = p.groupe || 'à découvrir à ton premier don';
    } else {
      v.prochaineTexte = p.prochaine ? dateFr(p.prochaine, true) : '';
      if(p.prochaine) v.prochaineJours = String(Math.max(0, Math.ceil((new Date(p.prochaine) - new Date()) / 86400000)));
      v.resume = [v.age, p.pathologie].filter(Boolean).join(' · ');
      v.groupeComplet = [p.groupe, v.phenoTexte].filter(Boolean).join(' · ');
    }
    return v;
  }
  function appliquer(){
    bandeau();
    document.querySelectorAll('[data-bmb-demo-case]').forEach(function(c){ c.checked = demo.actif(); });
    if(demo.actif()) return; // le persona de démonstration reste affiché tel quel
    var v = valeurs(), rempli = Object.keys(lire()).length > 0;
    document.querySelectorAll('[data-profil]').forEach(function(el){
      var k = el.getAttribute('data-profil'), val = v[k];
      if(val === undefined || val === ''){ el.textContent = el.getAttribute('data-profil-vide') || ''; return; }
      if(el.hasAttribute('data-profil-attr')) el.setAttribute(el.getAttribute('data-profil-attr'), val); else el.textContent = val;
    });
    document.querySelectorAll('[data-profil-demo]').forEach(function(el){ el.hidden = true; });
    document.querySelectorAll('[data-profil-reel]').forEach(function(el){ el.hidden = false; });
    document.querySelectorAll('[data-profil-si]').forEach(function(el){ el.hidden = !v[el.getAttribute('data-profil-si')]; });
    document.querySelectorAll('[data-profil-sans]').forEach(function(el){ el.hidden = !!v[el.getAttribute('data-profil-sans')]; });
    // salutations (« Salut Marie ! ») : aussi sans être connecté, dès que le prénom est connu
    if(v.prenom) document.querySelectorAll('.bmb-prenom').forEach(function(el){ el.textContent = ' ' + v.prenom; });
    document.body.classList.toggle('bmb-profil-ok', rempli);
  }
  function identite(){ if(demo.actif()) return null; var v = valeurs(); return v.prenom ? { nom: v.nomComplet, prenom: v.prenom, initiales: v.initiales || v.prenom.charAt(0).toUpperCase(), pseudo: v.affichage } : null; }

  // ---------- Formulaire ----------
  var CSS = '.bmbp-ov{position:fixed;inset:0;background:rgba(5,5,12,.8);z-index:3200;display:flex;align-items:center;justify-content:center;padding:66px 14px 14px}'
    +'.bmbp{background:var(--dark-card,#212121);color:var(--text,#F2F0EC);border:1px solid var(--field-line,var(--dark-border,#716D68));border-radius:18px;max-width:640px;width:100%;max-height:calc(100vh - 80px);overflow:auto;font-family:"DM Sans",system-ui,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.6)}'
    +'.bmbp-h{padding:20px 22px 6px}.bmbp-h h2{font-size:22px;margin:0 0 6px;line-height:1.2;font-family:"Playfair Display",Georgia,serif;color:var(--gold,#F2A93B)}.bmbp-h p{font-size:15px;color:var(--text-dim,#AEACA7);line-height:1.5;margin:0}'
    +'.bmbp form{padding:12px 22px 20px;display:grid;grid-template-columns:1fr 1fr;gap:14px 16px}@media(max-width:560px){.bmbp form{grid-template-columns:1fr}}'
    +'.bmbp .c{display:flex;flex-direction:column;gap:5px}.bmbp .large{grid-column:1/-1}'
    +'.bmbp label,.bmbp legend{font-size:14px;font-weight:600;color:var(--text,#F2F0EC)}.bmbp small{font-size:12.5px;color:var(--text-dim,#AEACA7);line-height:1.4}'
    +'.bmbp input[type=text],.bmbp input[type=number],.bmbp input[type=date],.bmbp select{min-height:46px;padding:10px 12px;border-radius:11px;border:1px solid var(--field-line,var(--dark-border,#716D68));background:var(--dark-surface,#282828);color:var(--text,#F2F0EC);color-scheme:inherit;font:inherit;font-size:16px;width:100%}'
    +'.bmbp .ck{flex-direction:row;align-items:center;gap:10px}.bmbp .ck input{width:22px;height:22px;accent-color:var(--gold,#F2A93B);flex:none}.bmbp .ck label{font-weight:500}'
    +'.bmbp details{border:1px solid var(--field-line,var(--dark-border,#716D68));border-radius:12px;padding:10px 14px;background:var(--dark-surface,#282828)}.bmbp summary{cursor:pointer;font-size:14px;font-weight:600;min-height:28px;display:flex;align-items:center;gap:8px}.bmbp summary span{font-weight:400;color:var(--text-dim,#AEACA7);font-size:13px}'
    +'.bmbp fieldset{border:0;padding:0;margin:12px 0 0}.bmbp legend{padding:0;margin-bottom:6px;font-size:13px;color:var(--gold,#F2A93B)}.bmbp .ph{display:flex;gap:10px;flex-wrap:wrap}.bmbp .ph div{display:flex;flex-direction:column;gap:3px;width:104px}.bmbp .ph label{font-size:13px;font-weight:500}.bmbp .ph select{min-height:44px;padding:8px 8px}.bmbp .ph-autres{display:flex;flex-direction:column;gap:3px;margin-top:12px}.bmbp .ph-autres label{font-size:13px;color:var(--gold,#F2A93B)}'
    +'.bmbp-b{grid-column:1/-1;display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end;margin-top:4px}'
    +'.bmbp-b button{min-height:46px;padding:10px 18px;border-radius:12px;border:1px solid var(--field-line,var(--dark-border,#716D68));background:var(--dark-surface,#282828);color:var(--text,#F2F0EC);font:inherit;font-size:15px;font-weight:700;cursor:pointer}'
    +'.bmbp-b .or{background:var(--gold,#F2A93B);border-color:var(--gold,#F2A93B);color:var(--on-gold,var(--dark,#1A1A1A))}.bmbp :focus-visible{outline:3px solid var(--focus,var(--gold,#F2A93B));outline-offset:2px}'
    +'.bmbp-n{grid-column:1/-1;font-size:13px;color:var(--text-dim,#AEACA7);line-height:1.45}.bmbp-e{grid-column:1/-1;color:var(--crit-text,var(--red-soft,#E66E67));font-size:14px;font-weight:600;min-height:18px}'
    +'.bmbp [hidden]{display:none!important}body:has(.bmbp-ov) .bmb-pill,body:has(.bmbp-ov) .beebot-fab{display:none!important}body:has(.bmbp-ov)>nav{z-index:3300}'
    // fenêtre de demande d’accès (après l’enregistrement sans compte) et message de confirmation
    +'.bmbp.acces{max-width:480px}.bmbp.acces form{grid-template-columns:1fr}.bmbp.acces input[type=email]{min-height:46px;padding:10px 12px;border-radius:11px;border:1px solid var(--field-line,var(--dark-border,#716D68));background:var(--dark-surface,#282828);color:var(--text,#F2F0EC);font:inherit;font-size:16px;width:100%}'
    +'.bmbp-ok{display:flex;gap:8px;align-items:flex-start;margin:0 0 12px;padding:10px 12px;border-radius:11px;border:1px solid var(--blue,#0F95F1);background:rgba(15,149,241,.1);color:var(--text,#F2F0EC);font-size:15px;font-weight:600;line-height:1.4}.bmbp-h .bmbp-ok{color:var(--text,#F2F0EC)}'
    +'.bmbp-n a,.bmbp-lien{color:var(--gold,#F2A93B);text-decoration:underline;text-underline-offset:2px}.bmbp-lien{background:none;border:0;padding:6px 2px;min-height:32px;font:inherit;font-weight:700;cursor:pointer}'
    +'.bmbp.acces .bmbp-b{justify-content:stretch}.bmbp.acces .bmbp-b button{flex:1 1 160px}'
    +'.bmbp-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:3400;max-width:min(440px,calc(100vw - 32px));width:max-content;padding:12px 16px;border-radius:12px;border:1px solid var(--blue,#0F95F1);background:var(--dark-card,#212121);color:var(--text,#F2F0EC);font:600 15px/1.45 "DM Sans",system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.45);text-align:center}.bmbp-toast:empty{display:none}';
  function style(){ if(document.getElementById('bmbp-css')) return; var s = document.createElement('style'); s.id = 'bmbp-css'; s.textContent = CSS; document.head.appendChild(s); }
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); }
  function champPheno(c, val){
    val = val || {}; var txt = phenoTexte(val);
    var h = '<div class="c large"><details'+(txt?' open':'')+'><summary>'+esc(c.l)+' <span>'+(txt ? esc(txt) : 'facultatif')+'</span></summary><small id="bmbp-pheno-a">'+esc(c.aide)+'</small>';
    PHENO.forEach(function(sys){
      h += '<fieldset><legend>'+sys[0]+'</legend><div class="ph">' + sys[1].map(function(a){ var id = 'bmbp-ph-'+a[0], cur = val[a[0]] || '';
        return '<div><label for="'+id+'">'+a[1]+'</label><select id="'+id+'" name="ph-'+a[0]+'" data-ph="'+a[0]+'"><option value=""'+(cur===''?' selected':'')+'>?</option><option value="+"'+(cur==='+'?' selected':'')+'>positif</option><option value="-"'+(cur==='-'?' selected':'')+'>négatif</option></select></div>'; }).join('') + '</div></fieldset>';
    });
    h += '<div class="ph-autres"><label for="bmbp-ph-autres">Autres antigènes</label><input type="text" id="bmbp-ph-autres" name="ph-autres" data-ph="autres" maxlength="120" autocomplete="off" placeholder="Par ex. Co(a+) Yt(a+)" value="'+esc(val.autres || '')+'"></div>';
    return h + '</details></div>';
  }
  var ouvert = false;
  function ouvrir(opts){
    if(ouvert) return; ouvert = true; opts = opts || {}; style();
    var p = lire(), prev = document.activeElement;
    if(!p.prenom){ try{ var e = window.BeeAcces && window.BeeAcces.etat && window.BeeAcces.etat(); if(e && e.nom){ var parts = String(e.nom).trim().split(/\s+/); p.prenom = parts[0]; if(parts.length > 1) p.nom = parts.slice(1).join(' '); } }catch(x){} }
    var titre = opts.accueil ? (TU ? 'Pour commencer, parle-nous de toi' : 'Pour commencer, votre profil') : 'Mon profil';
    var intro = TU
      ? 'Ton espace se construit à partir de ces informations : date de ton prochain don, niveau de ton groupe, parcours. Tu peux les modifier à tout moment depuis « Mon profil ».'
      : 'Votre espace se construit à partir de ces informations : carte d’urgence, rappels, suivi. Vous pouvez les modifier à tout moment depuis « Mon profil ».';
    var h = '<div class="bmbp"><div class="bmbp-h"><h2 id="bmbp-t">'+titre+'</h2><p>'+intro+'</p></div><form novalidate>';
    champs.forEach(function(c){
      var id = 'bmbp-'+c.id, val = p[c.id] === undefined ? '' : p[c.id], attr = ' id="'+id+'" name="'+c.id+'"'+(c.req?' required aria-required="true"':'')+(c.ac?' autocomplete="'+c.ac+'"':'')+(c.aide?' aria-describedby="'+id+'-a"':'');
      var aide = c.aide ? '<small id="'+id+'-a">'+esc(c.aide)+'</small>' : '';
      if(c.t === 'pheno'){ h += champPheno(c, p.pheno); return; }
      if(c.t === 'check'){ h += '<div class="c ck large"><input type="checkbox"'+attr+(val?' checked':'')+'><label for="'+id+'">'+esc(c.l)+'</label></div>'; return; }
      h += '<div class="c'+(c.si?' cond':'')+'"'+(c.si?' data-si="'+c.si+'"':'')+'><label for="'+id+'">'+esc(c.l)+(c.req?' <span aria-hidden="true">*</span>':'')+'</label>';
      if(c.t === 'naissance') h += '<input type="text"'+attr+' value="'+esc(naissTexte(val))+'" placeholder="JJ.MM.AAAA" inputmode="numeric" maxlength="10" data-masque="date">'+(/^\d{4}$/.test(String(val)) ? '<small>Année déjà enregistrée : '+esc(val)+'.</small>' : '');
      else if(c.t === 'select') h += '<select'+attr+'>'+c.o.map(function(o){ return '<option value="'+esc(o[0])+'"'+(String(val)===String(o[0])?' selected':'')+'>'+esc(o[1])+'</option>'; }).join('')+'</select>';
      else h += '<input type="'+c.t+'"'+attr+' value="'+esc(val)+'"'+(c.min!=null?' min="'+c.min+'"':'')+(c.max!=null?' max="'+Math.min(c.max, c.id==='premierAn'?new Date().getFullYear():c.max)+'"':'')+(c.t==='number'?' inputmode="numeric"':'')+'>';
      h += aide + '</div>';
    });
    h += '<p class="bmbp-n">'+(courriel() ? 'Enregistré dans ce navigateur et dans ton compte BeeMyBlood, hébergé en Suisse.'.replace('ton', TU?'ton':'votre') : (TU ? 'Enregistré dans ce navigateur. Avec un compte, tu le retrouves sur tes autres appareils.' : 'Enregistré dans ce navigateur. Avec un compte, vous le retrouvez sur vos autres appareils.'))+' Les champs marqués d’un astérisque sont nécessaires.</p>'
      + '<div class="bmbp-e" role="alert"></div><div class="bmbp-b">'+(opts.accueil?'<button type="button" data-a="plus-tard">Plus tard</button>':'<button type="button" data-a="effacer">Effacer mes données</button><button type="button" data-a="fermer">Annuler</button>')+'<button type="submit" class="or">Enregistrer</button></div></form></div>';
    var ov = document.createElement('div'); ov.className = 'bmbp-ov'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); ov.setAttribute('aria-labelledby','bmbp-t'); ov.innerHTML = h; document.body.appendChild(ov);
    var form = ov.querySelector('form'), err = ov.querySelector('.bmbp-e');
    function conditions(){ ov.querySelectorAll('[data-si]').forEach(function(d){ var src = form.elements[d.getAttribute('data-si')]; d.hidden = !(src && src.value === 'oui'); }); }
    conditions(); form.addEventListener('change', conditions);
    form.addEventListener('input', function(ev){ if(ev.target.getAttribute('data-masque') === 'date') masqueDate(ev.target, ev); });
    function fermer(){ ouvert = false; ov.remove(); document.removeEventListener('keydown', clavier); if(prev && prev.focus) prev.focus(); if(opts.apres) opts.apres(); }
    function clavier(ev){ if(ev.key === 'Escape') fermer(); else piege(ov, ev); }
    document.addEventListener('keydown', clavier);
    ov.addEventListener('click', function(ev){
      var b = ev.target.closest('[data-a]'); if(!b) return; var a = b.getAttribute('data-a');
      if(a === 'fermer' || a === 'plus-tard'){ if(a === 'plus-tard'){ try{ sessionStorage.setItem('bmb-profil-plus-tard','1'); }catch(x){} } fermer(); }
      if(a === 'effacer' && confirm(TU ? 'Effacer ton profil et tes données de ce navigateur'+(courriel()?' et de ton compte':'')+' ?' : 'Effacer votre profil et vos données de ce navigateur'+(courriel()?' et de votre compte':'')+' ?')){
        try{ localStorage.removeItem(cle()); var e = courriel(); if(e) localStorage.removeItem(cle(e)); }catch(x){}
        serveur('profil_enregistrer', { p_espace:ESPACE, p_donnees:{} }); fermer(); location.reload();
      }
    });
    form.addEventListener('submit', function(ev){
      ev.preventDefault(); var n = {}, manque = null, invalide = null, actuel = lire();
      // ce qui ne vient pas du formulaire (dons enregistrés, mesures, région choisie) est conservé
      Object.keys(actuel).forEach(function(k){ if(!ID_CHAMPS[k] && k !== 'maj') n[k] = actuel[k]; });
      champs.forEach(function(c){
        if(c.t === 'pheno'){ var ph = {}; form.querySelectorAll('[data-ph]').forEach(function(s){ if(s.value) ph[s.getAttribute('data-ph')] = s.value; }); if(Object.keys(ph).length) n.pheno = ph; return; }
        var el = form.elements[c.id]; if(!el) return;
        if(c.t === 'naissance'){
          var saisie = String(el.value).trim();
          if(saisie === ''){ if(/^\d{4}$/.test(String(actuel.naissance || ''))) n.naissance = actuel.naissance; return; } // l’année d’un ancien profil est conservée
          var iso = naissIso(saisie); if(iso) n.naissance = iso; else if(!invalide) invalide = c;
          return;
        }
        var val = c.t === 'check' ? el.checked : String(el.value).trim(); if(c.req && val === '' && !manque) manque = c; if(c.si && form.elements[c.si].value !== 'oui') return; if(val !== '' && val !== false) n[c.id] = val; });
      if(invalide && !manque){ err.textContent = 'La date de naissance s’écrit JJ.MM.AAAA, par exemple 07.03.1998.'; form.elements[invalide.id].focus(); return; }
      if(manque){ err.textContent = 'Il manque : ' + manque.l.toLowerCase().replace(/ \?$/,'') + '.'; form.elements[manque.id].focus(); return; }
      var s = sauver(n); appliquer(); try{ if(window.BeeAcces && window.BeeAcces.personnaliser && window.BeeAcces.etat()) window.BeeAcces.personnaliser(window.BeeAcces.etat()); }catch(x){}
      document.dispatchEvent(new CustomEvent('bmb-profil', { detail:n })); fermer();
      confirmer(s, n);
    });
    setTimeout(function(){ var f = form.querySelector('input,select'); if(f) f.focus(); }, 60);
  }

  // ---------- Après l’enregistrement : confirmation et, sans compte, demande d’accès ----------
  // garde le focus clavier dans la fenêtre ouverte
  function piege(ov, ev){
    if(ev.key !== 'Tab') return;
    var f = Array.prototype.filter.call(ov.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary'), function(el){ return el.offsetParent !== null; });
    if(!f.length) return;
    var premier = f[0], dernier = f[f.length - 1], ici = document.activeElement;
    if(ev.shiftKey && (ici === premier || !ov.contains(ici))){ ev.preventDefault(); dernier.focus(); }
    else if(!ev.shiftKey && (ici === dernier || !ov.contains(ici))){ ev.preventDefault(); premier.focus(); }
  }
  var minuterie = null;
  function annoncer(texte){ // message court en bas de l’écran, lu par les lecteurs d’écran
    style(); var t = document.querySelector('.bmbp-toast');
    if(!t){ t = document.createElement('div'); t.className = 'bmbp-toast'; t.setAttribute('role','status'); t.setAttribute('aria-live','polite'); document.body.appendChild(t); }
    t.textContent = ''; clearTimeout(minuterie);
    setTimeout(function(){ t.textContent = texte; minuterie = setTimeout(function(){ t.textContent = ''; }, 7000); }, 150);
  }
  var CLE_NON = 'bmb-profil-acces-non', CLE_DEMANDE = 'bmb-acces-demande';
  function drapeau(stock, k, v){ try{ if(v) stock.setItem(k, '1'); return stock.getItem(k) === '1'; }catch(e){ return false; } }
  function racine(){ var s = document.querySelector('script[src*="acces.js"]'); return (s && s.getAttribute('data-racine')) || '../'; }
  function confirmer(s, p){
    if(s.compte){
      s.envoi.then(function(r){ annoncer(r ? (TU ? 'Profil enregistré dans ton compte.' : 'Profil enregistré dans votre compte.') : 'Profil enregistré dans ce navigateur. ' + (TU ? 'Ton compte n’a pas pu être mis à jour.' : 'Votre compte n’a pas pu être mis à jour.')); });
      return;
    }
    var sb = window.BeeAcces && window.BeeAcces.client && window.BeeAcces.client();
    // la fenêtre ne revient pas si la personne l’a refusée pendant cette visite, ou si sa demande est déjà partie
    if(sb && !drapeau(sessionStorage, CLE_NON) && !drapeau(localStorage, CLE_DEMANDE)) ouvrirAcces(p, sb);
    else annoncer('Profil enregistré dans ce navigateur.');
  }
  var accesOuvert = false;
  function ouvrirAcces(p, sb){
    if(accesOuvert || document.querySelector('.bmbp-ov')) return; accesOuvert = true; style();
    var prev = document.activeElement, mail = ''; try{ mail = localStorage.getItem('bmba_email') || ''; }catch(x){}
    var ov = document.createElement('div'); ov.className = 'bmbp-ov'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); ov.setAttribute('aria-labelledby','bmbp-at'); ov.setAttribute('aria-describedby','bmbp-ad');
    ov.innerHTML = '<div class="bmbp acces"><div class="bmbp-h"><p class="bmbp-ok" id="bmbp-ad"><span aria-hidden="true">✓</span><span>Profil enregistré dans ce navigateur.</span></p>'
      + '<h2 id="bmbp-at" tabindex="-1">'+(TU ? 'Garde ton profil sur tous tes appareils' : 'Gardez votre profil sur tous vos appareils')+'</h2>'
      + '<p>'+(TU ? 'Pour le retrouver sur un autre appareil, il te faut un compte. Les comptes s’ouvrent sur invitation pendant la phase de test.' : 'Pour le retrouver sur un autre appareil, il vous faut un compte. Les comptes s’ouvrent sur invitation pendant la phase de test.')+'</p></div>'
      + '<form novalidate><div class="c"><label for="bmbp-a-nom">Prénom et nom</label><input type="text" id="bmbp-a-nom" name="nom" autocomplete="name" required aria-required="true" value="'+esc([p.prenom, p.nom].filter(Boolean).join(' '))+'"></div>'
      + '<div class="c"><label for="bmbp-a-email">Adresse courriel</label><input type="email" id="bmbp-a-email" name="email" autocomplete="email" inputmode="email" required aria-required="true" aria-describedby="bmbp-a-email-a" placeholder="prenom.nom@exemple.ch" value="'+esc(mail)+'"><small id="bmbp-a-email-a">'+(TU ? 'Celle avec laquelle tu te connecteras.' : 'Celle avec laquelle vous vous connecterez.')+'</small></div>'
      + '<p class="bmbp-n">'+(TU ? 'Ton nom et ton courriel servent uniquement à gérer ton accès.' : 'Votre nom et votre courriel servent uniquement à gérer votre accès.')+' <a href="'+racine()+'projet/confidentialite/">Protection des données</a></p>'
      + '<div class="bmbp-e" role="alert"></div><div class="bmbp-b"><button type="button" data-a="plus-tard">Plus tard</button><button type="submit" class="or">Demander un accès</button></div>'
      + '<p class="bmbp-n">Déjà invité·e? <button type="button" class="bmbp-lien" data-a="connexion">Se connecter</button></p></form></div>';
    document.body.appendChild(ov);
    var form = ov.querySelector('form'), err = ov.querySelector('.bmbp-e');
    function fermer(non){ accesOuvert = false; if(non) drapeau(sessionStorage, CLE_NON, true); ov.remove(); document.removeEventListener('keydown', clavier, true); if(prev && prev.focus && document.contains(prev)) prev.focus(); }
    function clavier(ev){ if(ev.key === 'Escape'){ ev.stopPropagation(); fermer(true); } else piege(ov, ev); }
    document.addEventListener('keydown', clavier, true);
    ov.addEventListener('click', function(ev){
      var b = ev.target.closest('[data-a]'); if(!b) return; var a = b.getAttribute('data-a');
      if(a === 'plus-tard') fermer(true);
      else if(a === 'fermer') fermer(false);
      else if(a === 'connexion'){ fermer(true); if(window.BeeAcces && window.BeeAcces.exiger) window.BeeAcces.exiger(function(){}); }
    });
    form.addEventListener('submit', function(ev){
      ev.preventDefault();
      var nom = form.elements.nom.value.trim(), email = form.elements.email.value.trim().toLowerCase(), btn = form.querySelector('button[type=submit]');
      if(nom.length < 2){ err.textContent = TU ? 'Indique ton prénom et ton nom.' : 'Indiquez votre prénom et votre nom.'; form.elements.nom.focus(); return; }
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ err.textContent = 'Adresse courriel invalide.'; form.elements.email.focus(); return; }
      err.textContent = ''; btn.disabled = true; btn.textContent = 'Envoi…';
      sb.rpc('demander_acces', { p:{ nom:nom, email:email, organisation:'', roles:[ESPACE], role:ESPACE, motif:'Profil commencé dans l’espace '+ESPACE } }).then(function(r){
        if(r.error) throw r.error;
        drapeau(localStorage, CLE_DEMANDE, true); try{ localStorage.setItem('bmba_email', email); }catch(x){} // l’écran de connexion reprendra cette adresse
        var deja = r.data && r.data.deja;
        ov.querySelector('.bmbp').innerHTML = '<div class="bmbp-h"><h2 id="bmbp-at" tabindex="-1">'+(deja ? 'Demande déjà enregistrée' : 'Demande envoyée')+'</h2><p></p></div>'
          + '<div class="bmbp-b" style="padding:14px 22px 20px">'+(deja ? '<button type="button" data-a="connexion">Se connecter</button>' : '')+'<button type="button" class="or" data-a="fermer">Fermer</button></div>';
        ov.querySelector('.bmbp-h p').textContent = deja
          ? (TU ? 'Une demande existe déjà pour '+email+'. Une fois approuvée, connecte-toi avec cette adresse et ton profil passera dans ton compte.' : 'Une demande existe déjà pour '+email+'. Une fois approuvée, connectez-vous avec cette adresse et votre profil passera dans votre compte.')
          : (TU ? 'Tu recevras un courriel à '+email+' dès qu’elle sera approuvée. À ta première connexion, ton profil passera dans ton compte.' : 'Vous recevrez un courriel à '+email+' dès qu’elle sera approuvée. À votre première connexion, votre profil passera dans votre compte.');
        ov.removeAttribute('aria-describedby'); ov.querySelector('#bmbp-at').focus();
      }).catch(function(x){
        btn.disabled = false; btn.textContent = 'Demander un accès';
        err.textContent = /courriel_invalide/.test(String((x && x.message) || '')) ? 'Adresse courriel invalide.' : (TU ? 'Envoi impossible pour le moment. Réessaie plus tard ou écris à contact@beemyblood.ch.' : 'Envoi impossible pour le moment. Réessayez plus tard ou écrivez à contact@beemyblood.ch.');
      });
    });
    setTimeout(function(){ var n = form.elements.nom, m = form.elements.email; (!n.value ? n : !m.value ? m : form.querySelector('button[type=submit]')).focus(); }, 60);
  }

  // ---------- Synchronisation et premier passage ----------
  function maj(p){ return (p && p.maj) || ''; }
  function plein(p){ return !!(p && typeof p === 'object' && Object.keys(p).length); }
  // À la connexion : la copie la plus récente gagne, entre le compte, la copie du compte dans ce navigateur et le profil saisi ici sans être connecté.
  // Une copie locale plus récente que le compte y est reprise ; un compte plus récent n’est jamais écrasé.
  function synchroniser(){
    var e = courriel(), sb = null; try{ sb = window.BeeAcces.client(); }catch(x){}
    if(!e || !sb) return Promise.resolve();
    // en cas d’erreur de lecture, rien n’est envoyé : le compte pourrait contenir un profil plus récent
    return sb.rpc('profil_lire', { p_espace:ESPACE }).then(function(r){ return r && !r.error ? { d:r.data } : null; }, function(){ return null; }).then(function(lu){
      if(!lu) return;
      var d = lu.d, srv = plein(d) ? d : null, compte = lireCle(cle(e)), pr = proprio();
      var ici = (pr === null || pr === '') ? lireCle(cle()) : null; // la copie d’un autre compte n’est jamais reprise
      var meilleur = srv;
      [compte, ici].forEach(function(c){ if(plein(c) && (!meilleur || maj(c) > maj(meilleur))) meilleur = c; });
      if(!meilleur) return;
      if(meilleur === srv){
        var change = !compte || maj(srv) !== maj(compte);
        stocker(srv, e); // la copie de ce navigateur appartient désormais à ce compte
        if(change){ appliquer(); document.dispatchEvent(new CustomEvent('bmb-profil', { detail:srv })); }
        return;
      }
      var reprise = meilleur === ici && pr === '';
      stocker(meilleur, e); appliquer(); document.dispatchEvent(new CustomEvent('bmb-profil', { detail:meilleur }));
      return serveur('profil_enregistrer', { p_espace:ESPACE, p_donnees:meilleur }).then(function(r){
        if(r && reprise) annoncer(TU ? 'Le profil saisi avant ta connexion est maintenant dans ton compte.' : 'Le profil saisi avant votre connexion est maintenant dans votre compte.');
      });
    });
  }
  function proposer(){ // première visite : le profil suit le tutoriel
    var plusTard = false; try{ plusTard = sessionStorage.getItem('bmb-profil-plus-tard') === '1'; }catch(e){}
    if(complet() || plusTard || demo.actif()) return false; ouvrir({ accueil:true }); return true;
  }
  function init(){
    appliquer();
    document.addEventListener('click', function(ev){
      var b = ev.target.closest('[data-profil-ouvrir]'); if(b){ ev.preventDefault(); ouvrir(); return; }
      var d = ev.target.closest('[data-bmb-demo]'); if(d){ ev.preventDefault(); demo.definir(d.getAttribute('data-bmb-demo') === 'on'); }
    });
    document.addEventListener('change', function(ev){ if(ev.target.matches && ev.target.matches('[data-bmb-demo-case]')) demo.definir(ev.target.checked); });
    var attendre = function(n){ if(window.BeeAcces && window.BeeAcces.onDeverrouille){ window.BeeAcces.onDeverrouille(function(){ synchroniser().then(function(){ appliquer(); if(ESPACE === 'receveur' || document.body.hasAttribute('data-profil-demander')) setTimeout(proposer, 900); }); }); } else if(n > 0) setTimeout(function(){ attendre(n-1); }, 300); };
    attendre(20);
    setTimeout(appliquer, 1800); // après la personnalisation faite par acces.js
    window.addEventListener('bmb-lang', appliquer); // dates refaites dans la langue choisie (moteur i18n/i18n.js)
  }
  window.BeeProfil = { lire:lire, enregistrer:ecrire, ouvrir:ouvrir, complet:complet, appliquer:appliquer, valeurs:valeurs, identite:identite, proposer:proposer, demo:demo, phenoTexte:phenoTexte, espace:ESPACE };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
