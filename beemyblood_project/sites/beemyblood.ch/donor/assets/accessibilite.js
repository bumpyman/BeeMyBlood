/* Clavier, états, fenêtres et menus pour les lecteurs d’écran. */
// ===== ACCESSIBILITÉ : CLAVIER, ÉTATS, FENÊTRES ET MENUS =====
// Même convention que la cloche des notifications plus haut : un élément cliquable qui n'est ni un
// lien ni un bouton reçoit role="button" et tabindex="0", et répond à Entrée et à Espace.
// Elle est étendue ici à tous les éléments porteurs d'un onclick, y compris ceux ajoutés après le
// chargement, avec leur état (choisi, déplié, activé) et un nom quand ils n'ont pas de texte.
(function(){
  var NATIFS='a[href],button,input,select,textarea,summary,label,option,[tabindex],[contenteditable="true"]';
  // Bloc cliquable qui contient d'autres commandes : un de ses éléments porte la touche, le clic remonte au bloc
  var PORTEURS=[['.crs-cat','.crs-cat-head'],['.vid-player','.vid-overlay']];
  // Éléments dont le clic est posé par script (propriété onclick) : patients, poches et réponses d'HémoRush
  var CLIC_SCRIPT='.pat,.pouch,.quiz-opt';
  var jeuAuClavier=false;
  document.addEventListener('focusin',function(e){ jeuAuClavier=!!(e.target.closest&&e.target.closest('#g-patients,#g-pouches')); });
  function rang(el){ return Array.prototype.indexOf.call(el.parentElement.children,el)+1; }
  function voisin(el){ var p=el.previousElementSibling; if(!p) return ''; var t=p.querySelector(':scope > div > div')||p; return t.textContent.replace(/\s+/g,' ').trim(); }
  // Nom des commandes sans texte lisible
  var NOMS=[
    ['.fs-btn',function(){ return 'Plein écran'; }],
    ['#map-recenter',function(){ return 'Recentrer la carte'; }],
    ['.beebot-header [onclick]',function(){ return 'Fermer'; }],
    ['.news-dot',function(el){ return 'Actualité '+rang(el); }],
    ['.wv-dot',function(el){ return 'Message '+rang(el); }],
    ['.setting-toggle',voisin],
    ['[onclick^="switchToggle"]',voisin]
  ];
  var INTERRUPTEURS='.setting-toggle,[onclick^="switchToggle"]';
  function classe(c){ return function(el){ return el.classList.contains(c); }; }
  // État lu par les lecteurs d'écran, tiré de la classe ou de l'attribut que la page modifie déjà
  var ETATS=[
    ['.elig-opt','aria-pressed',classe('selected')],
    ['.pat','aria-pressed',classe('selected')],
    ['.pat','aria-disabled',classe('matched')],
    ['.pouch','aria-disabled',classe('used')],
    ['.compat-cell','aria-pressed',classe('selected')],
    ['.mode-card','aria-pressed',classe('sel')],
    ['.mode-card','aria-disabled',classe('verrou')],
    ['.vr-env','aria-pressed',classe('sel')],
    ['.squad-filter','aria-pressed',classe('active')],
    ['.flip-card','aria-pressed',classe('flipped')],
    ['.news-dot','aria-current',classe('active')],
    ['.wv-dot','aria-current',classe('active')],
    ['.setting-toggle','aria-checked',classe('on')],
    ['[onclick^="switchToggle"]','aria-checked',function(el){ return el.getAttribute('data-on')==='1'; }],
    ['.crs-cat-head','aria-expanded',function(el){ return el.parentElement.classList.contains('open'); }],
    ['.acc-toggle','aria-expanded',classe('open')],
    ['.hamburger','aria-expanded',classe('open')],
    ['#nav-overflow-btn','aria-expanded',function(){ var m=document.getElementById('nav-overflow-menu'); return !!m&&m.classList.contains('open'); }],
    ['#beebot-fab','aria-expanded',function(){ var p=document.getElementById('beebot-panel'); return !!p&&p.classList.contains('open'); }],
    ['#theme-dark-btn','aria-pressed',function(){ return !document.body.classList.contains('light-mode'); }],
    ['#theme-light-btn','aria-pressed',function(){ return document.body.classList.contains('light-mode'); }]
  ];
  function texteAutour(a){ // du texte au même niveau que le lien, ou que la mise en gras qui l'entoure
    for(var n=a,k=0;k<3;k++){
      var p=n.parentNode, t=''; if(!p||!p.childNodes) return false;
      Array.prototype.forEach.call(p.childNodes,function(c){ if(c.nodeType===3) t+=c.nodeValue; });
      if(/[A-Za-zÀ-ÿ0-9]{2}/.test(t)) return true;
      if(!/^(STRONG|EM|B|I|SPAN)$/.test(p.tagName)) return false;
      n=p;
    }
    return false;
  }
  function rendreAtteignable(el){
    if(!el.getAttribute('role')) el.setAttribute('role',el.matches(INTERRUPTEURS)?'switch':'button');
    el.setAttribute('tabindex','0');
    el.setAttribute('data-clavier','1');
  }
  function marquer(){
    NOMS.forEach(function(n){ document.querySelectorAll(n[0]+':not([aria-label])').forEach(function(el){ var t=n[1](el); if(t) el.setAttribute('aria-label',t); }); });
    PORTEURS.forEach(function(p){ document.querySelectorAll(p[0]+'[onclick]:not([data-clavier])').forEach(function(bloc){
      bloc.setAttribute('data-clavier','0');
      var porteur=bloc.querySelector(p[1]); if(porteur&&!porteur.matches(NATIFS)) rendreAtteignable(porteur);
    }); });
    document.querySelectorAll('[onclick]:not([data-clavier])').forEach(function(el){
      el.setAttribute('data-clavier','0');
      if(el.matches(NATIFS)||el.closest('a[href],button,[role="button"]')) return;
      if(/^(HTML|BODY|FORM|SVG|PATH|CANVAS|IFRAME|VIDEO|AUDIO)$/i.test(el.tagName)||el.matches('.modal-overlay,#gate-overlay')) return;
      if(!(el.textContent||'').trim()&&!el.getAttribute('aria-label')&&!el.getAttribute('title')) return; // pas de commande sans nom
      if(el.querySelector('a[href],button,input,select,textarea,[onclick]')) return; // bloc qui contient déjà des commandes
      rendreAtteignable(el);
    });
    document.querySelectorAll(CLIC_SCRIPT).forEach(function(el){ if(!el.hasAttribute('data-clavier')) rendreAtteignable(el); });
    // HémoRush redessine patients et poches à chaque manche : le focus revient sur le premier patient
    if(jeuAuClavier&&(!document.activeElement||document.activeElement===document.body)){ var suite=document.querySelector('#g-patients .pat:not(.matched),#g-pouches .quiz-opt'); if(suite) suite.focus(); }
    ETATS.forEach(function(e){ document.querySelectorAll(e[0]).forEach(function(el){ var v=String(!!e[2](el)); if(el.getAttribute(e[1])!==v) el.setAttribute(e[1],v); }); });
    // liens entourés de texte : marqués pour être soulignés (styles.css), la couleur ne suffit pas à les distinguer
    document.querySelectorAll('a[href]:not([class]):not([data-lien])').forEach(function(a){ a.setAttribute('data-lien',a.closest('.bc-bar')||texteAutour(a)?'texte':'seul'); });
    // lecture d'une animation : la commande disparaît de l'ordre de tabulation pendant qu'elle est masquée
    document.querySelectorAll('.vid-overlay[data-clavier="1"]').forEach(function(o){ var t=o.classList.contains('hidden')?'-1':'0'; if(o.getAttribute('tabindex')!==t) o.setAttribute('tabindex',t); });
    // carrousel d'actualités : seule la diapositive affichée reçoit le focus et la lecture d'écran
    var points=document.querySelectorAll('#newsDots .news-dot'), courant=Array.prototype.findIndex.call(points,function(d){ return d.classList.contains('active'); });
    document.querySelectorAll('#newsFeed .news-slide').forEach(function(d,i){ var hors=points.length>0&&i!==Math.max(courant,0); if(d.hasAttribute('inert')!==hors){ if(hors) d.setAttribute('inert',''); else d.removeAttribute('inert'); } });
    fenetres();
  }
  document.addEventListener('keydown',function(e){
    var t=e.target;
    if((e.key!=='Enter'&&e.key!==' ')||!t||!t.getAttribute||t.getAttribute('data-clavier')!=='1') return;
    e.preventDefault(); t.click();
  });

  // ----- Fenêtres (tutoriel d'accueil, tutoriel HémoRush) et menu mobile -----
  // Le focus entre dans la fenêtre et y reste : le reste de la page est rendu inerte. À la fermeture,
  // il revient à l'élément qui avait ouvert la fenêtre. Échap ferme.
  var ouverte=null, dernier=null;
  document.addEventListener('focusin',function(e){ if(!ouverte&&e.target.closest&&!e.target.closest('.modal-overlay,.bmbp-ov,#mob-menu')) dernier=e.target; });
  function atteignables(el){ return Array.prototype.filter.call(el.querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])'),function(x){ return !x.disabled&&x.getClientRects().length>0&&getComputedStyle(x).visibility!=='hidden'; }); }
  function ouvrir(el,garder,cible){
    var actif=document.activeElement, avant=(!actif||actif===document.body||el.contains(actif))?dernier:actif, inertes=[];
    Array.prototype.forEach.call(document.body.children,function(c){
      if(c===el||c.contains(el)||garder.indexOf(c)>=0||c.hasAttribute('inert')||/^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(c.tagName)) return;
      c.setAttribute('inert',''); inertes.push(c);
    });
    ouverte={el:el,avant:avant,inertes:inertes,garder:garder};
    if(cible!==null) setTimeout(function(){ if(!ouverte||ouverte.el!==el||el.contains(document.activeElement)) return; var f=cible||atteignables(el)[0]; if(f) f.focus(); },60);
  }
  function fermer(suite){
    if(!ouverte) return;
    var o=ouverte; ouverte=null;
    o.inertes.forEach(function(c){ c.removeAttribute('inert'); });
    var a=o.avant;
    if(suite){ if(a&&a!==document.body) dernier=a; return; } // une autre fenêtre s'ouvre à la suite : le focus y reste
    if(a&&a!==document.body&&a.focus&&document.body.contains(a)&&a.getClientRects().length) a.focus();
    else if(o.el.contains(document.activeElement)) document.activeElement.blur();
  }
  function fenetres(){
    var modale=document.querySelector('.modal-overlay.show'), menu=document.querySelector('#mob-menu.show'), profil=document.querySelector('.bmbp-ov');
    document.querySelectorAll('.modal-overlay').forEach(function(m){
      // fermée, la fenêtre sort de l'affichage : ses boutons ne reçoivent plus le focus
      if(!m.classList.contains('show')&&m.style.display!=='none'&&!m._bmbSortie){ m._bmbSortie=setTimeout(function(){ m._bmbSortie=null; if(!m.classList.contains('show')) m.style.display='none'; },320); }
      if(!m.classList.contains('show')) m._bmbEtape=null;
    });
    if(modale){
      // le focus reste sur « Suivant » : chaque étape est annoncée aux lecteurs d'écran
      var etape=modale.querySelector('.modal-step.active');
      if(etape&&modale._bmbEtape!==etape){
        modale._bmbEtape=etape;
        var boite=modale.querySelector('.modal-box')||modale, an=boite.querySelector('.bmb-annonce');
        if(!an){ an=document.createElement('div'); an.className='sr-only bmb-annonce'; an.setAttribute('role','status'); boite.appendChild(an); }
        var cpt=modale.querySelector('[id$="-counter"]');
        an.textContent=(cpt?cpt.textContent.trim()+'. ':'')+etape.textContent.replace(/\s+/g,' ').trim();
      }
    }
    if(!fenetres._langue){ fenetres._langue=1; window.addEventListener('bmb-lang',function(){ document.querySelectorAll('.modal-overlay').forEach(function(m){ m._bmbEtape=null; }); fenetres(); }); } // l'annonce de l'étape est refaite dans la langue choisie
    var voulue=modale||profil||menu||null;
    if(ouverte&&ouverte.el!==voulue) fermer(!!voulue);
    if(voulue&&!ouverte){
      if(voulue===modale) ouvrir(modale,[],modale.querySelector('.modal-footer .btn-gold'));
      else if(voulue===profil) ouvrir(profil,[document.querySelector('body > header'),document.getElementById('mob-menu')].filter(Boolean),null); // profil.js place lui-même le focus dans son formulaire ; la barre, posée au-dessus du voile (styles.css), reste active pour changer de langue
      else ouvrir(menu,[document.querySelector('header')],null);
    }
  }
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'){
      if(ouverte&&ouverte.el.id==='mob-menu'){ toggleMobMenu(); var h=document.getElementById('hamburger'); if(h) h.focus(); }
      else if(ouverte&&ouverte.el.classList.contains('modal-overlay')&&ouverte.el.id!=='onboard-modal') ouverte.el.classList.remove('show'); // le tutoriel d'accueil et le formulaire de profil ont leur propre fermeture
      return;
    }
    if(e.key!=='Tab'||!ouverte) return;
    var zones=[ouverte.el].concat(ouverte.garder), f=[];
    zones.sort(function(a,b){ return a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1; }).forEach(function(z){ if(z) f=f.concat(atteignables(z)); });
    if(!f.length){ e.preventDefault(); return; }
    var a=document.activeElement, i=f.indexOf(a);
    if(e.shiftKey&&i<=0){ e.preventDefault(); f[f.length-1].focus(); }
    else if(!e.shiftKey&&(i<0||i===f.length-1)){ e.preventDefault(); f[0].focus(); }
  });

  // ----- Menus déroulants (« Plus », « Mon espace », « Découvrir », notifications, BeeBot) -----
  // Ouvert au clavier, le menu reçoit le focus ; Échap le ferme et rend le focus à son bouton ;
  // il se referme quand la tabulation en sort.
  function menusOuverts(){
    var l=[], m=document.getElementById('nav-overflow-menu'), n=document.getElementById('notif-dd'), b=document.getElementById('beebot-panel');
    if(m&&m.classList.contains('open')) l.push({el:m,btn:document.getElementById('nav-overflow-btn'),fermer:closeOverflowMenu});
    document.querySelectorAll('.nav-group-menu.open').forEach(function(g){ l.push({el:g,btn:document.querySelector('.nav-group-btn[aria-expanded="true"]'),fermer:function(){ closeNavGroups(); }}); });
    if(n&&n.classList.contains('open')) l.push({el:n,btn:document.querySelector('.nav-notif'),fermer:function(){ n.classList.remove('open'); var c=document.querySelector('.nav-notif'); if(c) c.setAttribute('aria-expanded','false'); }});
    if(b&&b.classList.contains('open')) l.push({el:b,btn:document.getElementById('beebot-fab'),fermer:toggleBeeBot,flottant:true});
    return l;
  }
  document.addEventListener('keydown',function(e){
    if(e.key!=='Escape') return;
    menusOuverts().forEach(function(m){ if(m.flottant&&!m.el.contains(document.activeElement)) return; m.fermer(); if(m.btn) m.btn.focus(); });
  });
  document.addEventListener('focusin',function(e){
    menusOuverts().forEach(function(m){ if(!m.flottant&&!m.el.contains(e.target)&&e.target!==m.btn&&!(m.btn&&m.btn.contains(e.target))) m.fermer(); });
  });
  // en phase de capture : les fonctions d'ouverture arrêtent la propagation du clic
  document.addEventListener('click',function(e){
    var t=e.target.closest?e.target.closest('#nav-overflow-btn,.nav-notif,#beebot-fab'):null; if(!t||e.detail!==0) return; // e.detail vaut 0 quand le clic vient du clavier
    setTimeout(function(){
      var cible=null;
      if(t.id==='nav-overflow-btn'){ var m=document.getElementById('nav-overflow-menu'); if(m&&m.classList.contains('open')) cible=m.querySelector('.nav-tab'); }
      else if(t.id==='beebot-fab'){ var p=document.getElementById('beebot-panel'); if(p&&p.classList.contains('open')) cible=document.getElementById('beebot-in'); }
      else { var n=document.getElementById('notif-dd'); if(n&&n.classList.contains('open')) cible=n.querySelector('a[href],[tabindex="0"]'); }
      if(cible) cible.focus();
    },0);
  },true);

  function preparer(){
    // la cloche ne contient plus son panneau : un bouton ne peut pas contenir d'autres commandes
    document.querySelectorAll('.nav-notif').forEach(function(cloche){ var dd=cloche.querySelector('.notif-dropdown'); if(dd&&cloche.parentElement){ cloche.parentElement.style.position='relative'; cloche.parentElement.appendChild(dd); cloche.setAttribute('aria-controls',dd.id); } });
    var h=document.getElementById('hamburger'); if(h){ h.setAttribute('aria-controls','mob-menu'); }
    var plus=document.getElementById('nav-overflow-btn'); if(plus){ plus.setAttribute('aria-haspopup','true'); plus.setAttribute('aria-controls','nav-overflow-menu'); }
    var fab=document.getElementById('beebot-fab'); if(fab){ fab.setAttribute('aria-label',fab.getAttribute('title')||'BeeBot™'); fab.setAttribute('aria-controls','beebot-panel'); }
    var fil=document.getElementById('breadcrumb-bar'); if(fil){ fil.setAttribute('role','navigation'); fil.setAttribute('aria-label','Fil d’Ariane'); var ici=document.getElementById('bc-current'); if(ici) ici.setAttribute('aria-current','page'); }
    // menus et panneau posés hors de l'en-tête : ce sont des repères, avec le nom de leur bouton
    [['nav-overflow-menu','Plus'],['nav-group-menu-espace','Mon espace'],['nav-group-menu-decouvrir','Découvrir'],['mob-menu','Menu']].forEach(function(m){ var el=document.getElementById(m[0]); if(el&&!el.getAttribute('role')){ el.setAttribute('role','navigation'); el.setAttribute('aria-label',m[1]); } });
    var bot=document.getElementById('beebot-panel'); if(bot&&!bot.getAttribute('role')){ bot.setAttribute('role','complementary'); bot.setAttribute('aria-label','BeeBot™'); }
    var note=document.getElementById('ext-link-notice'); if(note) note.hidden=true; // il sert de description aux liens : un élément masqué est lu quand même
    marquer();
    if(window.MutationObserver){
      var attente=null;
      new MutationObserver(function(){ if(attente) return; attente=setTimeout(function(){ attente=null; marquer(); },120); })
        .observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','data-on']});
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',preparer); else preparer();
})();
