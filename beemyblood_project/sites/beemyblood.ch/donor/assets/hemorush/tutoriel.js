/* Tutoriel du jeu. */
// ===== HEMORUSH TUTORIAL =====
let hrTutoStep=0;
function showHrTuto(){
  hrTutoStep=0;updateHrTuto();
  const m=document.getElementById('hr-tuto-modal');
  if(m){m.style.display='';m.classList.add('show');}
}
function closeHrTuto(){
  const m=document.getElementById('hr-tuto-modal');
  if(m)m.classList.remove('show');
}
function nextHrTuto(){
  hrTutoStep++;
  if(hrTutoStep>=5){closeHrTuto();return;}
  updateHrTuto();
}
function prevHrTuto(){
  if(hrTutoStep>0)hrTutoStep--;
  updateHrTuto();
}
function updateHrTuto(){
  const maxStep=4;
  for(let i=0;i<=maxStep;i++){
    const el=document.getElementById('hr-tuto-step-'+i);
    if(el)el.classList.toggle('active',i===hrTutoStep);
  }
  const dotsEl=document.getElementById('hr-tuto-dots');
  if(dotsEl){
    let html='';
    for(let i=0;i<=maxStep;i++){html+='<div class="modal-dot'+(i===hrTutoStep?' active':'')+'"></div>';}
    dotsEl.innerHTML=html;
  }
  const ctr=document.getElementById('hr-tuto-counter');
  if(ctr)ctr.textContent=(hrTutoStep+1)+' / '+(maxStep+1);
  const skip=document.getElementById('hr-tuto-skip');
  const next=document.getElementById('hr-tuto-next');
  const prev=document.getElementById('hr-tuto-prev');
  if(skip)skip.style.display=hrTutoStep>=maxStep?'none':'';
  if(next)next.textContent=hrTutoStep>=maxStep?'C\'est parti ! 🎮':'Suivant →';
  if(prev)prev.style.display=hrTutoStep<=0?'none':'';
}
// Auto-show once per compte, après le portail d'accès et seulement si l'onboarding
// général n'est pas déjà en train de s'afficher (évite d'empiler deux modals).
// Note : acces.js ne SUPPRIME #gate-overlay que pour un compte connecté et autorisé ;
// pour un visiteur non connecté (mode public), il se contente de le masquer
// (display:none + data-bmba-masque="1") sans le retirer du DOM. On doit donc
// considérer le portail comme "passé" dans les deux cas, sinon rien ne se
// déclenche jamais pour les visiteurs non connectés.
function hrGatePassed(){
  const gate=document.getElementById('gate-overlay');
  if(!gate)return true;
  if(gate.getAttribute('data-bmba-masque')==='1')return true;
  if(getComputedStyle(gate).display==='none')return true;
  return false;
}

function hrEssai(btn,ok,msg){
  const fb=document.getElementById('hr-essai-fb');
  btn.style.borderColor=ok?'var(--blue)':'var(--red-soft)';
  if(fb){fb.textContent=(ok?'✅ ':'❌ ')+msg;fb.style.color=ok?'var(--blue)':'var(--red-soft)';}
}
