/* Début, déroulement et fin d’une partie. */
function selMode(m,el){
  gMode=m;
  document.querySelectorAll('.mode-card').forEach(c=>c.classList.remove('sel'));
  el.classList.add('sel');
}

function startGame(){
  document.getElementById('game-start').style.display='none';
  document.getElementById('game-wrap').classList.remove('gameover');
  document.getElementById('game-over').classList.remove('show');
  document.getElementById('game-hud').style.display='';
  document.getElementById('game-zone').style.display='';
  const gw=document.getElementById('game-wrap');
  gw.classList.add('running');
  // On mobile/fold non-fullscreen: scroll to game
  if(window.innerWidth<=1024 && !gw.classList.contains('fullscreen')){
    gw.scrollIntoView({behavior:'smooth',block:'start'});
  }
  setPause(false);
  gScore=0;gCombo=1;gMaxCombo=1;gSaved=0;gSelPat=null;gRunning=true;gLives=3;gWave=1;gQuizIdx=0;gQuizCorrect=0;gRoundCount=0;
  clearTimeout(gSuite);gSuite=null;gQuizFige=false;hrArretFermer(false);
  // Quiz : questions et réponses mélangées à chaque partie
  gQuiz=hrMelange(QUIZ_QUESTIONS).slice(0,10).map(function(q){ const o=hrMelange([0,1,2,3]); return {q:q.q,src:q.src,opts:o.map(function(i){return q.opts[i];}),answer:o.indexOf(q.answer)}; });

  // Mode setup
  const titles=['⚡ Rush — 2 min chrono','📚 Apprentissage — sans pression','❤️ Survie — 3 vies','🧠 Quiz — compatibilités','🌊 Vagues — difficulté croissante'];
  document.getElementById('hr-title').textContent='HémoRush™ — '+['Rush','Apprentissage','Survie','Quiz','Vagues'][gMode];
  document.getElementById('hr-sub').textContent=titles[gMode];

  // Timer setup
  const timerBox=document.getElementById('hud-timer-box');
  const livesBox=document.getElementById('hud-lives-box');
  const waveBox=document.getElementById('hud-wave-box');
  if(gMode===0){gTime=120;timerBox.style.display='';livesBox.style.display='none';if(waveBox)waveBox.style.display='none';}
  else if(gMode===1){gTime=9999;timerBox.style.display='none';livesBox.style.display='none';if(waveBox)waveBox.style.display='none';}
  else if(gMode===2){gTime=9999;timerBox.style.display='none';livesBox.style.display='';if(waveBox)waveBox.style.display='none';updLives();}
  else if(gMode===3){gTime=15;timerBox.style.display='';livesBox.style.display='none';if(waveBox)waveBox.style.display='none';}
  else if(gMode===4){gTime=30;timerBox.style.display='';livesBox.style.display='';if(waveBox)waveBox.style.display='';updLives();}

  updHUD();

  if(gMode===3) spawnQuiz();
  else spawnRound();
  hrFocus('#g-patients .pat,#g-pouches .quiz-opt');

  if(gInterval)clearInterval(gInterval);
  if(gMode===0||gMode===3||gMode===4){
    gInterval=setInterval(()=>{
      if(gPaused||!gRunning)return;
      // Quiz : 15 secondes par question, le compte s'arrête pendant l'affichage de la réponse
      if(gMode===3){ if(gQuizFige)return; gTime--;updTimer(); if(gTime<=0)answerQuiz(-1,null); return; }
      gTime--;updTimer();
      if(gTime<=0){
        if(gMode===4){
          // Vagues : une vague inachevée coûte une vie
          if(document.querySelectorAll('.pat:not(.matched)').length>0){
            gLives--;updLives();gCombo=1;showGFB('ko','🌊 Vague inachevée. 1 vie perdue');
            if(gLives<=0){hrPartiePerdue('🌊 Vague inachevée. 1 vie perdue');return;}
            hrArret({titre:'🌊 Vague inachevée',lignes:['🌊 Vague inachevée. 1 vie perdue','Le temps de la vague est écoulé avant le dernier patient. La vague suivante commence.'],conseil:'Soigne d’abord les patients les plus simples, puis garde les poches O- pour les autres.'});
          }
          clearTimeout(gSuite);gSuite=null;
          gWave++;gTime=Math.max(15,30-gWave*2);updTimer();spawnRound();if(document.getElementById('hud-wave-box'))document.getElementById('g-wave').textContent=gWave;
        }
        else{clearInterval(gInterval);gRunning=false;endGame();}
      }
    },1000);
  }
  clearInterval(gPatTic);gPatT=Date.now();gPatTic=setInterval(hrTicPatients,200);
}

function updHUD(){
  document.getElementById('g-score').textContent=gScore.toLocaleString();
  document.getElementById('g-saved').textContent=gSaved;
  const c=document.getElementById('g-combo');c.textContent='x'+gCombo;
  c.className='hud-val hud-combo'+(gCombo>=3?' hot':'');
  updTimer();
}
function updTimer(){
  if(gMode===1||gMode===2)return;
  const m=Math.floor(Math.max(0,gTime)/60),s=Math.max(0,gTime)%60;
  const t=document.getElementById('g-timer');
  t.textContent=m+':'+String(s).padStart(2,'0');
  t.className='hud-val hud-timer'+(gTime<=(gMode===3?5:15)?' warning':'');
}
function updLives(){
  document.getElementById('g-lives').textContent='❤️'.repeat(gLives)+'🖤'.repeat(Math.max(0,3-gLives));
}

function quitGame(){
  hrArretFermer(false);
  gRunning=false;setPause(false);hrFocus('#hr-jouer');hrCalmer('game-start');
  clearTimeout(gSuite);gSuite=null;clearInterval(gPatTic);
  if(gInterval)clearInterval(gInterval);
  document.getElementById('game-wrap').classList.remove('gameover');
  const gw=document.getElementById('game-wrap');
  gw.classList.remove('running');
  // Exit fullscreen if active
  if(gw.classList.contains('fullscreen')){toggleFS(gw);}
  if(window.innerWidth<=640){gw.style.cssText='';}
  document.getElementById('game-start').style.display='';
  document.getElementById('game-over').classList.remove('show');
  document.getElementById('game-hud').style.display='none';
  document.getElementById('g-instruction').style.display='none';
  document.getElementById('game-zone').style.display='none';
  document.getElementById('g-patients').innerHTML='';
  document.getElementById('g-pouches').innerHTML='';
  document.getElementById('hr-title').textContent='HémoRush™';
  document.getElementById('hr-sub').textContent='Apprends les compatibilités sanguines en jouant — 5 modes disponibles';
}

function endGame(){
  hrArretFermer(false);
  clearTimeout(gSuite);gSuite=null;clearInterval(gPatTic);
  document.getElementById('game-wrap').classList.remove('running');
  document.getElementById('game-wrap').classList.add('gameover');
  document.getElementById('game-hud').style.display='none';
  document.getElementById('game-zone').style.display='none';
  document.getElementById('final-score').textContent=gScore.toLocaleString();
  document.getElementById('final-patients').textContent=gMode===3?gQuizCorrect+'/'+Math.min(gQuizIdx+1,gQuiz.length):gSaved;
  document.getElementById('final-combo').textContent=gMaxCombo;
  let msg='',icon='🏆';
  if(gMode===3){
    msg=gQuizCorrect>=8?'🌟 Expert en transfusion !':gQuizCorrect>=5?'💪 Bonnes connaissances !':'🎓 Continue à apprendre !';
  } else if(gMode===2){
    msg=gLives>0?'🌟 Incroyable ! Tu as survécu !':'💀 Game Over ! '+gSaved+' patients sauvés.';icon=gLives>0?'🏆':'💀';
  } else if(gMode===4){
    msg='🌊 Vague '+gWave+' atteinte ! Impressionnant !';
  } else {
    msg=gSaved>=8?'🌟 Héros de la transfusion !':gSaved>=4?'💪 Bien joué !':'🎓 Entraîne-toi encore !';
  }
  document.getElementById('go-title').textContent=(gMode===2||gMode===4)&&gLives<=0?'Game Over !':gMode===3?'Quiz terminé !':'Temps écoulé !';
  document.getElementById('go-icon').textContent=icon;
  document.getElementById('final-msg').textContent=msg;
  const facts=['O- est le donneur universel de globules rouges — essentiel en urgence quand le groupe du patient est inconnu.',
    'Les plaquettes ne se conservent que 7 jours — les dons r\u00e9guliers sont indispensables.',
    'En Suisse, seuls 2% des donneurs sont AB-. Chaque don AB- est pr\u00e9cieux.',
    'Ton corps reconstitue le volume de sang donn\u00e9 (450ml) en 24-48h. Les globules rouges, en 4-6 semaines.',
    'Un don est séparé en globules rouges, plaquettes et plasma : il peut aider jusqu\'à trois personnes.',
    'Une personne vivant avec une dr\u00e9panocytose peut recevoir de 50 à 100 poches de sang par an. Chaque poche vient d’un don.',
    '53% des Suisses jouent aux jeux vid\u00e9o. Les HUG utilisent cet univers pour recruter les 18-30 ans.',
    'Il faut environ 700 dons de sang par jour en Suisse. Chaque don compte !',
    'Comme disent les HUG : chaque don, c\'est un bonus de vie offert. \ud83c\udfae'];
  document.getElementById('final-facts').textContent='💡 '+facts[Math.floor(Math.random()*facts.length)];
  document.getElementById('game-over').classList.add('show');
  hrFocus('#game-over .btn-gold');hrCalmer('game-over');
}

function spawnRound(){
  if(gMode===3){spawnQuiz();return;}
  const pEl=document.getElementById('g-patients'),bEl=document.getElementById('g-pouches');
  pEl.innerHTML='';bEl.innerHTML='';gSelPat=null;
  gRoundCount++;

  // Round transition banner
  const wrap=document.getElementById('game-wrap');
  const banner=document.createElement('div');banner.className='round-banner';
  const msgs=['🩸 Nouveaux patients !','💪 C\'est parti !','🔥 Série suivante !','⚡ Go go go !','🎯 À toi de jouer !','✨ Nouvelle vague !'];
  const tightMsgs=['🎯 Série tendue !','⚠️ Zéro marge !','🔥 Sans filet !'];
  banner.textContent=gRoundCount<=1?'🩸 C\'est parti !':msgs[Math.floor(Math.random()*msgs.length)];
  wrap.appendChild(banner);
  wrap.classList.remove('round-glow');void wrap.offsetWidth;wrap.classList.add('round-glow');
  setTimeout(()=>banner.remove(),1000);

  const instrEl=document.getElementById('g-instruction');
  instrEl.style.display='block';
  if(gMode===1){
    instrEl.innerHTML='👆 Touche un <strong>patient</strong>, puis donne-lui la <strong>poche</strong> compatible';
  } else {
    instrEl.innerHTML='👆 <strong>Patient</strong> d\'abord → puis <strong>poche</strong> compatible &nbsp;<span>'+(gMode===2?'⚠️ Mauvaise poche = 1 vie perdue':gMode===4?'⚠️ Mauvaise poche = 3 secondes perdues':'⚠️ Mauvaise poche = 5 secondes perdues')+'</span>';
  }

  // Number of patients scales with wave in mode 4
  // Le nombre de patients monte avec les séries (Rush, Survie) ; en Apprentissage, un troisième patient arrive après huit patients soignés
  const nP=gMode===4?Math.min(2+gWave,5):gMode===1?(gSaved>=8?3:2):gMode===0?Math.min(3+Math.floor(gRoundCount/2),5):Math.min(3+Math.floor((gRoundCount-1)/2),5);
  const usedGroups=[];
  for(let i=0;i<nP;i++){
    const g=GROUPS[Math.floor(Math.random()*GROUPS.length)];usedGroups.push(g);
    const p=PATIENTS_DATA[Math.floor(Math.random()*PATIENTS_DATA.length)];
    const urg=gMode===4?Math.random()<(0.2+gWave*0.1):Math.random()<.25;
    const el=document.createElement('div');el.className='pat'+(urg?' urgent':'');el.dataset.need=g;
    el.onclick=()=>selectPat(el);

    // Find which groups can donate to this patient
    const donors=GROUPS.filter(d=>COMPAT[d]&&COMPAT[d].includes(g));
    const donorStr=donors.join(', ');

    el.innerHTML=(urg?'<div class="pat-urg">🚨 URGENT</div>':'')+
      '<div class="pat-emoji">'+p.emoji+'</div><div class="pat-need" style="color:var(--'+(urg?'orange':'blue')+')">'+g+'</div><div class="pat-lbl">'+p.lbl+'</div>'+
      (gMode===1?'<div class="pat-hint">Accepte : '+donorStr+'</div>':'')+(hrAttente(urg)?'<div class="pat-barre" aria-hidden="true"><i></i></div>':'');
    if(hrAttente(urg)){el.dataset.total=hrAttente(urg)*1000;el.dataset.reste=el.dataset.total;}
    el.classList.add('card-pop');el.style.animationDelay=(i*0.08)+'s';
    pEl.appendChild(el);
  }

  // Pouches: guarantee at least 1 correct per patient + distractors
  // Decide round type: tight (exact match, no extras) vs normal (with distractors)
  // Tight rounds become more frequent as game progresses
  const tightChance=gMode===1?0:gMode===4?Math.min(0.3+gWave*0.1,0.7):Math.min(0.15+gRoundCount*0.05,0.55);
  const isTight=Math.random()<tightChance;

  const pouchGroups=[];
  if(isTight){
    // TIGHT ROUND: exactly 1 correct pouch per patient, no extras
    // Pick specific donors (not universal) to create real tension
    usedGroups.forEach(need=>{
      const donors=GROUPS.filter(d=>COMPAT[d]&&COMPAT[d].includes(need));
      // Prefer exact-match or narrow donors over O- (universal)
      const narrow=donors.filter(d=>d===need||COMPAT[d].length<=3);
      pouchGroups.push((narrow.length?narrow:donors)[Math.floor(Math.random()*(narrow.length||donors.length))]);
    });
    // Maybe add 1 trap pouch that doesn't help anyone remaining
    if(usedGroups.length>=3&&Math.random()<0.5){
      const traps=GROUPS.filter(g=>{
        const canHelp=usedGroups.some(need=>COMPAT[g]&&COMPAT[g].includes(need));
        return !canHelp;
      });
      if(traps.length)pouchGroups.push(traps[Math.floor(Math.random()*traps.length)]);
    }
  } else {
    // NORMAL ROUND: guaranteed solution + distractors
    // Hors Apprentissage, la poche O- (donneur universel) devient rare : elle résoudrait presque toutes les séries
    const rareO=gMode!==1;
    usedGroups.forEach(need=>{
      let donors=GROUPS.filter(d=>COMPAT[d]&&COMPAT[d].includes(need));
      if(rareO&&donors.length>1)donors=donors.filter(d=>d!=='O-');
      pouchGroups.push(donors[Math.floor(Math.random()*donors.length)]);
    });
    const target=gMode===1?nP+2:Math.max(6,nP+2);
    while(pouchGroups.length<target){
      let g=GROUPS[Math.floor(Math.random()*GROUPS.length)];
      if(rareO&&g==='O-'&&Math.random()<0.8)g=GROUPS[1+Math.floor(Math.random()*(GROUPS.length-1))];
      pouchGroups.push(g);
    }
  }
  pouchGroups.sort(()=>Math.random()-.5);

  // Show tight round warning
  if(isTight&&gMode!==1){
    const instrEl=document.getElementById('g-instruction');
    instrEl.innerHTML='🎯 <strong style="color:var(--red-soft)">Série tendue</strong> — pas de poche en trop, zéro erreur !';
    banner.textContent=tightMsgs[Math.floor(Math.random()*tightMsgs.length)];
    banner.style.color='var(--red-soft)';
    banner.style.textShadow='0 0 24px rgba(179,38,30,.5)';
  }

  pouchGroups.forEach((g,pi)=>{
    const el=document.createElement('div');el.className='pouch';el.dataset.type=g;
    el.onclick=()=>matchPouch(el);
    // Random expiry date (35-42 days from now)
    const expDays=35+Math.floor(Math.random()*8);
    const expDate=new Date(Date.now()+expDays*864e5);
    const expStr=String(expDate.getDate()).padStart(2,'0')+'/'+String(expDate.getMonth()+1).padStart(2,'0');
    el.innerHTML='<div class="pouch-type">'+g+'</div><div class="pouch-sub">Exp. '+expStr+'</div>';
    el.classList.add('card-pop');el.style.animationDelay=(0.15+pi*0.06)+'s';
    bEl.appendChild(el);
  });
}

function selectPat(el){
  if(!gRunning||el.classList.contains('matched'))return;
  // Deselect previous
  document.querySelectorAll('.pat').forEach(p=>p.classList.remove('selected'));
  el.classList.add('selected');
  gSelPat=el;

  // Highlight compatible pouches — Apprentissage mode only
  const need=el.dataset.need;
  document.querySelectorAll('.pouch:not(.used)').forEach(p=>{
    p.classList.remove('compatible','incompatible');
    if(gMode===1&&gSaved<4){
      const canDonate=COMPAT[p.dataset.type]&&COMPAT[p.dataset.type].includes(need);
      p.classList.toggle('compatible',canDonate);
      p.classList.toggle('incompatible',!canDonate);
    }
  });

  // Update instruction — all modes
  document.getElementById('g-instruction').innerHTML='✅ Patient <strong>'+need+'</strong> — touche une poche <span style="color:var(--green)">compatible</span> !';

  // Vibrate on mobile
  if(navigator.vibrate)navigator.vibrate(30);
}

function checkStuck(){
  const pats=[...document.querySelectorAll('.pat:not(.matched)')];
  const pouches=[...document.querySelectorAll('.pouch:not(.used)')];
  if(pats.length===0||pouches.length===0)return false;
  // For each unmatched patient, check if ANY unused pouch can serve them
  for(const pat of pats){
    const need=pat.dataset.need;
    const canMatch=pouches.some(p=>COMPAT[p.dataset.type]&&COMPAT[p.dataset.type].includes(need));
    if(!canMatch)return true; // This patient is stuck
  }
  return false;
}

const hrImpasseTxt='Aucune poche restante ne convient aux patients qui attendent. Une nouvelle série arrive.';
const hrImpasseConseil='Garde les poches O- pour les patients qui acceptent peu de groupes.';
function handleStuck(){
  gSelPat=null;
  document.querySelectorAll('.pouch').forEach(p=>p.classList.remove('compatible','incompatible'));
  const remaining=document.querySelectorAll('.pat:not(.matched)').length;

  if(gMode===2){
    // Survie: lose a life
    gLives--;updLives();
    const m='💀 Impasse ! '+remaining+' patient'+(remaining>1?'s':'')+' sans poche compatible — 1 vie perdue';
    showGFB('ko',m);
    if(gLives<=0){hrPartiePerdue(m);return;}
    hrArret({titre:'💀 Impasse',lignes:[m,hrImpasseTxt],conseil:hrImpasseConseil});
    hrSuite(spawnRound,1200);
  } else if(gMode===1){
    // Apprentissage: gentle skip
    showGFB('ko','🔄 Impasse ! Plus de poche compatible pour '+(remaining>1?remaining+' patients':'le patient restant')+' — nouvelle série…');
    hrArret({titre:'💀 Impasse',lignes:[hrImpasseTxt],conseil:hrImpasseConseil});
    hrSuite(spawnRound,1500);
  } else {
    // Rush / Vagues: combo reset + skip
    gCombo=1;
    showGFB('ko','💀 Impasse ! Plus de poche compatible — série suivante');
    hrArret({titre:'💀 Impasse',lignes:[hrImpasseTxt],conseil:hrImpasseConseil});
    document.getElementById('g-instruction').innerHTML='⚠️ <strong>Impasse</strong> — nouvelle série…';
    if(gMode===4){
      gWave++;gTime=Math.max(15,30-gWave*2);updTimer();
      if(document.getElementById('g-wave'))document.getElementById('g-wave').textContent=gWave;
    }
    hrSuite(spawnRound,1200);
  }
  if(navigator.vibrate)navigator.vibrate([100,50,100]);
}

function matchPouch(el){
  if(!gRunning||!gSelPat||el.classList.contains('used'))return;
  const pouchType=el.dataset.type,need=gSelPat.dataset.need;

  if(COMPAT[pouchType]&&COMPAT[pouchType].includes(need)){
    // SUCCESS!
    const basePoints=100;
    const urgBonus=gSelPat.classList.contains('urgent')?2:1;
    const pts=basePoints*gCombo*urgBonus;
    gScore+=pts;gSaved++;gCombo=Math.min(gCombo+1,10);gMaxCombo=Math.max(gMaxCombo,gCombo);

    gSelPat.classList.add('matched');el.classList.add('used');
    spawnScorePopup(el,'+'+pts);
    spawnParticles(el,true);

    const tip=pouchType==='O-'?' O- = donneur universel !':pouchType===need?' Match parfait !':' Compatible via la règle ABO/Rh';
    showGFB('ok','✅ +'+pts+' pts !  '+pouchType+' → '+need+'.'+tip);
    if(gMode===1&&gSaved===4)showGFB('ok','🎓 Bravo. Les aides ✓ et ✗ s’arrêtent, les autres modes sont ouverts');

    if(navigator.vibrate)navigator.vibrate([50,30,50]);

    gSelPat=null;
    // Clear highlights
    document.querySelectorAll('.pouch').forEach(p=>{p.classList.remove('compatible','incompatible');});
    // Reset instruction
    if(gMode===1){
      document.getElementById('g-instruction').innerHTML='👆 Touche un <strong>patient</strong>, puis donne-lui la <strong>poche</strong> compatible';
    } else {
      document.getElementById('g-instruction').innerHTML='👆 <strong>Patient</strong> d\'abord → puis <strong>poche</strong> compatible';
    }

    // Check if all patients matched
    if(document.querySelectorAll('.pat:not(.matched)').length===0){
      // Wave mode: increment wave and reset timer on early completion
      if(gMode===4){
        gWave++;gTime=Math.max(15,30-gWave*2);updTimer();
        if(document.getElementById('g-wave'))document.getElementById('g-wave').textContent=gWave;
      }
      hrSuite(spawnRound,gMode===1?1200:700);
    } else if(checkStuck()){
      hrSuite(handleStuck,800);
    }
  } else {
    // FAIL
    gCombo=1;
    const pen=gMode===0?5:gMode===4?3:0;
    if(pen){gTime=Math.max(0,gTime-pen);updTimer();}
    spawnParticles(el,false);
    spawnScorePopup(el,pen?'−'+pen+' s':'✗');

    const tip=need.includes('-')&&pouchType.includes('+')?' Rappel : Rh- ne reçoit que du Rh- !':' '+pouchType+' peut donner à : '+COMPAT[pouchType].join(', ');
    showGFB('ko','❌ '+pouchType+' ≠ '+need+'.'+tip);
    if(gMode===2){
      gLives--;updLives();
      if(gLives<=0){updHUD();hrPartiePerdue('❌ '+pouchType+' ≠ '+need+'.'+tip);return;}
      hrArret({titre:'❌ Mauvaise poche',lignes:['❌ '+pouchType+' ≠ '+need+'.'+tip,'Tu perds une vie.'],conseil:'Vérifie la lettre et le signe du groupe avant de toucher une poche.'});
    }
    document.getElementById('g-instruction').innerHTML='⚠️ Mauvaise poche ! <strong>'+need+'</strong> attend toujours — essaie une autre poche';

    if(navigator.vibrate)navigator.vibrate(200);
  }
  updHUD();
}

function spawnScorePopup(el,text){
  const wrap=document.getElementById('game-wrap');
  const r=el.getBoundingClientRect(),wr=wrap.getBoundingClientRect();
  const popup=document.createElement('div');
  popup.className='score-popup';
  popup.style.left=(r.left-wr.left+r.width/2)+'px';
  popup.style.top=(r.top-wr.top)+'px';
  popup.style.color=text.includes('+')?'var(--green)':'var(--red-soft)';
  popup.textContent=text;
  wrap.appendChild(popup);
  setTimeout(()=>popup.remove(),800);
}
