updateBreadcrumb('questionnaire');
// ===== QUESTIONNAIRE HUG =====

// ===== QUESTIONNAIRE HUG — 3-STEP FLOW =====
document.getElementById('qhug-read-cb')?.addEventListener('change',function(){
  var btn=document.getElementById('qhug-step1-next');
  if(btn){btn.disabled=!this.checked;btn.style.opacity=this.checked?'1':'.5';btn.style.pointerEvents=this.checked?'auto':'none';} // désactivé pour le clavier aussi, et annoncé comme tel
});
document.querySelectorAll('.qhug-consent-cb').forEach(function(cb){
  cb.addEventListener('change',function(){
    var all=document.querySelectorAll('.qhug-consent-cb');
    var ok=Array.from(all).every(function(c){return c.checked;});
    var btn=document.getElementById('qhug-step2-next');
    if(btn){btn.disabled=!ok;btn.style.opacity=ok?'1':'.5';btn.style.pointerEvents=ok?'auto':'none';}
  });
});
function qhugGoStep(n){
  ['qhug-step1','qhug-step2','qhug-step3'].forEach(function(id,i){
    var el=document.getElementById(id);
    if(el){el.style.display=(i+1===n)?'flex':'none';}
  });
  // le bouton qui vient d'être activé disparaît : le focus passe au titre de l'étape, que les lecteurs d'écran annoncent
  var titre=document.getElementById('qhug-t'+n); if(titre)titre.focus({preventScroll:true});
  // Scroll to top of card
  var card=document.querySelector('#quest-hug-acc .card');
  if(card)card.scrollIntoView({behavior:'smooth',block:'start'});
}

// Les questions, leur libellé exact et la position des cases viennent de assets/questionnaire-hug.js
var QH=window.BeeQuestionnaireHUG, qhugItems=QH.QUESTIONS;
var QH_CHAMP='margin-top:3px;width:100%;padding:8px;background:var(--dark-card);border:1px solid var(--dark-border);border-radius:6px;color:var(--text);font-size:14px;box-sizing:border-box';
function qhEsc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); }
// Autre langue que le français : une phrase rappelle que le formulaire officiel et ses questions restent en français
window.addEventListener('bmb-lang',function(e){ var n=document.getElementById('qhug-langue-fr'); if(n) n.hidden=(e.detail==='fr'); });
function initQHUG(){
  var ct=document.getElementById('qhug-questions');
  if(!ct)return;
  ct.innerHTML=qhugItems.map(function(q){
    var intro=q.intro?'<div style="font-size:13px;font-weight:700;color:var(--text);padding:10px 8px 2px" data-no-i18n lang="fr">'+qhEsc(q.intro)+'</div>':'';
    var opts=q.options?'<div role="group" aria-labelledby="qh-n-'+q.n+' qh-q-'+q.n+'" style="display:flex;flex-direction:column;gap:6px;margin-top:8px">'+q.options.map(function(o,i){
      return '<label style="display:flex;gap:8px;align-items:flex-start;cursor:pointer;color:var(--text-dim)"><input type="checkbox" data-qo="'+q.n+'" data-i="'+i+'" onchange="qhCoche(this)" style="width:18px;height:18px;margin-top:1px;accent-color:var(--blue);flex:none"><span data-no-i18n lang="fr">'+qhEsc(o)+'</span></label>';
    }).join('')+'</div>':'';
    var champs=q.champs?'<div id="qh-champs-'+q.n+'" style="display:none;margin-top:4px">'+q.champs.map(function(c){
      var id='qh-t-'+q.n+'-'+c.id;
      return '<label for="'+id+'" style="display:block;font-size:12px;color:var(--text-muted);margin-top:6px" data-no-i18n lang="fr">'+qhEsc(c.l)+'</label><input id="'+id+'" data-qt="'+q.n+'.'+c.id+'" maxlength="90" autocomplete="off" style="'+QH_CHAMP+'">';
    }).join('')+'</div>':'';
    var boutons=['OUI','NON'].map(function(v){
      return '<button type="button" class="qh-yn" data-q="'+q.n+'" data-v="'+v+'" aria-pressed="false" onclick="selectQH(this)" style="min-width:48px;min-height:36px;padding:3px 10px;border-radius:4px;border:1px solid var(--dark-border);background:none;color:var(--text-dim);font-size:13px;cursor:pointer">'+(v==='OUI'?'Oui':'Non')+'</button>';
    }).join('');
    return intro+'<div data-qh="'+q.n+'" style="display:flex;flex-wrap:wrap;align-items:flex-start;gap:8px;padding:8px;background:var(--dark-surface);border-radius:6px;font-size:13px;line-height:1.5"><span id="qh-n-'+q.n+'" style="font-weight:700;color:var(--gold);min-width:30px">'+q.n+'.</span><div style="flex:1 1 220px;min-width:0"><span id="qh-q-'+q.n+'" style="color:var(--text-dim)" data-no-i18n lang="fr">'+qhEsc(q.q)+'</span>'+(q.facultatif?' <span style="color:var(--text-muted)">(réponse facultative)</span>':'')+opts+champs+'</div><div role="group" aria-labelledby="qh-n-'+q.n+' qh-q-'+q.n+'" style="display:flex;gap:4px;flex-shrink:0;margin-left:auto">'+boutons+'</div></div>';
  }).join('');
}
function selectQH(el){
  var q=el.getAttribute('data-q'),v=el.getAttribute('data-v');
  document.querySelectorAll('.qh-yn[data-q="'+q+'"]').forEach(function(b){b.style.background='none';b.style.color='var(--text-dim)';b.style.borderColor='var(--dark-border)';b.setAttribute('aria-pressed','false');b.removeAttribute('data-selected');});
  el.style.background='var(--blue)'; // même couleur pour Oui et Non : la réponse n'est ni bonne ni mauvaise
  el.style.color='var(--dark)';
  el.style.borderColor='var(--blue)';
  el.setAttribute('aria-pressed','true');
  el.setAttribute('data-selected','1');
  var ch=document.getElementById('qh-champs-'+q);
  if(ch)ch.style.display=v==='OUI'?'block':'none';
  if(v==='NON')document.querySelectorAll('input[data-qo="'+q+'"]').forEach(function(c){c.checked=false;});
  qhugPerime();
}
// Cocher une option revient à répondre « oui » à la question
function qhCoche(cb){
  if(!cb.checked)return;
  var oui=document.querySelector('.qh-yn[data-q="'+cb.getAttribute('data-qo')+'"][data-v="OUI"]');
  if(oui&&oui.getAttribute('data-selected')!=='1')selectQH(oui);
}
function resetHUGForm(){
  document.querySelectorAll('#qhug-form input:not([type=checkbox]),#qhug-form select').forEach(function(i){i.value='';});
  document.querySelectorAll('#qhug-questions input[type=checkbox]').forEach(function(c){c.checked=false;});
  document.querySelectorAll('.qh-yn').forEach(function(b){b.style.background='none';b.style.color='var(--text-dim)';b.style.borderColor='var(--dark-border)';b.removeAttribute('data-selected');b.setAttribute('aria-pressed','false');});
  document.querySelectorAll('[id^="qh-champs-"]').forEach(function(s){s.style.display='none';});
  qhugPerime();
}
// Une réponse modifiée après l'aperçu : l'aperçu est retiré, pour que le formulaire imprimé corresponde toujours aux réponses
function qhugPerime(){ var z=document.getElementById('qhug-apercu'); if(z&&!z.hidden){ z.hidden=true; z.innerHTML=''; } }
document.getElementById('qhug-step3')?.addEventListener('input',qhugPerime);

// Rassemble et contrôle les réponses. Renvoie null si le questionnaire est incomplet.
function qhugDonnees(){
  var d={},g=function(k){var el=document.getElementById('qh-'+k);return el?String(el.value).trim():'';};
  ['nom','prenom','ddn','sexe','adresse','npa','localite','tel','email','poids','taille','prof','medecin'].forEach(function(k){d[k]=g(k);});
  d.nomNaissance=g('nomnaissance');d.telPrive=g('telprive');d.telProf=g('telprof');
  var requis=[['nom','nom'],['prenom','prénom'],['ddn','date de naissance'],['sexe','sexe'],['adresse','adresse'],['npa','NPA'],['localite','localité'],['tel','téléphone mobile'],['poids','poids'],['taille','taille']].filter(function(r){return !d[r[0]];});
  if(requis.length){alert('Il manque : '+requis.map(function(r){return r[1];}).join(', ')+'.');var prem=document.getElementById('qh-'+requis[0][0]);if(prem){prem.scrollIntoView({behavior:'smooth',block:'center'});prem.focus();}return null;}
  var cbs=document.querySelectorAll('.qhug-consent-cb'); var cbOk=cbs.length? [].every.call(cbs,function(c){return c.checked;}) : true;
  if(!cbOk){ alert('Merci de cocher les six déclarations de l’étape 2 (consentement) avant de préparer le formulaire.'); return null; }
  d.rep={};d.txt={};d.coche={};
  var manquantes=[],sansOption=[];
  qhugItems.forEach(function(q){
    var b=document.querySelector('.qh-yn[data-q="'+q.n+'"][data-selected="1"]');
    if(!b){ if(!q.facultatif)manquantes.push(q.n); return; }
    d.rep[q.n]=b.getAttribute('data-v');
    if(d.rep[q.n]!=='OUI')return;
    (q.champs||[]).forEach(function(c){var el=document.getElementById('qh-t-'+q.n+'-'+c.id);if(el&&el.value.trim())d.txt[q.n+'.'+c.id]=el.value.trim();});
    if(q.options){
      d.coche[q.n]=[].map.call(document.querySelectorAll('input[data-qo="'+q.n+'"]:checked'),function(c){return +c.getAttribute('data-i');});
      if(!d.coche[q.n].length)sansOption.push(q.n);
    }
  });
  var aller=function(n){var e=document.querySelector('[data-qh="'+n+'"]');if(e)e.scrollIntoView({behavior:'smooth',block:'center'});var b=document.querySelector('.qh-yn[data-q="'+n+'"]');if(b)b.focus({preventScroll:true});};
  if(manquantes.length){ alert('Il reste '+manquantes.length+' question'+(manquantes.length>1?'s':'')+' sans réponse ('+manquantes.slice(0,6).join(', ')+(manquantes.length>6?'…':'')+'). Le questionnaire doit être complet.'); aller(manquantes[0]); return null; }
  if(sansOption.length){ alert('Question '+sansOption[0]+' : coche la ou les situations qui te concernent.'); aller(sansOption[0]); return null; }
  return d;
}

// ----- Formulaire officiel : ses deux pages sont affichées telles quelles (pdf.js), les réponses sont posées par-dessus -----
var qhugLib=null,qhugFonds=null;
function qhugCharger(){
  if(qhugLib)return qhugLib;
  qhugLib=new Promise(function(ok,ko){
    var s=document.createElement('script');s.src='../assets/pdfjs/pdf.min.js';
    s.onload=function(){window.pdfjsLib.GlobalWorkerOptions.workerSrc='../assets/pdfjs/pdf.worker.min.js';ok(window.pdfjsLib);};
    s.onerror=function(){qhugLib=null;ko(new Error('pdf.js indisponible'));};
    document.head.appendChild(s);
  });
  return qhugLib;
}
function qhugPages(){ // images des pages officielles, préparées une seule fois
  if(qhugFonds)return qhugFonds;
  qhugFonds=qhugCharger().then(function(lib){return lib.getDocument({url:'../assets/'+QH.FICHIER,isEvalSupported:false}).promise;}).then(function(pdf){
    var nums=[];for(var i=1;i<=pdf.numPages;i++)nums.push(i);
    return Promise.all(nums.map(function(i){return pdf.getPage(i).then(function(page){
      var vp=page.getViewport({scale:2.5}),c=document.createElement('canvas');c.width=Math.round(vp.width);c.height=Math.round(vp.height);
      var ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);
      return page.render({canvasContext:ctx,viewport:vp}).promise.then(function(){return c.toDataURL('image/png');});
    });}));
  });
  qhugFonds.catch(function(){qhugFonds=null;});
  return qhugFonds;
}
function generateHUGPDF(){
  var d=qhugDonnees(); if(!d)return;
  var zone=document.getElementById('qhug-apercu');
  zone.hidden=false;
  zone.innerHTML='<div role="status" style="padding:14px;text-align:center;color:var(--text-dim);font-size:14px">Préparation du formulaire officiel…</div>';
  qhugPages().then(function(fonds){
    var traces=QH.calque(d);
    var actions='<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:10px 0"><button type="button" class="btn btn-gold" onclick="qhugImprimer()">🖨️ Imprimer ou enregistrer en PDF</button></div>';
    zone.innerHTML='<div style="padding:12px 14px;border:1px solid rgba(242,169,59,.3);border-radius:var(--radius-sm);background:rgba(242,169,59,.06);font-size:14px;line-height:1.6;color:var(--text)"><strong>Ton formulaire officiel est prêt.</strong> C’est le document du Centre de transfusion des HUG, avec tes réponses reportées dans les cases. Relis-le, imprime les deux pages, puis inscris la date et signe au centre.<div style="font-size:12px;color:var(--text-muted);margin-top:4px">Pour garder un fichier, choisis « Enregistrer au format PDF » dans la fenêtre d’impression.</div></div>'
      +actions
      +fonds.map(function(src,i){return '<div class="qh-page"><img src="'+src+'" alt="Formulaire officiel des HUG, page '+(i+1)+' sur '+fonds.length+', avec tes réponses">'+QH.svg(traces[i],i).replace('<svg ','<svg data-no-i18n ')+'</div>';}).join('')
      +actions;
    zone.querySelectorAll('svg').forEach(QH.ajuster);
    zone.scrollIntoView({behavior:'smooth',block:'start'});
    try{localStorage.setItem('bmb-questionnaire-pret','1');}catch(e){}
  }).catch(function(){
    zone.innerHTML='<div role="alert" style="padding:14px;border:1px solid var(--red-soft);border-radius:var(--radius-sm);font-size:14px;line-height:1.6">Le formulaire officiel n’a pas pu être affiché. Réessaie dans un instant, ou <a href="https://www.hug.ch/sites/interhug/files/structures/don_du_sang/cts-questionnairedondusangv01fev26.pdf" target="_blank" rel="noopener" aria-describedby="ext-link-notice" style="color:var(--gold)">télécharge le formulaire des HUG</a> pour le remplir à la main.</div>';
  });
}
// Impression : seules les deux pages du formulaire partent à l'imprimante, au format A4
function qhugImprimer(){
  var zone=document.getElementById('qhug-apercu'),imp=document.getElementById('qhug-impression');
  if(!imp){imp=document.createElement('div');imp.id='qhug-impression';document.body.appendChild(imp);}
  imp.innerHTML='';
  zone.querySelectorAll('.qh-page').forEach(function(p){imp.appendChild(p.cloneNode(true));});
  document.documentElement.classList.add('bmb-impression-q');
  setTimeout(function(){window.print();},80);
}
window.addEventListener('afterprint',function(){document.documentElement.classList.remove('bmb-impression-q');});
// Si les HUG ont publié une nouvelle version du questionnaire, la personne en est avertie
fetch('/api/questionnaire-hug.php',{cache:'no-store'}).then(function(r){return r.ok?r.text():'';}).then(function(t){
  var j=null;try{j=JSON.parse(t.replace(/^[\s\S]*?(?=\{)/,''));}catch(e){}
  var el=document.getElementById('qhug-version');
  if(el&&j&&j.ajour===false){el.hidden=false;el.innerHTML='⚠️ Les HUG semblent avoir publié une nouvelle version de leur questionnaire. Celui de cette page date du 1er février 2026 : vérifie auprès du centre qu’il est encore accepté, ou <a href="https://www.hug.ch/don-du-sang" target="_blank" rel="noopener" aria-describedby="ext-link-notice" style="color:var(--gold)">consulte le site des HUG</a>.';}
}).catch(function(){});

// refonte-multipage : la liste de questions n'etait initialisee que via go('eligibilite')
// dans la SPA ; on l'appelle explicitement ici au chargement de la page.
initQHUG();
// L'accordeon s'ouvrait automatiquement quand on arrivait depuis le pre-test ou le bouton
// "Passe directement au questionnaire" ; ici la page entiere y est dediee, on l'ouvre d'office.
openAcc('quest-hug-acc');

// Pont depuis le pre-test d'eligibilite (voir generateForm() dans navigation.js/eligibilite.html) :
// le sexe repere par le pre-test est transmis via sessionStorage plutot que par une variable
// JS partagee (les deux pages ne partagent plus le meme contexte d'execution).
try{
  var _bmbQhSexe=sessionStorage.getItem('bmb-qh-sexe');
  if(_bmbQhSexe) sessionStorage.removeItem('bmb-qh-sexe');
  var _sx=document.getElementById('qh-sexe');
  if(_sx && _bmbQhSexe && !_sx.value) _sx.value=_bmbQhSexe;
}catch(e){}

// Nom/prenom de la personne connectee, si elle l'est ; le reste se remplit a la main.
// Remplace l'appel synchrone a BeeAcces.etat() de l'ancien generateForm() (fiable une fois le
// questionnaire deja ouvert dans la SPA) par onDeverrouille(), qui attend la resolution de la
// session cote acces.js avant de lire l'etat - necessaire ici car ce code tourne des le
// chargement de la page, potentiellement avant que cette resolution soit terminee.
try{
  bmbQuandAcces(function(){
    window.BeeAcces.onDeverrouille(function(et){
      if(et && et.nom){
        var parts=String(et.nom).trim().split(/\s+/);
        var pre=document.getElementById('qh-prenom'), nom=document.getElementById('qh-nom');
        if(pre && !pre.value) pre.value=parts.slice(0,-1).join(' ')||parts[0];
        if(nom && !nom.value && parts.length>1) nom.value=parts[parts.length-1];
      }
    });
  });
}catch(e){}
// Le profil saisi par la personne préremplit aussi le questionnaire
document.addEventListener('DOMContentLoaded',function(){ setTimeout(function(){ try{ var p=window.BeeProfil&&window.BeeProfil.lire(); if(!p) return; var pre=document.getElementById('qh-prenom'), nom=document.getElementById('qh-nom'); if(pre&&!pre.value&&p.prenom) pre.value=p.prenom; if(nom&&!nom.value&&p.nom) nom.value=p.nom; var ddn=document.getElementById('qh-ddn'); if(ddn&&!ddn.value&&/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(p.naissance||'')) ddn.value=p.naissance; var sx=document.getElementById('qh-sexe'); if(sx&&!sx.value&&p.sexe) sx.value=p.sexe==='H'?'M':'F'; }catch(e){} },500); });
