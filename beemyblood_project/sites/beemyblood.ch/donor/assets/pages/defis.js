updateBreadcrumb('communaute');
// refonte-multipage : page reservee, meme garde qu'impact.html au chargement.
try{
  if(window.BeeAcces && !window.BeeAcces.deverrouille()){
    window.BeeAcces.exiger(function(){});
  }
}catch(e){}

setTimeout(function(){
  openAcc('comm-impact-acc');openAcc('comm-events-acc');
},100);
document.querySelectorAll('#v-communaute [data-counter]').forEach(function(el){
  animateCounter(el,parseInt(el.dataset.counter),'',1500);
});

function filterSquad(el,cat){
  document.querySelectorAll('.squad-filter').forEach(function(f){f.style.background='var(--dark-surface)';f.style.color='var(--text-dim)';f.style.border='1px solid var(--dark-border)';});
  el.style.background='var(--gold)';el.style.color='var(--dark)';el.style.border='1px solid var(--gold)';
  // Demo: just show a toast for now
  var labels={'all':'Toutes les escouades','quartier':'Quartiers','sport':'Clubs sportifs','campus':'Campus','asso':'Associations','pro':'Pro & labo','amis':'Groupes d\'amis'};
  if(cat!=='all'){var t=document.createElement('div');t.textContent='🔍 Filtre : '+labels[cat];t.style.cssText='position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:var(--gold);color:var(--dark);padding:8px 16px;border-radius:20px;font-size:13px;font-weight:600;z-index:9999;animation:slideUp .3s ease';document.body.appendChild(t);setTimeout(function(){t.remove()},1500);}
}
