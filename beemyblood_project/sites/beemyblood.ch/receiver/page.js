function toggleProfileMenu(){var m=document.getElementById('profileMenu');m.classList.toggle('op');var d=document.getElementById('ntDrop');if(d)d.classList.remove('op')}
function toggleNavPlus(){var d=document.getElementById('ntDrop');d.classList.toggle('op');var m=document.getElementById('profileMenu');if(m)m.classList.remove('op')}
document.addEventListener('click',function(e){if(!e.target.closest('.nr'))document.getElementById('profileMenu').classList.remove('op');if(!e.target.closest('.nt-plus')){var d=document.getElementById('ntDrop');if(d)d.classList.remove('op')}});
function go(v){document.querySelectorAll('.vw').forEach(function(e){e.classList.remove('on')});document.querySelectorAll('.nt button').forEach(function(t){t.classList.remove('on')});document.querySelectorAll('.nt-drop button').forEach(function(t){t.classList.remove('on')});document.querySelectorAll('.bb').forEach(function(b){b.classList.remove('on')});var e=document.getElementById('v-'+v);if(e)e.classList.add('on');document.querySelectorAll('.nt button').forEach(function(t){if(t.dataset.v===v)t.classList.add('on')});document.querySelectorAll('.nt-drop button').forEach(function(t){if(t.dataset.v===v)t.classList.add('on')});document.querySelectorAll('.bb').forEach(function(b){if(b.dataset.v===v)b.classList.add('on')});var np=document.querySelector('.nt-plus');if(np){var inDrop=document.querySelector('.nt-drop button.on');np.style.color=inDrop?'var(--on-gold)':'var(--gold)';np.style.background=inDrop?'var(--gold)':'rgba(var(--gold-rgb),.08)'}window.scrollTo({top:0,behavior:'smooth'});var m=document.getElementById('bMenu');if(m)m.classList.remove('op');var d=document.getElementById('ntDrop');if(d)d.classList.remove('op');setTimeout(function(){chVue(v)},150)}
function chVue(v){if(v==='accueil')mkCh('chHome',hD);if(v==='suivi'){mkCh('chHb',hF);mkCh('chFe',fD);}if(v==='snap')mkCh('chSnap',sD);if(v==='symptomes')mkCh('chSym',syD);if(v==='twin')mkTwin();if(v==='chelation')mkCh('chChel',cD);}
// Changement de langue : les graphiques sont redessinés avec les légendes traduites, les témoignages reconstruits
window.addEventListener('bmb-lang',function(){ch={};var e=document.querySelector('.vw.on');if(e)chVue(e.id.slice(2));if(typeof buildThk==='function')buildThk();var t=document.getElementById('tourOvl');if(t&&t.classList.contains('on'))renderTour()});
function toast(t,m){var c=document.getElementById('toC');var d=document.createElement('div');d.className='to3 to-'+(t==='info'?'i':t==='warn'?'w':'ok');d.textContent=m;c.appendChild(d);setTimeout(function(){d.style.opacity='0';d.style.transition='opacity .3s';setTimeout(function(){d.remove()},300)},3500)}
function toggleBM(){document.getElementById('bMenu').classList.toggle('op')}
document.addEventListener('click',function(e){var m=document.getElementById('bMenu');if(m&&m.classList.contains('op')&&!e.target.closest('.bm')&&!e.target.closest('.bb:last-child'))m.classList.remove('op')});

var ch={};
var hD={l:['Sept','Oct','Nov','Déc','Jan','Fév'],d:[7.2,10.1,7.8,10.4,7.5,7.8],c:'#DC2626',n:'Hb (g/dL)',z:[{v:7,c:'#DC2626',n:'Seuil'},{v:9,c:'#0F95F1',n:'Optimal'}]};
var hF={l:['Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc','Jan','Fév'],d:[7.0,10.2,7.5,10.0,7.3,10.3,7.2,10.1,7.8,10.4,7.5,7.8],c:'#DC2626',n:'Hb (g/dL)',z:[{v:7,c:'#DC2626',n:'Seuil'},{v:9,c:'#0F95F1',n:'Optimal'},{v:11,c:'#9B59D0',n:'Cible'}]};
var fD={l:['Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc','Jan','Fév'],d:[1200,1150,1080,1020,980,950,920,900,880,870,885,890],c:'#B8860B',n:'Ferritine (µg/L)',z:[{v:1000,c:'#D9730D',n:'Seuil'}]};
var sD={l:['5/2','8/2','10/2','12/2','14/2','16/2'],d:[9.2,8.8,8.0,8.3,7.9,8.1],c:'#9B59D0',n:'HemoSnap (g/dL)',z:[{v:7,c:'#DC2626',n:'Seuil'}]};
var syD={l:['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'],j:1,d:[4,5,6,5,7,6,5],c:'#D9730D',n:'Fatigue /10',z:[]};
var cD={l:['Sep','Oct','Nov','Déc','Jan','Fév'],d:[95,92,98,96,94,96],c:'#0F95F1',n:'Compliance %',z:[]};

function mkCh(id,cfg){if(ch[id])return;ch[id]=true;MiniChart.draw(id,cfg);}

function mkTwin(){if(ch.twin)return;ch.twin=true;
  var labels=['10/2','11','12','13','14','15','16','17','18','19','20','21','22','23','24'];
  MiniChart.drawMulti('chTwin',[
    {name:'Mesuré',data:[10.1,9.9,9.7,9.5,9.2,8.9,8.5,7.8,null,null,null,null,null,null,null],color:'#DC2626'},
    {name:'Sans transfusion',data:[null,null,null,null,null,null,null,null,7.5,7.2,7.0,null,null,null,null],color:'#9B59D0',dash:[6,4]},
    {name:'Post-transfusion 20/02',data:[null,null,null,null,null,null,null,null,null,null,null,10.3,10.1,9.8,9.5],color:'#0F95F1',dash:[6,4]}
  ],labels,5,12);
}
function toggleCompat(){document.getElementById('compatCard').classList.toggle('hidden');if(!document.getElementById('compatCard').dataset.i){bCompat();document.getElementById('compatCard').dataset.i='1'}}
function bCompat(){var g=['O-','O+','A-','A+','B-','B+','AB-','AB+'];var c={'O-':['O-'],'O+':['O-','O+'],'A-':['O-','A-'],'A+':['O-','O+','A-','A+'],'B-':['O-','B-'],'B+':['O-','O+','B-','B+'],'AB-':['O-','A-','B-','AB-'],'AB+':g};var h='<div class="cc ch">↓/→</div>';g.forEach(function(x){h+='<div class="cc ch">'+x+'</div>'});g.forEach(function(r){h+='<div class="cc ch">'+r+'</div>';g.forEach(function(d){var ok=c[r].indexOf(d)>=0;h+='<div class="cc '+((r==='O+'&&ok)?'cs':ok?'cy':'cn')+'">'+(ok?'✓':'—')+'</div>'})});document.getElementById('cM').innerHTML=h}

function buildHist(){var d=[{dt:'10 fév.',l:'HUG',p:'CE E- K-',n:2,a:'7.5',b:'10.1',t:'✅'},{dt:'13 jan.',l:'HUG',p:'CE E- K-',n:2,a:'7.2',b:'10.0',t:'⚠️ Frissons'},{dt:'16 déc.',l:'HUG',p:'CE E- K-',n:2,a:'7.8',b:'10.4',t:'✅'},{dt:'18 nov.',l:'HUG',p:'CE E- K-',n:2,a:'7.2',b:'10.1',t:'✅'},{dt:'21 oct.',l:'HUG',p:'CE E- K-',n:2,a:'7.5',b:'10.3',t:'✅'},{dt:'25 aoû.',l:'CHUV',p:'CE E- K-',n:4,a:'6.5',b:'10.8',t:'⚠️ Urticaire'}];var h='';d.forEach(function(r){h+='<tr><td>'+r.dt+'</td><td>'+r.l+'</td><td style="font-size:0.82rem">'+r.p+'</td><td>'+r.n+'</td><td>'+r.a+'</td><td style="font-weight:600;color:var(--gs)">'+r.b+'</td><td><span class="tag '+(r.t.indexOf('✅')>=0?'tg2':'to2')+'">'+r.t+'</span></td></tr>'});document.getElementById('tHist').innerHTML=h}

function buildDroits(){var d=[['🔍 Information','Droit d\'être informé·e clairement. Art. 45 LS Genève.'],['✅ Consentement éclairé','Pas de transfusion sans accord. Art. 46 LS Genève.'],['📋 Accès au dossier','Consultez votre dossier complet. Art. 25 LPD. Également via CARA.'],['🤐 Confidentialité','Secret médical. Art. 321 CP.'],['🚫 Refus','Droit absolu si capable de discernement.'],['🏥 Qualité','CE testés et tracés (Swissmedic). Phénotypage garanti.'],['🌍 Non-discrimination','Art. 8 Constitution fédérale.'],['👤 Protection données','nLPD (2023). Hébergement Suisse. CARA conforme EPDG.']];var h='';d.forEach(function(r){h+='<div class="ai"><button class="ab" onclick="toggleAcc(this)"><span>'+r[0]+'</span><span class="cv">▼</span></button><div class="ac"><div class="aci">'+r[1]+'</div></div></div>'});document.getElementById('droitsAcc').innerHTML=h}
function toggleAcc(b){var c=b.nextElementSibling;var o=c.classList.contains('op');document.querySelectorAll('.ac').forEach(function(x){x.classList.remove('op')});document.querySelectorAll('.ab').forEach(function(x){x.classList.remove('op')});if(!o){c.classList.add('op');b.classList.add('op')}}

var thk=[
{t:'merci',m:'Grâce à vous, je continue à voir grandir mes enfants.',d:'12 fév.',f:'Genève',r:[{m:'Courage à vous 💛',d:'13 fév.',f:'Sophie'}]},
{t:'temoignage',m:'23 ans de transfusions, toutes les 3 semaines. La thalassémie fait partie de ma vie, pas l\'inverse.',d:'5 fév.',f:'Genève',r:[{m:'Quel parcours inspirant !',d:'6 fév.',f:'Marco'},{m:'Merci de partager, ça m\'aide.',d:'7 fév.',f:'Anonyme'}]},
{t:'conseil',m:'Amenez toujours un coussin cervical et un chargeur long. Les 3h passent mieux.',d:'28 jan.',f:'Vevey',r:[]},
{t:'merci',m:'Mon fils a reçu sa première transfusion à 3 ans. Merci d\'exister.',d:'18 déc.',f:'Vevey',r:[{m:'Bienvenue dans la communauté 💛',d:'19 déc.',f:'Eleonora'}]},
{t:'question',m:'Quelqu\'un connaît un bon dentiste habitué aux patients sous chélation ?',d:'10 déc.',f:'Lausanne',r:[{m:'Dr Favre à Lausanne, très bien !',d:'11 déc.',f:'Nadia'}]},
{t:'merci',m:'20 ans de transfusions. 20 ans de vie.',d:'2 déc.',f:'Genève',r:[]}];
var tIcons={merci:'❤️',temoignage:'📖',conseil:'💡',question:'❓'};
function escThk(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')} // texte saisi : jamais interprété comme du HTML
function buildThk(){var h='';thk.forEach(function(t,idx){
var icon=tIcons[t.t]||'💬';
h+='<div class="tc"><div style="display:flex;align-items:center;gap:.4rem;margin-bottom:.3rem"><span>'+icon+'</span><span class="met" style="font-weight:600;color:var(--gl)" translate="no">'+bmbTr(t.f)+'</span><span class="met">'+t.d+'</span></div>';
h+='<div class="msg"'+(t.u?' translate="no"':'')+'>'+escThk(t.m)+'</div>';
if(t.r&&t.r.length>0){h+='<div style="margin-top:.4rem;padding-left:.75rem;border-left:2px solid var(--db)">';t.r.forEach(function(r){h+='<div style="margin-bottom:.3rem"><span style="font-size:.88rem;font-weight:600;color:var(--gold)" translate="no">'+bmbTr(r.f)+'</span> <span style="font-size:.82rem;color:var(--tm)">'+r.d+'</span><div style="font-size:.88rem;color:var(--td)"'+(r.u?' translate="no"':'')+'>'+escThk(r.m)+'</div></div>'});h+='</div>';}
h+='<button class="btn bo" style="padding:3px 10px;font-size:.82rem;margin-top:.3rem;border-radius:6px" onclick="replyThk('+idx+')">💬 Répondre</button>';
h+='</div>'});document.getElementById('thkW').innerHTML=h}
function postThk(){var i=document.getElementById('thkIn');var m=i.value.trim();var tp=document.getElementById('thkType').value;if(!m){toast('warn','Écrivez un message');return}thk.unshift({t:tp,m:m,d:'17 fév.',f:'Eleonora M.',r:[],u:1});buildThk();i.value='';toast('ok','Publié ! 💛')}
function replyThk(idx){var r=prompt('Votre réponse :');if(r&&r.trim()){thk[idx].r.push({m:r.trim(),d:'17 fév.',f:'Eleonora M.',u:1});buildThk();toast('ok','Réponse publiée 💛')}}

function buildChk(){var items=['Carte de groupe / pièce d\'identité','Ordonnance','Liste médicaments','Carte LAMal','Livre, chargeur, écouteurs','Collation / eau','Accompagnant·e'];var h='';items.forEach(function(i){h+='<label style="display:flex;align-items:flex-start;gap:.35rem;cursor:pointer"><input type="checkbox" style="accent-color:var(--red);margin-top:3px"><span>'+i+'</span></label>'});document.getElementById('chkl').innerHTML=h}

function startHemoSnap(){toast('info','Démonstration: aucune photo n’est prise.')}
function saveSym(){toast('ok','Symptômes enregistrés');var f=parseInt(document.getElementById('symF').value);var d=parseInt(document.getElementById('symD').value);if(f>=7&&d>=6)setTimeout(function(){toast('warn','⚠ Tendance à la baisse — Notification envoyée à Dre Mappoura + CTS')},1500)}
function markChelation(){toast('ok','✅ Exjade® marqué comme pris — 15 jours consécutifs 🔥')}
function submitReport(){if(!document.getElementById('rDate').value||!document.getElementById('rLieu').value){toast('warn','Remplissez tous les champs');return}toast('ok','Signalement envoyé. Hémovigilance vous contactera.')}

// Conversion Markdown simple -> HTML (gras, italique, listes, titres, sauts de ligne)
function mdToHtml(s){
  if(!s) return '';
  var esc=String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  esc=esc.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<i>$2</i>').replace(/`([^`]+)`/g,'<code>$1</code>');
  var out=[],inList=false,listType='';
  esc.split('\n').forEach(function(l){
    var mUl=l.match(/^\s*[-•*]\s+(.*)/),mOl=l.match(/^\s*\d+[.)]\s+(.*)/),mH=l.match(/^\s*#{1,4}\s+(.*)/);
    if(mUl||mOl){var t=mUl?'ul':'ol';if(!inList||listType!==t){if(inList)out.push('</'+listType+'>');out.push('<'+t+'>');inList=true;listType=t;}out.push('<li>'+(mUl?mUl[1]:mOl[1])+'</li>');}
    else{if(inList){out.push('</'+listType+'>');inList=false;}if(mH)out.push('<b>'+mH[1]+'</b><br>');else if(l.trim()==='')out.push('<br>');else out.push(l+'<br>');}
  });
  if(inList)out.push('</'+listType+'>');
  return out.join('').replace(/(<br>){3,}/g,'<br><br>').replace(/<\/(ul|ol)><br>/g,'</$1>').replace(/(<br>)+$/,'');
}
// Réponse du modèle : HTML nettoyé (assets/nettoyer-html.js, avec gras Markdown résiduel converti), sinon Markdown -> HTML
function formatBotReply(s){
  if(!s) return '';
  if(/<(b|br|ul|ol|li|p|a|strong|em|sup)\b/i.test(s)){
    var h=s.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
    if(!/<(br|p|li)\b/i.test(h)) h=h.replace(/\n/g,'<br>');
    return window.bmbNettoyerHtml?window.bmbNettoyerHtml(h):mdToHtml(s);
  }
  return mdToHtml(s);
}
function sendChat(){var i=document.getElementById('chatIn');var m=i.value.trim();if(!m)return;var b=document.getElementById('chatBox');b.insertAdjacentHTML('beforeend','<div class="cm cu" translate="no">'+m.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</div>');i.value='';b.scrollTop=b.scrollHeight;b.insertAdjacentHTML('beforeend','<div class="cm cb" id="bT" style="opacity:.6">BeeBot réfléchit<span class="tdot"></span><span class="tdot"></span><span class="tdot"></span></div>');b.scrollTop=b.scrollHeight;fetch('api_receiver.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:m,lang:window.bmbLangue||'fr'})}).then(function(r){return r.text()}).then(function(t){return JSON.parse(t.replace(/^[\s\S]*?(?=\{)/,''))}).then(function(d){var e=document.getElementById('bT');if(e)e.remove();b.insertAdjacentHTML('beforeend',(d.reply?'<div class="cm cb" translate="no">'+formatBotReply(d.reply):'<div class="cm cb">'+escThk(d.error||'Erreur'))+'</div>');b.scrollTop=b.scrollHeight}).catch(function(){var e=document.getElementById('bT');if(e)e.remove();b.insertAdjacentHTML('beforeend','<div class="cm cb">Erreur de connexion. 022 372 39 49.</div>');b.scrollTop=b.scrollHeight})}

var breathTimer=null;
function startBreath(mode){stopBreath();var el=document.getElementById('breathC');var s=mode==='calm'?[{t:'Inspirez',d:4000,s:'exp'},{t:'Retenez',d:7000,s:'exp'},{t:'Expirez',d:8000,s:'ctr'}]:[{t:'Inspirez',d:4000,s:'exp'},{t:'Retenez',d:4000,s:'exp'},{t:'Expirez',d:4000,s:'ctr'},{t:'Retenez',d:4000,s:'ctr'}];var idx=0;function tick(){el.textContent=s[idx].t;el.className='bc '+s[idx].s;breathTimer=setTimeout(function(){idx=(idx+1)%s.length;tick()},s[idx].d)}tick()}
function stopBreath(){if(breathTimer)clearTimeout(breathTimer);var el=document.getElementById('breathC');el.textContent='Prêt';el.className='bc'}
function toggleSound(el,s){document.querySelectorAll('.amb').forEach(function(b){b.classList.remove('active')});el.classList.toggle('active');var lb=el.querySelector('span');toast('info',(lb?lb.textContent.trim():s)+(el.classList.contains('active')?' ▶':' ⏹'))}

var tourSteps=[{e:'💛',t:'Bienvenue !',p:'16 outils pour suivre vos transfusions, comprendre votre sang et exercer vos droits.'},{e:'📊',t:'Suivi complet',p:'Hb, ferritine, SpO2, réticulocytes, IRM T2*, comparaison anonymisée.'},{e:'📱',t:'HemoSnap',p:'Estimez votre Hb avec le flash. Dépistage innovant.'},{e:'💊',t:'Chélation gamifiée',p:'Tracker Exjade® avec streaks, journal alimentaire fer, corrélation compliance↔ferritine.'},{e:'🧬',t:'Digital Twin',p:'Prédiction du prochain besoin, optimisation calendrier, risque d\'allo-immunisation.'},{e:'📜',t:'Timeline de vie',p:'Votre parcours médical depuis la naissance, année par année.'},{e:'🧘',t:'Espace Zen',p:'Respiration guidée, ambiances, playlist collaborative, AR éducative, mini-jeux.'},{e:'🤖',t:'BeeBot IA',p:'Questions 24/7 sur les transfusions, la thalassémie, vos droits.'},{e:'👨‍👩‍👧',t:'Accompagnant',p:'Vue simplifiée pour les proches. Notifications, résumé hebdo.'},{e:'🤝',t:'Communauté',p:'Parrainage, soutien expert, témoignages, aide à la décision, reconnaissance.'},{e:'⚙️',t:'Connecté',p:'CARA (DEP), Concerto HUG, dbGraph SIMED, Google Agenda, Outlook, FHIR.'}];
var tourIdx=0;
function startTour(){tourIdx=0;window.bmbTourAvant=document.activeElement;document.getElementById('tourOvl').classList.add('on');renderTour()}
function closeTour(){var t=document.getElementById('tourOvl');if(!t.classList.contains('on'))return;t.classList.remove('on');var a=window.bmbTourAvant;if(a&&a.focus&&document.body.contains(a))a.focus()}
function renderTour(){var s=tourSteps[tourIdx];var dots='';for(var i=0;i<tourSteps.length;i++)dots+='<div class="tdot'+(i===tourIdx?' on':'')+'"></div>';document.getElementById('tourCard').innerHTML='<div translate="no"><div style="font-size:2.55rem;margin-bottom:.4rem">'+s.e+'</div><h2>'+bmbTr(s.t)+'</h2><p>'+bmbTr(s.p)+'</p><div class="tdots">'+dots+'</div><div style="display:flex;gap:.4rem;justify-content:center">'+(tourIdx>0?'<button class="btn bo bs2" onclick="tourIdx--;renderTour()">←</button>':'')+(tourIdx<tourSteps.length-1?'<button class="btn bp bs2" onclick="tourIdx++;renderTour()">'+bmbTr('Suivant →')+'</button>':'<button class="btn bp bs2" onclick="closeTour()">'+bmbTr('C\'est parti ! 🚀')+'</button>')+'</div></div>';var tb=document.querySelector('#tourCard .bp');if(tb)tb.focus()}
// Interrupteurs (.tgl) : rôle « switch », état coché suivi, nom repris du libellé voisin, Espace ou Entrée pour basculer
function bmbBascules(){document.querySelectorAll('.tgl:not([role])').forEach(function(t){t.setAttribute('role','switch');t.setAttribute('tabindex','0');var etat=function(){t.setAttribute('aria-checked',t.classList.contains('on')?'true':'false')};etat();var s=t.parentNode&&t.parentNode.querySelector('h4,h3,strong,b');if(s){if(!s.id){bmbBascules.n=(bmbBascules.n||0)+1;s.id='bascule-'+bmbBascules.n}t.setAttribute('aria-labelledby',s.id)}if(window.MutationObserver)new MutationObserver(etat).observe(t,{attributes:true,attributeFilter:['class']});t.addEventListener('keydown',function(e){if(e.key===' '||e.key==='Enter'){e.preventDefault();t.click()}})})}
document.addEventListener('DOMContentLoaded',function(){bmbBascules();if(window.MutationObserver){var att=null;new MutationObserver(function(){if(att)return;att=setTimeout(function(){att=null;bmbBascules()},200)}).observe(document.querySelector('main'),{childList:true,subtree:true})}});
// Échap ferme le tour guidé et les menus ; l'état ouvert ou fermé des menus est annoncé
document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;if(document.getElementById('tourOvl').classList.contains('on')){closeTour();return}[['ntDrop','.nt-plus-b'],['profileMenu','.av'],['bMenu','#bNav .bb:last-child']].forEach(function(p){var m=document.getElementById(p[0]);if(!m||!m.classList.contains('op'))return;var dedans=m.contains(document.activeElement);m.classList.remove('op');var b=document.querySelector(p[1]);if(dedans&&b&&b.focus)b.focus()})});
document.addEventListener('DOMContentLoaded',function(){[['.nt-plus-b','ntDrop'],['.av','profileMenu'],['#bNav .bb:last-child','bMenu']].forEach(function(p){var b=document.querySelector(p[0]),m=document.getElementById(p[1]);if(!b||!m||!window.MutationObserver)return;b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',p[1]);new MutationObserver(function(){b.setAttribute('aria-expanded',m.classList.contains('op')?'true':'false')}).observe(m,{attributes:true,attributeFilter:['class']})})});

document.addEventListener('DOMContentLoaded',function(){buildHist();buildDroits();buildThk();buildChk();mkCh('chHome',hD)});
document.addEventListener("keydown",function(e){if(e.key==="F11"){e.preventDefault();if(document.fullscreenElement){document.exitFullscreen().catch(function(){});}else{document.documentElement.requestFullscreen().catch(function(){});}}});
