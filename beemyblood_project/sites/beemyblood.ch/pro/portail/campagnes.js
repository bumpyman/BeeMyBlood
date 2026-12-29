/* Alertes, campagnes, modèles de message et détail d’une collecte. */
// ========================= TOAST =========================
function showToast(type,msg){
  var c=document.getElementById('toastContainer');
  var t=document.createElement('div');
  t.className='toast '+type;
  t.setAttribute('data-no-i18n',''); // message traduit ici, séparément de l'icône
  t.innerHTML=(type==='success'?'✓':type==='warning'?'⚠️':'ℹ️')+' '+(window.bmbT?window.bmbT(String(msg)):msg);
  t.onclick=function(){t.style.animation='toastOut .3s forwards';setTimeout(function(){t.remove();},300);};
  c.appendChild(t);
  setTimeout(function(){if(t.parentNode){t.style.animation='toastOut .3s forwards';setTimeout(function(){t.remove();},300);}},4000);
}

// ========================= ALERT ACTIONS =========================
function doAlertAction(action,type){
  if(action.indexOf('appel')>=0||action.indexOf('Alerter')>=0||action.indexOf('Déclencher')>=0){
    showToast('success','📢 Campagne d’appel lancée — 342 donneurs notifiés par SMS.');
  } else if(action.indexOf('Planifier')>=0){
    switchTab('carto');
    setTimeout(function(){showToast('info','📍 Ouvrez le simulateur pour planifier une collecte mobile.');},500);
  } else if(action.indexOf('campagne')>=0){
    switchTab('campagnes');
    setTimeout(function(){showToast('info','📣 Module campagnes ouvert.');},500);
  } else if(action.indexOf('observatoire')>=0){
    switchTab('equity');
  } else {
    showToast('success','✓ Action « '+action+' » exécutée.');
  }
}

// ========================= ALERT ACTIONS =========================


// ========================= COLLECTE DETAIL MODAL =========================
// ========================= NOTIFICATION DONNEURS =========================
function openNotifyDonors(id){
  var c=allCollectes.find(function(x){return x.id===id;});
  if(!c)return;
  var dateStr=proDate(c.date,{weekday:'long',day:'numeric',month:'long'});
  // le moteur de traduction ne touche pas aux zones de texte : le message proposé est traduit ici
  var defaultMsg=(window.bmbT||String)('Bonjour {prénom}, une collecte de sang est organisée le '+dateStr+' à '+c.lieu+' ('+c.heure+'). Votre don est précieux — inscrivez-vous sur BeeMyBlood.');
  proModale=null;
  var html='<div class="modal-overlay"'+proSansLex()+' onclick="if(event.target===this)this.remove()"><div class="modal-box" style="max-width:520px">';
  html+='<button class="modal-close" onclick="this.closest(\'.modal-overlay\').remove()">✕</button>';
  html+='<div style="display:flex;align-items:center;gap:8px;margin-bottom:4px"><span style="font-size:1.4rem">📢</span><h3 style="margin:0">Notifier les donneurs</h3></div>';
  html+='<p style="color:var(--slate-400);font-size:.82rem;margin-bottom:1rem" translate="no">'+c.lieu+' · '+dateStr+' · '+c.heure+'</p>';
  // Canaux
  html+='<div style="margin-bottom:1rem"><div style="font-size:.8rem;font-weight:700;color:var(--slate-300);margin-bottom:.5rem">Canaux de diffusion</div>';
  html+='<div style="display:flex;gap:.5rem;flex-wrap:wrap">';
  ['SMS','Email','Push app'].forEach(function(ch,i){
    html+='<label style="display:flex;align-items:center;gap:5px;padding:6px 12px;background:var(--slate-700);border-radius:6px;cursor:pointer;font-size:.8rem"><input type="checkbox" id="notif-ch-'+i+'" checked style="accent-color:var(--amber-500)"> <span'+(ch==='SMS'?' translate="no"':'')+'>'+ch+'</span></label>';
  });
  html+='</div></div>';
  // Rayon
  html+='<div style="margin-bottom:1rem"><div style="font-size:.8rem;font-weight:700;color:var(--slate-300);margin-bottom:.5rem">Ciblage</div>';
  html+='<div style="display:flex;gap:.5rem;flex-wrap:wrap">';
  [['5 km','~180'],['10 km','~420'],['Canton','~'+Math.round((regions[c.region]||regions.geneve).activeDonors*0.6)],['Tout groupe compatible','~'+Math.round((regions[c.region]||regions.geneve).activeDonors*0.85)]].forEach(function(opt,i){
    html+='<label style="display:flex;align-items:center;gap:5px;padding:6px 12px;background:var(--slate-700);border-radius:6px;cursor:pointer;font-size:.8rem"><input type="radio" name="notif-radius" value="'+i+'" '+(i===1?'checked':'')+' style="accent-color:var(--amber-500)"> '+opt[0]+' <span style="color:var(--amber-400);margin-left:2px">'+opt[1]+'</span></label>';
  });
  html+='</div></div>';
  // Urgence
  html+='<div style="margin-bottom:1rem"><div style="font-size:.8rem;font-weight:700;color:var(--slate-300);margin-bottom:.5rem">Priorité</div>';
  html+='<div style="display:flex;gap:.5rem">';
  [['Normal','var(--slate-400)'],['Urgent','var(--amber-400)'],['Critique','var(--red-400)']].forEach(function(p,i){
    html+='<label style="display:flex;align-items:center;gap:5px;padding:6px 12px;border-radius:6px;cursor:pointer;font-size:.8rem;border:1.5px solid '+(i===0?'rgba(var(--text-rgb),.06)':i===1?'rgba(var(--warn-rgb),.3)':'rgba(var(--crit-rgb),.3)')+';background:var(--slate-800)"><input type="radio" name="notif-prio" value="'+i+'" '+(i===0?'checked':'')+' style="accent-color:var(--amber-500)"> <span style="color:'+p[1]+'">'+p[0]+'</span></label>';
  });
  html+='</div></div>';
  // Message
  html+='<div style="margin-bottom:1.25rem"><div style="font-size:.8rem;font-weight:700;color:var(--slate-300);margin-bottom:.5rem">Message personnalisable</div>';
  html+='<textarea id="notif-msg" rows="3" style="width:100%;background:var(--slate-700);border:1.5px solid var(--slate-600);border-radius:8px;padding:10px 12px;color:var(--text);font-size:.82rem;resize:vertical;line-height:1.5">'+defaultMsg+'</textarea>';
  html+='<div style="font-size:.75rem;color:var(--slate-500);margin-top:4px">Variables : {prénom} {groupe_sanguin} {date} {lieu}</div></div>';
  // Buttons
  html+='<div style="display:flex;gap:8px">';
  html+='<button style="flex:1;padding:10px;border-radius:8px;background:var(--slate-600);color:var(--text);font-weight:600;font-size:.85rem;border:none;cursor:pointer" onclick="this.closest(\'.modal-overlay\').remove()">Annuler</button>';
  html+='<button style="flex:1;padding:10px;border-radius:8px;background:linear-gradient(135deg,var(--amber-500),var(--amber-600));color:var(--on-gold);font-weight:700;font-size:.85rem;border:none;cursor:pointer" onclick="sendNotifyDonors(this)">📤 Envoyer</button>';
  html+='</div></div></div>';
  document.getElementById('modalContainer').innerHTML=html;
}
function sendNotifyDonors(btn){
  btn.textContent='⏳ Envoi…'; btn.disabled=true;
  var radios=document.querySelectorAll('input[name="notif-radius"]');
  var chosen; radios.forEach(function(r){if(r.checked)chosen=r;});
  var count=chosen?chosen.parentElement.querySelector('span').textContent:'~420';
  setTimeout(function(){
    btn.closest('.modal-overlay').remove();
    showToast('success','📢 '+count+' donneurs notifiés avec succès.');
  },1400);
}

// ========================= EDIT CAMPAGNE =========================
function editCampagneById(btn){
  openEditCampagne(decodeURIComponent(btn.dataset.name),btn.dataset.type,btn.dataset.status,btn.dataset.date);
}
function openEditCampagne(name,type,status,date){
  var T=window.bmbT||String; proModale=null; // champs et zone de texte : le moteur ne les traduit pas, on le fait ici
  var html='<div class="modal-overlay"'+proSansLex()+' onclick="if(event.target===this)this.remove()"><div class="modal-box" style="max-width:500px">';
  html+='<button class="modal-close" onclick="this.closest(\'.modal-overlay\').remove()">✕</button>';
  html+='<div style="display:flex;align-items:center;gap:8px;margin-bottom:4px"><span style="font-size:1.4rem">✏️</span><h3 style="margin:0">Modifier la campagne</h3></div>';
  html+='<p style="color:var(--slate-400);font-size:.82rem;margin-bottom:1.25rem">Les modifications seront enregistrées en brouillon jusqu’à validation.</p>';
  html+='<div style="display:grid;gap:.75rem">';
  html+='<div><label style="font-size:.8rem;font-weight:600;color:var(--slate-300);display:block;margin-bottom:4px">Nom de la campagne</label><input id="ec-name" value="'+T(name)+'" style="width:100%;background:var(--slate-700);border:1.5px solid var(--slate-600);border-radius:8px;padding:9px 12px;color:var(--text);font-size:.85rem"></div>';
  html+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:.75rem">';
  html+='<div><label style="font-size:.8rem;font-weight:600;color:var(--slate-300);display:block;margin-bottom:4px">Canal</label><select id="ec-type" style="width:100%;background:var(--slate-700);border:1.5px solid var(--slate-600);border-radius:8px;padding:9px 12px;color:var(--text);font-size:.85rem"><option value="SMS" translate="no" '+(type==='SMS'?'selected':'')+'>SMS</option><option value="Email" '+(type==='Email'?'selected':'')+'>Email</option><option value="Push" translate="no" '+(type==='Push'?'selected':'')+'>Push</option></select></div>';
  html+='<div><label style="font-size:.8rem;font-weight:600;color:var(--slate-300);display:block;margin-bottom:4px">Statut</label><select id="ec-status" style="width:100%;background:var(--slate-700);border:1.5px solid var(--slate-600);border-radius:8px;padding:9px 12px;color:var(--text);font-size:.85rem"><option value="draft" '+(status==='draft'?'selected':'')+'>Brouillon</option><option value="scheduled" '+(status==='scheduled'?'selected':'')+'>Programmée</option><option value="active" '+(status==='active'?'selected':'')+'>Active</option></select></div>';
  html+='</div>';
  html+='<div><label style="font-size:.8rem;font-weight:600;color:var(--slate-300);display:block;margin-bottom:4px">Date d’envoi</label><input id="ec-date" type="date" value="'+(date&&date!=='—'?date.split('.').reverse().join('-'):'')+'" style="width:100%;background:var(--slate-700);border:1.5px solid var(--slate-600);border-radius:8px;padding:9px 12px;color:var(--text);font-size:.85rem;color-scheme:dark"></div>';
  html+='<div><label style="font-size:.8rem;font-weight:600;color:var(--slate-300);display:block;margin-bottom:4px">Corps du message</label><textarea id="ec-body" rows="4" style="width:100%;background:var(--slate-700);border:1.5px solid var(--slate-600);border-radius:8px;padding:9px 12px;color:var(--text);font-size:.82rem;resize:vertical;line-height:1.5">'+T('Bonjour {prénom},\n\nNous avons besoin de votre aide. Chaque don compte.\n\nDonnez maintenant via BeeMyBlood.\n\nMerci, l\'équipe CTS.')+'</textarea>';
  html+='<div style="font-size:.75rem;color:var(--slate-500);margin-top:4px">Variables : {prénom} {groupe_sanguin} {région} {lien}</div></div>';
  html+='</div>';
  html+='<div style="display:flex;gap:8px;margin-top:1.25rem">';
  html+='<button style="flex:1;padding:10px;border-radius:8px;background:var(--slate-600);color:var(--text);font-weight:600;font-size:.85rem;border:none;cursor:pointer" onclick="this.closest(\'.modal-overlay\').remove()">Annuler</button>';
  html+='<button style="padding:10px 16px;border-radius:8px;background:var(--slate-700);color:var(--amber-400);font-weight:600;font-size:.85rem;border:1px solid rgba(var(--gold-rgb),.2);cursor:pointer" onclick="showToast(\'info\',\'Brouillon enregistré.\');this.closest(\'.modal-overlay\').remove()">💾 Brouillon</button>';
  html+='<button style="flex:1;padding:10px;border-radius:8px;background:linear-gradient(135deg,var(--amber-500),var(--amber-600));color:var(--on-gold);font-weight:700;font-size:.85rem;border:none;cursor:pointer" onclick="saveCampagne(this)">✓ Enregistrer</button>';
  html+='</div></div></div>';
  document.getElementById('modalContainer').innerHTML=html;
}
function saveCampagne(btn){
  btn.textContent='⏳…'; btn.disabled=true;
  setTimeout(function(){
    btn.closest('.modal-overlay').remove();
    showToast('success','✓ Campagne mise à jour avec succès.');
  },900);
}

function openEditTemplate(name){
  proModale=null;
  var html='<div class="modal-overlay"'+proSansLex()+' onclick="if(event.target===this)this.remove()"><div class="modal-box" style="max-width:480px">';
  html+='<button class="modal-close" onclick="this.closest(\'.modal-overlay\').remove()">✕</button>';
  html+='<div style="display:flex;align-items:center;gap:8px;margin-bottom:1rem"><span style="font-size:1.4rem">📝</span><h3 style="margin:0">Modifier le modèle</h3></div>';
  html+='<div style="display:grid;gap:.75rem">';
  html+='<div><label style="font-size:.8rem;font-weight:600;color:var(--slate-300);display:block;margin-bottom:4px">Nom du modèle</label><input id="et-name" value="'+(window.bmbT||String)(name)+'" style="width:100%;background:var(--slate-700);border:1.5px solid var(--slate-600);border-radius:8px;padding:9px 12px;color:var(--text);font-size:.85rem"></div>';
  html+='<div><label style="font-size:.8rem;font-weight:600;color:var(--slate-300);display:block;margin-bottom:4px">Contenu</label><textarea id="et-body" rows="5" style="width:100%;background:var(--slate-700);border:1.5px solid var(--slate-600);border-radius:8px;padding:9px 12px;color:var(--text);font-size:.82rem;resize:vertical;line-height:1.5"></textarea>';
  html+='<div style="font-size:.75rem;color:var(--slate-500);margin-top:4px">Variables : {prénom} {date} {lieu} {heure} {groupe_sanguin}</div></div>';
  html+='</div>';
  html+='<div style="display:flex;gap:8px;margin-top:1.25rem">';
  html+='<button style="flex:1;padding:10px;border-radius:8px;background:var(--slate-600);color:var(--text);font-weight:600;font-size:.85rem;border:none;cursor:pointer" onclick="this.closest(\'.modal-overlay\').remove()">Annuler</button>';
  html+='<button style="flex:1;padding:10px;border-radius:8px;background:linear-gradient(135deg,var(--amber-500),var(--amber-600));color:var(--on-gold);font-weight:700;font-size:.85rem;border:none;cursor:pointer" onclick="showToast(\'success\',\'Modèle enregistré.\');this.closest(\'.modal-overlay\').remove()">✓ Enregistrer</button>';
  html+='</div></div></div>';
  document.getElementById('modalContainer').innerHTML=html;
}

function openNewCampagne(){
  openEditCampagne('','SMS','draft','');
  // patch title
  setTimeout(function(){var h=document.querySelector('.modal-box h3');if(h)h.textContent='Nouvelle campagne';},50);
}

function openCollecteDetail(id){
  var c=allCollectes.find(function(x){return x.id===id;});
  if(!c)return;
  var r=regions[c.region]||regions.geneve;
  var isActive=c.status==='active';
  var pct=c.actual?((c.actual/c.capacity)*100).toFixed(0):0;
  var dateStr=proDate(c.date,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  proModale={f:'fiche',id:id};

  var html='<div class="modal-overlay" data-pro-modale'+proSansLex()+' onclick="if(event.target===this)this.remove()"><div class="modal-box">';
  html+='<button class="modal-close" onclick="this.closest(\'.modal-overlay\').remove()">✕</button>';
  html+='<div style="display:flex;align-items:center;gap:8px;margin-bottom:4px"><span style="font-size:1.5rem">'+(c.type==='fixe'?'🏥':'🚌')+'</span>';
  html+='<span style="padding:3px 10px;border-radius:6px;font-size:.75rem;font-weight:700;background:'+(isActive?'rgba(var(--ok-rgb),.15);color:var(--ok)':c.status==='future'?'rgba(var(--warn-rgb),.15);color:var(--warn)':'rgba(var(--text-rgb),.15);color:var(--neutral)')+'">'+(isActive?'EN COURS':c.status==='future'?'PLANIFIÉE':'TERMINÉE')+'</span></div>';
  html+='<h3 translate="no">'+c.lieu+'</h3>';
  html+='<p style="color:var(--slate-400);font-size:.85rem;margin-bottom:1rem" translate="no">'+c.ville+' · '+dateStr+' · '+c.heure+'</p>';

  if(isActive&&c.actual){
    html+='<div style="margin-bottom:1rem"><div style="display:flex;justify-content:space-between;font-size:.8rem;margin-bottom:4px"><span>Progression</span><span style="font-weight:700">'+c.actual+'/'+c.capacity+' ('+pct+'%)</span></div>';
    html+='<div class="progress" style="height:8px"><div class="progress-fill" style="width:'+pct+'%;background:linear-gradient(90deg,var(--amber-500),var(--ok))"></div></div></div>';
  }

  html+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:1rem">';
  html+='<div style="padding:12px;background:var(--slate-700);border-radius:8px;text-align:center"><div style="font-size:1.2rem;font-weight:700;color:var(--amber-400)">'+(c.actual||c.prev||'—')+'</div><div style="font-size:.75rem;color:var(--slate-400)">'+(isActive?'Dons réalisés':'Dons prévus')+'</div></div>';
  html+='<div style="padding:12px;background:var(--slate-700);border-radius:8px;text-align:center"><div style="font-size:1.2rem;font-weight:700;color:var(--blue-400)">'+c.capacity+'</div><div style="font-size:.75rem;color:var(--slate-400)">Capacité max</div></div>';
  html+='<div style="padding:12px;background:var(--slate-700);border-radius:8px;text-align:center"><div style="font-size:1.2rem;font-weight:700">'+(c.type==='fixe'?'🏥 Centre fixe':'🚌 Collecte mobile')+'</div><div style="font-size:.75rem;color:var(--slate-400)">Type de collecte</div></div>';
  html+='<div style="padding:12px;background:var(--slate-700);border-radius:8px;text-align:center"><div style="font-size:1.2rem;font-weight:700" translate="no">'+((regions[c.region]||{}).name||c.region)+'</div><div style="font-size:.75rem;color:var(--slate-400)">Région</div></div>';
  html+='</div>';

  html+='<div style="display:flex;gap:8px;flex-wrap:wrap">';
  if(isActive||c.status==='past') html+='<button style="flex:1;padding:10px;border-radius:8px;background:linear-gradient(135deg,var(--amber-500),var(--amber-600));color:var(--on-gold);font-weight:700;border:none;cursor:pointer;font-size:.85rem" onclick="this.closest(\'.modal-overlay\').remove();generateCollecteReport('+c.id+')">📄 Rapport de collecte</button>';
  if(c.status==='future') html+='<button style="flex:1;padding:10px;border-radius:8px;background:var(--amber-500);color:var(--on-gold);font-weight:600;border:none;cursor:pointer;font-size:.85rem" onclick="this.closest(\'.modal-overlay\').remove();openNotifyDonors('+c.id+')">📢 Notifier donneurs</button>';
  html+='<button style="flex:1;padding:10px;border-radius:8px;background:var(--slate-600);color:var(--text);font-weight:600;border:none;cursor:pointer;font-size:.85rem" onclick="this.closest(\'.modal-overlay\').remove();voirSurCarte('+c.id+')">🗺️ Voir sur carte</button>';
  html+='</div></div></div>';

  document.getElementById('modalContainer').innerHTML=html;
}

// ========================= CAMPAGNES MODULE (José TB 2.4.10-12) =========================
function renderCampagnes(){
  if(!document.getElementById('campKpis'))return;
  var r=regions[selectedRegion]; if(!r)return;
  var nameEl=document.getElementById('campRegionName');if(nameEl)nameEl.textContent=r.name;
  // Scale KPIs to region donor base
  var scale=r.activeDonors/8200; // ratio vs Genève
  var sent=Math.round(4218*scale);
  var openRate=(60+Math.round(Math.random()*12));
  var clicks=Math.round(sent*openRate/100*0.21);
  var conversion=(10+Math.round(Math.random()*6)).toFixed(1);
  document.getElementById('campKpis').innerHTML=
    '<div class="kpi"><div class="kpi-value">'+proNb(sent)+'</div><div class="kpi-label">Messages envoyés</div></div>'+
    '<div class="kpi"><div class="kpi-value" style="color:var(--ok-text)">'+openRate+'%</div><div class="kpi-label">Taux d’ouverture</div></div>'+
    '<div class="kpi"><div class="kpi-value" style="color:var(--blue-400)">'+clicks+'</div><div class="kpi-label">Clics</div></div>'+
    '<div class="kpi"><div class="kpi-value" style="color:var(--amber-400)">'+proDec(conversion,1)+'%</div><div class="kpi-label">Conversion</div></div>';

  // Region-specific campaigns
  var critStock=Object.entries(r.stock).filter(function(e){return e[1]<50;});
  var urgentGroupe=critStock.length>0?critStock[0][0].replace('Neg','−').replace('Pos','+').replace('o','O').replace('a','A').replace('b','B'):'';
  var campaigns=[
    critStock.length>0?{name:'Appel urgent '+urgentGroupe+' — '+r.name,type:'SMS',status:'active',sent:Math.round(342*scale),open:'89%',date:'2026-02-17'}:null,
    {name:'Newsletter février — '+r.name,type:'Email',status:'scheduled',sent:0,open:'—',date:'2026-02-20'},
    {name:'Rappel donneurs réguliers — '+r.name,type:'Push',status:'active',sent:Math.round(1250*scale),open:'72%',date:'2026-02-14'},
    {name:'Collectes mobiles mars — '+r.name,type:'SMS',status:'draft',sent:0,open:'—',date:'—'},
    {name:'Semaine du sang Q1 — '+r.name,type:'Email',status:'completed',sent:Math.round(2626*scale),open:'61%',date:'2026-01-08'},
  ].filter(Boolean);
  document.getElementById('campList').innerHTML=campaigns.map(function(c){
    var statusColor=c.status==='active'?'var(--ok-text)':c.status==='scheduled'?'var(--amber-400)':c.status==='draft'?'var(--slate-400)':'var(--blue-400)';
    var statusLabel=c.status==='active'?'Active':c.status==='scheduled'?'Programmée':c.status==='draft'?'Brouillon':'Terminée';
    return '<div style="padding:12px;background:var(--slate-800);border:1px solid var(--slate-600);border-radius:8px;margin-bottom:8px;display:flex;align-items:center;gap:12px;justify-content:space-between;flex-wrap:wrap">'+
      '<div style="flex:1;min-width:150px"><div style="font-weight:600">'+c.name+'</div><div style="font-size:.75rem;color:var(--slate-400)"><span'+(c.type==='Email'?'':' translate="no"')+'>'+c.type+'</span> · '+c.date+'</div></div>'+
      '<span style="padding:3px 10px;border-radius:6px;font-size:.75rem;font-weight:700;background:rgba(var(--gold-rgb),.08);color:'+statusColor+'">'+statusLabel+'</span>'+
      '<div style="font-size:.8rem;color:var(--slate-300)">'+c.sent+' envoyés · '+c.open+' ouvert</div>'+
      '<button style="padding:5px 12px;border-radius:6px;background:var(--slate-600);color:var(--text);font-size:.75rem;font-weight:600;border:none;cursor:pointer" onclick="editCampagneById(this);" data-name="'+encodeURIComponent(c.name)+'" data-type="'+c.type+'" data-status="'+c.status+'" data-date="'+c.date+'">Modifier</button>'+
      '</div>';
  }).join('');

  var templates=[
    {icon:'📅',name:'Rappel de don',desc:'Bonjour {nom}, rappel pour votre don du {date} à {heure}.'},
    {icon:'💛',name:'Remerciement',desc:'Merci {nom} ! Votre don sauve des vies. À bientôt !'},
    {icon:'🚨',name:'Appel urgent',desc:'Besoin urgent de sang {groupe_sanguin}. Donnez maintenant !'},
  ];
  document.getElementById('campTemplates').innerHTML=templates.map(function(t){
    return '<div style="padding:16px;background:var(--slate-800);border:1px solid var(--slate-600);border-radius:10px">'+
      '<div style="font-size:1.5rem;margin-bottom:6px">'+t.icon+'</div>'+
      '<div style="font-weight:700;margin-bottom:4px;font-size:.9rem">'+t.name+'</div>'+
      '<div style="font-size:.8rem;color:var(--slate-400);line-height:1.5;margin-bottom:10px">'+t.desc+'</div>'+
      '<div style="display:flex;gap:6px"><button style="flex:1;padding:6px;border-radius:6px;background:var(--amber-500);color:var(--on-gold);font-weight:600;font-size:.75rem;border:none;cursor:pointer" onclick="showToast(\'success\',\'Modèle «'+t.name+'» utilisé pour nouvelle campagne.\')">Utiliser</button>'+
      '<button style="flex:1;padding:6px;border-radius:6px;background:var(--slate-600);color:var(--text);font-size:.75rem;border:none;cursor:pointer" onclick="openEditTemplate(\''+t.name+'\')">Modifier</button></div>'+
      '</div>';
  }).join('');
}
