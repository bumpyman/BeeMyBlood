/* Région choisie, alertes, indicateurs, stocks et collectes en cours. */
// ========================= REGION =========================
function changeRegion(){
  selectedRegion = document.getElementById('regionSelect').value;
  // Update header with site-specific info
  var r=regions[selectedRegion];
  var siteEl=document.getElementById('headerSiteName');
  if(siteEl) siteEl.textContent=r.name; // la région seule : ni établissement ni nom de médecin dans l'en-tête
  var bbSite=document.getElementById('proBotSite');
  // l'en-tête de BeeBot Pro garde son statut fixe (prototype de recherche) : aucun état « connecté » à un centre
  var pslSite=document.getElementById('pslSiteName');
  if(pslSite) pslSite.textContent=r.site||r.name;
  renderAll();
  if(currentTab==='carto') initMap();
  if(currentTab==='twin') initTwinMap();
}

// ========================= RENDER ALL =========================
function renderAll(){
  try{updateDatetime();}catch(e){console.error('updateDatetime',e);}
  try{renderAlerts();}catch(e){console.error('renderAlerts',e);}
  try{renderKPIs();}catch(e){console.error('renderKPIs',e);}
  try{renderDashboardStocks();}catch(e){console.error('renderDashboardStocks',e);}
  try{renderCampagnes();}catch(e){console.error('renderCampagnes',e);}
  try{populateSimSites();}catch(e){console.error('populateSimSites',e);}
  try{renderActiveCollectes();}catch(e){console.error('renderActiveCollectes',e);}
  try{renderRoute();}catch(e){console.error('renderRoute',e);}
  if(currentTab==='carto'){try{initMap();filterCollectes();populateSimSites();setTimeout(function(){if(map)map.invalidateSize();},200);}catch(e){console.error('carto',e);}}
  if(currentTab==='stocks'){try{renderStocks();}catch(e){console.error('stocks',e);}}
  if(currentTab==='campagnes'){try{renderCampagnes();}catch(e){console.error('campagnes',e);}}
  if(currentTab==='collectes'){try{renderPlanTable();}catch(e){console.error('planTable',e);}}
  if(currentTab==='equity'){try{renderEquity();}catch(e){console.error('equity',e);}}
}

function updateDatetime(){
  const now = new Date();
  const el = document.getElementById('datetimeDisplay');
  el.setAttribute('translate','no'); // date déjà écrite dans la langue choisie
  el.textContent = proDate(now,{weekday:'long',day:'numeric',month:'long',year:'numeric'})+' • '+now.toLocaleTimeString(/^rm/.test(proLoc())?'fr-CH':proLoc(),{hour:'2-digit',minute:'2-digit'});
}

// ========================= ALERTS =========================
function renderAlerts(){
  if(!regions[selectedRegion])return;
  var systemAlerts = getRegionAlerts();
  const count = systemAlerts.filter(a=>a.type==='critical').length;
  document.getElementById('alertCount').textContent = count;
  const body = document.getElementById('alertsBody');
  body.innerHTML = systemAlerts.map(a=>`
    <div class="alert-item ${a.type}">
      <svg style="width:20px;height:20px;flex-shrink:0;margin-top:2px;stroke:${a.type==='critical'?'var(--red-400)':a.type==='warning'?'var(--amber-400)':a.type==='success'?'var(--ok-text)':'var(--blue-400)'};fill:none;stroke-width:2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      <div style="flex:1;min-width:0">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:.5rem">
          <div class="alert-title">${a.title}</div>
          <span class="alert-time">${a.time}</span>
        </div>
        <div class="alert-desc">${a.desc}</div>
        ${a.action?`<span class="alert-action" style="cursor:pointer" data-action="${a.action}" onclick="doAlertAction(this.getAttribute('data-action'),'${a.type}')">${a.action}</span>`:''}
      </div>
    </div>
  `).join('');
}
function toggleAlerts(){toggleProAcc(document.querySelector('#panel-dashboard .pro-acc.open .pro-acc-head'));}
function toggleProAcc(head){
  if(!head)return;
  var acc=head.closest('.pro-acc');
  if(acc){acc.classList.toggle('open');if(head.hasAttribute('aria-expanded'))head.setAttribute('aria-expanded',acc.classList.contains('open')?'true':'false');}
}

// ========================= KPIs =========================
function renderKPIs(){
  const r = regions[selectedRegion]; if(!r) return;
  const trendHtml = r.trend>=0
    ? `<span class="trend-up">▲ +${r.trend}%</span>`
    : `<span class="trend-down">▼ ${r.trend}%</span>`;
  const stockBadge = r.stock.oNeg>=50?'<span class="badge-ok">OK</span>':'<span class="badge-crit">Critique</span>';
  document.getElementById('kpiGrid').innerHTML = `
    <div class="kpi"><div class="kpi-header"><svg style="stroke:var(--blue-400)" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>${trendHtml}</div><div class="kpi-value">${proNb(r.donors)}</div><div class="kpi-label">Donneurs inscrits</div><div class="kpi-sub">${proNb(r.activeDonors)} actifs • ${r.newDonors} nouveaux/mois</div></div>
    <div class="kpi"><div class="kpi-header"><svg style="stroke:var(--red-400)" viewBox="0 0 24 24"><path d="M12 2.69l5.66 5.66a8 8 0 11-11.31 0z"/></svg><span style="font-size:.75rem;color:var(--slate-400)">Aujourd’hui</span></div><div class="kpi-value">${r.fulfilled}<span style="font-size:1.1rem;color:var(--slate-400)">/${r.need}</span></div><div class="kpi-label">Dons réalisés / Objectif</div><div class="progress"><div class="progress-fill" style="width:${(r.fulfilled/r.need*100).toFixed(0)}%;background:linear-gradient(90deg,var(--red-500),var(--amber-500))"></div></div></div>
    <div class="kpi"><div class="kpi-header"><svg style="stroke:var(--amber-400)" viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>${stockBadge}</div><div class="kpi-value">${r.stock.oNeg}%</div><div class="kpi-label">Stock O négatif</div><div class="kpi-sub">Seuil sécurité : 50%</div></div>
    <div class="kpi"><div class="kpi-header"><svg style="stroke:var(--purple-400)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg></div><div class="kpi-value">${(r.equity*100).toFixed(0)}%</div><div class="kpi-label">Indice d’équité</div><div class="kpi-sub">${r.criticalPatients} patients critiques suivis</div></div>
  `;
}

// ========================= STOCKS =========================
function renderDashboardStocks(){
  const r = regions[selectedRegion]; if(!r) return;
  const labels = {oNeg:'O−',oPos:'O+',aNeg:'A−',aPos:'A+',bNeg:'B−',bPos:'B+',abNeg:'AB−',abPos:'AB+'};
  const cols = Object.entries(r.stock).map(([k,v])=>{
    const color = v>=70?'var(--ok)':v>=50?'var(--amber-500)':'var(--red-500)';
    const grad = v>=70?'from-green-600 to-green-400':v>=50?'from-amber-600 to-amber-400':'from-red-600 to-red-400';
    return `<div class="stock-col"><div class="stock-label">${labels[k]}</div><div class="stock-bar"><div class="stock-bar-fill" style="height:${v}%;background:${color}"></div><div class="stock-bar-value">${v}%</div></div></div>`;
  }).join('');
  document.getElementById('stockCard').innerHTML = `
    <div class="grid-8">${cols}</div>
    <div class="stock-legend"><span><span class="dot" style="background:var(--ok)"></span>≥70% Optimal</span><span><span class="dot" style="background:var(--amber-500)"></span>50-69% Vigilance</span><span><span class="dot" style="background:var(--red-500)"></span><50% Critique</span></div>
  `;
}

// ========================= ACTIVE COLLECTES =========================
function renderActiveCollectes(){
  if(!regions[selectedRegion]) return;
  const active = allCollectes.filter(c=>c.status==='active'&&c.region===selectedRegion);
  const rows = active.map(c=>{
    const pct = c.actual?((c.actual/c.capacity)*100).toFixed(0):0;
    return `<div class="collecte-row">
      <div class="dot-live ${c.type}"></div>
      <div class="collecte-info" translate="no"><div class="collecte-name">${c.lieu}</div><div class="collecte-meta">${c.ville} • ${c.heure}</div></div>
      <div class="collecte-stats"><div><span class="big">${c.actual||'—'}</span><span class="dim">/${c.capacity}</span></div><div class="collecte-progress"><div class="collecte-progress-fill" style="width:${pct}%"></div></div></div>
    </div>`;
  }).join('');
  document.getElementById('activeCollectesCard').innerHTML = `${rows}`;
}
