/* Barre du haut, menus, pages réservées, sections dépliables. */
// ===== RIPPLE EFFECT ON ALL BUTTONS =====
// Oublie a l'etape 2 (aucune vue ne l'appelait directement, c'etait un listener global
// sur document) : ajoute ici retroactivement, corrige toutes les pages deja decoupees
// d'un coup puisqu'elles chargent toutes ce fichier.
document.addEventListener('click',function(e){
  const btn=e.target.closest('.btn, .acc-toggle, .nav-tab, .hero-feat');
  if(!btn)return;
  const rect=btn.getBoundingClientRect();
  const wave=document.createElement('span');
  wave.className='ripple-wave';
  const size=Math.max(rect.width,rect.height)*2;
  wave.style.width=wave.style.height=size+'px';
  wave.style.left=(e.clientX-rect.left-size/2)+'px';
  wave.style.top=(e.clientY-rect.top-size/2)+'px';
  btn.style.position=btn.style.position||'relative';
  btn.style.overflow='hidden';
  btn.appendChild(wave);
  setTimeout(()=>wave.remove(),600);
});

// ===== NAVIGATION MULTIPAGE VERS UNE PAGE RESERVEE =====
// Remplace le controle par vue de la SPA (BMB_RESERVE + go()) : intercepte le clic sur
// un lien reserve tant que le visiteur n'est pas connecte, sinon laisse le lien naviguer.
function bmbGuard(e,url){
  if(window.BeeAcces && !window.BeeAcces.deverrouille()){
    e.preventDefault();
    window.BeeAcces.exiger(function(){ location.href=url; });
  }
}

// Variante de bmbGuard() pour les elements sans navigation native (div/button onclick,
// notif-item, hero-feat, mob-item...) : bmbGuard() se contente d'empecher le href par defaut
// et compte sur le navigateur pour naviguer quand deja deverrouille, ce qui n'existe pas ici.
function bmbGoReserved(url){
  if(window.BeeAcces && !window.BeeAcces.deverrouille()){
    window.BeeAcces.exiger(function(){ location.href=url; });
  } else {
    location.href=url;
  }
}

// Pont eligibilite -> beebot.html (etait un simple go('chatbot') + addMsg dans la SPA).
// La question en attente passe par sessionStorage ; beebot.html l'envoie a l'arrivee.
function goChat(){
  var w=window._eligWarnings||[];
  var question='Mon test d\'éligibilité indique des points à vérifier : '+w.join(' / ')+'. Est-ce que je peux quand même donner ?';
  if(window.bmbT&&window.bmbLangue&&window.bmbLangue!=='fr') question=bmbT('Mon test d\'éligibilité indique des points à vérifier : {0}. Est-ce que je peux quand même donner ?').replace('{0}',w.map(function(x){ return bmbT(x); }).join(' / '));
  try{ sessionStorage.setItem('bmb-chat-pending', question); }catch(e){}
  location.href='beebot.html';
}

document.addEventListener('DOMContentLoaded',function(){
  document.getElementById('gate-input')?.focus();
  // Disable transitions briefly so initial state renders instantly
  var style=document.createElement('style');
  style.id='no-transition';
  style.textContent='.acc-body{transition:none!important}';
  document.head.appendChild(style);
  // Re-enable transitions after paint
  requestAnimationFrame(function(){
    requestAnimationFrame(function(){
      var s=document.getElementById('no-transition');
      if(s)s.remove();
    });
  });
});

function checkGate(){
  const codes=[]; // accès géré par acces.js (invitation + courriel + NDA)
  const v=document.getElementById('gate-input').value.trim().toLowerCase();
  if(codes.includes(v)){
    document.getElementById('gate-overlay').style.opacity='0';
    document.getElementById('gate-overlay').style.transition='opacity .4s ease';
    setTimeout(()=>document.getElementById('gate-overlay').remove(),400);
  } else {
    const err=document.getElementById('gate-error');
    err.style.opacity='1';
    document.getElementById('gate-input').style.borderColor='rgba(179,38,30,.5)';
    setTimeout(()=>{err.style.opacity='0';document.getElementById('gate-input').style.borderColor='rgba(242,169,59,.25)';},2000);
  }
}

function toggleAcc(btn){
  btn.classList.toggle('open');
  let body=btn.nextElementSibling;
  if(!body||!body.classList.contains('acc-body')){
    body=btn.parentElement?.nextElementSibling;
  }
  if(!body||!body.classList.contains('acc-body')){
    const t=btn.dataset.target;
    if(t) body=document.getElementById(t);
  }
  if(!body||!body.classList.contains('acc-body'))return;
  if(body.classList.contains('open')){
    body.style.overflow='hidden';
    body.style.maxHeight=body.scrollHeight+'px';
    requestAnimationFrame(()=>{body.style.maxHeight='0px';});
    body.classList.remove('open');
  } else {
    body.style.overflow='hidden';
    body.style.maxHeight=body.scrollHeight+100+'px';body.classList.add('open');
    setTimeout(()=>{if(body.classList.contains('open')){body.style.maxHeight='none';body.style.overflow='';}},450);
  }
}

function openAcc(id){
  const b=document.querySelector('[data-target="'+id+'"]')||document.getElementById(id)?.previousElementSibling;
  const body=document.getElementById(id);
  if(body){body.style.maxHeight='none';body.classList.add('open');if(b&&b.classList)b.classList.add('open');}
}

// Correspondance vue -> page depuis le découpage en pages
var BMB_PAGE={hero:'index.html',dashboard:'tableau-de-bord.html',profil:'tableau-de-bord.html',communaute:'defis.html',actualites:'actualites.html',flux:'flux.html',guide:'guide.html',eligibilite:'eligibilite.html',hemorush:'hemorush.html',collectes:'centres.html',impact:'impact.html',chatbot:'beebot.html',vr:'vr.html',videos:'videos.html',faq:'faq.html',settings:'parametres.html',contact:'contact.html'};
function bmbUrlVue(id){
  var f=BMB_PAGE[id]; if(!f) return null;
  var dansPages=/\/pages\//.test(location.pathname);
  if(f==='index.html') return dansPages?'../index.html':'index.html';
  return dansPages?f:'pages/'+f;
}
function go(id){
  if(!id||id==='undefined') return;
  if(!document.getElementById('v-'+id)){ var u=bmbUrlVue(id); if(u) location.href=u; return; }
  updateBreadcrumb(id);
  // Close mobile menu if open
  var mm=document.getElementById('mob-menu');if(mm)mm.classList.remove('show');
  var hb=document.getElementById('hamburger');if(hb)hb.classList.remove('open');
  // Re-open vid-demo-acc when navigating to videos (scrollHeight=0 when hidden)
  if(id==='videos'){setTimeout(()=>{const vd=document.getElementById('vid-demo-acc');if(vd){vd.style.maxHeight='none';vd.classList.add('open');const btn=document.querySelector('[data-target="vid-demo-acc"]');if(btn)btn.classList.add('open');}},50);}
  document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t=>t.classList.remove('active'));
  const v=document.getElementById('v-'+id);if(v)v.classList.add('active');
  document.querySelectorAll('.nav-tab').forEach(t=>{if(t.dataset.v===id)t.classList.add('active')});
  document.querySelectorAll('.nav-group-btn').forEach(b=>b.classList.toggle('active',(b.dataset.views||'').split(',').includes(id)));
  document.querySelectorAll('.nav-group-menu').forEach(m=>m.classList.remove('open'));
  document.querySelectorAll('.nav-group-btn').forEach(b=>b.setAttribute('aria-expanded','false'));
  window.scrollTo({top:0,behavior:'smooth'});
  if(id==='collectes'){setTimeout(initMap,200);if(typeof updateARPosition==='function')setTimeout(updateARPosition,1000);}
  if(id==='communaute'){document.querySelectorAll('#v-communaute [data-counter]').forEach(el=>{animateCounter(el,parseInt(el.dataset.counter),'',1500);});}
  if(id==='eligibilite'){initElig();initQHUG();}
  if(id==='guide')setTimeout(animateStory,300);
  if(id==='flux')setTimeout(initFlux,200);
  if(id==='hemorush'){setTimeout(function(){var btn=document.querySelector('#v-hemorush .acc-toggle[data-target="hr-game-acc"]');if(btn&&!btn.classList.contains('open'))btn.click();},300);}
  if(id==='videos')setTimeout(initVideoThumbs,200);
  // Close notif dropdown
  const dd=document.getElementById('notif-dd');if(dd)dd.classList.remove('open');
  // Refresh nav overflow to update active states
  setTimeout(updateNavOverflow,50);
}

document.querySelectorAll('.nav-tab').forEach(t=>t.addEventListener('click',()=>{ if(t.tagName!=='A') go(t.dataset.v); }));

// ===== MODE PUBLIC : vues réservées aux testeurs invités (connexion demandée au moment d'y aller) =====
var BMB_RESERVE = {dashboard:1,communaute:1,flux:1,impact:1,profil:1,settings:1,vr:1}; // HémoRush reste ouvert à tous : c est le jeu qui attire
(function(){
  var goLibre = go;
  window.go = function(id){
    if(BMB_RESERVE[id] && window.BeeAcces && !window.BeeAcces.deverrouille()){ window.BeeAcces.exiger(function(){ goLibre(id); }); return; }
    goLibre(id);
  };
  // cadenas sur les onglets réservés tant qu'on n'est pas connecté
  document.querySelectorAll('.nav-tab').forEach(function(t){ if(BMB_RESERVE[t.dataset.v]) t.classList.add('bmb-reserve'); });
  // idem pour la barre du bas, le menu mobile et les tuiles de l'accueil (onclick=go('x') / goMob('x'))
  document.querySelectorAll('[onclick]').forEach(function(el){ var m=(el.getAttribute('onclick')||'').match(/^\s*go(?:Mob)?\('([a-z]+)'\)/); if(m&&BMB_RESERVE[m[1]]) el.classList.add('bmb-reserve'); });
  // vue Collectes : l'en-tête, les collectes officielles et la carte des centres sont réels ; le reste est une démonstration
  document.querySelectorAll('#v-collectes > *').forEach(function(el){ if(!(el.id==='collectes-hug'||el.id==='map-card'||el.classList.contains('sec-header'))) el.setAttribute('data-demo',''); });
})();

function updateNavOverflow(){
  const container=document.getElementById('nav-tabs');
  const overflowBtn=document.getElementById('nav-overflow-btn');
  const overflowMenu=document.getElementById('nav-overflow-menu');
  if(!container||!overflowBtn||!overflowMenu)return;
  // If nav-tabs is hidden (very small screen), skip
  if(getComputedStyle(container).display==='none')return;
  // Show all top-level items first to measure (leaf tabs and group dropdowns alike)
  const tabs=[...container.querySelectorAll(':scope > .nav-tab, :scope > .nav-group')];
  tabs.forEach(t=>t.style.display='');
  overflowBtn.style.display='none';
  // Les entrées passent dans « ⋯ Plus » par priorité croissante (data-prio) : les paramètres, puis « Découvrir »,
  // « Mon espace », « Accueil ». Les entrées visibles gardent leur ordre. Rien ne doit dépasser la barre.
  const deborde=()=>{
    const limite=container.getBoundingClientRect().right-3;
    return [...tabs,overflowBtn].some(t=>t.style.display!=='none'&&getComputedStyle(t).display!=='none'&&t.getBoundingClientRect().right>limite+0.5);
  };
  const parPriorite=tabs.slice().sort((a,b)=>(+a.dataset.prio||0)-(+b.dataset.prio||0));
  for(const t of parPriorite){
    if(!deborde())break;
    t.style.display='none';
    overflowBtn.style.display='block';
  }
  let hiddenTabs=[];
  const entree=(el,groupe)=>({label:el.textContent.trim()+(el.getAttribute('aria-label')?' '+el.getAttribute('aria-label'):''),view:el.dataset.v,href:el.getAttribute('href'),garde:el.getAttribute('onclick'),isActive:el.classList.contains('active'),groupe:groupe||''});
  tabs.forEach(t=>{
    if(t.style.display!=='none')return;
    if(t.classList.contains('nav-group')){
      // Flatten the group's items (rendered elsewhere as a fixed dropdown) into the overflow list, under the group's name
      const menu=document.getElementById(t.dataset.menu);
      const nomGroupe=(t.querySelector('.nav-group-btn')||t).textContent.replace('▾','').trim();
      if(menu)menu.querySelectorAll('.nav-tab').forEach(inner=>{ hiddenTabs.push(entree(inner,nomGroupe)); });
    }else{
      hiddenTabs.push(entree(t));
    }
  });
  // Build overflow menu
  if(hiddenTabs.length>0){
    overflowBtn.style.display='block';
    let groupeCourant='';
    overflowMenu.innerHTML=hiddenTabs.map(t=>{
      let titre='';
      if(t.groupe&&t.groupe!==groupeCourant){ titre='<div class="nav-overflow-label">'+t.groupe+'</div>'; }
      groupeCourant=t.groupe;
      return titre+(t.href
        ? '<a class="nav-tab'+(t.isActive?' active':'')+'" href="'+t.href+'"'+(t.isActive?' aria-current="page"':'')+(t.garde?' onclick="'+String(t.garde).replace(/"/g,'&quot;')+'"':'')+'>'+t.label+'</a>'
        : '<button class="nav-tab'+(t.isActive?' active':'')+'" data-v="'+(t.view||'')+'" onclick="go(\''+(t.view||'')+'\');closeOverflowMenu()">'+t.label+'</button>');
    }).join('');
  }else{
    overflowBtn.style.display='none';
    overflowMenu.innerHTML='';
  }
  overflowMenu.classList.remove('open');
  overflowMenu.setAttribute('data-no-i18n',''); // copies de libellés déjà traduits : le menu est reconstruit à chaque changement de langue
}
window.addEventListener('bmb-lang',function(){ setTimeout(updateNavOverflow,30); });
// les libellés changent de taille après le chargement des polices et la fin des transitions : nouvelle mesure
if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){ updateNavOverflow(); });
var _bmbNavMesure; window.addEventListener('resize',function(){ clearTimeout(_bmbNavMesure); _bmbNavMesure=setTimeout(updateNavOverflow,400); });

function toggleOverflowMenu(e){
  e.stopPropagation();
  const menu=document.getElementById('nav-overflow-menu');
  const btn=document.getElementById('nav-overflow-btn');
  if(!menu.classList.contains('open')){
    // Position below the button
    const r=btn.getBoundingClientRect();
    menu.style.top=(r.bottom+6)+'px';
    menu.style.right=(window.innerWidth-r.right)+'px';
  }
  menu.classList.toggle('open');
}

function closeOverflowMenu(){
  document.getElementById('nav-overflow-menu').classList.remove('open');
}

function closeNavGroups(returnFocus){
  const openBtn=returnFocus&&document.querySelector('.nav-group-btn[aria-expanded="true"]');
  document.querySelectorAll('.nav-group-menu').forEach(m=>m.classList.remove('open'));
  document.querySelectorAll('.nav-group-btn').forEach(b=>b.setAttribute('aria-expanded','false'));
  if(openBtn)openBtn.focus();
}

function toggleNavGroup(e,name){
  e.stopPropagation();
  const menu=document.getElementById('nav-group-menu-'+name);
  const btn=e.currentTarget;
  const wasOpen=menu.classList.contains('open');
  closeNavGroups();
  closeOverflowMenu();
  if(!wasOpen){
    const r=btn.getBoundingClientRect();
    menu.style.top=(r.bottom+6)+'px';
    menu.style.left=r.left+'px';
    menu.classList.add('open');
    btn.setAttribute('aria-expanded','true');
    const first=menu.querySelector('.nav-tab');
    if(first)first.focus();
  }
}
document.addEventListener('click',()=>{closeOverflowMenu();closeNavGroups();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeNavGroups(true);});
window.addEventListener('resize',updateNavOverflow);
setTimeout(updateNavOverflow,100);

function toggleNotif(e){
  e.stopPropagation();
  const dd=document.getElementById('notif-dd');
  const btn=document.querySelector('.nav-notif');
  if(!dd)return;
  const open=!dd.classList.contains('open');
  dd.classList.toggle('open',open);
  if(btn)btn.setAttribute('aria-expanded',String(open));
}
document.querySelectorAll('.nav-notif').forEach(function(btn){
  btn.setAttribute('role','button');
  btn.setAttribute('tabindex','0');
  btn.setAttribute('aria-label','Notifications');
  btn.setAttribute('aria-expanded','false');
  btn.addEventListener('keydown',function(e){
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault();
      btn.click();
    }
  });
});
document.addEventListener('click',()=>{
  const dd=document.getElementById('notif-dd');
  const btn=document.querySelector('.nav-notif');
  if(dd)dd.classList.remove('open');
  if(btn)btn.setAttribute('aria-expanded','false');
});

function markAllRead(){
  document.querySelectorAll('.notif-item.unread').forEach(n=>n.classList.remove('unread'));
  const dot=document.querySelector('.nav-notif-dot');if(dot)dot.style.display='none';
  try{localStorage.setItem('bmb-notifs-lues',window._bmbNotifSig||'');}catch(e){}
  const btn=event.target;btn.textContent='✓ Tout lu';btn.style.color='var(--green)';
  setTimeout(()=>{btn.textContent='Tout marquer comme lu';btn.style.color='var(--gold)';},2000);
}

function toggleMobMenu(){
  const h=document.getElementById('hamburger');
  const m=document.getElementById('mob-menu');
  if(h)h.classList.toggle('open');
  if(m)m.classList.toggle('show');
}

function goMob(id){
  go(id);
  document.getElementById('mob-menu').classList.remove('show');
  document.getElementById('hamburger').classList.remove('open');
}
