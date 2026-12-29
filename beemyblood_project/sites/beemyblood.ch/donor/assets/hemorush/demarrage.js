/* Tout ce qui s’exécute à l’ouverture, dans l’ordre. */
updateBreadcrumb('hemorush');
(function(){
  let seen=false;
  try{seen=localStorage.getItem('bmb-hemorush-tuto-seen')==='1';}catch(e){}
  if(seen)return;
  function tryShow(){
    const onboard=document.getElementById('onboard-modal');
    const onboardOpen=onboard&&onboard.classList.contains('show');
    if(hrGatePassed()&&!onboardOpen){
      showHrTuto();
      try{localStorage.setItem('bmb-hemorush-tuto-seen','1');}catch(e){}
    } else {
      setTimeout(tryShow,500);
    }
  }
  setTimeout(tryShow,900);
})();
hrCalmer('game-start');
groups.forEach(recv=>{
  let row='<tr><td style="padding:6px 8px;font-weight:600;font-family:var(--font-mono);border-bottom:1px solid var(--dark-border)">→ '+recv+'</td>';
  groups.forEach(donor=>{
    const ok=COMPAT[donor]&&COMPAT[donor].includes(recv);
    row+='<td style="text-align:center;padding:6px;border-bottom:1px solid var(--dark-border);color:'+(ok?'var(--green)':'var(--text-muted)')+'">'+(ok?'✓':'·')+'</td>';
  });
  tbody.innerHTML+=row+'</tr>';
});

// ===== Premier passage : le mode Apprentissage ouvre les autres modes =====
(function(){
  var CLE='bmb-hemorush-appris';
  function appris(){ try{ return localStorage.getItem(CLE)==='1'; }catch(e){ return true; } }
  function maj(){
    var ok=appris();
    document.querySelectorAll('.mode-card').forEach(function(c,i){ if(i===0) return; c.classList.toggle('verrou',!ok); c.setAttribute('aria-disabled',ok?'false':'true'); });
    var n=document.getElementById('hr-verrou-note'); if(n) n.hidden=ok;
  }
  var choisir=window.selMode, manche=window.spawnRound;
  window.selMode=function(m,el){ if(m!==1&&!appris()){ var n=document.getElementById('hr-verrou-note'); if(n){ n.style.color='var(--gold)'; n.style.fontWeight='700'; } return; } choisir(m,el); };
  window.spawnRound=function(){ if(gMode===1&&gSaved>=4&&!appris()){ try{ localStorage.setItem(CLE,'1'); }catch(e){} maj(); } return manche.apply(this,arguments); };
  maj();
})();
// ===== Guidage des deux gestes et démonstration automatique =====
// Le jeu demande deux gestes : toucher un patient, puis une poche. Le plateau indique l'étape en cours,
// réagit quand une poche est touchée sans patient choisi, et une démonstration joue les gestes toute seule
// au premier lancement du mode Apprentissage (bouton « Voir la démonstration » pour la revoir).
(function(){
  var CLE='bmb-hemorush-demo-vue';
  var zone=document.getElementById('game-zone'), wrap=document.getElementById('game-wrap'), instr=document.getElementById('g-instruction'), barre=document.getElementById('hr-demo-bar');
  var demo=false, forcer=false, minuteries=[], main=null;
  function vue(){ try{ return localStorage.getItem(CLE)==='1'; }catch(e){ return true; } }
  function etape(){
    var jeu=gRunning&&gMode!==3&&!demo;
    zone.classList.toggle('attend-patient',jeu&&!gSelPat);
    zone.classList.toggle('attend-poche',jeu&&!!gSelPat);
    wrap.classList.toggle('guide',gMode===1);
    instr.classList.toggle('guide',gMode===1||demo);
  }
  function restants(){ return document.querySelectorAll('#g-patients .pat:not(.matched)').length; }
  function soigne(pat){ pat.classList.remove('selected'); if(!pat.querySelector('.pat-ok')){ var m=document.createElement('div'); m.className='pat-ok'; m.textContent='✅ Soigné'; pat.appendChild(m); } }

  var choisir=window.selectPat, donner=window.matchPouch, manche=window.spawnRound, lancer=window.startGame, quitter=window.quitGame, finir=window.endGame;
  window.selectPat=function(el){
    if(demo) return;
    document.querySelectorAll('.pouch.refusee').forEach(function(p){ p.classList.remove('refusee'); });
    choisir(el); etape();
  };
  window.matchPouch=function(el){
    if(demo) return;
    if(gRunning&&!gSelPat&&!el.classList.contains('used')){
      // Poche touchée avant tout patient : le jeu le dit et montre la rangée des patients
      var rang=document.getElementById('g-patients');
      rang.classList.remove('appel'); void rang.offsetWidth; rang.classList.add('appel');
      setTimeout(function(){ rang.classList.remove('appel'); },500);
      instr.textContent='👆 Touche d’abord un patient, en haut';
      showGFB('ko','👆 Touche d’abord un patient, en haut');
      return;
    }
    var patient=gSelPat, libre=!el.classList.contains('used');
    donner(el);
    if(patient&&libre&&gRunning){
      if(el.classList.contains('used')){
        soigne(patient);
        if(restants()>0) instr.textContent='✅ Patient soigné. Touche le patient suivant';
      } else {
        el.classList.remove('refusee'); void el.offsetWidth; el.classList.add('refusee');
      }
    }
    etape();
  };
  window.spawnRound=function(){ if(demo) return; var r=manche.apply(this,arguments); etape(); return r; };
  window.quitGame=function(){ arreter(); var r=quitter.apply(this,arguments); etape(); return r; };
  window.endGame=function(){ var r=finir.apply(this,arguments); etape(); return r; };
  window.startGame=function(){
    arreter();
    var r=lancer.apply(this,arguments);
    if(gMode===1&&(forcer||!vue())) jouerDemo();
    forcer=false; etape();
    return r;
  };
  window.hrDemoVoir=function(){
    var carte=document.querySelector('.mode-card'); if(carte) selMode(1,carte);
    forcer=true; startGame();
  };
  window.hrDemoFin=function(){
    if(!demo) return;
    arreter();
    try{ localStorage.setItem(CLE,'1'); }catch(e){}
    gRoundCount=0; gSelPat=null;
    spawnRound();
    hrFocus('#g-patients .pat');
  };

  function arreter(){
    minuteries.forEach(clearTimeout); minuteries=[];
    if(main){ main.remove(); main=null; }
    if(demo){ demo=false; zone.removeAttribute('inert'); }
    barre.hidden=true;
  }
  // Attend la durée demandée, en comptant seulement le temps hors pause
  function attendre(ms,suite){
    var t=setTimeout(function tic(){
      if(!demo) return;
      if(gPaused){ minuteries.push(setTimeout(tic,300)); return; }
      zone.setAttribute('inert','');
      suite();
    },ms);
    minuteries.push(t);
  }
  function viser(el){
    var r=el.getBoundingClientRect(), w=wrap.getBoundingClientRect();
    main.style.opacity='1';
    main.style.transform='translate('+Math.round(r.left-w.left+r.width/2-main.offsetWidth/2)+'px,'+Math.round(r.top-w.top+r.height*0.55)+'px)';
  }
  function taper(){ main.classList.add('tape'); minuteries.push(setTimeout(function(){ if(main) main.classList.remove('tape'); },260)); }
  function dire(texte){ instr.style.display='block'; instr.textContent=texte; }

  function jouerDemo(){
    demo=true; gSelPat=null;
    barre.hidden=false; zone.setAttribute('inert','');
    var pEl=document.getElementById('g-patients'), bEl=document.getElementById('g-pouches');
    pEl.innerHTML=''; bEl.innerHTML='';
    document.querySelectorAll('#game-wrap .round-banner').forEach(function(b){ b.remove(); });
    var PATS=[{g:'A+',e:'🤒',l:'Anémie sévère'},{g:'O-',e:'🤕',l:'Accident route'}], POCHES=['B+','A+','O-','AB+'];
    var pats=PATS.map(function(p){
      var el=document.createElement('div'); el.className='pat'; el.dataset.need=p.g;
      var accepte=GROUPS.filter(function(d){ return COMPAT[d].includes(p.g); }).join(', ');
      el.innerHTML='<div class="pat-emoji">'+p.e+'</div><div class="pat-need" style="color:var(--blue)">'+p.g+'</div><div class="pat-lbl">'+p.l+'</div><div class="pat-hint">Accepte : '+accepte+'</div>';
      pEl.appendChild(el); return el;
    });
    var exp=new Date(Date.now()+38*864e5), expStr=String(exp.getDate()).padStart(2,'0')+'/'+String(exp.getMonth()+1).padStart(2,'0');
    var poches=POCHES.map(function(g){
      var el=document.createElement('div'); el.className='pouch'; el.dataset.type=g;
      el.innerHTML='<div class="pouch-type">'+g+'</div><div class="pouch-sub">Exp. '+expStr+'</div>';
      bEl.appendChild(el); return el;
    });
    main=document.createElement('div'); main.id='hr-main'; main.setAttribute('aria-hidden','true'); main.innerHTML='<span>👆</span>'; main.style.opacity='0';
    wrap.appendChild(main);
    function choix(pat){
      pats.forEach(function(p){ p.classList.remove('selected'); }); pat.classList.add('selected');
      poches.forEach(function(p){ if(p.classList.contains('used')) return; var ok=COMPAT[p.dataset.type].includes(pat.dataset.need); p.classList.remove('refusee'); p.classList.toggle('compatible',ok); p.classList.toggle('incompatible',!ok); });
    }
    function soin(pat,poche){
      pat.classList.add('matched'); soigne(pat); poche.classList.add('used');
      poches.forEach(function(p){ p.classList.remove('compatible','incompatible','refusee'); });
      spawnParticles(poche,true);
    }
    dire('1. Touche un patient');
    attendre(800,function(){ viser(pats[0]);
    attendre(1000,function(){ taper(); choix(pats[0]); dire('2. Touche une poche compatible, en bas');
    attendre(1300,function(){ viser(poches[0]);
    attendre(1000,function(){ taper(); poches[0].classList.add('refusee'); dire('❌ Poche incompatible. Touche une autre poche');
    attendre(1700,function(){ viser(poches[1]);
    attendre(1000,function(){ taper(); soin(pats[0],poches[1]); dire('✅ Patient soigné. La poche est utilisée');
    attendre(1500,function(){ dire('3. Passe au patient suivant'); viser(pats[1]);
    attendre(1100,function(){ taper(); choix(pats[1]); dire('4. Touche une autre poche compatible');
    attendre(1200,function(){ viser(poches[2]);
    attendre(1000,function(){ taper(); soin(pats[1],poches[2]); main.style.opacity='0'; dire('🎮 À toi de jouer');
    attendre(1300,function(){ hrDemoFin(); }); }); }); }); }); }); }); }); }); }); });
  }
  window.hrEtape=etape;
  etape();
})();
