/*
 * BeeMyBlood — Lexique partagé
 * Explique les sigles et termes médicaux au survol / au toucher, et propose un lexique complet.
 * Inclure en fin de page : <script src="lexique.js" defer></script> (ou ../lexique.js dans un sous-dossier)
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
(function(){
  var TERMES = [
    ['Label BeeMyBlood Ready', 'Reconnaissance délivrée à un établissement ou à un logiciel qui échange ses données de la chaîne transfusionnelle dans les formats ouverts du projet et qui publie ses indicateurs. Trois niveaux, Bronze, Argent et Or, correspondent aux stades 3, 5 et 7 du modèle de maturité.'],
    ['Modèle de maturité', 'Échelle de 0 à 7 qui décrit la transformation numérique d’un service de transfusion sur huit dimensions, des données au parcours donneur et à l’équité. Le stade global est le plus bas des huit. Auto-évaluation gratuite dans l’espace professionnel.'],
    ['Marge d’incertitude', 'Écart, noté ±, autour d’un résultat de simulation. La valeur réelle se situe dans cette marge dix-neuf fois sur vingt. Deux résultats dont les marges se recouvrent ne se distinguent pas.'],
    ['Mise en régime', 'Jours simulés avant le début de la mesure, le temps que le stock atteigne un état stable. Ils ne comptent pas dans les résultats.'],
    ['Événement simulé', 'Modification temporaire des dons, des commandes ou du laboratoire (pandémie, canicule, campagne, accident majeur…) ajoutée à la situation de référence pour en mesurer l’effet.'],
    ['Poste de régulation', 'Écran du jumeau numérique qui rejoue une journée simulée heure par heure : stock par groupe, commandes en attente, poches qui périment, événements du jour.'],
    ['Substitution ABO', 'Servir une commande avec un groupe sanguin compatible quand le groupe demandé manque, par exemple du O négatif à la place d’un autre groupe. Réservée, selon le réglage, aux commandes vitales et urgentes.'],
    ['Jours de couverture', 'Nombre de jours pendant lesquels le stock d’un groupe couvre les commandes habituelles. Moins de 3 jours : risque de pénurie ; de 3 à 5 jours : tension.'],
    ['Luxe communal', 'Le luxe communal est le concept fondateur de BeeMyBlood. Il désigne un bien rare et précieux qui s’offre et se reçoit, hors de tout échange marchand.\n\nLe sang en fait partie. Rare, précieux et impossible à fabriquer, il n’existe que lorsque partagé, offert par les uns et reçu par les autres.\n\nNous voulons que chaque don reçoive les égards d’une maison de luxe, avec un accueil soigné, de la reconnaissance et un retour sur son impact.'],
    ['CRS', 'Croix-Rouge suisse. « Transfusion CRS Suisse » est l\'organisation faîtière qui fixe les critères du don de sang en Suisse.'],
    ['CTS', 'Centre de transfusion sanguine : le lieu où l\'on donne son sang et où les poches sont préparées.'],
    ['PSL', 'Produits sanguins labiles : globules rouges, plaquettes et plasma issus d\'un don, à durée de conservation courte.'],
    ['CE', 'Concentré érythrocytaire : poche de globules rouges, le produit le plus transfusé.'],
    ['CP', 'Concentré plaquettaire : poche de plaquettes, utile en cas de saignement ou de chimiothérapie.'],
    ['PFC', 'Plasma frais congelé : la partie liquide du sang, utilisée pour la coagulation.'],
    ['RAI', 'Recherche d\'anticorps irréguliers : test sanguin fait chez le patient avant une transfusion, pour éviter une réaction. Chez le donneur, il est fait au premier don, puis après une grossesse ou une transfusion.'],
    ['ABO', 'Le système des groupes sanguins A, B, AB et O.'],
    ['Rhésus', 'Deuxième système de groupe sanguin (positif ou négatif), avec les antigènes D, C, E, c, e.'],
    ['Phénotype', 'Le « profil » détaillé du sang d\'une personne, au-delà du groupe ABO et du Rhésus. Il compte pour les personnes transfusées régulièrement.'],
    ['Phénotype étendu', 'Analyse de plusieurs systèmes de groupes sanguins (Rhésus, Kell, Duffy, Kidd…) pour trouver un sang très compatible.'],
    ['Kell', 'Système de groupe sanguin important pour la compatibilité, après ABO et Rhésus.'],
    ['Duffy', 'Système de groupe sanguin. Le phénotype « Duffy négatif » est fréquent chez les personnes d\'origine africaine et très recherché.'],
    ['Kidd', 'Système de groupe sanguin impliqué dans certaines réactions transfusionnelles retardées.'],
    ['ISBT', 'Société internationale de transfusion sanguine ; sa norme ISBT 128 sert à étiqueter et tracer chaque poche.'],
    ['EBA', 'European Blood Alliance : réseau européen des services de transfusion, sollicité pour les sangs rares.'],
    ['Rare Donor File', 'Registre national des donneurs à phénotype rare, activé quand aucun sang compatible n\'est disponible localement.'],
    ['Aphérèse', 'Don où une machine ne prélève qu\'un composant du sang (plaquettes ou plasma) et restitue le reste au donneur.'],
    ['Drépanocytose', 'Maladie génétique des globules rouges (falciformes) qui nécessite souvent des transfusions régulières.'],
    ['Thalassémie', 'Maladie génétique de l\'hémoglobine ; certaines formes demandent des transfusions à vie.'],
    ['Chélation', 'Traitement qui élimine l\'excès de fer accumulé par les transfusions répétées.'],
    ['Ferritine', 'Marqueur sanguin des réserves de fer.'],
    ['Hémoglobine', 'Protéine des globules rouges qui transporte l\'oxygène ; son taux conditionne l\'aptitude au don.'],
    ['Polytransfusé', 'Personne qui reçoit des transfusions de façon répétée, souvent chaque mois.'],
    ['Chaîne transfusionnelle', 'Toutes les étapes qui relient la personne qui donne son sang à celle qui le reçoit, de la collecte au suivi après la transfusion.'],
    ['Hémovigilance', 'Surveillance et déclaration des effets indésirables liés aux transfusions.'],
    ['Orchestrateur numérique', 'Il s’agit d’une plateforme logicielle qui coordonne chaque étape critique, relie les acteurs de la chaîne transfusionnelle et optimise leurs actions. Le don de sang reste dirigé par Transfusion CRS Suisse et les services régionaux.'],
    ['Sciences de l’implémentation', 'Discipline qui étudie comment faire passer dans la pratique courante ce que les études ont montré efficace.'],
    ['Référentiel', 'Un référentiel est un ouvrage de référence: un ensemble d’informations structurées, des définitions aux méthodes recommandées.\n\nNotre référentiel s’adresse surtout aux professionnels du secteur, aux bénévoles et aux communes.'],
    ['Fiche', 'Une fiche résume ce que disent les études publiées sur une méthode et donne un verdict sur son efficacité.\n\nPar exemple, pour fidéliser les donneurs, notre fiche « Rappeler les donneurs par téléphone ».'],
    ['Swissmedic', 'Autorité suisse des produits thérapeutiques, qui autorise et surveille les services de transfusion.'],
    ['OFSP', 'Office fédéral de la santé publique.'],
    ['HUG', 'Hôpitaux universitaires de Genève.'],
    ['HES-SO', 'Haute école spécialisée de Suisse occidentale ; la HEG Genève en fait partie.'],
    ['HEG', 'Haute école de gestion de Genève, où est né BeeMyBlood (Convivens Lab).'],
    ['SIMED', 'Service des sciences de l\'information médicale de l\'Université de Genève.'],
    ['UNIGE', 'Université de Genève.'],
    ['nLPD', 'Nouvelle loi fédérale suisse sur la protection des données (2023).'],
    ['RGPD', 'Règlement européen sur la protection des données.'],
    ['HL7 FHIR', 'Standard international d\'échange de données de santé entre logiciels hospitaliers.'],
    ['FHIR', 'Standard international d\'échange de données de santé entre logiciels hospitaliers (HL7 FHIR).'],
    ['SoHO', 'Règlement européen 2024/1938 sur les substances d\'origine humaine (sang, tissus), applicable dès 2027.'],
    ['Ajournement', 'Refus temporaire du don: la personne pourra donner plus tard, par exemple quand son taux d’hémoglobine sera remonté ou après un délai au retour d’un voyage.'],
    ['AGPL-3.0', 'Licence de logiciel libre : le code est public et toute version modifiée mise en ligne doit l\'être aussi.'],
    ['BeeOS', 'Le noyau logiciel open source de BeeMyBlood : services métier, jumeau numérique, connecteurs, agents.'],
    ['BeeBot', 'Les assistants conversationnels de BeeMyBlood, alignés sur les critères officiels suisses.'],
    ['Jumeau numérique', 'Copie virtuelle de la chaîne transfusionnelle qui permet de simuler des scénarios (pénurie, campagne, crise) avant d\'agir.'],
    ['Système compagnon', 'Logiciel qui s\'ajoute aux systèmes existants sans les remplacer : il lit d\'abord, écrit ensuite.'],
    ['Primo-donneur', 'Personne qui donne son sang pour la première fois.'],
    ['Collecte mobile', 'Don du sang organisé hors du centre, dans un bus ou une salle communale, une école, une entreprise.'],
    ['TIR', 'Transfusion Interrégionale CRS : le service de transfusion des cantons de Berne, Vaud et Valais.'],
    ['Simulation', 'Calcul qui rejoue une situation (un stock, une collecte) plusieurs fois avec un peu de hasard, pour voir ce qui arrive le plus souvent.'],
    ['Scénario', 'Situation hypothétique que l\'on teste dans le jumeau numérique : vacances, pandémie, campagne, appel d\'urgence.'],
    ['Valeur la plus probable', 'Le résultat du milieu quand on classe toutes les simulations : la moitié donne plus, la moitié donne moins (la médiane).'],
    ['Fourchette', 'Intervalle dans lequel le résultat tombe 8 fois sur 10 (entre le 10e et le 90e centile des simulations).'],
    ['Numéro de tirage', 'Un numéro qui fixe le hasard de la simulation : le même numéro redonne exactement le même résultat, ce qui permet de comparer deux scénarios à conditions égales.'],
    ['Situation normale', 'Le scénario de référence, sans événement particulier, auquel les autres scénarios sont comparés.'],
    ['Sites en tension', 'Sites de collecte dont le résultat est inférieur à la moitié du meilleur site de la région.'],
    ['Jours couverts', 'Nombre de jours pendant lesquels le stock estimé couvre le besoin quotidien de la région.']
  ];
  var DICT = {}; TERMES.forEach(function(t){ DICT[t[0]] = t[1]; });
  // Sigles à souligner automatiquement dans le texte (ordre : les plus longs d'abord)
  var AUTO = ['Luxe communal','luxe communal','Marge d’incertitude','marge d’incertitude','Mise en régime','mise en régime','Poste de régulation','poste de régulation','Substitution ABO','substitution ABO','Jours de couverture','jours de couverture','Événement simulé','événement simulé','Rare Donor File','HL7 FHIR','Phénotype étendu','phénotype étendu','Jumeau numérique','jumeau numérique','Système compagnon','système compagnon','Primo-donneur','primo-donneur','Collecte mobile','collecte mobile',
              'Hémovigilance','hémovigilance','Numéro de tirage','numéro de tirage','Situation normale','situation normale','Sites en tension','Valeur la plus probable','valeur la plus probable','Polytransfusé','polytransfusé','Drépanocytose','drépanocytose','Thalassémie','thalassémie','Chélation','chélation','Ferritine','ferritine','Aphérèse','aphérèse','Phénotype','phénotype',
              'Swissmedic','HES-SO','SIMED','UNIGE','AGPL-3.0','BeeOS','nLPD','RGPD','FHIR','SoHO','ISBT','OFSP','CRS','CTS','PSL','PFC','RAI','ABO','EBA','HUG','HEG','TIR','Kell','Duffy','Kidd'];
  var RE = new RegExp('(^|[^\\wÀ-ÿ-])(' + AUTO.map(function(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}).join('|') + ')(?![\\wÀ-ÿ-])', 'g');
  function key(w){ var k=w.charAt(0).toUpperCase()+w.slice(1); return DICT[k]?k:(DICT[w]?w:null); }

  var css = '.bmb-term,.bmb-pop,.bmb-pill,.bmb-modal,.bmb-box{--l-carte:var(--dark-card,#212121);--l-fond:var(--dark,#1A1A1A);--l-fond-rgb:var(--dark-rgb,26,26,26);--l-texte:var(--text,#F2F0EC);--l-dim:var(--text-dim,#AEACA7);--l-or:var(--gold,#F2A93B);--l-or-rgb:var(--gold-rgb,242,169,59);--l-trait:var(--field-line,var(--dark-border,#716D68))}'
    + '.bmb-term{text-decoration:underline dotted;text-decoration-color:rgba(var(--l-or-rgb),.8);text-underline-offset:3px;cursor:help;border:0}'
    + '.bmb-pop{position:fixed;z-index:100010;max-width:min(340px,calc(100vw - 24px));padding:10px 12px;border-radius:10px;background:var(--l-carte);color:var(--l-texte);border:1px solid var(--l-trait);box-shadow:0 8px 28px rgba(0,0,0,.5);font:13px/1.5 "DM Sans",system-ui,sans-serif}'
    + '.bmb-pop b{color:var(--l-or);display:block;margin-bottom:3px}.bmb-par{display:block}.bmb-par+.bmb-par{margin-top:8px}'
    + '.bmb-pill{position:fixed;left:12px;bottom:14px;z-index:100000;padding:7px 12px;border-radius:99px;background:var(--l-carte);color:var(--l-or);border:1px solid var(--l-trait);font:600 12px "DM Sans",system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(8px);box-shadow:0 4px 14px rgba(0,0,0,.4)}'
    + '.bmb-pill:hover{background:rgba(var(--l-or-rgb),.15)}'
    + '@media(max-width:640px){.bmb-pill{bottom:76px;left:10px;padding:0;width:38px;height:38px;border-radius:50%;font-size:17px;display:flex;align-items:center;justify-content:center}.bmb-pill span{display:none}}'
    + '.bmb-modal{position:fixed;inset:0;z-index:100020;background:rgba(var(--l-fond-rgb),.8);display:flex;align-items:center;justify-content:center;padding:16px}'
    + '.bmb-box{background:var(--l-carte);color:var(--l-texte);border:1px solid var(--l-trait);border-radius:16px;width:100%;max-width:560px;max-height:85vh;display:flex;flex-direction:column;font:14px/1.55 "DM Sans",system-ui,sans-serif}'
    + '.bmb-box header{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid rgba(var(--l-or-rgb),.2)}'
    + '.bmb-box header h3{margin:0;font-size:16px;flex:1;color:var(--l-or)}'
    + '.bmb-box header input{flex:1.2;background:var(--l-fond);border:1px solid var(--l-trait);border-radius:8px;padding:6px 10px;color:var(--l-texte);font:inherit}'
    + '.bmb-box header button{background:none;border:0;color:var(--l-dim);font-size:22px;cursor:pointer;line-height:1}'
    + '.bmb-list{overflow:auto;padding:6px 16px 14px}'
    + '.bmb-list dt{font-weight:700;color:var(--l-or);margin-top:10px}.bmb-list dd{margin:2px 0 0;color:var(--l-dim)}';
  var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

  // --- soulignement automatique (texte visible seulement, hors formulaires, scripts, chats) ---
  var SKIP = {SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,SELECT:1,OPTION:1,BUTTON:1,CODE:1,PRE:1,A:0,ABBR:1,H1:1,TITLE:1,SVG:1};
  // Souligner un sigle coupe la phrase en morceaux, et une phrase coupée ne se traduit plus. Le texte d'origine est donc gardé :
  // « retirer » le remet en place avant un changement de langue (i18n.js), puis les sigles sont soulignés de nouveau.
  var coupes = [];
  function retirer(){
    coupes.forEach(function(c){
      var p=c.morceaux[0].parentNode;
      var entier=p&&c.morceaux.every(function(m,i){ return m.parentNode===p&&(!i||c.morceaux[i-1].nextSibling===m); });
      if(!entier) return; // la page a réécrit ce passage depuis
      p.insertBefore(c.texte,c.morceaux[0]);
      c.morceaux.forEach(function(m){ p.removeChild(m); });
    });
    coupes=[];
  }
  function wrap(root){
    var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
      var p=n.parentNode; if(!p||SKIP[p.nodeName]||p.closest('.bmb-pop,.bmb-box,.leaflet-container,[contenteditable],[data-sans-lexique],svg')) return NodeFilter.FILTER_REJECT;
      return RE.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP; }});
    var nodes=[], n; while((n=walker.nextNode())) nodes.push(n);
    nodes.forEach(function(node){
      var frag=document.createDocumentFragment(), last=0, txt=node.nodeValue, m; RE.lastIndex=0;
      while((m=RE.exec(txt))){
        var k=key(m[2]); if(!k) continue;
        // « CRS » dans un nom d'organisation (Transfusion CRS Suisse, Transfusion Interrégionale CRS, Transfusion CRS Fribourg…) :
        // le nom reste d'un seul tenant, pour qu'il se traduise en entier
        // (aussi une fois traduit : Trasfusione CRS Svizzera, Transfusiun CRS Svizra)
        if(m[2]==='CRS' && (/(Transfusion|Transfusiun|Trasfusione)(\s+[Ii]nterr\S*)?\s+$/i.test(txt.slice(0,m.index+m[1].length)) || /^\s+(Suisse|Svizzera|Svizra|Schweiz)(?![\wÀ-ÿ])/.test(txt.slice(m.index+m[0].length)))) continue;
        frag.appendChild(document.createTextNode(txt.slice(last,m.index)+m[1]));
        var ab=document.createElement('abbr'); ab.className='bmb-term'; ab.textContent=m[2]; ab.title=DICT[k]; ab.setAttribute('data-term',k); frag.appendChild(ab);
        last=m.index+m[0].length;
      }
      if(last===0) return;
      frag.appendChild(document.createTextNode(txt.slice(last)));
      coupes.push({texte:node,morceaux:[].slice.call(frag.childNodes)});
      node.parentNode.replaceChild(frag,node);
    });
  }

  // --- infobulle au clic / toucher ---
  var pop=null;
  function hidePop(){ if(pop){pop.remove();pop=null;} }
  document.addEventListener('click',function(e){
    var ab=e.target.closest&&e.target.closest('.bmb-term');
    hidePop();
    if(!ab) return;
    e.preventDefault();
    pop=document.createElement('div'); pop.className='bmb-pop';
    pop.innerHTML='<b>'+ab.getAttribute('data-term')+'</b>'+String(DICT[ab.getAttribute('data-term')]).split('\n\n').map(function(x){return '<span class="bmb-par">'+x+'</span>';}).join('');
    document.body.appendChild(pop);
    var r=ab.getBoundingClientRect(), w=pop.offsetWidth, h=pop.offsetHeight;
    var x=Math.max(8,Math.min(window.innerWidth-w-8,r.left)), y=r.top-h-8; if(y<8) y=r.bottom+8;
    pop.style.left=x+'px'; pop.style.top=y+'px';
  });
  window.addEventListener('scroll',hidePop,{passive:true});

  // --- lexique complet ---
  function openLexique(){
    var avant=document.activeElement;
    var m=document.createElement('div'); m.className='bmb-modal';
    m.innerHTML='<div class="bmb-box" role="dialog" aria-modal="true" aria-labelledby="bmb-lex-titre"><header><h3 id="bmb-lex-titre">Lexique</h3><input type="search" placeholder="Par ex. plaquettes" aria-label="Rechercher"><button aria-label="Fermer">×</button></header><dl class="bmb-list"></dl></div>';
    var list=m.querySelector('.bmb-list');
    function render(q){ q=(q||'').toLowerCase(); list.innerHTML=TERMES.filter(function(t){return !q||t[0].toLowerCase().indexOf(q)>=0||t[1].toLowerCase().indexOf(q)>=0;})
      .sort(function(a,b){return a[0].localeCompare(b[0],'fr');}).map(function(t){return '<dt>'+t[0]+'</dt><dd>'+String(t[1]).split('\n\n').map(function(x){return '<span class="bmb-par">'+x+'</span>';}).join('')+'</dd>';}).join('')||'<dd style="margin-top:10px">Aucun terme trouvé.</dd>'; }
    render('');
    m.querySelector('input').addEventListener('input',function(){render(this.value);});
    function fermer(){ m.remove(); if(avant&&avant.focus&&document.body.contains(avant)) avant.focus(); }
    m.querySelector('button').addEventListener('click',fermer);
    m.addEventListener('click',function(e){ if(e.target===m) fermer(); });
    m.addEventListener('keydown',function(e){ if(e.key==='Escape'){ e.stopPropagation(); fermer(); } });
    document.body.appendChild(m); m.querySelector('input').focus();
  }
  var pill=document.createElement('button'); pill.className='bmb-pill'; pill.type='button'; pill.innerHTML='📖<span> Lexique</span>'; pill.title='Sigles et termes expliqués';
  pill.addEventListener('click',openLexique);

  function init(){
    document.body.appendChild(pill);
    // si la page a une barre fixe en bas (menu mobile), on remonte le bouton ; sinon il reste en bas
    try{ var fixedBottom=[].slice.call(document.querySelectorAll('nav,div,footer')).some(function(el){ var cs=getComputedStyle(el); return cs.position==='fixed'&&parseInt(cs.bottom,10)===0&&el.offsetHeight>0&&el.offsetHeight<120&&el.offsetWidth>window.innerWidth*0.8; }); if(!fixedBottom) pill.style.bottom='14px'; }catch(e){}
    wrap(document.body);
    window.addEventListener('bmb-lang',function(){ setTimeout(function(){ wrap(document.body); },0); }); // après la traduction des textes que la page réécrit au même moment
    // contenu injecté plus tard (onglets, chats) : on repasse, sans excès
    var pending=false; new MutationObserver(function(muts){ if(pending) return; pending=true; setTimeout(function(){ pending=false; muts.forEach(function(mu){ mu.addedNodes.forEach(function(n){ if(n.nodeType===1&&!n.closest('.bmb-pop,.bmb-box,.leaflet-container,[data-sans-lexique],svg')) wrap(n); }); }); },400); })
      .observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
  window.BeeLexique={ouvrir:openLexique, retirer:retirer, termes:TERMES};
})();
