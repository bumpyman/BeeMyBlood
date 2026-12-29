/* Quiz, messages et effets. */
// ===== QUIZ MODE =====
function spawnQuiz(){
  if(gQuizIdx>=gQuiz.length){gRunning=false;endGame();return;}
  const q=gQuiz[gQuizIdx];
  gTime=15;gQuizFige=false;updTimer();
  const pEl=document.getElementById('g-patients'),bEl=document.getElementById('g-pouches');
  pEl.innerHTML='';bEl.innerHTML='';
  document.getElementById('g-instruction').innerHTML='🧠 Question '+(gQuizIdx+1)+'/'+gQuiz.length;

  pEl.innerHTML='<div class="quiz-q">'+q.q+'</div>';
  const optWrap=document.createElement('div');optWrap.className='quiz-opts';
  q.opts.forEach((opt,i)=>{
    const btn=document.createElement('div');btn.className='quiz-opt';btn.textContent=opt;
    btn.onclick=()=>answerQuiz(i,btn);
    optWrap.appendChild(btn);
  });
  bEl.appendChild(optWrap);
  if(q.src){const so=document.createElement('div');so.className='quiz-src';so.textContent='Source: Transfusion CRS Suisse, page «Groupes sanguins»';bEl.appendChild(so);}
}
function answerQuiz(idx,btn){
  if(!gRunning||gQuizFige)return;
  gQuizFige=true;
  const q=gQuiz[gQuizIdx];
  document.querySelectorAll('.quiz-opt').forEach(o=>o.style.pointerEvents='none');
  if(idx===q.answer){
    btn.classList.add('correct');gScore+=150*gCombo;gCombo=Math.min(gCombo+1,10);gMaxCombo=Math.max(gMaxCombo,gCombo);gQuizCorrect++;
    showGFB('ok','✅ Correct ! +'+150*(gCombo-1)+' pts');
  } else {
    if(btn)btn.classList.add('wrong');
    document.querySelectorAll('.quiz-opt')[q.answer].classList.add('correct');
    gCombo=1;
    showGFB('ko',idx<0?'⏱️ Temps écoulé. La bonne réponse était '+q.opts[q.answer]:'❌ La bonne réponse était : '+q.opts[q.answer]);
  }
  gQuizIdx++;updHUD();
  if(idx===q.answer){ setTimeout(()=>{if(gRunning)spawnQuiz();},1500); return; }
  const su=document.createElement('div');su.className='quiz-suite';
  const sp=document.createElement('p');sp.textContent=idx<0?'⏱️ Temps écoulé. La bonne réponse était '+q.opts[q.answer]:'❌ La bonne réponse était : '+q.opts[q.answer];su.appendChild(sp);
  const sb=document.createElement('button');sb.type='button';sb.className='btn btn-gold';sb.textContent=gQuizIdx>=gQuiz.length?'Voir mon score':'Question suivante';
  sb.onclick=function(){if(gRunning)spawnQuiz();};su.appendChild(sb);
  const zq=document.getElementById('g-pouches'),src=zq.querySelector('.quiz-src');zq.insertBefore(su,src);
  setTimeout(function(){sb.focus();},60);
}

function showGFB(type,msg){
  const fb=document.getElementById('g-fb');fb.className='game-fb '+type;fb.innerHTML=msg;
  clearTimeout(fb._t);fb._t=setTimeout(()=>fb.className='game-fb',3500);
}
function spawnParticles(el,ok){
  const cont=document.getElementById('particles');if(!cont)return;
  const r=el.getBoundingClientRect(),wr=document.getElementById('game-wrap').getBoundingClientRect();
  const cx=r.left-wr.left+r.width/2,cy=r.top-wr.top+r.height/2;
  for(let i=0;i<12;i++){
    const p=document.createElement('div');p.className='particle';
    p.style.left=cx+'px';p.style.top=cy+'px';
    p.style.background=ok?(['var(--gold)','var(--green)','var(--gold-glow)'][i%3]):(['var(--red)','var(--red-soft)','var(--orange)'][i%3]);
    const angle=Math.random()*Math.PI*2,dist=40+Math.random()*60;
    p.style.setProperty('--tx',Math.cos(angle)*dist+'px');
    p.style.setProperty('--ty',Math.sin(angle)*dist+'px');
    cont.appendChild(p);setTimeout(()=>p.remove(),1000);
  }
}
// Compat table
const groups=['O-','O+','A-','A+','B-','B+','AB-','AB+'];
const tbody=document.getElementById('compat-table');
