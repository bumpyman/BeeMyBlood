/* Tout ce qui s’exécute à l’ouverture, dans l’ordre. */
document.getElementById('loginPassword').addEventListener('keypress',e=>{if(e.key==='Enter')doLogin()});
document.getElementById('loginEmail').addEventListener('keypress',e=>{if(e.key==='Enter')doLogin()});
// lexique.js (différé) souligne la page avant que le moteur ait choisi la langue : on la devine ici comme lui (adresse, choix mémorisé, navigateur)
(function(){ var L=['fr','en','de','it','rm'], l=(location.search.match(/[?&]lang=([a-z]{2})/)||[])[1];
  if(L.indexOf(l)<0){ l=null; try{ l=localStorage.getItem('bmb_lang'); }catch(e){} }
  if(L.indexOf(l)<0){ l='fr'; var n=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'fr']; for(var i=0;i<n.length;i++){ var c=String(n[i]).slice(0,2).toLowerCase(); if(L.indexOf(c)>-1){ l=c; break; } } }
  proLexique(l); })();
window.addEventListener('bmb-lang',function(ev){
  var l=ev.detail||'fr'; proLexique(l);
  try{ updateDatetime(); renderKPIs(); renderEquity(); renderCampagnes(); }catch(e){} // nombres au format de la langue choisie
  if(typeof map!=='undefined'&&map){ map.closePopup(); updateMapLayer(); }
  filterCollectes();
  document.querySelectorAll('#planBody td[data-date]').forEach(function(td){ td.textContent=proDate(td.getAttribute('data-date'),{weekday:'short',day:'numeric',month:'short'}); });
  var sel=document.getElementById('simSite'); if(sel){ var v=sel.value; populateSimSites(); sel.value=v; }
  if(proModale&&document.querySelector('#modalContainer .modal-overlay[data-pro-modale]')){ if(proModale.f==='fiche') openCollecteDetail(proModale.id); else if(proModale.f==='rapport') generateCollecteReport(proModale.id); }
});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){var w=document.getElementById('mapWrap');if(w&&w.classList.contains('fullscreen'))toggleMapFS();}});
document.addEventListener('fullscreenchange',function(){if(!document.fullscreenElement){var w=document.getElementById('mapWrap');if(w&&w.classList.contains('fullscreen')){w.classList.remove('fullscreen');document.body.classList.remove('map-fullscreen');document.body.style.overflow='';w.querySelector('.map-fs-btn').textContent='⛶';setTimeout(function(){if(map)map.invalidateSize();},100);}}});
fetch('../api/condense-prescriptions.json').then(function(r){if(!r.ok)throw new Error('condensé');return r.json();})
  .then(function(c){proCondense=c;proRendreReperes();}).catch(function(){});
if(window.bmbI18n&&bmbI18n.surChangement) bmbI18n.surChangement(proRendreReperes);

// Init
renderAll();
updateDatetime();
setInterval(updateDatetime,60000);

// Dashboard accordion: mobile = all folded
(function(){
  if(window.innerWidth<=768){
    document.querySelectorAll('#panel-dashboard .pro-acc.open').forEach(function(a){a.classList.remove('open');});
  }
})();

// Dynamic date init
(function(){var d=new Date();d.setDate(d.getDate()+3);var iso=d.toISOString().split('T')[0];
var el1=document.getElementById('simDate');if(el1)el1.value=iso;
var el2=document.getElementById('routeDate');if(el2)el2.value=iso;})();
document.addEventListener("keydown",function(e){if(e.key==="F11"){e.preventDefault();if(document.fullscreenElement){document.exitFullscreen().catch(function(){});}else{document.documentElement.requestFullscreen().catch(function(){});}}});
