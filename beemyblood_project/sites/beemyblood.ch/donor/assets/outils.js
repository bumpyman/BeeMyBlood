/* Petits outils communs : message bref, échappement, langue des nombres, compteurs. */
function showToast(msg){
  let t=document.getElementById('settings-toast');
  if(!t){t=document.createElement('div');t.id='settings-toast';t.style.cssText='position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:var(--gold);color:var(--dark);padding:8px 20px;border-radius:20px;font-size:14px;font-weight:600;z-index:9999;opacity:0;transition:opacity .3s;pointer-events:none';document.body.appendChild(t);}
  t.textContent=msg;t.style.opacity='1';
  clearTimeout(t._to);t._to=setTimeout(()=>t.style.opacity='0',2000);
}

// Format des nombres et des dates selon la langue choisie (moteur i18n/i18n.js) ; français de Suisse par défaut
function bmbLoc(){ return window.bmbLocale||'fr-CH'; }
var _bmbCompteurs=[];
function animateCounter(el,target,suffix='',duration=2000){
  if(el){ el._bmbFin=target; el._bmbSuffixe=suffix; if(_bmbCompteurs.indexOf(el)<0) _bmbCompteurs.push(el); }
  const start=performance.now();const isFloat=String(target).includes('.');
  function tick(now){
    const p=Math.min((now-start)/duration,1);
    const eased=1-Math.pow(1-p,3);
    const val=isFloat?(eased*target).toFixed(0):Math.floor(eased*target);
    el.textContent=Number(val).toLocaleString(bmbLoc())+suffix;
    if(p<1)requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function delay(ms){return new Promise(r=>setTimeout(r,ms));}
function bmbEsc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); }


// ===== Accès : attendre acces.js (chargé en différé) avant d'interroger BeeAcces =====
function bmbQuandAcces(fn){ (function attendre(n){ if(window.BeeAcces) fn(window.BeeAcces); else if(n>0) setTimeout(function(){ attendre(n-1); },200); })(40); }


// ===== Mode démonstration =====
// Par défaut, l'espace n'affiche que les données de la personne et les données officielles du jour.
// Les blocs fictifs (persona Amine, flux simulé, défis, messages en direct) portent data-demo et
// n'apparaissent que si la personne active le mode démonstration (Paramètres, ou bouton de « Mon profil »).
function bmbDemo(){ return document.documentElement.classList.contains('bmb-demo'); }
