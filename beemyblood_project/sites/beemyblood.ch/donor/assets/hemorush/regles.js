/* Difficulté, attente des patients, arrêt après une perte. */
// ===== Difficulté =====
// Rush et Survie : chaque patient attend un temps limité (barre sous sa carte), plus court s'il est urgent.
// Ce temps raccourcit à chaque série (Rush : 18 s puis 1 s de moins par série, plancher 13 s ; Survie : 20 s puis 2 s de moins, plancher 11 s).
// En Rush, un patient perdu coûte aussi 5 secondes. Une mauvaise poche coûte 5 secondes en Rush, 3 en Vagues, une vie en Survie.
function hrAttente(urgent){
  if(gMode===0){ const base=Math.max(13,19-gRoundCount); return urgent?Math.round(base*0.55):base; }
  if(gMode===2){ const base=Math.max(11,22-gRoundCount*2); return urgent?Math.max(7,Math.round(base*0.6)):base; }
  return 0;
}
function hrMelange(t){ const a=t.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); const x=a[i]; a[i]=a[j]; a[j]=x; } return a; }
// Une seule suite à la fois (nouvelle série ou impasse), annulée quand la partie s'arrête
// Une suite programmée attend la fermeture du panneau d'arrêt
function hrSuite(fn,ms){ if(gSuite)return; gSuite=setTimeout(function tic(){ if(gArret){gSuite=setTimeout(tic,150);return;} gSuite=null; if(gRunning)fn(); },ms); }
// ===== Arrêt après une perte =====
// Le jeu se fige (chrono et attente des patients), dit ce qui s'est passé et attend que le joueur touche le bouton.
let gArret=false,gArretApres=null;
function hrArretLigne(parent,cls,txt){ const p=document.createElement('p'); if(cls)p.className=cls; p.textContent=txt; parent.appendChild(p); return p; }
function hrArretVies(c){
  const v=c.querySelector('.hr-arret-vies'); if(!v)return;
  const avecVies=gMode===2||gMode===4; v.hidden=!avecVies; if(!avecVies)return;
  v.textContent=gLives<=0?'Tu n’as plus de vie.':gLives===1?'Il te reste 1 vie':'Il te reste '+gLives+' vies';
}
function hrArret(o){
  const wrap=document.getElementById('game-wrap'); let p=document.getElementById('hr-arret');
  if(gArret&&p){
    // Une deuxième perte au même instant s'ajoute au panneau ouvert
    const l=p.querySelector('.hr-arret-lignes'); (o.lignes||[]).forEach(function(t){ hrArretLigne(l,'',t); });
    if(o.fin){ p.querySelector('h3').textContent=o.titre; p.querySelector('button').textContent=o.bouton; gArretApres=o.apres; const cs=p.querySelector('.hr-arret-conseil'); if(cs)cs.remove(); const n=p.querySelector('.hr-arret-note'); if(n)n.remove(); }
    hrArretVies(p); return;
  }
  gArret=true; gArretApres=o.apres||null; gPaused=true;
  [...wrap.children].forEach(function(e){ e.setAttribute('inert',''); });
  p=document.createElement('div'); p.id='hr-arret'; p.setAttribute('role','alertdialog'); p.setAttribute('aria-modal','true'); p.setAttribute('aria-labelledby','hr-arret-titre');
  const c=document.createElement('div'); c.className='hr-arret-carte';
  const h=document.createElement('h3'); h.id='hr-arret-titre'; h.textContent=o.titre; c.appendChild(h);
  const l=document.createElement('div'); l.className='hr-arret-lignes'; (o.lignes||[]).forEach(function(t){ hrArretLigne(l,'',t); }); c.appendChild(l);
  hrArretLigne(c,'hr-arret-vies','');
  if(o.conseil&&!o.fin)hrArretLigne(c,'hr-arret-conseil',o.conseil);
  if(!o.fin)hrArretLigne(c,'hr-arret-note','Le chrono est arrêté pendant ce message.');
  const b=document.createElement('button'); b.type='button'; b.className='btn btn-gold'; b.textContent=o.bouton||'Continuer'; b.onclick=function(){ hrArretFermer(true); }; c.appendChild(b);
  p.appendChild(c); wrap.appendChild(p); hrArretVies(p);
  setTimeout(function(){ if(document.getElementById('hr-arret')){ try{c.scrollIntoView({block:'center'});}catch(e){} b.focus(); } },60);
}
function hrArretFermer(suite){
  const p=document.getElementById('hr-arret'); if(p)p.remove();
  if(!gArret)return;
  gArret=false; gPaused=false; gPatT=Date.now();
  [...document.getElementById('game-wrap').children].forEach(function(e){ e.removeAttribute('inert'); });
  const z=document.getElementById('game-zone'); if(z)z.style.opacity='';
  const a=gArretApres; gArretApres=null; if(suite&&a)a();
}
// Dernière vie perdue : le panneau donne la raison, puis mène au score
function hrPartiePerdue(ligne){
  clearInterval(gInterval);gRunning=false;
  hrArret({titre:'💔 Partie terminée',lignes:[ligne],bouton:'Voir mon score',fin:true,apres:endGame});
}
function hrTicPatients(){
  const now=Date.now(),dt=now-gPatT; gPatT=now;
  if(!gRunning||gPaused||(gMode!==0&&gMode!==2))return;
  document.querySelectorAll('#g-patients .pat:not(.matched)').forEach(function(el){
    if(!el.dataset.total||!gRunning)return;
    const reste=Number(el.dataset.reste)-dt; el.dataset.reste=reste;
    const b=el.querySelector('.pat-barre i'); if(b)b.style.width=Math.max(0,100*reste/Number(el.dataset.total))+'%';
    el.classList.toggle('presse',reste<Number(el.dataset.total)*0.35);
    if(reste<=0)hrPatientPerdu(el);
  });
}
function hrPatientPerdu(el){
  const need=el.dataset.need;
  el.classList.add('matched','perdu'); el.classList.remove('selected','urgent','presse');
  const m=document.createElement('div'); m.className='pat-ko'; m.textContent='⏱️ Trop tard'; el.appendChild(m);
  if(gSelPat===el){ gSelPat=null; document.querySelectorAll('.pouch').forEach(function(p){ p.classList.remove('compatible','incompatible','refusee'); }); }
  gCombo=1;
  const cPat='Regarde la barre sous chaque patient. Soigne d’abord celui dont la barre est la plus courte.';
  if(gMode===2){
    gLives--;updLives();
    const m='💔 Le patient '+need+' a attendu trop longtemps. 1 vie perdue';
    showGFB('ko',m);
    if(gLives<=0){hrPartiePerdue(m);return;}
    hrArret({titre:'⏱️ Patient perdu',lignes:[m],conseil:cPat});
  } else {
    gTime=Math.max(0,gTime-5);updTimer();
    const m='⏱️ Le patient '+need+' a attendu trop longtemps. 5 secondes perdues';
    showGFB('ko',m);
    hrArret({titre:'⏱️ Patient perdu',lignes:[m],conseil:cPat});
  }
  if(navigator.vibrate)navigator.vibrate([80,40,80]);
  updHUD(); if(window.hrEtape)hrEtape();
  if(document.querySelectorAll('.pat:not(.matched)').length===0) hrSuite(spawnRound,900);
  else if(checkStuck()) hrSuite(handleStuck,800);
}
// Pause : le chronomètre s'arrête et le plateau n'est plus accessible tant que la partie n'est pas reprise
function setPause(oui){
  gPaused=!!oui;
  const b=document.getElementById('hr-pause'),z=document.getElementById('game-zone'),p=document.getElementById('hr-pause-lbl'),r=document.getElementById('hr-reprise-lbl');
  if(b)b.setAttribute('aria-pressed',gPaused?'true':'false');
  if(p)p.hidden=gPaused;
  if(r)r.hidden=!gPaused;
  if(z){if(gPaused)z.setAttribute('inert','');else z.removeAttribute('inert');z.style.opacity=gPaused?'.35':'';}
}
function pauseGame(){ if(!gRunning)return; setPause(!gPaused); }
// Les animations décoratives sans fin des écrans d'accueil et de fin s'arrêtent après 5 secondes
function hrCalmer(id){ const e=document.getElementById(id); if(!e)return; e.classList.remove('calme-anim'); setTimeout(function(){ e.classList.add('calme-anim'); },5000); }
// Le focus suit le jeu : sans cela il se perdrait quand le bouton qui vient d'être activé disparaît
function hrFocus(sel){ setTimeout(function(){ const e=document.querySelector(sel); if(e&&e.getClientRects().length)e.focus(); },450); }
