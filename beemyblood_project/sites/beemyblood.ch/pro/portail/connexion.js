/* Connexion et onglets. */
// ========================= LOGIN =========================
function doLogin(){
  // accès géré par acces.js (invitation + courriel + NDA) : cet ancien écran n'ouvre plus rien
  const el=document.getElementById('loginError');
  el.style.display='flex';
  document.getElementById('loginErrorText').textContent='Identifiants incorrects. Vérifiez votre e-mail et mot de passe.';
}
function doLogout(){
  document.getElementById('mainApp').style.display='none';
  document.getElementById('loginPage').style.display='flex';
  document.getElementById('loginEmail').value='';
  document.getElementById('loginPassword').value='';
  document.getElementById('loginError').style.display='none';
}

// ========================= TABS =========================
function switchTab(tab){
  currentTab=tab;
  var tb=document.getElementById('tabBar'); if(tb) tb.classList.remove('open');
  var cur=document.querySelector('.tab[data-tab="'+tab+'"]'), lbl=document.getElementById('tabMenuCurrent'); if(cur&&lbl) lbl.textContent=cur.getAttribute('data-nom')||cur.textContent.trim(); // nom français mémorisé, traduit ensuite par le moteur
  document.querySelectorAll('.tab').forEach(t=>{t.classList.toggle('active',t.dataset.tab===tab);if(t.dataset.tab===tab)t.setAttribute('aria-current','page');else t.removeAttribute('aria-current');});
  ['dashboard','carto','twin','match','route','collectes','equity','botpro','protocoles','stocks','campagnes'].forEach(p=>{
    var el=document.getElementById('panel-'+p);
    if(el) el.classList.toggle('hidden',p!==tab);
  });
  if(tab==='carto') initMap();
  if(tab==='twin') initTwinMap();
  if(tab==='collectes') renderPlanTable();
  if(tab==='equity') renderEquity();
  if(tab==='stocks') renderStocks();
  if(tab==='campagnes') renderCampagnes();
  if(tab==='route') renderRoute();
  // Region bar only on relevant tabs
  var rbar=document.querySelector('.region-bar');
  if(rbar) rbar.style.display=['dashboard','carto','twin','collectes','equity','stocks','campagnes','match','route'].includes(tab)?'':'none';
}
