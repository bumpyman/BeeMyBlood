/* Thème, fil d’Ariane, messages en direct, apparition des blocs, réalité augmentée. */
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
