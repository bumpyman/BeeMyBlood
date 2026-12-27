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
var CANTON_STOCKS={
  GE:{label:'CTS HUG — Genève',ce:[{g:'O−',w:18,s:'crit'},{g:'O+',w:55,s:'ok'},{g:'A−',w:35,s:'low'},{g:'A+',w:68,s:'ok'},{g:'B−',w:12,s:'crit'},{g:'B+',w:42,s:'low',me:true},{g:'AB−',w:60,s:'ok'},{g:'AB+',w:82,s:'good'}],total:'199',plaq:[{g:'Mélanges',w:38,s:'low'},{g:'Aphérèse',w:62,s:'ok'}],pfc:[{g:'PFC AB',w:78,s:'good'}],maj:'12.02.2026'},
  VD:{label:'CTS CHUV — Vaud',ce:[{g:'O−',w:28,s:'low'},{g:'O+',w:61,s:'ok'},{g:'A−',w:44,s:'low'},{g:'A+',w:72,s:'ok'},{g:'B−',w:22,s:'low'},{g:'B+',w:51,s:'ok',me:true},{g:'AB−',w:65,s:'ok'},{g:'AB+',w:80,s:'good'}],total:'242',plaq:[{g:'Mélanges',w:55,s:'ok'},{g:'Aphérèse',w:70,s:'ok'}],pfc:[{g:'PFC AB',w:82,s:'good'}],maj:'12.02.2026'},
  VS:{label:'CTS Hôpital de Sion — Valais',ce:[{g:'O−',w:10,s:'crit'},{g:'O+',w:48,s:'low'},{g:'A−',w:20,s:'low'},{g:'A+',w:58,s:'ok'},{g:'B−',w:8,s:'crit'},{g:'B+',w:35,s:'low',me:true},{g:'AB−',w:55,s:'ok'},{g:'AB+',w:70,s:'ok'}],total:'128',plaq:[{g:'Mélanges',w:30,s:'low'},{g:'Aphérèse',w:50,s:'ok'}],pfc:[{g:'PFC AB',w:65,s:'ok'}],maj:'11.02.2026'},
  FR:{label:'CTS HFR — Fribourg',ce:[{g:'O−',w:32,s:'low'},{g:'O+',w:63,s:'ok'},{g:'A−',w:40,s:'low'},{g:'A+',w:75,s:'ok'},{g:'B−',w:25,s:'low'},{g:'B+',w:55,s:'ok',me:true},{g:'AB−',w:68,s:'ok'},{g:'AB+',w:85,s:'good'}],total:'176',plaq:[{g:'Mélanges',w:60,s:'ok'},{g:'Aphérèse',w:72,s:'ok'}],pfc:[{g:'PFC AB',w:80,s:'good'}],maj:'12.02.2026'},
  NE:{label:'CTS HNE — Neuchâtel',ce:[{g:'O−',w:15,s:'crit'},{g:'O+',w:50,s:'ok'},{g:'A−',w:30,s:'low'},{g:'A+',w:60,s:'ok'},{g:'B−',w:18,s:'crit'},{g:'B+',w:40,s:'low',me:true},{g:'AB−',w:58,s:'ok'},{g:'AB+',w:74,s:'ok'}],total:'112',plaq:[{g:'Mélanges',w:35,s:'low'},{g:'Aphérèse',w:55,s:'ok'}],pfc:[{g:'PFC AB',w:70,s:'ok'}],maj:'11.02.2026'},
  JU:{label:'CTS Hôpital du Jura — Delémont',ce:[{g:'O−',w:22,s:'low'},{g:'O+',w:58,s:'ok'},{g:'A−',w:38,s:'low'},{g:'A+',w:65,s:'ok'},{g:'B−',w:14,s:'crit'},{g:'B+',w:45,s:'low',me:true},{g:'AB−',w:62,s:'ok'},{g:'AB+',w:78,s:'good'}],total:'94',plaq:[{g:'Mélanges',w:42,s:'low'},{g:'Aphérèse',w:60,s:'ok'}],pfc:[{g:'PFC AB',w:72,s:'ok'}],maj:'10.02.2026'}
};
var STOCK_COLORS={crit:'var(--red-soft)',low:'var(--orange)',ok:'var(--green)',good:'var(--teal)'};
var STOCK_LABELS={crit:'Critique',low:'Bas',ok:'OK',good:'Bon'};
function stockRow(g,w,s,me){
  var lbl=STOCK_LABELS[s]+(me?' ← toi':'');
  var col=STOCK_COLORS[s];
  return '<div class="stock-row"><span class="stock-grp" style="color:'+col+'">'+g+'</span><div class="stock-bar-bg"><div class="stock-bar bar-'+s+'" style="width:'+w+'%"></div></div><span class="stock-lbl" style="color:'+col+'">'+lbl+'</span></div>';
}
function selectCanton(btn){
  document.querySelectorAll('.canton-btn').forEach(function(b){b.classList.remove('active');});
  btn.classList.add('active');
  if(btn.dataset.institut){ bmbAfficherStock(btn.dataset.institut); return; }
  var d=CANTON_STOCKS[btn.dataset.canton];
  if(!d)return;
  document.getElementById('stock-canton-label').textContent='🩸 '+d.label;
  var rows=d.ce.map(function(r){return stockRow(r.g,r.w,r.s,r.me);}).join('');
  rows+='<div style="font-size:12px;color:var(--text-muted);padding:6px 0;border-top:1px solid var(--dark-border);display:flex;justify-content:space-between"><span>Total CE : <strong style="color:var(--text)">'+d.total+' poches</strong></span><span>MAJ '+d.maj+'</span></div>';
  document.getElementById('stock-canton-rows').innerHTML=rows;
  var extra='<div style="font-size:12px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;margin-bottom:8px">💜 Plaquettes &nbsp;·&nbsp; 🧊 Plasma</div>';
  d.plaq.forEach(function(r){extra+=stockRow(r.g,r.w,r.s,false);});
  d.pfc.forEach(function(r){extra+=stockRow(r.g,r.w,r.s,false);});
  document.getElementById('stock-canton-extra').innerHTML=extra;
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

var _fsScrollY=0;
function toggleFS(el){
  var isGoingFS=!el.classList.contains('fullscreen');
  if(isGoingFS) _fsScrollY=window.scrollY;
  el.classList.toggle('fullscreen');
  const isFS=el.classList.contains('fullscreen');
  // Toggle body class — CSS uses this to hide nav, kill view animation stacking context
  document.body.classList.toggle('has-fullscreen',isFS);
  // Also hide/show footer via JS for older browsers
  const af=document.querySelector('.app-footer');
  if(isFS){
    if(af){af.style.display='none';}
    document.body.style.paddingBottom='0';
    document.body.style.overflow='hidden';
    document.documentElement.style.overflow='hidden';
    // Request native fullscreen to hide browser chrome (Edge tab bar, etc.)
    try{
      var fsTarget=el;
      var fsPromise=fsTarget.requestFullscreen?fsTarget.requestFullscreen():fsTarget.webkitRequestFullscreen?fsTarget.webkitRequestFullscreen():Promise.resolve();
      Promise.resolve(fsPromise).then(function(){
        // Landscape lock only for Flux CTS on mobile
        if(el.id==='flux-wrap'&&window.innerWidth<=640){
          try{screen.orientation.lock('landscape').catch(function(){});}catch(e){}
        }
      }).catch(function(){});
    }catch(e){}
  } else {
    if(af){af.style.display='';}
    document.body.style.paddingBottom='';
    document.body.style.overflow='';
    document.documentElement.style.overflow='';
    // Exit native fullscreen if active
    if(document.fullscreenElement){
      try{document.exitFullscreen().catch(function(){});}catch(e){}
      try{screen.orientation.unlock();}catch(e){}
    }
    // Restore scroll position
    requestAnimationFrame(function(){window.scrollTo(0,_fsScrollY);});
  }
  // SVG auto-scales via viewBox, no resize needed
  // Resize map if needed
  if(el.id==='map-card'&&window.map){
    el.style.transition='none';
    [0,50,150,300,600,1000].forEach(d=>setTimeout(()=>{map.invalidateSize({animate:false});},d));
    setTimeout(()=>{el.style.transition='';},1100);
  }
  // Resize video canvas if present
  const vc=el.querySelector('.vid-player canvas');
  if(vc){
    const resizeVid=()=>{
      const wrap=vc.parentElement;
      const dpr=window.devicePixelRatio||1;
      const cssW=wrap.offsetWidth;
      const cssH=wrap.offsetHeight||Math.floor(cssW*9/16);
      vc.style.width=cssW+'px';vc.style.height=cssH+'px';
      vc.width=Math.floor(cssW*dpr);vc.height=Math.floor(cssH*dpr);
      const ctx=vc.getContext('2d');
      ctx.setTransform(dpr,0,0,dpr,0,0);
      // Re-find video index and restart if playing
      const idx=['vc-0','vc-1','vc-2','vc-3'].indexOf(vc.id);
      if(idx>=0&&vidStates[idx]&&vidStates[idx].playing){
        vidStates[idx].w=cssW;vidStates[idx].h=cssH;
        vidStates[idx].ctx=ctx;vidStates[idx].canvas=vc;
      }
    };
    [0,50,150,300,500,800,1200].forEach(d=>setTimeout(resizeVid,d));
  }
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){var hadFS=document.querySelectorAll('.fullscreen').length>0;document.querySelectorAll('.fullscreen').forEach(el=>{el.classList.remove('fullscreen');if(el.id==='map-card')el.style.transition='none';const vc=el.querySelector('.vid-player canvas');if(vc){[0,50,200,400,700,1000].forEach(d=>setTimeout(()=>{const wrap=vc.parentElement;const dpr=window.devicePixelRatio||1;const cssW=wrap.offsetWidth;const cssH=wrap.offsetHeight||Math.floor(cssW*9/16);vc.style.width=cssW+'px';vc.style.height=cssH+'px';vc.width=Math.floor(cssW*dpr);vc.height=Math.floor(cssH*dpr);const ctx=vc.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);const idx=['vc-0','vc-1','vc-2','vc-3'].indexOf(vc.id);if(idx>=0&&vidStates[idx]&&vidStates[idx].playing){vidStates[idx].w=cssW;vidStates[idx].h=cssH;vidStates[idx].ctx=ctx;vidStates[idx].canvas=vc;}},d));}});if(hadFS){document.body.classList.remove('has-fullscreen');document.body.style.overflow='';document.documentElement.style.overflow='';document.body.style.paddingBottom='';var af=document.querySelector('.app-footer');if(af)af.style.display='';if(document.fullscreenElement){try{document.exitFullscreen().catch(function(){});}catch(e2){}}try{screen.orientation.unlock();}catch(e3){}requestAnimationFrame(function(){window.scrollTo(0,_fsScrollY);});}if(window.map)[0,50,200,500,1000].forEach(d=>setTimeout(()=>{map.invalidateSize({animate:false});document.getElementById('map-card').style.transition='';},d));}});

// Catch native fullscreen exit (browser ESC on Flux CTS mobile)
document.addEventListener('fullscreenchange',function(){
  if(!document.fullscreenElement){
    document.querySelectorAll('.fullscreen').forEach(function(el){el.classList.remove('fullscreen');});
    document.body.classList.remove('has-fullscreen');
    document.body.style.overflow='';document.documentElement.style.overflow='';document.body.style.paddingBottom='';
    var af=document.querySelector('.app-footer');if(af)af.style.display='';
    try{screen.orientation.unlock();}catch(e){}
    requestAnimationFrame(function(){window.scrollTo(0,_fsScrollY);});
  }
});
document.addEventListener('webkitfullscreenchange',function(){
  if(!document.webkitFullscreenElement&&!document.fullscreenElement){
    document.querySelectorAll('.fullscreen').forEach(function(el){el.classList.remove('fullscreen');});
    document.body.classList.remove('has-fullscreen');
    document.body.style.overflow='';document.documentElement.style.overflow='';document.body.style.paddingBottom='';
    var af=document.querySelector('.app-footer');if(af)af.style.display='';
  }
});
// Safety net: if has-fullscreen is stuck but no .fullscreen elements exist, clean up
window.addEventListener('resize',function(){
  if(document.body.classList.contains('has-fullscreen')&&!document.querySelector('.fullscreen')){
    document.body.classList.remove('has-fullscreen');
    document.body.style.overflow='';document.documentElement.style.overflow='';document.body.style.paddingBottom='';
    var af=document.querySelector('.app-footer');if(af)af.style.display='';
  }
});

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

function showToast(msg){
  let t=document.getElementById('settings-toast');
  if(!t){t=document.createElement('div');t.id='settings-toast';t.style.cssText='position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:var(--gold);color:var(--dark);padding:8px 20px;border-radius:20px;font-size:14px;font-weight:600;z-index:9999;opacity:0;transition:opacity .3s;pointer-events:none';document.body.appendChild(t);}
  t.textContent=msg;t.style.opacity='1';
  clearTimeout(t._to);t._to=setTimeout(()=>t.style.opacity='0',2000);
}

// Format des nombres et des dates selon la langue choisie (moteur i18n/i18n.js) ; français de Suisse par défaut
function bmbLoc(){ return window.bmbLocale||'fr-CH'; }
var _bmbCompteurs=[];
function animateCounter(el,target,suffix='',duration=2000){
  if(el){ el._bmbFin=target; el._bmbSuffixe=suffix; if(_bmbCompteurs.indexOf(el)<0) _bmbCompteurs.push(el); }
  const start=performance.now();const isFloat=String(target).includes('.');
  function tick(now){
    const p=Math.min((now-start)/duration,1);
    const eased=1-Math.pow(1-p,3);
    const val=isFloat?(eased*target).toFixed(0):Math.floor(eased*target);
    el.textContent=Number(val).toLocaleString(bmbLoc())+suffix;
    if(p<1)requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// Les consignes de BeeBot et les critères du don sont côté serveur : donor/api.php inclut le condensé
// des Prescriptions de Transfusion CRS Suisse (api/condense-prescriptions.json). Les réponses locales
// ci-dessous ne servent que si le serveur ne répond pas ; elles suivent le même condensé.

const KB=[
  {demo:true,keys:['groupe','mon groupe','b+','b positif','quel groupe','phénotype','phenotype','duffy','rare'],r:`Tu es <span class="hl">B positif (B+)</span> avec un phénotype étendu rare ! 🧬<br><br>Le plus remarquable : ton profil <strong style="color:var(--gold)">Duffy négatif Fy(a−b−)</strong> est présent chez &lt;1% des donneurs en Suisse. Il est essentiel pour les personnes vivant avec une drépanocytose qui reçoivent des transfusions régulières et développent des anticorps.<br><br>Ton phénotype complet :<br><span style="font-family:monospace;font-size:14px">Rh: D+ C− c+ E− e+ · Kell: K− k+<br>Duffy: Fy(a−b−) ★ · Kidd: Jk(a+b−)<br>MNS: M+N−S−s+ · Lewis: Le(a−b−)</span><br><br>En Suisse romande, ~30 donneurs ont un profil compatible. <strong>Tu es l'un d'eux.</strong> 👑`},
  {keys:['peur','aiguille','aiguilles','anxi','stress','angoiss'],r:`C'est très courant, t'inquiète pas ! 💛 Dis-le à l'infirmier·ère dès ton arrivée : il·elle a l'habitude d'accompagner les personnes qui ont peur des aiguilles. La piqûre ne dure qu'un instant et le prélèvement environ 10 minutes. BeeMyBlood™ teste aussi un <span class="hl">casque de réalité virtuelle</span> pour se détendre pendant le don ; c'est un projet en cours. 🥽`},
  {keys:['éligible','eligible','puis-je','je peux donner','conditions','critère'],r:`Les conditions de base : avoir entre 18 et 65 ans (un premier don à 60 ans ou plus demande l'accord d'un médecin), peser 50 kg au moins et se sentir en bonne santé. Il y a ensuite des délais temporaires (voyage, médicaments, tatouage...). Fais le <a href="#" onclick="go('eligibilite');return false" style="color:var(--gold)">test d'éligibilité</a>, puis le centre décide le jour du don. CTS des HUG : +41 22 372 39 01. ✅`},
  {keys:['où donner','collecte','centre','trouver','adresse','cts','lieu'],r:`📍 Le Centre de transfusion sanguine des HUG est au <strong>rue Gabrielle-Perret-Gentil 6, 1205 Genève</strong>.<br>Horaires : lundi, mardi, mercredi et vendredi 7h30-15h · jeudi 11h-19h · 1er et 3e samedis du mois 8h30-12h.<br><br>Il y a aussi des <span class="hl">collectes mobiles</span> : voir la <a href="#" onclick="go('collectes');return false" style="color:var(--gold)">carte</a>. 🗺️`},
  {keys:['mal','douleur','douloureux','piqu','fait mal','souffr'],r:`La piqûre ne dure qu'un instant. Le prélèvement lui-même dure environ <strong>10 minutes</strong>. Ensuite, un temps de repos et une collation te sont proposés. Si tu as mal ou que tu te sens mal, dis-le tout de suite à l'équipe. ☕`},
  {keys:['combien de temps','durée','duree','long','minute','temps total'],r:`Aux HUG, le parcours complet dure <span class="hl">environ 1 heure</span> :<br>📋 Accueil et questionnaire : ~5 min<br>🪪 Inscription avec pièce d'identité : ~5 min<br>📺 Vidéo d'information : ~8 min<br>🩸 Contrôle de l'hémoglobine : ~5 min<br>👩‍⚕️ Entretien : ~10 min<br>💉 Prélèvement : ~10 min<br>☕ Repos et collation : ~15 min ⏱️`},
  {keys:['rare','donneur rare','phénotype','phenotype','étendu'],r:`Un donneur ou une donneuse rare a un <span class="hl">phénotype étendu</span> peu courant. Au-delà des groupes ABO et Rhésus, il existe d'autres systèmes de groupes sanguins (Kell, Duffy, Kidd...). Ces donneurs sont précieux pour les personnes transfusées régulièrement (drépanocytose, thalassémie), qui peuvent développer des anticorps. Pour savoir si ton profil est recherché, demande au centre de transfusion. 🧬`},
  {keys:['rdv','rendez-vous','réserver','reserver','prendre','onedoc','appointment'],r:`Tu peux prendre RDV de plusieurs façons :<br>📅 <a href="https://www.onedoc.ch/fr/hopital/geneve/e1jf/don-du-sang-hug" onclick="bmbReserver(this.href,&quot;onedoc&quot;,&quot;geneve&quot;)" target="_blank" aria-describedby="ext-link-notice" style="color:var(--gold)"><strong>OneDoc</strong></a> — en ligne<br>🏥 <a href="https://www.hug.ch/don-du-sang/donner-mon-sang" target="_blank" aria-describedby="ext-link-notice" style="color:var(--gold)"><strong>Site du CTS des HUG</strong></a><br>📞 Tél : +41 22 372 39 01<br>📧 accueil.donneurs@hug.ch 📅`},
  {keys:['tatouage','tattoo','piercing','microblading','maquillage permanent'],r:`Après un tatouage, un piercing, un microblading ou un maquillage permanent, il faut attendre <span class="hl">4 mois</span> avant de donner. Même délai après une gastroscopie ou une coloscopie, ou un contact avec le sang d'une autre personne. Règle générale des Prescriptions (annexe 7.5, version 3) : le centre confirme ton cas. 🕐`},
  {keys:['voyage','étranger','etranger','vacances','pays','travelcheck'],r:`Le questionnaire demande tes séjours hors de Suisse des <span class="hl">6 derniers mois</span>. Le délai dépend du pays et de la saison : par exemple 6 mois sans test après une zone de paludisme, 4 mois avec un test négatif. La liste officielle est le Travelcheck de Transfusion CRS Suisse : <a href="https://www.blutspende.ch/fr" target="_blank" aria-describedby="ext-link-notice" style="color:var(--gold)">blutspende.ch/fr</a>. Le centre confirme ton cas. ✈️`},
  {keys:['médicament','medicament','traitement','pilule','roaccutan','antibiotique','PrEP','PEP','wellbutrin','ibuprofen','ibuprofène','paracetamol','paracétamol','dafalgan','aspirin','aspirine','xanax','lexomil','temesta','valium','sertraline','prozac','effexor','citalopram','lithium','topamax','avodart','neotigason','cortisone','prednisone','voltaren','doliprane','codéine','codeine','tramadol','morphine','methadone','ritaline','concerta','lyrica','gabapentine','omeprazole','pantoprazole','antidépresseur','antidepresseur','anxiolytique','somnifère','somnifere','anticoagulant','sintrom','xarelto','eliquis','insuline','metformine','lévothyrox','levothyrox','ventoline','symbicort','finasteride','minoxidil','isotrétinoïne','accutane','diane'],r:`En général, un médicament n'empêche pas le don : c'est la maladie traitée qui compte. Quelques repères (annexe 7.1, version 4) :<br>• Contraception : <span class="hl">acceptée</span><br>• Antibiotiques : 2 semaines après la dernière dose, une fois guéri·e<br>• Aspirine, ibuprofène : don possible, mais pas de don de plaquettes dans les 5 jours<br>• Lithium : 1 semaine<br>• Roaccutan, finastéride, Topamax, Depakine, Tegretol : 1 mois<br>• Sintrom, Marcoumar : 3 mois · autres anticoagulants : 1 mois<br>• Méthotrexate, Avodart : 6 mois<br>• Neotigason : 3 ans<br>• PrEP/PEP en comprimés : 4 mois<br><br>Pour ton traitement, c'est le centre qui décide. 💊`},
  {keys:['dentiste','dentaire','dent','hygiène dentaire','hygiene dentaire'],r:`Après un <span class="hl">détartrage</span>, il faut attendre 24 heures. Après une extraction simple, 1 semaine. Après une intervention compliquée, 2 semaines après la fin des antibiotiques. Le centre confirme ton cas. 🦷`},
  {keys:['vaccin','vaccination','vacciné','rage','tétanos','tetanos'],r:`Ça dépend du vaccin (Vaccine-Check, annexe 7.3) :<br>• Vaccins inactivés (grippe, COVID, tétanos, tique, rage Rabipur) : <span class="hl">48 heures</span><br>• Hépatite A ou B : 2 semaines<br>• Vaccins vivants (fièvre jaune, ROR, varicelle) : 4 semaines<br>• Immunoglobulines après une morsure ou une blessure (rage, tétanos) : 12 mois<br>Le centre vérifiera avec toi. 💉`},
  {keys:['test','analyse','dépistage','depistage','sérologie','serologie','vih','hiv','hépatite','hepatite'],r:`À chaque don, ton sang est testé pour <span class="hl">le VIH, les hépatites B, C et E et la syphilis</span>. Le parvovirus B19 et l'hépatite A sont aussi recherchés. D'autres analyses s'ajoutent selon la situation (paludisme, Chagas, CMV...). On détermine aussi ton groupe sanguin. Si un résultat est confirmé positif, le centre t'informe et le sang n'est pas utilisé. 🔬`},
  {keys:['après le don','après don','apres le don','post-don','post don','repos','condui'],r:`Après le don :<br>☕ Prends la collation et les boissons proposées<br>🩹 Garde le pansement au moins 2 heures<br>🚗 Attends <strong>30 minutes</strong> avant de conduire<br>⚠️ Attends au moins <strong>12 heures</strong> avant une activité, un loisir ou un métier qui pourrait te mettre en danger, toi ou d'autres personnes (annexe 7.7)<br>🏃 Évite le sport intense ; 48 heures avant la plongée, l'escalade ou une compétition<br><br>Si tu te sens mal dans les 14 jours, ou si tu réalises avoir mal répondu au questionnaire, <span class="hl">contacte le CTS</span> au +41 22 372 39 01 (24h/24). 🙏`},
  {keys:['avant le don','avant don','préparer','preparer','manger','boire','repas'],r:`Avant le don :<br>💧 Bois au moins <strong>1 litre</strong> de plus que d'habitude dans la journée<br>🥗 Ne viens pas à jeun, évite les repas lourds et l'alcool 24 heures avant<br>🪪 Amène une <strong>pièce d'identité</strong> (pas de version électronique pour un premier don)<br>⏰ Prévois environ 1 heure<br><br>T'es prêt·e ! 💪`},
  {keys:['fréquence','frequence','souvent','intervalle','délai','delai entre'],r:`Il faut au moins <span class="hl">10 semaines</span> entre deux dons de sang total. En général, 4 dons par an au plus pour un homme et 3 pour une femme (annexe 7.4). 🔄`},
  {keys:['protecti','données','donnees','secret','confidentiel','vie privée'],r:`Tes données sont protégées par le <span class="hl">secret médical</span>. Elles sont utilisées par Transfusion CRS Suisse et les services régionaux. Seules les infos codées (n° donneur, n° produit) et le groupe sanguin sont transmises pour les soins. Les SRTS respectent la Loi sur la protection des données. Tu peux t'opposer à l'anonymisation et à la réutilisation de ton don à tout moment. 🔒`},
  {keys:['rétracter','retracter','annuler','retirer','changer d\'avis','regrette'],r:`Tu peux demander le <span class="hl">rappel de ton don</span> à tout moment, sans te justifier, tant que ton sang n'a pas été transfusé (annexe 7.7 des Prescriptions). Contacte le centre où tu as donné ; aux HUG : +41 22 372 39 01. 🤝`},
  {keys:['tique','piqûre','piqure','morsure'],r:`Après une piqûre de tique sans symptôme, il faut attendre <span class="hl">4 semaines</span>. Signale-la au questionnaire, même en cas de doute. Le centre confirme ton cas. 🪲`},
  {keys:['acide folique','folique','vitamine','supplément','supplement','fer','magnésium','magnesium','zinc','omega','complément','complement','multivitamin'],r:`Les vitamines et compléments pris de temps en temps sont <span class="hl">en général acceptés</span>. Pour le <strong>fer</strong>, c'est le médecin du centre qui décide. Si tu prends un complément pour soigner une anémie, signale-le : c'est la maladie qui compte. 💊`},
  {keys:['alcool','bière','biere','vin','apéro','apero','soirée','soiree'],r:`Évite l'<span class="hl">alcool dans les 24 heures avant le don</span> (conseil des HUG). Une personne ivre ne peut pas donner. Bois plutôt de l'eau, avant et après. 🚫🍷`},
  {keys:['sport','exercice','gym','course','running','vélo','velo','muscul','entraîn','entrain','fitness'],r:`Évite le sport <span class="hl">intense la veille et le jour du don</span>, ainsi qu'après. Pour la plongée, l'escalade ou une compétition : 48 heures avant et après le don (conseils des HUG). 🏃`},
  {keys:['enceinte','grossesse','allaitement','allait','bébé','bebe','pregnant'],r:`Le don de sang n'est <span class="hl">pas possible pendant la grossesse</span> ni pendant les <strong>12 mois après l'accouchement</strong> (annexe 7.5, version 3). Pour l'allaitement, demande au centre. 🤰`},
  {keys:['poids','kilo','kg','maigre','mince','50'],r:`Le poids minimum pour donner est de <span class="hl">50 kg</span>. On prélève en général 450 ml de sang. ⚖️`},
  {keys:['âge','age','vieux','jeune','retraite','senior','18 ans','65 ans','mineur'],r:`En règle générale, on peut donner de <span class="hl">18 à 65 ans</span>. Un premier don à 60 ans ou plus demande l'accord d'un médecin. Les donneur·ses régulier·es peuvent continuer jusqu'à 75 ans, avec une évaluation médicale chaque année. Les mineurs ne peuvent pas donner. Ces règles sont en vigueur depuis le 1er février 2026. Dès le 1er février 2027, la version 4 des critères accepte les personnes de 18 à 59 ans ; de 60 à 75 ans, un premier don demandera l'avis d'un médecin. 🎂`},
  {keys:['vr','réalité virtuelle','realite virtuelle','casque','immersion'],r:`Le casque VR BeeMyBlood™ est un <span class="hl">projet en test</span>, avec plusieurs univers (plage, forêt, espace, fond marin). Il ne remplace pas l'accompagnement de l'équipe. Essaie la démo <a href="#" onclick="go('vr');return false" style="color:var(--gold)">ici</a> ! 🥽`},
  {keys:['hemorush','hémorush','jeu','jouer','game','quiz'],r:`HémoRush™ est notre jeu éducatif ! Tu dois matcher les poches de sang aux bons patients en respectant les compatibilités. 5 modes : Rush (2 min chrono), Défi 1v1, Apprentissage (sans chrono), Scénario (missions), et Saison (tournois). C'est fun et tu apprends la transfusion en jouant ! <a href="#" onclick="go('hemorush');return false" style="color:var(--gold)">Jouer maintenant</a> 🎮`},
  {keys:['compatib','universel','qui peut recevoir','qui peut donner','transfus'],r:`En transfusion de globules rouges :<br>🩸 <span class="hl">O−</span> peut être donné à tout patient en urgence<br>🩸 <span class="hl">AB+</span> peut recevoir de tous les groupes<br>En Suisse, environ 6 % des personnes sont O−.<br><br>Voir le <a href="#" onclick="go('hemorush');return false" style="color:var(--gold)">jeu HémoRush™</a> ! 🧬`},
  {keys:['grossesse','enceinte','allaite'],r:`La grossesse est une contre-indication temporaire : pas de don pendant la grossesse ni pendant les 12 mois après l'accouchement. Si tu as été enceinte, signale-le au questionnaire. 🤰`},
  {keys:['opération','operation','chirurgie','hôpital','hopital','accident'],r:`Après une opération, le délai dépend de l'intervention : en général 1 mois après une petite opération sans complication, 6 à 12 mois après une grande opération. Le questionnaire actuel demande les hospitalisations, accidents et opérations des <span class="hl">3 dernières années</span> (12 mois à partir du 1er février 2027). Une greffe d'organe venant d'une autre personne exclut le don. Le centre évaluera ton cas. 🏥`},
  {keys:['formulaire','questionnaire','papier','document','inscription'],r:`Le questionnaire médical se remplit le jour du don. Avec BeeMyBlood™, tu peux <a href="#" onclick="go('eligibilite');return false" style="color:var(--gold)">faire le test d'éligibilité</a> puis préparer le questionnaire des HUG, à imprimer et à signer sur place. 📄`},
  {keys:['comment ça se passe','étapes','à quoi s\'attendre','déroulement','guide','parcours du don'],r:`Aux HUG, le don prend <span class="hl">environ 1 heure</span> :<br>1️⃣ Accueil, questionnaire et inscription<br>2️⃣ Vidéo d'information<br>3️⃣ Contrôle de l'hémoglobine (piqûre au doigt)<br>4️⃣ Entretien confidentiel<br>5️⃣ Prélèvement de 450 ml (~10 min)<br>6️⃣ Repos et collation (~15 min)<br><br>Tout est expliqué dans le <a href="#" onclick="go('guide');return false" style="color:var(--gold)">Guide du don</a> 📺`},
  {demo:true,keys:['impact','à quoi sert','sauvé','vie','transfusé','utilité','résultat'],r:`Ton dernier don (#3, 14 janv.) a été <span class="hl">transfusé à un patient en chirurgie cardiaque</span> aux HUG, seulement 2 jours après ! 💛<br><br>En 3 dons, tu as pu aider jusqu'à <strong>9 personnes</strong> (chaque don donne 3 produits sanguins). Et avec ton phénotype Duffy négatif rare, ton sang est particulièrement précieux pour les personnes vivant avec une drépanocytose.<br><br>Consulte ton <a href="#" onclick="go('impact');return false" style="color:var(--gold)">historique d'impact</a> pour tout voir. ⭐`},
  {keys:['lounge','salon','confort','attente','ambiance','café','collation'],r:`BeeMyBlood™ imagine un <span class="hl">espace de repos plus accueillant</span>, inspiré d'un salon : lumière chaude, musique, collation. C'est un concept, pas encore en place dans les centres. Aujourd'hui, un temps de repos et une collation sont proposés après chaque don. Découvre l'idée dans le <a href="#" onclick="go('guide');return false" style="color:var(--gold)">Guide du don</a>.`},
  {demo:true,keys:['fratrie','frère','soeur','famille','inviter','recruter','héréditaire'],r:`Ton phénotype Duffy négatif est <span class="hl">héréditaire</span> ! 👨‍👩‍👦<br><br>Tes frères et sœurs ont une forte probabilité de partager ce profil rare. Le <strong>Programme Fratrie</strong> te permet de les inviter facilement.<br><br>🎁 <strong>Ce que tu gagnes :</strong><br>🧬 Membre testé → badge « Recruteur Rare » + 2'000 XP<br>🩸 Premier don d'un·e invité·e → badge « Héros Fratrie » + 5'000 XP<br>👑 3 membres actifs → escouade familiale + créneaux prioritaires<br>💛 Si un·e invité·e est aussi Duffy négatif, vous doublez le nombre de donneurs compatibles pour les personnes vivant avec une drépanocytose.<br><br>Va sur <a href="#" onclick="go('impact');return false" style="color:var(--gold)">Mon impact</a> pour inviter ta fratrie. 🧬`},
  {keys:['attestation','certificat','employeur','université','tpg','transport'],r:`Pour une attestation de don (employeur, école), demande-la au centre où tu as donné. 📄`},
  {keys:['flux','poches','stock','écran','tv','entré','sorti','temps réel','live'],r:`L'écran <span class="hl">Flux CTS</span> est une démonstration des mouvements de poches dans un centre de transfusion 📺. Les durées de conservation réelles : globules rouges jusqu'à 42 jours, plaquettes 7 jours, plasma congelé jusqu'à 2 ans. En Suisse, il faut environ 700 dons par jour, dont 50 dans le canton de Genève. <a href="#" onclick="go('flux');return false" style="color:var(--gold)">Voir la démonstration →</a> 📺`},
  {keys:['vidéo','video','film','témoignage','clip','regarder'],r:`On a 6 vidéos à te montrer 🎬 :<br><br>🎥 <strong>VIDÉOS MP4 :</strong><br>🥽 <strong>Démo VR pendant le don</strong> — comment le casque transforme l'expérience<br>📺 <strong>Guide 5 étapes</strong> — le parcours complet du donneur<br><br>🎨 <strong>ANIMATIONS INTERACTIVES :</strong><br>💬 <strong>Témoignage d'Amine</strong> — de la peur à donneur rare<br>📺 <strong>Le don en 30 sec</strong> — animation des 5 étapes<br>🥽 <strong>Simulation VR plage</strong> — coucher de soleil apaisant<br>📱 <strong>Guidage AR</strong> — flèches en réalité augmentée<br><br>Regarde-les dans l'onglet <a href="#" onclick="go('videos');return false" style="color:var(--gold)">Vidéos</a> ! 🎬`},
  {keys:['plaquette','plasma','érythrocyte','globule','produit sanguin','psl','durée de vie','péremption','expir'],r:`Le sang est séparé en <span class="hl">3 produits sanguins labiles</span> :<br><br>🩸 <strong>Globules rouges</strong> (concentrés érythrocytaires) : jusqu'à 42 jours entre 2 et 6 °C. Chirurgie, accidents, anémies sévères, maladies du globule rouge (drépanocytose, thalassémie)<br>💜 <strong>Plaquettes</strong> : <strong>7 jours</strong> entre 20 et 24 °C, sous agitation<br>💛 <strong>Plasma frais congelé</strong> : jusqu'à 2 ans à −25 °C ou moins<br><br>Les plaquettes se gardent peu de temps : les dons réguliers sont importants 🩸`},
  {keys:['quoi','sang','c\'est quoi','compose','composant','plaquette','plasma','globule'],r:`Ton sang contient plusieurs éléments :<br>🔴 <strong>Globules rouges</strong> : transportent l'oxygène<br>⚪ <strong>Globules blancs</strong> : défenses immunitaires<br>🟡 <strong>Plaquettes</strong> : coagulation<br>💛 <strong>Plasma</strong> : partie liquide (protéines, anticorps)<br><br>À chaque don (450 ml en général), le sang est séparé en globules rouges, plaquettes et plasma, utilisés pour différents patients. 🩸`},
  {keys:['merci','super','top','cool','génial','genial','parfait','nickel'],r:`Avec plaisir ! N'hésite jamais à me poser d'autres questions. Et si tu veux te lancer, le plus simple c'est de <a href="https://www.onedoc.ch/fr/hopital/geneve/e1jf/don-du-sang-hug" onclick="bmbReserver(this.href,&quot;onedoc&quot;,&quot;geneve&quot;)" target="_blank" aria-describedby="ext-link-notice" style="color:var(--gold)">prendre RDV sur OneDoc</a>. Chaque don compte, et toi tu comptes ! 💛🐝`},
  {keys:['actualité','actualite','news','loi','législation','parlement','conseil national','critère','discrimination','HSH','gay','gratuité','gratuit','FFDSB','association donneur','carence','fer','martiale','ferritine'],r:`La section <span class="hl">Actualités</span> suit l'actualité du don de sang 📰<br><br>🔴 <strong>1er février 2026</strong> : nouveaux critères d'aptitude en Suisse, approuvés par Swissmedic le 14 juillet 2025 (fin de l'exclusion définitive après une transfusion ou un séjour au Royaume-Uni entre 1980 et 1996)<br>📊 <strong>2025</strong> : 252'703 dons en Suisse (260'349 en 2024)<br>⚕️ <strong>Santé</strong> : des dons trop rapprochés peuvent faire baisser le fer ; c'est pourquoi les intervalles entre dons sont fixés<br><br><a href="#" onclick="go('actualites');return false" style="color:var(--gold)">Voir les actualités →</a>`},
  {keys:['bonjour','salut','hello','hey','coucou','yo'],r:`Salut ! 👋 Comment je peux t'aider ? Tu veux savoir sur ton éligibilité, les collectes à Genève, le casque VR, ou autre chose ? Je suis là pour toi ! 🐝`},
];

// Mots-clés des réponses locales dans les autres langues, rangés par le premier mot-clé français de chaque réponse.
// La recherche française reste inchangée : ces mots-clés s'ajoutent seulement quand une autre langue est choisie.
var KB_MOTS={
  'groupe':{en:['blood group','my group','b+','b positive','phenotype','duffy','rare'],de:['blutgruppe','meine gruppe','b+','b positiv','phänotyp','duffy','selten'],it:['gruppo sanguigno','il mio gruppo','b+','b positivo','fenotipo','duffy','raro'],rm:['gruppa da sang','mia gruppa','b+','b positiv','fenotip','duffy','rar']},
  'peur':{en:['afraid','fear','needle','anxious','anxiety','stress','scared'],de:['angst','nadel','spritze','nervös','stress'],it:['paura','ago','aghi','ansia','stress'],rm:['tema','agulla','anxietad','stress']},
  'éligible':{en:['eligible','eligibility','conditions','criteria','requirement'],de:['tauglich','spendetauglichkeit','kriterien','voraussetzung','bedingung'],it:['idoneo','idonea','idoneità','criteri','requisiti','condizioni'],rm:['abel','abla','abilitad','criteris','premissas','cundiziuns']},
  'où donner':{en:['where to donate','where can i','blood drive','centre','center','address','location'],de:['wo spenden','wo kann ich','blutspendeaktion','zentrum','adresse','ort'],it:['dove donare','dove posso','raccolta','centro','indirizzo','luogo'],rm:['nua donar','nua poss','collecta','center','adressa','lieu']},
  'mal':{en:['hurt','pain','painful','sting'],de:['weh','schmerz','schmerzhaft','tut es weh'],it:['male','dolore','doloroso','fa male'],rm:['mal','dolur','fa mal']},
  'combien de temps':{en:['how long','duration','minutes','total time'],de:['wie lange','dauer','minuten'],it:['quanto tempo','quanto dura','durata','minuti'],rm:['quant ditg','durada','minutas']},
  'rare':{en:['rare donor','extended phenotype'],de:['seltene spender','erweiterter phänotyp'],it:['donatore raro','donatrice rara','fenotipo esteso'],rm:['donatur rar','donatura rara','fenotip extendì']},
  'rdv':{en:['appointment','book','booking','onedoc'],de:['termin','buchen','reservieren','onedoc'],it:['appuntamento','prenotare','prenotazione','onedoc'],rm:['termin','reservar','reservaziun','onedoc']},
  'tatouage':{en:['tattoo','piercing','microblading','permanent make-up'],de:['tattoo','tätowierung','piercing','microblading','permanent-make-up'],it:['tatuaggio','piercing','microblading','trucco permanente'],rm:['tatuagi','piercing','microblading','maquillage permanent']},
  'voyage':{en:['travel','trip','abroad','holiday','country','travelcheck'],de:['reise','ausland','ferien','urlaub','land','travelcheck'],it:['viaggio','estero','vacanze','paese','travelcheck'],rm:['viadi','exteriur','vacanzas','pajais','travelcheck']},
  'médicament':{en:['medication','medicine','drug','treatment','pill','antibiotic','prep','pep','ibuprofen','paracetamol','aspirin','antidepressant','anticoagulant','insulin','finasteride','isotretinoin','lithium'],de:['medikament','arznei','behandlung','tablette','pille','antibiotik','prep','pep','ibuprofen','paracetamol','aspirin','antidepressiv','blutverdünner','insulin','finasterid','isotretinoin','lithium'],it:['farmaco','farmaci','medicamento','medicina','trattamento','pillola','antibiotic','prep','pep','ibuprofene','paracetamolo','aspirina','antidepressivo','anticoagulante','insulina','finasteride','isotretinoina','litio'],rm:['medicament','tractament','pirla','antibiotic','prep','pep','ibuprofen','paracetamol','aspirin','antidepressiv','anticoagulant','insulin','finasterid','isotretinoin','litium']},
  'dentiste':{en:['dentist','dental','tooth','teeth','scaling'],de:['zahnarzt','zahn','zähne','dentalhygiene','zahnreinigung'],it:['dentista','dentale','dente','denti','igiene dentale'],rm:['dentist','dent','dents','igiena dentala']},
  'vaccin':{en:['vaccine','vaccination','vaccinated','rabies','tetanus'],de:['impfung','impfen','geimpft','tollwut','tetanus'],it:['vaccino','vaccinazione','vaccinato','vaccinata','rabbia','tetano'],rm:['vaccin','vaccinaziun','vaccinà','rabgia','tetanus']},
  'test':{en:['test','analysis','screening','hiv','hepatitis'],de:['test','analyse','untersuchung','hiv','hepatitis'],it:['test','analisi','screening','hiv','epatite'],rm:['test','analisa','hiv','hepatitis']},
  'après le don':{en:['after donating','after the donation','after donation','rest','driving','drive'],de:['nach der spende','nach dem spenden','ausruhen','autofahren','fahren'],it:['dopo la donazione','dopo il dono','riposo','guidare'],rm:['suenter la donaziun','ruassar','manar auto']},
  'avant le don':{en:['before donating','before the donation','prepare','eat','drink','meal'],de:['vor der spende','vorbereiten','essen','trinken','mahlzeit'],it:['prima della donazione','prepararsi','mangiare','bere','pasto'],rm:['avant la donaziun','preparar','mangiar','baiver','tschavera']},
  'fréquence':{en:['how often','frequency','interval','between donations'],de:['wie oft','häufigkeit','abstand','zwischen zwei spenden'],it:['quanto spesso','frequenza','intervallo','tra due donazioni'],rm:['quant savens','frequenza','interval','tranter duas donaziuns']},
  'protecti':{en:['data protection','privacy','personal data','confidential'],de:['datenschutz','daten','vertraulich','privatsphäre'],it:['protezione dei dati','dati','riservat','privacy'],rm:['protecziun da datas','datas','confidenzial']},
  'rétracter':{en:['withdraw','cancel','change my mind','regret'],de:['zurückziehen','widerrufen','absagen','bereuen'],it:['ritirare','revocare','annullare','cambiare idea'],rm:['retrair','revocar','annullar']},
  'tique':{en:['tick','bite'],de:['zecke','zeckenstich','biss'],it:['zecca','morso','puntura di zecca'],rm:['zecca','morsa']},
  'acide folique':{en:['folic acid','vitamin','supplement','iron','magnesium','zinc','omega'],de:['folsäure','vitamin','nahrungsergänzung','eisen','magnesium','zink','omega'],it:['acido folico','vitamin','integratore','ferro','magnesio','zinco','omega'],rm:['acid folic','vitamin','supplement','fier','magnesium','zinc','omega']},
  'alcool':{en:['alcohol','beer','wine','party'],de:['alkohol','bier','wein','party','apéro'],it:['alcol','birra','vino','festa','aperitivo'],rm:['alcohol','biera','vin','festa']},
  'sport':{en:['sport','exercise','gym','running','cycling','training','fitness'],de:['sport','training','fitness','joggen','laufen','velo'],it:['sport','esercizio','palestra','corsa','bicicletta','allenamento','fitness'],rm:['sport','trenament','fitness','currer','velo']},
  'enceinte':{en:['pregnant','pregnancy','breastfeeding','baby'],de:['schwanger','schwangerschaft','stillen','baby'],it:['incinta','gravidanza','allattamento','bebè','neonato'],rm:['en speranza','gravidanza','allattar','poppin']},
  'poids':{en:['weight','kilo','kg','thin'],de:['gewicht','kilo','kg','dünn'],it:['peso','chilo','kg','magro','magra'],rm:['paisa','kilo','kg','magher']},
  'âge':{en:['age','old','young','retired','senior','minor'],de:['alter','alt','jung','pensioniert','senior','minderjährig'],it:['età','anziano','giovane','pensionato','minorenne'],rm:['vegliadetgna','vegl','giuven','pensiunà','minoren']},
  'vr':{en:['virtual reality','headset','immersion'],de:['virtuelle realität','vr-brille','immersion'],it:['realtà virtuale','visore','immersione'],rm:['realitad virtuala','casco','immersiun']},
  'hemorush':{en:['hemorush','hémorush','game','play','quiz'],de:['hemorush','hémorush','spiel','spielen','quiz'],it:['hemorush','hémorush','gioco','giocare','quiz'],rm:['hemorush','hémorush','gieu','giugar','quiz']},
  'compatib':{en:['compatib','universal','who can receive','who can donate'],de:['kompatib','verträglich','universal','wer kann empfangen','wer kann spenden'],it:['compatib','universale','chi può ricevere','chi può donare'],rm:['cumpatib','universal','tgi po retschaiver','tgi po donar']},
  'grossesse':{en:['pregnan'],de:['schwanger'],it:['gravidanz','incinta'],rm:['gravidanza']},
  'opération':{en:['operation','surgery','hospital','accident'],de:['operation','chirurgie','spital','unfall'],it:['operazione','chirurgia','ospedale','incidente'],rm:['operaziun','chirurgia','ospital','accident']},
  'formulaire':{en:['form','questionnaire','paperwork','registration'],de:['formular','fragebogen','anmeldung'],it:['modulo','questionario','registrazione'],rm:['formular','questiunari','annunzia']},
  'comment ça se passe':{en:['how does it work','what to expect','steps','process','guide'],de:['wie läuft','ablauf','schritte','was erwartet'],it:['come funziona','cosa aspettarsi','tappe','svolgimento','guida'],rm:['co funcziuna','pass','andament','guida']},
  'impact':{en:['impact','what is it for','saved','life','transfused'],de:['wirkung','wozu','gerettet','leben','transfundiert'],it:['impatto','a cosa serve','salvato','vita','trasfuso'],rm:['effect','per tge','salvà','vita','transfundì']},
  'lounge':{en:['lounge','comfort','waiting','coffee','snack'],de:['lounge','komfort','warten','kaffee','imbiss'],it:['lounge','comfort','attesa','caffè','spuntino'],rm:['lounge','confort','spetgar','caffè','marenda']},
  'fratrie':{en:['sibling','brother','sister','family','invite'],de:['geschwister','bruder','schwester','familie','einladen'],it:['fratelli','fratello','sorella','famiglia','invitare'],rm:['fragliuns','frar','sora','famiglia','envidar']},
  'attestation':{en:['certificate','attestation','employer','proof'],de:['bestätigung','bescheinigung','arbeitgeber'],it:['attestato','certificato','datore di lavoro'],rm:['attestaziun','certificat','patrun']},
  'flux':{en:['flow','bags','stock','screen','live'],de:['fluss','beutel','vorrat','bildschirm','live'],it:['flusso','sacche','scorte','schermo','in diretta'],rm:['flux','satgs','reserva','monitur','live']},
  'vidéo':{en:['video','film','testimony','watch'],de:['video','film','erfahrungsbericht','ansehen'],it:['video','filmato','testimonianza','guardare'],rm:['video','film','perditga','guardar']},
  'plaquette':{en:['platelet','plasma','red blood cell','blood product','shelf life','expiry','expire'],de:['thrombozyt','blutplättchen','plasma','erythrozyt','blutprodukt','haltbarkeit','verfall'],it:['piastrin','plasma','globuli rossi','emoderivat','emocomponent','scadenza','conservazione'],rm:['plachetta','plasma','globuls cotschens','product da sang','durabladad','scadenza']},
  'quoi':{en:['what is blood','blood made of','component'],de:['was ist blut','woraus besteht','bestandteil'],it:['cos\'è il sangue','di cosa è fatto','componente'],rm:['tge è sang','component']},
  'merci':{en:['thank','great','perfect','cool'],de:['danke','super','perfekt','toll'],it:['grazie','perfetto','fantastico','ottimo'],rm:['grazia','perfect','fantastic']},
  'actualité':{en:['news','law','criteria change','discrimination','iron','ferritin'],de:['neuigkeit','aktuell','gesetz','diskriminierung','eisen','ferritin'],it:['notizi','attualità','legge','discriminazione','ferro','ferritina'],rm:['novitad','actualitad','lescha','discriminaziun','fier','ferritin']},
  'bonjour':{en:['hello','hi ','hey'],de:['hallo','grüezi','guten tag','hoi','salü'],it:['ciao','buongiorno','salve'],rm:['allegra','bun di','chau']}
};
let chatApiAvailable=null; // null=unknown, true/false after first attempt

function findBestKBMatch(text){
  var tl=text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  var best=null,bestLen=0,lg=window.bmbLangue||'fr';
  for(var i=0;i<KB.length;i++){
    if(KB[i].demo&&!bmbDemo()) continue;
    // mots-cl\u00e9s fran\u00e7ais, toujours cherch\u00e9s, puis ceux de la langue choisie (KB_MOTS, plus bas)
    var cles=KB[i].keys.concat((lg!=='fr'&&KB_MOTS[KB[i].keys[0]]&&KB_MOTS[KB[i].keys[0]][lg])||[]);
    for(var j=0;j<cles.length;j++){
      var kn=cles[j].normalize('NFD').replace(/[\u0300-\u036f]/g,'');
      if(tl.includes(kn)&&kn.length>bestLen){bestLen=kn.length;best=KB[i];}
    }
  }
  return best;
}

function getLocalFallback(t){
  // Simple fallback — findBestKBMatch already tried by caller
  return `Bonne question ! 🤔 Pour une réponse précise, je te recommande :<br><br>📞 <strong>CTS HUG</strong> : +41 22 372 39 01<br>📧 accueil.donneurs@hug.ch<br>🌐 <a href="https://www.hug.ch/don-du-sang/donner-mon-sang" target="_blank" aria-describedby="ext-link-notice" style="color:var(--gold)">hug.ch, don du sang</a><br>🆓 Numéro gratuit du don de sang : 0800 148 148<br><br>Je peux aussi t'aider sur : ton groupe sanguin, l'éligibilité, les collectes, le casque VR, les médicaments, les voyages, la douleur, la durée, les donneurs rares... Essaie de reformuler ! 🐝`;
}

function delay(ms){return new Promise(r=>setTimeout(r,ms));}

function toggleBeeBot(){var p=document.getElementById('beebot-panel');p.classList.toggle('open');var o=p.classList.contains('open');document.body.classList.toggle('bmb-panel-open',o);if(o){var m=document.getElementById('beebot-msgs');if(m)m.scrollTop=m.scrollHeight;}}
// Page vouvoyée (le test d'éligibilité porte data-vouvoiement) ; le reste de l'espace tutoie
function bmbVous(){ return !!(document.body&&document.body.hasAttribute('data-vouvoiement')); }
async function sendBeeBot(){
  var inp=document.getElementById('beebot-in');var q=inp.value.trim();if(!q)return;inp.value='';
  var msgs=document.getElementById('beebot-msgs');
  msgs.innerHTML+='<div class="beebot-msg user" data-no-i18n>'+bmbEsc(q)+'</div>'; // texte saisi : jamais interprété comme du HTML
  msgs.scrollTop=msgs.scrollHeight;
  // Typing indicator
  var typEl=document.createElement('div');typEl.className='beebot-msg bot';typEl.innerHTML='<span style="opacity:.5">🐝 réflexion…</span>';
  msgs.appendChild(typEl);msgs.scrollTop=msgs.scrollHeight;
  // KB match (fallback only)
  var match=findBestKBMatch(q);
  // ALWAYS try API first — same body format as chatReply
  var apiOk=false;
  try{
    var resp=await fetch('/donor/api.php',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({message:q,history:[{role:'user',content:q}],lang:window.bmbLangue||'fr',vous:bmbVous()})
    });
    if(!resp.ok) throw new Error('HTTP '+resp.status);
    var data=JSON.parse((await resp.text()).replace(/^[\s\S]*?(?=\{)/,''));
    if(data.reply){
      apiOk=true;
      typEl.remove();
      var reply=data.reply
        .replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>')
        .replace(/\n\n/g,'<br><br>')
        .replace(/\n/g,'<br>');
      reply=window.bmbNettoyerHtml?bmbNettoyerHtml(reply):bmbEsc(data.reply); // réponse du modèle : mise en forme seulement
      msgs.innerHTML+='<div class="beebot-msg bot">'+reply+'</div>';
      msgs.scrollTop=msgs.scrollHeight;
      chatApiAvailable=true;
    } else {
      throw new Error(data.error||'empty reply');
    }
  }catch(e){
    console.warn('[BeeBot] API failed:',e.message||e);
    typEl.remove();
  }
  if(!apiOk){
    var answer=match?match.r:getLocalFallback(q);
    // page vouvoyée : les réponses locales sont écrites en « tu », on renvoie donc vers le numéro gratuit
    if(bmbVous()) answer='BeeBot ne répond pas pour le moment. Vous pouvez appeler le numéro gratuit du don de sang, 0800 148 148, ou consulter www.blutspende.ch.';
    if(window.bmbT) answer=bmbT(answer); // réponse locale dans la langue choisie (lot traductions-42-@donor-beebot)
    msgs.innerHTML+='<div class="beebot-msg bot">'+answer+'</div>';
    msgs.scrollTop=msgs.scrollHeight;
  }
}
function quickBot(q){document.getElementById('beebot-in').value=window.bmbT?bmbT(q):q;sendBeeBot();}

// ===== SQUAD FILTER =====

function openVideoFullscreen(vidId){
  const v=document.getElementById(vidId);
  if(!v)return;
  if(v.requestFullscreen)v.requestFullscreen();
  else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();
  else if(v.webkitRequestFullscreen)v.webkitRequestFullscreen();
  try{v.play();}catch(e){}
}
// Detect MP4 load errors and show fallback
function setupVideoFallback(vidId,fallbackId){
  const v=document.getElementById(vidId);
  const fb=document.getElementById(fallbackId);
  if(!v||!fb)return;
  const showFallback=()=>{v.style.display='none';fb.style.display='flex';};
  v.addEventListener('error',showFallback);
  const src=v.querySelector('source');
  if(src)src.addEventListener('error',showFallback);
  // Also check after timeout - if no data loaded
  setTimeout(()=>{
    if(v.networkState===3||v.readyState===0){showFallback();}
  },3000);
}

let obStep=0;
function showOnboard(){
  obStep=0;updateOb();
  var m=document.getElementById('onboard-modal');
  if(m){m.style.display='';m.classList.add('show');}
}
function closeOnboard(){
  var m=document.getElementById('onboard-modal');
  if(!m)return;
  var etaitOuvert=m.classList.contains('show');
  m.classList.remove('show');
  // Après le tutoriel : la première chose à faire est de compléter son profil
  if(etaitOuvert&&window.BeeProfil){ setTimeout(function(){ window.BeeProfil.proposer(); },350); }
}
function nextOnboard(){
  obStep++;
  if(obStep>=10){closeOnboard();return;}
  updateOb();
}
function prevOnboard(){
  if(obStep>0)obStep--;
  updateOb();
}
function updateOb(){
  var maxStep=9;
  for(var i=0;i<=maxStep;i++){
    var el=document.getElementById('ob-step-'+i);
    if(el){el.classList.toggle('active',i===obStep);}
  }
  // Dots
  var dotsEl=document.getElementById('ob-dots');
  if(dotsEl){
    var html='';
    for(var i=0;i<=maxStep;i++){html+='<div class="modal-dot'+(i===obStep?' active':'')+'"></div>';}
    dotsEl.innerHTML=html;
  }
  // Counter
  var ctr=document.getElementById('ob-counter');
  if(ctr)ctr.textContent=(obStep+1)+' / '+(maxStep+1);
  // Buttons
  var skip=document.getElementById('ob-skip');
  var next=document.getElementById('ob-next');
  var prev=document.getElementById('ob-prev');
  if(skip)skip.style.display=obStep>=maxStep?'none':'';
  if(next)next.textContent=obStep>=maxStep?'C\'est parti ! 🐝':'Suivant →';
  if(prev)prev.style.display=obStep<=0?'none':'';
}
// Personne qui a déjà donné, d'après son profil (« As-tu déjà donné ton sang ? » ou un don enregistré). Rien d'autre n'est lu.
function bmbDonneurConnu(){
  try{ var P=window.BeeProfil; if(!P||!P.lire) return false; var p=P.lire()||{}; return p.dejaDonne==='oui'||!!(p.dons&&p.dons.length); }catch(e){ return false; }
}
// Auto-show onboarding after gate is removed (or 2s if no gate) — une seule fois par compte,
// pas à chaque page depuis que l'espace donneur est découpé en pages distinctes.
(function(){
  function courriel(){ try{ var e=window.BeeAcces&&window.BeeAcces.etat&&window.BeeAcces.etat(); return (e&&e.email)||''; }catch(x){ return ''; } }
  function cle(){ var c=courriel(); return 'bmb-onboard-seen'+(c?':'+c:''); }
  function vu(){ try{ return localStorage.getItem(cle())==='1'; }catch(e){ return false; } }
  function ecranAccesVisible(){ var g=document.getElementById('gate-overlay'); if(g&&g.offsetParent!==null) return true; return !!document.querySelector('.bmba-wrap'); }
  function tryShow(n){
    if(ecranAccesVisible()){ if(n>0) setTimeout(function(){ tryShow(n-1); },500); return; }
    if(!document.getElementById('onboard-modal')) return; // page sans tutoriel (test d'éligibilité) : il attendra une autre page
    if(/[?&]tour=1/.test(location.search)){ showOnboard(); try{ localStorage.setItem(cle(),'1'); }catch(e){} return; } // « Tour guidé » demandé depuis une page sans tutoriel
    if(bmbDonneurConnu()){ try{ localStorage.setItem(cle(),'1'); }catch(e){} return; } // a déjà donné : pas de tour de découverte, l'accueil propose le chemin court
    if(vu()){ // tutoriel déjà vu : on propose seulement le profil sur la page « Mon profil »
      if(window.BeeProfil&&document.body.hasAttribute('data-profil-demander')) window.BeeProfil.proposer();
      return;
    }
    showOnboard();
    try{ localStorage.setItem(cle(),'1'); }catch(e){}
  }
  // laisse à acces.js le temps de reconnaître une session existante
  setTimeout(function(){ tryShow(40); },1600);
})();

var tourSteps=[
  {target:'[data-v="hero"]',title:'🏠 Accueil',desc:'Page d\'accueil avec tes stats, l\'actualité du don et un accès rapide à toutes les fonctionnalités.'},
  {target:'[data-v="dashboard"]',title:'🪪 Mon profil',desc:'Ton espace personnel : prochain don, stocks, historique, objectifs et badges.'},
  {target:'[data-v="eligibilite"]',title:'✅ Éligibilité',desc:'Test rapide en 8 questions pour savoir si tu es éligible. Puis questionnaire médical HUG complet avec génération PDF.'},
  {target:'[data-v="collectes"]',title:'📍 Collectes',desc:'Carte interactive avec tous les centres CRS de Suisse. Rayon de recherche et détection GPS.'},
  {target:'[data-v="flux"]',title:'🔬 Flux CTS',desc:'Visualisation en temps réel de l\'activité du Centre de Transfusion Sanguine des HUG.'},
  {target:'[data-v="hemorush"]',title:'🎮 HémoRush™',desc:'Mini-jeu éducatif sur la compatibilité sanguine. Apprends en jouant !'},
  {target:'[data-v="chatbot"]',title:'🐝 BeeBot™',desc:'Assistant IA qui répond à toutes tes questions sur le don de sang 24/7.'},
  {target:'[data-v="settings"]',title:'⚙️ Paramètres',desc:'Intégrations (Concerto HUG, Google Agenda, compte Transfusion Croix-Rouge Suisse), apparence, notifications et confidentialité.'}
];
var tourIdx=-1;
function startTour(){
  if(!document.getElementById('onboard-modal')){ var u=bmbUrlVue('hero'); if(u){ location.href=u+'?tour=1'; return; } }
  showOnboard();
}
function endTour(){tourIdx=-1;var ov=document.getElementById('tour-ov');if(ov)ov.remove();var tt=document.getElementById('tour-tt');if(tt)tt.remove();}
function showTourStep(){
  if(tourIdx<0||tourIdx>=tourSteps.length){endTour();return;}
  var step=tourSteps[tourIdx];
  var el=document.querySelector(step.target);
  var hasEl=el&&el.offsetWidth>0&&el.offsetHeight>0;
  var r=hasEl?el.getBoundingClientRect():{top:60,left:window.innerWidth/2-100,width:200,height:36,bottom:96};
  // Overlay
  var ov=document.getElementById('tour-ov');
  if(!ov){ov=document.createElement('div');ov.id='tour-ov';ov.className='tour-overlay';document.body.appendChild(ov);}
  if(hasEl){ov.innerHTML='<div class="tour-highlight" style="top:'+(r.top-4)+'px;left:'+(r.left-4)+'px;width:'+(r.width+8)+'px;height:'+(r.height+8)+'px"></div>';}
  else{ov.innerHTML='<div style="position:fixed;inset:0;background:rgba(0,0,0,.55);pointer-events:none"></div>';}
  // Tooltip
  var tt=document.getElementById('tour-tt');
  if(!tt){tt=document.createElement('div');tt.id='tour-tt';tt.className='tour-tooltip';document.body.appendChild(tt);}
  var n=tourIdx+1,tot=tourSteps.length;
  var dots='<div class="tour-step-dots">'+tourSteps.map(function(_,i){return '<span class="'+(i===tourIdx?'active':'')+'"></span>';}).join('')+'</div>';
  tt.innerHTML=dots+'<h4>'+step.title+'</h4><p>'+step.desc+'</p><div style="font-size:12px;color:var(--text-muted);margin-bottom:8px">'+n+' / '+tot+'</div><div class="tour-btns">'+(tourIdx>0?'<button class="btn btn-outline btn-sm" onclick="tourIdx--;showTourStep()">←</button>':'')+'<button class="btn btn-outline btn-sm" onclick="endTour()">Fermer</button>'+(tourIdx<tourSteps.length-1?'<button class="btn btn-gold btn-sm" onclick="tourIdx++;showTourStep()">Suivant →</button>':'<button class="btn btn-gold btn-sm" onclick="endTour()">C\'est parti ! 🚀</button>')+'</div>';
  var ttTop=hasEl?Math.min(r.bottom+12,window.innerHeight-240):Math.max(100,(window.innerHeight-200)/2);
  var ttLeft=hasEl?Math.max(12,Math.min(r.left,window.innerWidth-360)):Math.max(12,(window.innerWidth-Math.min(340,window.innerWidth-24))/2);
  tt.style.top=ttTop+'px';tt.style.left=ttLeft+'px';tt.style.maxWidth=Math.min(340,window.innerWidth-24)+'px';
}

function setTheme(t){
  if(t==='light'){document.body.classList.add('light-mode');try{document.getElementById('theme-light-btn').style.border='2px solid var(--gold)';document.getElementById('theme-dark-btn').style.border='1px solid var(--dark-border)';}catch(e){}}
  else{document.body.classList.remove('light-mode');try{document.getElementById('theme-dark-btn').style.border='2px solid var(--gold)';document.getElementById('theme-light-btn').style.border='1px solid var(--dark-border)';}catch(e){}}
  // Swap map tiles
  if(window._mapTileLayer&&map){try{var mc=document.getElementById('mapid');if(mc){mc.classList.toggle('map-dark',t!=='light');mc.style.background=t==='light'?'#EFEDE9':'#1A1A1A';}}catch(e){}}
  // Force repaint of Flux area
  var fw=document.getElementById('flux-wrap');if(fw){fw.style.display='none';void fw.offsetHeight;fw.style.display='';}
  try{localStorage.setItem('bmb-theme',t);}catch(e){}
}
try{if(localStorage.getItem('bmb-theme')==='light')setTheme('light');}catch(e){}

var bcNames={'hero':'Accueil','dashboard':'Mon profil','communaute':'Défis','actualites':'Actualités','flux':'Flux CTS','guide':'Guide du don','eligibilite':'Test d’éligibilité','hemorush':'HémoRush™','collectes':'Collectes','impact':'Impact','chatbot':'BeeBot™','vr':'Réalité virtuelle','videos':'Vidéos','faq':'FAQ','settings':'Paramètres','contact':'Contact','profil':'Mon profil','questionnaire':'Questionnaire médical'};

// Keep old profile links working while exposing one canonical destination.
function normaliserNavigationProfil(){
  document.querySelectorAll('a[href$="profil.html"]').forEach(function(a){
    a.setAttribute('href',a.getAttribute('href').replace(/profil\.html$/,'tableau-de-bord.html'));
  });
  document.querySelectorAll('a[href$="tableau-de-bord.html"]').forEach(function(a){
    if(a.classList.contains('nav-tab') || a.classList.contains('mob-item')){
      a.innerHTML=a.innerHTML.replace(/Dashboard/g,'Mon profil');
      a.innerHTML=a.innerHTML.replace(/^(\s*)(?:📊|🪪)\s*/, '$1🪪 ');
    }
  });
}
normaliserNavigationProfil();
// Le bouton d'un groupe (« Mon espace », « Découvrir ») se colore quand la page affichée en fait partie.
document.querySelectorAll('#nav-tabs .nav-group').forEach(function(g){
  var m=document.getElementById(g.dataset.menu), b=g.querySelector('.nav-group-btn');
  if(m&&b&&m.querySelector('.nav-tab.active')) b.classList.add('active');
});
function updateBreadcrumb(id){
  var bar=document.getElementById('breadcrumb-bar');
  var cur=document.getElementById('bc-current');
  if(!bar||!cur)return;
  if(window.innerWidth<800||id==='hero'){bar.style.display='none';return;}
  bar.style.display='block';
  cur.textContent=bcNames[id]||id;
}

(function(){
  // Raccourci de souris, souvent recouvert par le bouton BeeBot : il reste hors de l'ordre de tabulation et de la
  // lecture d'écran, qui ont le bouton « ↑ Haut de page » du pied de page.
  const btn=document.createElement('button');btn.type='button';btn.className='scroll-top';btn.textContent='↑';
  btn.setAttribute('tabindex','-1');btn.setAttribute('aria-hidden','true');
  btn.onclick=()=>window.scrollTo({top:0,behavior:'smooth'});
  (document.querySelector('.app-footer')||document.body).appendChild(btn);
  window.addEventListener('scroll',()=>{btn.classList.toggle('show',window.scrollY>300);});
})();

document.addEventListener('keydown',(e)=>{
  if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA')return;
  if(e.key==='Escape'){closeOnboard();}
});

const _isWE=(function(){var d=new Date(),day=d.getDay(),sun=day===0,sat=day===6,sw=Math.ceil(d.getDate()/7),ctsSat=sat&&(sw===1||sw===3);return sun||(sat&&!ctsSat);})();
const TOASTS=_isWE?[
  ['🏥','1 CE O+ transfusé aux Urgences adultes — garde de nuit'],
  ['🤰','2 CE envoyés en Maternité — accouchement en cours'],
  ['🩸','Stock O- : 9 poches — surveillance continue ce week-end'],
  ['💜','1 CP attribué en oncologie — expiration imminente'],
  ['⏰','CTS fermé — réouverture lundi 7h30'],
  ['🏥','1 CE O- délivré aux Soins Intensifs — urgence vitale'],
  ['🧊','Stocks maintenus par l\'équipe de garde ce dimanche'],
  ['💚','Amine, ton don du 14 janv. a sauvé une vie aux urgences'],
]:[
  ['🩸','Stock O- critique aux HUG — 8 poches restantes'],
  ['💛','Don #14823 validé — PFC AB+ envoyé aux Soins Intensifs'],
  ['🏥','3 CE transfusés en chirurgie cardiaque ce matin'],
  ['💜','Alerte plaquettes : 2 CP expirent demain — attribution prioritaire'],
  ['🎪','Collecte mobile demain à Uni Dufour — 40 places dispo'],
  ['🧬','Nouveau donneur rare Duffy négatif identifié à Lausanne'],
  ['✅','RAI négatif confirmé — lot CE #4472 libéré pour distribution'],
  ['🏆','L\'escouade « Sang-froid 🧊 » dépasse les 50 dons !'],
  ['🩸','Convocation urgente O- envoyée à 12 donneurs'],
  ['💚','Amine, ton don du 14 janv. a été transfusé avec succès','Amine, votre don du 14 janv. a été transfusé avec succès'],
];
let toastIdx=0;
function showLiveToast(){
  const el=document.getElementById('live-toast');if(!el)return;
  if(!bmbDemo())return; // messages fictifs : uniquement en mode démonstration
  const t=TOASTS[toastIdx%TOASTS.length];toastIdx++;
  if(el.getAttribute('data-persistant')==='1'&&el.classList.contains('show'))return; // l'alerte officielle reste affichée
  el.classList.add('show'); // affichée avant de recevoir son texte : masquée, elle ne serait pas annoncée
  document.getElementById('lt-icon').textContent=t[0];
  document.getElementById('lt-text').textContent=(bmbVous()&&t[2])||t[1];
  setTimeout(()=>el.classList.remove('show'),8000);
}
// First toast after 8s, then every 25-40s
var _twe=(function(){var d=new Date(),day=d.getDay(),sun=day===0,sat=day===6,sw=Math.ceil(d.getDate()/7),ctsSat=sat&&(sw===1||sw===3);return sun||(sat&&!ctsSat);})();
setTimeout(showLiveToast,_twe?60000:45000);
setInterval(()=>showLiveToast(),_twe?(360000+Math.random()*300000):(300000+Math.random()*180000));

function initScrollReveal(){
  const obs=new IntersectionObserver((entries)=>{
    entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');obs.unobserve(e.target);}});
  },{threshold:0.1,rootMargin:'0px 0px -40px 0px'});
  // Apply to all views EXCEPT the currently active hero
  document.querySelectorAll('.view:not(.active) .card, .view:not(.active) .acc-toggle, .view:not(.active) .dash-welcome, .view:not(.active) .social-post').forEach((el,i)=>{
    el.classList.add('reveal');
    el.style.transitionDelay=Math.min(i%5,4)*50+'ms';
    obs.observe(el);
  });
}

const origGo=go;
go=function(id){
  origGo(id);
  setTimeout(()=>{
    const view=document.getElementById('v-'+id);
    if(!view)return;
    // Stagger reveal on new views
    view.querySelectorAll('.reveal:not(.visible)').forEach((el,i)=>{
      setTimeout(()=>el.classList.add('visible'),i*60);
    });
    // Also reveal non-tagged elements
    view.querySelectorAll('.card:not(.reveal), .acc-toggle:not(.reveal), .dash-welcome:not(.reveal)').forEach(el=>{
      el.classList.add('reveal','visible');
    });
  },50);
  if(id==='dashboard')setTimeout(animateCountdownRing,300);
};
setTimeout(initScrollReveal,500);

const AR_POINTS=[
  // Romandie
  {name:'CTS HUG Genève',lat:46.1926,lng:6.1492},
  {name:'CTS CHUV Lausanne',lat:46.5255,lng:6.6416},
  {name:'Centre Transfusion Épalinges',lat:46.5350,lng:6.6670},
  {name:'CTS Hôpital de Sion',lat:46.2865,lng:7.3607},
  {name:'CTS HFR Fribourg',lat:46.8024,lng:7.1578},
  {name:'CTS HNE Neuchâtel',lat:46.9941,lng:6.9445},
  {name:'CTS Hôpital du Jura — Delémont',lat:47.3657,lng:7.3477},
  // Bern & Mittelland
  {name:'Blutspendedienst Bern (Inselspital)',lat:46.9473,lng:7.4253},
  {name:'CTS Bienne/Biel',lat:47.1384,lng:7.2468},
  // Nordwestschweiz
  {name:'Blutspendezentrum Basel (USB)',lat:47.5624,lng:7.5888},
  {name:'CTS Aarau (KSA)',lat:47.3898,lng:8.0514},
  // Zürich & Ostschweiz
  {name:'Blutspendedienst Zürich (USZ)',lat:47.3769,lng:8.5485},
  {name:'Blutspendedienst Winterthur (KSW)',lat:47.4998,lng:8.7243},
  {name:'CTS St-Gall (KSSG)',lat:47.4279,lng:9.3797},
  {name:'CTS Chur (KSGR)',lat:46.8544,lng:9.5311},
  // Zentralschweiz
  {name:'Blutspendedienst Luzern (LUKS)',lat:47.0586,lng:8.3022},
  // Ticino
  {name:'Servizio Trasfusionale Lugano (EOC)',lat:46.0065,lng:8.9485},
  {name:'CTS Bellinzona (IOSI)',lat:46.1946,lng:9.0241}
];
function haversineM(a,b){const R=6371000,dLat=(b.lat-a.lat)*Math.PI/180,dLng=(b.lng-a.lng)*Math.PI/180,x=Math.sin(dLat/2)**2+Math.cos(a.lat*Math.PI/180)*Math.cos(b.lat*Math.PI/180)*Math.sin(dLng/2)**2;return R*2*Math.atan2(Math.sqrt(x),Math.sqrt(1-x));}
function updateARPosition(){
  if(!navigator.geolocation)return;
  navigator.geolocation.getCurrentPosition(function(pos){
    const me={lat:pos.coords.latitude,lng:pos.coords.longitude};
    // Find 2 nearest CTS
    const ranked=AR_POINTS.map(p=>({...p,d:haversineM(me,p)})).sort((a,b)=>a.d-b.d);
    const best=ranked[0];
    const second=ranked[1];
    const el=document.getElementById('ar-pos-text');
    const btn=document.getElementById('ar-go-btn');
    if(el&&best){
      const dStr=best.d<1000?Math.round(best.d)+'m':(best.d/1000).toFixed(1)+'km';
      const d2=second.d<1000?Math.round(second.d)+'m':(second.d/1000).toFixed(1)+'km';
      el.innerHTML='<strong>'+best.name+'</strong> — '+dStr+'<br><span style="font-size:12px;color:var(--text-muted)">Aussi : '+second.name+' ('+d2+')</span>';
      el.style.color=best.d<2000?'var(--green)':best.d<10000?'var(--gold)':'var(--text-dim)';
      if(btn)btn.textContent='📱 Activer le guidage AR → '+best.name+' ('+dStr+')';
    }
  },function(){
    const el=document.getElementById('ar-pos-text');
    if(el){el.textContent='Position non disponible';el.style.color='var(--text-muted)';}
  },{enableHighAccuracy:false,timeout:8000,maximumAge:300000});
}

var BMB_DONNEES=null;
function bmbEsc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); }
function bmbAfficherStock(code){
  if(!BMB_DONNEES) return;
  var r=BMB_DONNEES.stocks.filter(function(s){return s.code===code;})[0]; if(!r) return;
  var lbl=document.getElementById('stock-canton-label'); if(lbl) lbl.textContent='🩸 '+r.label+(r.date?' · '+r.date:'');
  var map={eleve:'good',normal:'ok',bas:'low',critique:'crit',inconnu:'low'};
  var rows=r.groupes.map(function(g){ var s=map[g.niveau]||'low'; var col=g.niveau==='inconnu'?'var(--text-muted)':STOCK_COLORS[s];
    return '<div class="stock-row"><span class="stock-grp" style="color:'+col+'">'+g.groupe+'</span><div class="stock-bar-bg"><div class="stock-bar bar-'+s+'" style="width:'+g.taux+'%"></div></div><span class="stock-lbl" style="color:'+col+'">'+g.libelle+'</span></div>'; }).join('');
  var el=document.getElementById('stock-canton-rows'); if(el) el.innerHTML=rows;
  var ex=document.getElementById('stock-canton-extra'); if(ex) ex.innerHTML='';
  var src=document.getElementById('stock-source'); if(src) src.innerHTML='Source : baromètre officiel de Transfusion CRS Suisse (blutspende.ch), mis à jour quotidiennement · Élevé, Normal, Bas, Critique. <a href="https://www.blutspende.ch/fr" target="_blank" aria-describedby="ext-link-notice" rel="noopener" style="color:var(--gold)">Voir le baromètre</a>';
}
function bmbRenderDonnees(d){
  BMB_DONNEES=d;
  // stocks : boutons par région
  var btns=document.getElementById('canton-btns');
  if(btns){
    if(d.stocks&&d.stocks.length){
      btns.innerHTML=d.stocks.map(function(s,i){ return '<button class="canton-btn'+(i===0?' active':'')+'" data-institut="'+s.code+'" onclick="selectCanton(this)">'+bmbEsc(s.court)+'</button>'; }).join('');
      bmbAfficherStock(d.stocks[0].code);
      var crit=(d.stocks[0].groupes||[]).filter(function(g){return g.niveau==='critique';}).map(function(g){return g.groupe;});
      bmbAlerteStock(d.stocks[0], crit);
    } else {
      btns.innerHTML='<span style="font-size:12px;color:var(--text-muted)">Baromètre officiel indisponible pour le moment · <a href="https://www.blutspende.ch/fr" target="_blank" aria-describedby="ext-link-notice" rel="noopener" style="color:var(--gold)">le consulter sur blutspende.ch</a></span>';
      var rows=document.getElementById('stock-canton-rows'); if(rows) rows.innerHTML='';
    }
  }
  // actualités : carrousel de l'accueil + liste dans la vue Actualités
  var feed=document.getElementById('newsFeed'), dotsWrap=document.querySelector('.news-dot')&&document.querySelector('.news-dot').parentElement;
  var actus=(d.actualites||[]).slice(0,8);
  if(feed){
    if(actus.length){
      feed.innerHTML=actus.slice(0,5).map(function(a){ return '<div class="news-slide" style="min-width:100%;padding:16px;border:1px solid rgba(179,38,30,.15);border-radius:var(--radius)"><div style="font-size:12px;color:var(--text-muted);margin-bottom:6px">📰 '+bmbEsc(a.source)+' · '+bmbEsc(a.date)+'</div><div style="font-size:15px;font-weight:700;color:var(--text);line-height:1.4;margin-bottom:8px">'+bmbEsc(a.titre)+'</div><a href="'+bmbEsc(a.url)+'" target="_blank" aria-describedby="ext-link-notice" rel="noopener" style="color:var(--gold);font-size:12px;font-weight:600">Lire l’article →</a></div>'; }).join('');
      newsTotal=Math.min(5,actus.length); newsIdx=0; feed.style.transform='translateX(0)';
      if(dotsWrap) dotsWrap.innerHTML=actus.slice(0,5).map(function(_,i){ return '<span class="news-dot'+(i===0?' active':'')+'" onclick="goNewsSlide('+i+')"></span>'; }).join('');
    } else {
      feed.innerHTML='<div class="news-slide" style="min-width:100%;padding:16px;border:1px solid rgba(179,38,30,.15);border-radius:var(--radius);text-align:center;font-size:13px;color:var(--text-muted)">Actualités indisponibles pour le moment. <a href="https://www.blutspende.ch/fr" target="_blank" aria-describedby="ext-link-notice" rel="noopener" style="color:var(--gold)">Transfusion CRS Suisse</a></div>';
      newsTotal=1; if(dotsWrap) dotsWrap.innerHTML='';
    }
  }
  var liste=document.getElementById('actus-jour-liste');
  if(liste){
    liste.innerHTML=actus.length ? actus.map(function(a){ return '<div style="display:flex;gap:10px;padding:8px 0;border-bottom:1px solid var(--dark-border)"><div style="min-width:74px;font-family:var(--font-mono);font-size:12px;color:var(--gold);padding-top:2px">'+bmbEsc(a.date)+'</div><div style="flex:1"><a href="'+bmbEsc(a.url)+'" target="_blank" aria-describedby="ext-link-notice" rel="noopener" style="color:var(--text);font-weight:600;font-size:13px;line-height:1.4">'+bmbEsc(a.titre)+'</a><div style="font-size:12px;color:var(--text-muted)">'+bmbEsc(a.source)+'</div></div></div>'; }).join('')+'<div style="font-size:12px;color:var(--text-muted);margin-top:8px">Sélection automatique (Google Actualités, Suisse, français), actualisée chaque jour. Les titres sont ceux des médias.</div>'
      : 'Actualités indisponibles pour le moment.';
    var dd=document.getElementById('actus-jour-date'); if(dd&&d.maj) dd.textContent=new Date(d.maj).toLocaleDateString(bmbLoc());
  }
  // collectes : Genève en liste (calendrier HUG lu chaque jour), autres régions vers leur calendrier officiel
  // les 26 cantons, par ordre alphabétique ; Genève garde le calendrier du CTS des HUG
  var REGIONS_COLL=[
    {id:'AI',label:'Appenzell Rhodes-Intérieures'},{id:'AR',label:'Appenzell Rhodes-Extérieures'},{id:'AG',label:'Argovie'},{id:'BL',label:'Bâle-Campagne'},{id:'BS',label:'Bâle-Ville'},{id:'BE',label:'Berne'},
    {id:'FR',label:'Fribourg'},{id:'geneve',label:'Genève',liste:true},{id:'GL',label:'Glaris'},{id:'GR',label:'Grisons'},{id:'JU',label:'Jura'},{id:'LU',label:'Lucerne'},{id:'NE',label:'Neuchâtel'},
    {id:'NW',label:'Nidwald'},{id:'OW',label:'Obwald'},{id:'SG',label:'Saint-Gall'},{id:'SH',label:'Schaffhouse'},{id:'SZ',label:'Schwytz'},{id:'SO',label:'Soleure'},{id:'TI',label:'Tessin'},
    {id:'TG',label:'Thurgovie'},{id:'UR',label:'Uri'},{id:'VS',label:'Valais'},{id:'VD',label:'Vaud'},{id:'ZG',label:'Zoug'},{id:'ZH',label:'Zurich'}
  ];
  var CANTONS_DATA=(d.collectes&&d.collectes.cantons)||{};
  // Lien vers la page officielle de la collecte ou l'outil de rendez-vous du centre, avec comptage anonyme du clic (aucune donnée personnelle)
  window.bmbReserver=function(url, ref, region){
    try { var sb = window.BeeAcces && window.BeeAcces.client && window.BeeAcces.client(); if(sb) sb.rpc('cd_evenement', { p:{ region:region||'geneve', type:'clic_reservation', ref:String(ref||url||'').slice(0,200) } }).then(function(){}, function(){}); } catch(e){}
    return true;
  };
  function bmbReserverBtn(url, ref, region){ if(!url) return ''; return '<a href="'+bmbEsc(url)+'" target="_blank" aria-describedby="ext-link-notice" rel="noopener" onclick="bmbReserver(this.href,'+bmbEsc(JSON.stringify(String(ref||'')))+','+bmbEsc(JSON.stringify(String(region||'geneve')))+')" style="flex:none;align-self:center;background:linear-gradient(135deg,var(--gold),var(--gold-glow));color:var(--dark);border-radius:8px;padding:5px 10px;font-size:12px;font-weight:700;text-decoration:none;white-space:nowrap">'+bmbLibelleLien(url)+'</a>'; }
  // Fichier d'agenda (.ics) pour une collecte : date ISO, horaire « 13h30 – 19h30 », lieu, lien officiel
  window.bmbIcs=function(titre, dateIso, horaire, lieu, url){
    var m=(horaire||'').match(/(\d{1,2})h(\d{2})?\D+(\d{1,2})h(\d{2})?/), d=(dateIso||'').replace(/-/g,'');
    if(!d){ return; }
    var deb=m? m[1].padStart(2,'0')+(m[2]||'00')+'00' : '080000', fin=m? m[3].padStart(2,'0')+(m[4]||'00')+'00' : '180000';
    var esc=function(s){ return String(s||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n'); };
    var ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//BeeMyBlood//Collectes//FR','BEGIN:VEVENT','UID:bmb-'+d+'-'+Math.random().toString(36).slice(2,8)+'@beemyblood.ch','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART;TZID=Europe/Zurich:'+d+'T'+deb,'DTEND;TZID=Europe/Zurich:'+d+'T'+fin,'SUMMARY:'+esc('Don de sang · '+titre),'LOCATION:'+esc(lieu),'DESCRIPTION:'+esc('Collecte mobile. Détails et réservation : '+(url||'')+' — Rappel : mangez et buvez avant, apportez une pièce d’identité.'),'URL:'+(url||''),'BEGIN:VALARM','TRIGGER:-P1D','ACTION:DISPLAY','DESCRIPTION:'+esc('Demain : don de sang à '+lieu),'END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
    var b=new Blob([ics],{type:'text/calendar;charset=utf-8'}), a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='don-de-sang-'+d+'.ics'; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },500);
  };
  function bmbIcsBtn(titre, dateIso, horaire, lieu, url){ if(!dateIso) return ''; var arg=[titre,dateIso,horaire,lieu,url].map(function(v){ return "'"+String(v||'').replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/</g,'')+"'"; }).join(','); return '<button type="button" onclick="bmbIcs('+bmbEsc(arg)+')" title="Ajouter à mon agenda" style="flex:none;align-self:center;margin-left:6px;background:none;border:1px solid var(--dark-border);color:var(--gold);border-radius:8px;padding:4px 8px;font-size:12px;cursor:pointer">📅</button>'; }
  function bmbCantonHtml(code){
    var c=CANTONS_DATA[code]; if(!c||!c.items||!c.items.length) return '<div style="padding:6px 0">Aucune date publiée pour ce canton en ce moment. <a href="https://www.blutspende.ch/fr/dates-de-collecte-de-sang" target="_blank" aria-describedby="ext-link-notice" rel="noopener" style="color:var(--gold)">Recherche officielle</a></div>';
    return '<div style="font-size:12px;color:var(--text-muted);margin-bottom:4px">'+bmbEsc(c.nom)+' — dates publiées par Transfusion CRS Suisse (collectes mobiles d’abord, puis rendez-vous en centre)</div>'
      + c.items.map(function(x){ return '<div style="display:flex;flex-wrap:wrap;gap:6px 10px;padding:8px 0;border-bottom:1px solid var(--dark-border)"><div style="min-width:104px;font-family:var(--font-mono);font-size:12px;color:var(--gold);font-weight:700">'+bmbEsc((x.jour?x.jour+' ':'')+(x.date||''))+'</div><div style="flex:1 1 150px;min-width:0;overflow-wrap:anywhere"><a href="'+bmbEsc(x.url||'https://www.blutspende.ch/fr/dates-de-collecte-de-sang')+'" target="_blank" aria-describedby="ext-link-notice" rel="noopener" style="color:var(--text);font-weight:600;font-size:13px">'+(x.mobile?'🚌 ':'🏥 ')+bmbEsc(x.localite||'')+'</a><div style="font-size:12px;color:var(--text-muted)">'+bmbEsc([x.lieu,x.horaire].filter(Boolean).join(' · '))+(x.type&&x.type!=='Don de sang'?' · '+bmbEsc(x.type):'')+'</div></div>'+bmbReserverBtn(x.url||'https://www.blutspende.ch/fr/dates-de-collecte-de-sang', (x.date_iso||'')+' '+(x.localite||''), (x.canton||code||'').toLowerCase()==='ge'?'geneve':(x.canton||code||'').toLowerCase())+bmbIcsBtn((x.lieu||x.localite||'Collecte'), x.date_iso, x.horaire, [x.lieu,x.localite].filter(Boolean).join(', '), x.url)+'</div>'; }).join('')
      + '<div style="font-size:12px;color:var(--text-muted);margin-top:8px">Source : Transfusion CRS Suisse (blutspende.ch), actualisé chaque jour · <a href="'+bmbEsc(c.url)+'" target="_blank" aria-describedby="ext-link-notice" rel="noopener" style="color:var(--gold)">toutes les dates et réservation</a></div>';
  }
  window.bmbCollectesRegion=function(id){
    var r=REGIONS_COLL.filter(function(x){return x.id===id;})[0]||REGIONS_COLL.filter(function(x){return x.liste;})[0];
    var sel=document.getElementById('collectes-canton'); if(sel&&sel.value!==r.id) sel.value=r.id;
    // le rendez-vous aux HUG ne concerne que Genève
    document.querySelectorAll('[data-canton-geneve]').forEach(function(el){ el.hidden=!r.liste; });
    if(window.bmbCarteCanton) window.bmbCarteCanton(r.liste?'GE':r.id);
    var cl2=document.getElementById('collectes-hug-liste'); if(!cl2) return;
    cl2.innerHTML = r.liste ? (window.bmbCollectesGeneveHtml||'') : bmbCantonHtml(r.id);
  };
  var rg=document.getElementById('collectes-regions');
  if(rg) rg.innerHTML='<label for="collectes-canton" style="align-self:center;font-size:13px;font-weight:600;color:var(--text)">Canton</label><select id="collectes-canton" class="canton-select" onchange="bmbCollectesRegion(this.value)">'+REGIONS_COLL.map(function(r){ return '<option value="'+r.id+'"'+(r.liste?' selected':'')+'>'+bmbEsc(r.label)+'</option>'; }).join('')+'</select>';
  var cl=document.getElementById('collectes-hug-liste');
  if(cl){
    var cs=(d.collectes&&d.collectes.geneve)||[];
    window.bmbCollectesGeneveHtml=(cs.length ? '<div style="font-size:12px;color:var(--text-muted);margin-bottom:4px">Genève — calendrier du CTS des HUG</div>'+cs.map(function(c){ return '<div style="display:flex;flex-wrap:wrap;gap:6px 10px;padding:8px 0;border-bottom:1px solid var(--dark-border)"><div style="min-width:86px;font-family:var(--font-mono);font-size:12px;color:var(--gold);font-weight:700">'+bmbEsc(c.date||'')+'</div><div style="flex:1 1 150px;min-width:0;overflow-wrap:anywhere"><a href="'+bmbEsc(c.url||'#')+'" target="_blank" aria-describedby="ext-link-notice" rel="noopener" style="color:var(--text);font-weight:600;font-size:13px">'+bmbEsc(c.titre)+'</a><div style="font-size:12px;color:var(--text-muted)">'+bmbEsc([c.adresse,(c.npa||'')+' '+(c.localite||'')].filter(Boolean).join(', '))+(c.debut?' · '+bmbEsc(c.debut)+(c.fin?'–'+bmbEsc(c.fin):''):'')+'</div></div>'+bmbReserverBtn(c.url, (c.date_iso||'')+' '+(c.localite||''), 'geneve')+bmbIcsBtn(c.titre, c.date_iso, (c.debut||'')+' – '+(c.fin||''), [c.adresse,(c.npa||'')+' '+(c.localite||'')].filter(Boolean).join(', '), c.url)+'</div>'; }).join('') : '<div>Aucune collecte annoncée par les HUG pour le moment.</div>')
      +'<div style="font-size:12px;color:var(--text-muted);margin-top:8px">Source : calendrier officiel du CTS des HUG, actualisé chaque jour.</div>';
    cl.innerHTML=window.bmbCollectesGeneveHtml;
    var cd=(/[?&]canton=([A-Za-z]{2})\b/.exec(location.search)||[])[1]; cd=cd?cd.toUpperCase():'';
    if(cd && cd!=='GE' && REGIONS_COLL.some(function(x){return x.id===cd;})) window.bmbCollectesRegion(cd);
    var cm=document.getElementById('collectes-hug-maj'); if(cm&&d.maj) cm.textContent='màj '+new Date(d.maj).toLocaleDateString(bmbLoc());
  }
}
function bmbChargerDonnees(){
  fetch('/api/donnees.php',{cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.json(); })
    .then(bmbRenderDonnees)
    .catch(function(){ bmbRenderDonnees({stocks:[],actualites:[],collectes:{geneve:[]}}); });
}
document.addEventListener('DOMContentLoaded', bmbChargerDonnees);

document.addEventListener("keydown",function(e){if(e.key==="F11"){e.preventDefault();if(document.fullscreenElement){document.exitFullscreen().catch(function(){});}else{document.documentElement.requestFullscreen().catch(function(){});}}});


// ===== Accès : attendre acces.js (chargé en différé) avant d'interroger BeeAcces =====
function bmbQuandAcces(fn){ (function attendre(n){ if(window.BeeAcces) fn(window.BeeAcces); else if(n>0) setTimeout(function(){ attendre(n-1); },200); })(40); }
var BMB_PAGES_RESERVEES=['tableau-de-bord.html','impact.html','defis.html','flux.html','vr.html','parametres.html'];
// Statut du projet, affiché dans chaque assistant BeeBot (panneau flottant et page BeeBot) : prototype en version alpha,
// sans statut de dispositif médical, réservation sur l'outil officiel du centre. Le moteur de traduction suit ces nœuds.
document.addEventListener('DOMContentLoaded',function(){
  ['#beebot-panel .beebot-header','.chat-container .chat-head'].forEach(function(sel){
    var tete=document.querySelector(sel);
    if(!tete||tete.parentNode.querySelector('.bmb-statut-proto')) return;
    var n=document.createElement('p');
    n.className='bmb-statut-proto';
    n.style.cssText='margin:0;padding:8px 14px;font-size:12.5px;line-height:1.45;color:var(--text-dim);border-bottom:1px solid var(--dark-border)';
    n.textContent='BeeMyBlood est un prototype de recherche en version alpha, sans statut de dispositif médical. La réservation d’un don se fait sur l’outil officiel de chaque centre de transfusion.';
    tete.parentNode.insertBefore(n,tete.nextSibling);
  });
});
document.addEventListener('DOMContentLoaded',function(){
  var page=location.pathname.split('/').pop();
  if(BMB_PAGES_RESERVEES.indexOf(page)<0) return;
  bmbQuandAcces(function(acces){ setTimeout(function(){ if(!acces.deverrouille()) acces.exiger(function(){}); },600); });
});

// ===== Partage de l'état des stocks (baromètre officiel) =====
function bmbPartagerStocks(){
  var actif=document.querySelector('#canton-btns .canton-btn.active');
  var code=(actif&&actif.dataset.institut)||'geneve';
  if(window.BeePartage) window.BeePartage.stocks({code:code,ton:'donneur',donnees:(BMB_DONNEES&&BMB_DONNEES.stocks&&BMB_DONNEES.stocks.length)?BMB_DONNEES:null});
}


// ===== Mode démonstration =====
// Par défaut, l'espace n'affiche que les données de la personne et les données officielles du jour.
// Les blocs fictifs (persona Amine, flux simulé, défis, messages en direct) portent data-demo et
// n'apparaissent que si la personne active le mode démonstration (Paramètres, ou bouton de « Mon profil »).
function bmbDemo(){ return document.documentElement.classList.contains('bmb-demo'); }
// Réponses locales de BeeBot qui décrivent le persona ou des fonctions simulées : réservées au mode démonstration
['groupe','peur','rare','impact','lounge','fratrie','attestation','flux','vidéo','vr'].forEach(function(k){ KB.forEach(function(e){ if(e.keys[0]===k) e.demo=1; }); });

// Libellé d'un lien de collecte selon sa destination : seul un outil de prise de rendez-vous s'appelle « rendez-vous »
function bmbLibelleLien(url){
  url=String(url||'');
  if(/onedoc\.ch|ichspendeblut\.ch/.test(url)) return 'Prendre rendez-vous ↗';
  if(/hug\.ch/.test(url)) return 'Détails sur hug.ch ↗';
  if(/blutspende\.ch/.test(url)) return 'Détails sur blutspende.ch ↗';
  return 'Voir la collecte ↗';
}

// Alerte de stock : uniquement ce que dit le baromètre officiel (niveaux par groupe, jamais de nombre de poches)
function bmbAlerteStock(region, crit){
  var lt=document.getElementById('live-toast'); if(!lt||!crit||!crit.length) return;
  var texte='Niveau critique, '+(region.court||region.label)+' : '+crit.join(', ')+' · baromètre officiel'+(region.date?' du '+region.date:'');
  try{ if(sessionStorage.getItem('bmb-alerte-fermee')===texte) return; }catch(e){}
  lt.classList.remove('alpha-only');
  lt.setAttribute('data-persistant','1');
  var x=lt.querySelector('.lt-x'); if(x&&!x._bmb){ x._bmb=1; x.addEventListener('click',function(){ try{ sessionStorage.setItem('bmb-alerte-fermee',document.getElementById('lt-text').textContent); }catch(e){} }); }
  // le texte est posé une fois l'alerte affichée : masquée (visibility), elle ne serait pas annoncée
  setTimeout(function(){ lt.classList.add('show'); document.getElementById('lt-icon').textContent='🩸'; document.getElementById('lt-text').textContent=texte; },3000);
}

// Annonces et événements des centres de transfusion (pages publiques des HUG, lues chaque heure par api/donnees.php)
function bmbVieCentres(d){ var c=(d&&d.centres)||{}; return (c.evenements||[]).concat(c.annonces||[]); }
function bmbRenderCentres(d){
  var vie=bmbVieCentres(d); if(!vie.length) return;
  var feed=document.getElementById('newsFeed');
  if(feed){
    feed.insertAdjacentHTML('afterbegin', vie.slice(0,3).map(function(a){
      return '<div class="news-slide" style="min-width:100%;padding:16px;border:1px solid rgba(242,169,59,.3);border-radius:var(--radius)"><div style="font-size:12px;color:var(--text-muted);margin-bottom:6px">'+(a.type==='evenement'?'🎉 Événement':'📣 Annonce')+' · '+bmbEsc(a.source)+(a.date?' · '+bmbEsc(a.date):'')+'</div><div style="font-size:15px;font-weight:700;color:var(--text);line-height:1.4;margin-bottom:6px">'+bmbEsc(a.titre)+'</div>'+(a.texte?'<div style="font-size:13px;color:var(--text-dim);line-height:1.5;margin-bottom:8px">'+bmbEsc(a.texte)+'</div>':'')+'<a href="'+bmbEsc(a.url)+'" target="_blank" aria-describedby="ext-link-notice" rel="noopener" style="color:var(--gold);font-size:12px;font-weight:600">Voir sur le site des HUG →</a></div>'; }).join(''));
    var slides=feed.querySelectorAll('.news-slide'); for(var i=slides.length-1;i>=6;i--) slides[i].remove();
    var n=Math.min(6,slides.length); try{ newsTotal=n; newsIdx=0; }catch(e){}
    feed.style.transform='translateX(0)';
    var dots=document.getElementById('newsDots'); if(dots){ var h=''; for(var j=0;j<n;j++) h+='<span class="news-dot'+(j===0?' active':'')+'" onclick="goNewsSlide('+j+')"></span>'; dots.innerHTML=h; }
  }
  var presse=document.getElementById('actus-jour');
  if(presse&&!document.getElementById('actus-centres')){
    presse.insertAdjacentHTML('beforebegin','<div class="card" id="actus-centres" style="margin-bottom:16px"><div class="card-header"><div class="card-title">🏥 Au centre de transfusion de Genève</div><span class="badge">HUG</span></div>'
      + vie.map(function(a){ return '<div style="display:flex;gap:10px;padding:10px 0;border-bottom:1px solid var(--dark-border)"><div style="font-size:20px" aria-hidden="true">'+(a.type==='evenement'?'🎉':'📣')+'</div><div style="flex:1"><a href="'+bmbEsc(a.url)+'" target="_blank" aria-describedby="ext-link-notice" rel="noopener" style="color:var(--text);font-weight:600;font-size:14px;line-height:1.4">'+bmbEsc(a.titre)+'</a>'+(a.date?'<div style="font-size:12px;color:var(--gold);font-family:var(--font-mono)">'+bmbEsc(a.date)+'</div>':'')+(a.texte?'<div style="font-size:13px;color:var(--text-dim);line-height:1.5;margin-top:2px">'+bmbEsc(a.texte)+'</div>':'')+'</div></div>'; }).join('')
      + '<div style="font-size:12px;color:var(--text-muted);margin-top:8px">Annonces et événements publiés par le centre de transfusion des HUG (hug.ch/don-du-sang et agenda des HUG), relus chaque heure. Les animations ponctuelles, goûters ou collectes à thème, apparaissent ici dès leur publication.</div></div>');
  }
}

// Notifications : construites à partir du baromètre officiel, des collectes, des annonces du centre et du profil
function bmbNotifs(){
  var box=document.getElementById('notif-reel'), dot=document.getElementById('notif-dot'); if(!box) return;
  if(bmbDemo()){ if(dot) dot.style.display=''; return; }
  var d=BMB_DONNEES||{}, P=window.BeeProfil, p=P?P.lire():{}, v=P?P.valeurs():{}, items=[], vous=bmbVous();
  var dansPages=/\/pages\//.test(location.pathname), pg=function(f){ return dansPages?f:'pages/'+f; };
  var r=(d.stocks||[]).filter(function(s){ return s.code===(p.region||'geneve'); })[0]||(d.stocks||[])[0];
  if(r){
    var lieu=r.court||r.label, quand=r.date?' du '+r.date:'';
    var mien=p.groupe&&p.alerteGroupe&&(r.groupes||[]).filter(function(g){ return g.groupe===p.groupe; })[0];
    if(mien&&(mien.niveau==='critique'||mien.niveau==='bas')) items.push({i:'🩸',t:(vous?'Votre groupe ':'Ton groupe ')+p.groupe+' est au niveau '+String(mien.libelle||mien.niveau).toLowerCase()+' ('+lieu+')',s:'Baromètre officiel'+quand+(vous?'. Votre don est particulièrement utile en ce moment.':'. Ton don est particulièrement utile en ce moment.'),u:pg('centres.html')});
    var crit=(r.groupes||[]).filter(function(g){ return g.niveau==='critique'&&!(mien&&g.groupe===p.groupe); }).map(function(g){ return g.groupe; });
    if(crit.length) items.push({i:'⚠️',t:'Niveau critique, '+lieu+' : '+crit.join(', '),s:'Baromètre officiel de Transfusion CRS Suisse'+quand+'.',u:dansPages?'../index.html':'index.html'});
  }
  if(v.prochainDon&&+v.prochainDonJours<=14) items.push({i:'📅',t:+v.prochainDonJours<=0?(vous?'Vous pouvez de nouveau donner':'Tu peux de nouveau donner'):(vous?'Vous pourrez redonner dès le ':'Tu pourras redonner dès le ')+v.prochainDon,s:'Dernier don le '+v.dernierDonTexte+'.',u:pg('centres.html')});
  var c=((d.collectes&&d.collectes.geneve)||[])[0];
  if(c) items.push({i:'🚌',t:'Prochaine collecte : '+c.titre,s:[c.date,(c.debut?c.debut+(c.fin?'–'+c.fin:''):'')].filter(Boolean).join(' · ')+' · calendrier officiel des HUG',u:pg('centres.html')});
  var a=bmbVieCentres(d)[0];
  if(a) items.push({i:a.type==='evenement'?'🎉':'📣',t:a.titre,s:(a.date?a.date+' · ':'')+a.source,u:pg('actualites.html')});
  if(P&&!P.complet()) items.push(vous?{i:'✏️',t:'Complétez votre profil',s:'Il sert à calculer votre prochaine date de don et à vous avertir quand votre groupe est recherché.',profil:1}:{i:'✏️',t:'Complète ton profil',s:'Il sert à calculer ta prochaine date de don et à t’avertir quand ton groupe est recherché.',profil:1});
  var sig=items.map(function(x){ return x.t; }).join('|'), lu=''; try{ lu=localStorage.getItem('bmb-notifs-lues')||''; }catch(e){}
  window._bmbNotifSig=sig;
  var nonLu=items.length>0&&lu!==sig;
  box.innerHTML=items.length ? items.map(function(x){ return '<a class="notif-item'+(nonLu?' unread':'')+'" style="display:flex;text-decoration:none;color:inherit" href="'+(x.profil?'#':bmbEsc(x.u))+'"'+(x.profil?' data-profil-ouvrir':'')+'><span class="ni-icon" aria-hidden="true">'+x.i+'</span><div class="ni-body"><div class="ni-title">'+bmbEsc(x.t)+'</div><div class="ni-sub">'+bmbEsc(x.s)+'</div></div></a>'; }).join('')
    : '<div class="notif-item" style="cursor:default"><div class="ni-sub">Aucune notification pour le moment.</div></div>';
  if(dot) dot.style.display=nonLu?'':'none';
}
document.addEventListener('bmb-profil', bmbNotifs);

// Après le rendu des données officielles : annonces des centres, notifications, puis signal aux modules de page
(function(){
  var base=bmbRenderDonnees;
  bmbRenderDonnees=function(d){
    base(d);
    try{ bmbRenderCentres(d); }catch(e){}
    try{ bmbNotifs(); }catch(e){}
    document.dispatchEvent(new CustomEvent('bmb-donnees',{detail:d}));
  };
  setTimeout(function(){ try{ bmbNotifs(); }catch(e){} },2200); // une fois le profil synchronisé
})();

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

// ===== LANGUE (moteur i18n/i18n.js, dictionnaire de l'espace donneur) =====
// Le sélecteur est posé ici plutôt que par le moteur : celui-ci le placerait au bout de la barre de navigation,
// hors de l'écran sur un téléphone. Grand écran : dans la barre, avant la cloche. Téléphone : en tête du menu « Plus ».
(function(){
  var NOMS={fr:'Français',en:'English',de:'Deutsch',it:'Italiano',rm:'Rumantsch'}, LANGUES=['fr','en','de','it','rm'];
  function courante(){ return window.bmbLangue||document.documentElement.lang||'fr'; }
  function liste(id){
    var s=document.createElement('select'); if(id) s.id=id;
    s.className='bmb-langue'; s.setAttribute('data-no-i18n',''); s.setAttribute('aria-label','Langue · Language · Sprache · Lingua · Lingua');
    LANGUES.forEach(function(l){ var o=document.createElement('option'); o.value=l; o.lang=l; o.textContent=l.toUpperCase()+' · '+NOMS[l]; s.appendChild(o); });
    s.value=courante();
    s.addEventListener('change',function(){ if(window.bmbI18n) window.bmbI18n.set(s.value); });
    return s;
  }
  var droite=document.querySelector('header nav .nav-right');
  if(!droite||document.getElementById('bmbLangue')) return;
  var st=document.createElement('style'); st.id='bmb-langue-css';
  st.textContent='.bmb-langue{font:inherit;font-size:13px;font-weight:600;color:var(--text);background:var(--dark-surface);border:1px solid var(--dark-border);border-radius:10px;padding:6px 6px;min-height:34px;max-width:140px;cursor:pointer}'
    +'.nav-right .bmb-langue{margin-right:2px}@media(max-width:640px){.nav-right .bmb-langue{display:none}}'
    +'.mob-langue{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 10px}.mob-langue .bmb-langue{max-width:none;min-height:44px;font-size:15px}';
  document.head.appendChild(st);
  droite.insertBefore(liste('bmbLangue'),droite.firstChild);
  var mob=document.getElementById('mob-menu');
  if(mob){
    var bloc=document.createElement('div'); bloc.className='mob-langue';
    var lab=document.createElement('label'); lab.className='mob-section-label'; lab.htmlFor='bmb-langue-mob'; lab.setAttribute('data-no-i18n',''); lab.textContent='🌐 Langue · Language · Sprache · Lingua';
    var s2=liste('bmb-langue-mob'); s2.removeAttribute('aria-label');
    bloc.appendChild(lab); bloc.appendChild(s2); mob.insertBefore(bloc,mob.firstChild);
  }
  // Tutoriel d'accueil : il recouvre la page, il porte donc son propre choix de langue
  var ob=document.querySelector('#onboard-modal .modal-header');
  if(ob){ var obl=document.createElement('div'); obl.style.cssText='display:flex;justify-content:flex-end;margin:-8px -4px 0'; obl.appendChild(liste()); ob.insertBefore(obl,ob.firstChild); }
  window.addEventListener('bmb-lang',function(e){ document.querySelectorAll('.bmb-langue').forEach(function(s){ s.value=e.detail; }); });
})();
// Textes composés par les scripts de l'espace : refaits dans la langue choisie
window.addEventListener('bmb-lang',function(){
  try{ updateNavOverflow(); }catch(e){}
  // compteurs déjà arrivés à leur valeur : nombre réécrit au format de la langue (2 s après, pour ceux encore en cours)
  setTimeout(function(){ _bmbCompteurs.forEach(function(el){ if(el._bmbFin!=null) el.textContent=Number(el._bmbFin).toLocaleString(bmbLoc())+(el._bmbSuffixe||''); }); },2100);
  try{ if(BMB_DONNEES&&BMB_DONNEES.maj){ var j=new Date(BMB_DONNEES.maj).toLocaleDateString(bmbLoc()), a=document.getElementById('actus-jour-date'), c=document.getElementById('collectes-hug-maj'); if(a) a.textContent=j; if(c) c.textContent='màj '+j; } }catch(e){}
});
