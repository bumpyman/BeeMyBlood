updateBreadcrumb('settings');
// refonte-multipage : page reservee, meme garde qu'impact.html au chargement.
try{
  if(window.BeeAcces && !window.BeeAcces.deverrouille()){
    window.BeeAcces.exiger(function(){});
  }
}catch(e){}

// Settings toggle switches
function switchToggle(el){
  var on=(el.dataset.on==='1');
  el.dataset.on=on?'0':'1';
  var knob=el.children[0];
  if(on){
    el.style.background='rgba(255,255,255,.15)';
    knob.style.background='var(--toggle-knob-off)';
    knob.style.right='auto';
    knob.style.left='2px';
  }else{
    el.style.background='var(--green)';
    knob.style.background='var(--white)';
    knob.style.left='auto';
    knob.style.right='2px';
  }
  try{
    var row=el.parentElement;
    var nameEl=row.querySelector('div[style*="font-weight"]');
    var name=nameEl?nameEl.textContent:'';
    showToast(name+' '+(on?'désactivé':'activé'));
  }catch(e){}
}
