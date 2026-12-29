/* Itinéraire et planification des collectes. */
// ========================= ROUTE OPTIMIZATION =========================
function doOptimizeRoute(){
  const btn = document.getElementById('btnOptimize');
  btn.disabled=true;btn.innerHTML='<span class="spinner"></span> Optimisation en cours…';
  setTimeout(function(){
  var r=regions[selectedRegion];
  var startH=document.getElementById('routeStart').value||'08:00';
  var endH=document.getElementById('routeEnd').value||'17:00';
  var startMin=parseInt(startH.split(':')[0])*60+parseInt(startH.split(':')[1]);
  var endMin=parseInt(endH.split(':')[0])*60+parseInt(endH.split(':')[1]);
  var totalMin=endMin-startMin;

  // Get mobile collectes for region (checked sites)
  var mobileSites=allCollectes.filter(function(c){return c.region===selectedRegion&&c.status!=='past'&&c.type==='mobile';});
  if(mobileSites.length===0) mobileSites=allCollectes.filter(function(c){return c.region===selectedRegion&&c.type==='mobile';}).slice(0,4);
  mobileSites=mobileSites.slice(0,4); // max 4 stops

  // Build depot name from region
  var depotNames={geneve:'Dépôt CTS Champel',vaud:'Dépôt TIR CRS Épalinges',berne:'Dépôt TIR CRS Berne',zurich:'Dépôt BSD SRK Zürich',valais:'Dépôt CRS Sion',fribourg:'Dépôt STS Fribourg',neuchatel:'Dépôt STS Neuchâtel',jura:'Dépôt STS Delémont',tessin:'Dépôt ST CRS Lugano'};
  var depotName=depotNames[selectedRegion]||'Dépôt CTS '+r.name;

  // Build timeline
  var stops=[];
  var curMin=startMin-15; // 15min before for setup
  stops.push({order:1,name:depotName,time:formatMin(curMin),duration:'15min',type:'other'});
  curMin=startMin;

  var totalDonors=0;
  var collecteTime=Math.floor((totalMin-45-15)/mobileSites.length); // minus lunch + setup, divide among sites
  mobileSites.forEach(function(site,i){
    var donors=site.prev||Math.round(collecteTime/60*5);
    totalDonors+=donors;
    var durH=Math.floor(collecteTime/60);
    var durM=collecteTime%60;
    var durStr=durH>0?durH+'h'+(durM>0?(durM<10?'0':'')+durM:''):(durM+'min');
    stops.push({order:stops.length+1,name:site.lieu+' — '+site.ville,time:formatMin(curMin),duration:durStr,donors:donors,type:'collecte'});
    curMin+=collecteTime;
    // Add lunch after 2nd stop if there are 3+ stops
    if(i===1&&mobileSites.length>=3){
      stops.push({order:stops.length+1,name:'Pause déjeuner',time:formatMin(curMin),duration:'45min',type:'pause'});
      curMin+=45;
    }
  });
  stops.push({order:stops.length+1,name:'Retour '+depotName.replace('Dépôt ',''),time:formatMin(curMin),duration:null,type:'other'});

  // Compute distances (rough km from quartier spread)
  var totalDist=(5+mobileSites.length*4+Math.random()*5).toFixed(1);
  var savKm=(2+Math.random()*3).toFixed(1);
  var savMin=Math.round(15+Math.random()*25);
  var savCO2=(savKm*0.25).toFixed(1);
  var totalTimeH=Math.floor((curMin-startMin+15)/60);
  var totalTimeM=(curMin-startMin+15)%60;
  var totalTimeStr=totalTimeH+'h'+(totalTimeM>0?(totalTimeM<10?'0':'')+totalTimeM:'');

  // Alerts per region
  var alertPool={
    geneve:[{type:'traffic',msg:'Trafic dense Pont du Mont-Blanc 11h-12h → Itinéraire via Jonction'},{type:'priority',msg:'Donneurs O- confirmés à '+((mobileSites[0]||{}).lieu||r.name)+' (priorité stock critique)'}],
    vaud:[{type:'traffic',msg:'Travaux A1 sortie Morges → Déviation par route cantonale (+8 min)'},{type:'priority',msg:'2 donneurs Duffy négatif convoqués à Lausanne'}],
    berne:[{type:'traffic',msg:'Fermeture Monbijoustrasse 10h-14h → Passage par Kirchenfeld'},{type:'priority',msg:'Stock B- critique à Berne, 4 donneurs B- notifiés'}],
    zurich:[{type:'traffic',msg:'Manifestation Bahnhofstrasse 12h → Passage par Limmatquai'},{type:'priority',msg:'3 donneurs O- confirmés à Oerlikon'}],
    valais:[{type:'traffic',msg:'Col du Simplon fermé, itinéraire Haut-Valais via autoroute'},{type:'priority',msg:'Stock plaquettes bas à Sion, collecte CP prioritaire'}],
  };
  var alerts=alertPool[selectedRegion]||[{type:'priority',msg:'Stock O- sous seuil critique — prioriser donneurs universels'},{type:'traffic',msg:'Conditions normales de circulation'}];

  var result = {
    totalDist:parseFloat(totalDist),totalTime:totalTimeStr,totalDonors:totalDonors,
    savings:{km:parseFloat(savKm),time:savMin+'min',co2:parseFloat(savCO2)},
    stops:stops,
    alerts:alerts
  };

  function formatMin(m){var h=Math.floor(m/60);var mm=m%60;return (h<10?'0':'')+h+':'+(mm<10?'0':'')+mm;}
  const el = document.getElementById('routeResults');
  el.classList.remove('hidden');
  el.innerHTML = `
    <div>
      <div class="card" style="border-color:rgba(var(--ok-rgb),.35)">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem;flex-wrap:wrap;gap:.5rem">
          <div class="card-title" role="heading" aria-level="2" style="margin-bottom:0"><svg style="stroke:var(--ok-text)" viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>Itinéraire optimisé</div>
          <div class="route-savings" translate="no">
            <span class="saving-badge km">-${proDec(result.savings.km,1)} km</span>
            <span class="saving-badge time">-${result.savings.time}</span>
            <span class="saving-badge co2">-${proDec(result.savings.co2,1)} kg CO₂</span>
          </div>
        </div>
        <div class="route-kpis">
          <div class="route-kpi"><div class="val">${proDec(result.totalDist,1)} km</div><div class="lbl">Distance totale</div></div>
          <div class="route-kpi"><div class="val">${result.totalTime}</div><div class="lbl">Durée totale</div></div>
          <div class="route-kpi"><div class="val" style="color:var(--amber-400)">${result.totalDonors}</div><div class="lbl">Donneurs prévus</div></div>
        </div>
        <div class="timeline">
          ${result.stops.map((s,i)=>`
            <div class="timeline-item">
              <div class="timeline-marker">
                <div class="timeline-dot ${s.type}">${s.order}</div>
                ${i<result.stops.length-1?'<div class="timeline-line"></div>':''}
              </div>
              <div class="timeline-content">
                <div style="display:flex;align-items:flex-start;justify-content:space-between">
                  <div><div class="t-name"${s.type==='collecte'?' translate="no"':''}>${s.name}</div><div class="t-meta" translate="no">${s.time}${s.duration?' • '+s.duration:''}</div></div>
                  ${s.donors?`<span class="donors-badge">${s.donors} <span>donneurs</span></span>`:''}
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="card">
        <div class="card-title" role="heading" aria-level="2" style="margin-bottom:.75rem"><svg style="stroke:var(--amber-400)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>Alertes temps réel</div>
        ${result.alerts.map(a=>`<div class="route-alert ${a.type}"><span style="margin-right:.5rem">${a.type==='traffic'?'🚗':'🩸'}</span>${a.msg}</div>`).join('')}
      </div>
      <div class="route-btns">
        <button class="btn-gps" onclick="showToast('success','🗺️ Itinéraire envoyé au GPS du bus '+document.getElementById('routeBus').value+'. Navigation démarrée.')"><svg style="width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>Envoyer au GPS</button>
        <button class="btn-notify" onclick="showToast('success','📢 '+Math.round(regions[selectedRegion].activeDonors*0.04)+' donneurs sur le parcours notifiés par SMS + push.')"><svg style="width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2" viewBox="0 0 24 24"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>Notifier donneurs</button>
      </div>
    </div>
  `;
  btn.disabled=false;
  btn.innerHTML='<svg style="width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2" viewBox="0 0 24 24"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg> Optimiser l’itinéraire';
  },2500);
}

// ========================= PLANNING TABLE =========================
function renderPlanTable(){
  const body = document.getElementById('planBody');
  const now = new Date();
  var maxDate = new Date(now);
  if(typeof planPeriod==='undefined'||planPeriod==='week') maxDate.setDate(now.getDate()+7);
  else if(planPeriod==='month') maxDate.setMonth(now.getMonth()+1);
  else maxDate.setFullYear(now.getFullYear()+1);
  const rows = allCollectes.filter(c=>{
    if(c.region!==selectedRegion) return false;
    if(c.status==='past') return false;
    var d=new Date(c.date);
    return d<=maxDate;
  }).sort((a,b)=>new Date(a.date)-new Date(b.date));
  // affichage par 12 lignes, « Afficher la suite » pour les suivantes
  if(!window.planVue) window.planVue={cle:'',n:12};
  var cle=selectedRegion+'|'+planPeriod; if(planVue.cle!==cle){ planVue.cle=cle; planVue.n=12; }
  var suite=document.getElementById('planSuite');
  if(suite){ if(rows.length>planVue.n){ suite.hidden=false; suite.innerHTML='<button type="button" onclick="planVue.n+=12;renderPlanTable();var b=document.querySelector(\'#planSuite button\');if(b)b.focus()">Afficher la suite</button><span>'+planVue.n+' affichées sur '+rows.length+'</span>'; } else { suite.hidden=true; suite.innerHTML=''; } }
  body.innerHTML = rows.slice(0,planVue.n).map(c=>{
    const d = new Date(c.date);
    const dateStr = proDate(d,{weekday:'short',day:'numeric',month:'short'});
    return `<tr style="cursor:pointer;transition:background .15s" onclick="openCollecteDetail(${c.id})" onmouseover="this.style.background='rgba(var(--gold-rgb),.05)'" onmouseout="this.style.background=''">
      <td data-date="${c.date}" translate="no">${dateStr}</td>
      <td translate="no"><strong>${c.lieu}</strong><br><span class="plan-sub">${c.ville}</span></td>
      <td><span class="type-badge ${c.type==='fixe'?'type-fixe':'type-mobile'}">${c.type}</span></td>
      <td style="color:var(--slate-400)">${c.heure}</td>
      <td>~${c.prev} dons</td>
      <td><span class="status-badge ${c.status==='active'?'status-active':'status-planned'}">${c.status==='active'?'En cours':'Planifié'}</span></td>
    </tr>`;
  }).join('');
  if(rows.length===0) body.innerHTML='<tr><td colspan="6" style="text-align:center;color:var(--slate-500);padding:2rem">Aucune collecte planifiée pour cette période</td></tr>';
  // Update count
  var countEl=document.getElementById('planCount');
  if(countEl) countEl.innerHTML=rows.length+' <span>collecte'+(rows.length>1?'s':'')+'</span>';
  // Campaign section
  var cp=document.getElementById('campaignPanel');
  if(cp){
    var r=regions[selectedRegion];
    var underserved=r.quartiers.filter(q=>q.needScore>=0.75).map(q=>q.name);
    var cpOuvert=!!cp.querySelector('details[open]');
    cp.innerHTML='<details class="pro-repli"'+(cpOuvert?' open':'')+'><summary><div class="card-title" role="heading" aria-level="2"><svg style="stroke:var(--amber-400);width:18px;height:18px" viewBox="0 0 24 24"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>Outils de campagne — '+r.name+'</div></summary><div class="pro-repli-corps">'+
    '<div class="grid-2" style="margin-bottom:1rem">'+
    '<div style="padding:1rem;background:rgba(var(--gold-rgb),.05);border:1px solid rgba(var(--gold-rgb),.2);border-radius:.5rem"><div style="font-weight:700;margin-bottom:.5rem">📢 Zones prioritaires</div><div style="font-size:.8rem;color:var(--slate-300);line-height:1.7">'+(underserved.length?'Quartiers sous-desservis (needScore ≥0.75) :<br><b style="color:var(--amber-400)" translate="no">'+underserved.join(', ')+'</b><br>→ Planifier des collectes mobiles en priorité':'<span style="color:var(--ok-text)">✓ Bonne couverture géographique</span>')+'</div></div>'+
    '<div style="padding:1rem;background:rgba(var(--ok-rgb),.05);border:1px solid rgba(var(--ok-rgb),.2);border-radius:.5rem"><div style="font-weight:700;margin-bottom:.5rem">📊 Recommandations IA</div><div style="font-size:.8rem;color:var(--slate-300);line-height:1.7">'+
    'Nouveaux donneurs/mois : <b>'+r.newDonors+'</b> (cible : '+(Math.round(r.pop/1500))+')<br>'+
    'Groupes critiques : <b style="color:var(--red-400)">'+(r.stock.oNeg<50?'O− ('+r.stock.oNeg+'%) ':'')+(r.stock.bNeg<50?'B− ('+r.stock.bNeg+'%) ':'')+'</b><br>'+
    'Suggestion : campagne ciblée '+(['réseaux sociaux','universités','entreprises','associations communautaires'][Math.floor(Math.random()*4)])+
    '</div></div></div>'+
    '<div style="display:flex;gap:.5rem;flex-wrap:wrap">'+
    '<button class="tab" style="font-size:.75rem;padding:.4rem .8rem" onclick="showToast(\'success\',\'✓ Action lancée avec succès.\')">📧 Générer email de campagne</button>'+
    '<button class="tab" style="font-size:.75rem;padding:.4rem .8rem" onclick="showToast(\'success\',\'✓ Action lancée avec succès.\')">📱 SMS d’appel aux donneurs</button>'+
    '<button class="tab" style="font-size:.75rem;padding:.4rem .8rem" onclick="showToast(\'success\',\'✓ Action lancée avec succès.\')">🎯 Campagne groupes rares</button>'+
    '<button class="tab" style="font-size:.75rem;padding:.4rem .8rem" onclick="showToast(\'success\',\'✓ Action lancée avec succès.\')">📋 Export planning PDF</button>'+
    '</div></div></details>';
  }
}
var planPeriod='week';
function setPeriod(btn){
  document.querySelectorAll('.period-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  // d'après la position du bouton (Semaine, Mois, Année), et non son texte, qui change avec la langue
  planPeriod=['week','month','year'][[].indexOf.call(document.querySelectorAll('.period-btn'),btn)]||'year';
  renderPlanTable();
}

// ========================= ROUTE (dynamic per region) =========================
function renderRoute(){
  var r=regions[selectedRegion];
  // Dynamic bus selector
  var bs=document.getElementById('routeBus');
  if(bs){
    var abbr=selectedRegion.substring(0,2).toUpperCase();
    bs.innerHTML='<option value="'+abbr+'-1" translate="no">Bus '+abbr+'-1 ('+r.name+')</option><option value="'+abbr+'-2" translate="no">Bus '+abbr+'-2 ('+r.name+')</option>';
  }
  // Dynamic sites from collectes
  var sl=document.getElementById('routeSitesList');
  if(sl){
    var sites=allCollectes.filter(function(c){return c.region===selectedRegion&&c.status!=='past'&&c.type==='mobile';});
    if(sites.length===0) sites=allCollectes.filter(function(c){return c.region===selectedRegion&&c.type==='mobile';}).slice(0,4);
    var prios=['prio-high','prio-medium','prio-low'];var prioLabels=['Prioritaire','Moyen','Normal'];
    sl.innerHTML=sites.slice(0,6).map(function(c,i){
      var pi=Math.min(i,2);
      return '<div class="site-row"><div><input type="checkbox" checked aria-label="'+String(c.lieu).replace(/"/g,'&quot;')+'"> <span translate="no">'+c.lieu+'</span></div><div style="display:flex;align-items:center;gap:.5rem"><span style="font-size:.75rem;color:var(--dim)">~'+c.prev+' dons</span><span class="prio-badge '+prios[pi]+'">'+prioLabels[pi]+'</span></div></div>';
    }).join('');
    if(sites.length===0) sl.innerHTML='<div style="padding:1rem;text-align:center;color:var(--slate-500);font-size:.85rem">Aucun site mobile planifié</div>';
  }
}
