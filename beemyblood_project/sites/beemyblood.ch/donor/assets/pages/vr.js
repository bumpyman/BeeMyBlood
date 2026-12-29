updateBreadcrumb('vr');
// refonte-multipage : page reservee, meme garde qu'impact.html au chargement.
try{
  if(window.BeeAcces && !window.BeeAcces.deverrouille()){
    window.BeeAcces.exiger(function(){});
  }
}catch(e){}

// ===== VR =====
function selVR(el){document.querySelectorAll('.vr-env').forEach(e=>e.classList.remove('sel'));el.classList.add('sel');}

// ===== BREATHING EXERCISE =====
let breathRunning=false;
function startBreathing(){
  if(breathRunning)return;breathRunning=true;
  const circle=document.getElementById('breath-circle');
  const label=document.getElementById('breath-label');
  let phase=0;
  function breathCycle(){
    if(phase>=3){breathRunning=false;circle.textContent='Clique ici';circle.style.transform='scale(1)';circle.style.borderColor='rgba(15,149,241,.3)';label.textContent='4s inspirer · 4s retenir · 6s expirer';return;}
    // Inhale 4s
    circle.textContent='Inspire...';circle.style.transform='scale(1.4)';circle.style.borderColor='rgba(15,149,241,.6)';label.textContent='Inspire lentement par le nez...';
    setTimeout(()=>{
      // Hold 4s
      circle.textContent='Retiens...';circle.style.borderColor='rgba(242,169,59,.6)';label.textContent='Retiens doucement...';
      setTimeout(()=>{
        // Exhale 6s
        circle.textContent='Expire...';circle.style.transform='scale(1)';circle.style.transition='all 6s ease-in-out';circle.style.borderColor='rgba(15,149,241,.6)';label.textContent='Expire lentement par la bouche...';
        setTimeout(()=>{circle.style.transition='all 4s ease-in-out';phase++;breathCycle();},6000);
      },4000);
    },4000);
  }
  breathCycle();
}
