/* Tutoriel d’accueil et visite guidée. */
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
