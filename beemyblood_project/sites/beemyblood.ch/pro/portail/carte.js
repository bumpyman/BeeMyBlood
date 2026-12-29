/* Carte des besoins, des donneurs et des collectes. */
// ========================= MAP (Leaflet) =========================
function toggleMapFS(){
  var w=document.getElementById('mapWrap');
  if(w.classList.contains('fullscreen')){
    w.classList.remove('fullscreen');
    document.body.classList.remove('map-fullscreen');
    document.body.style.overflow='';
    w.querySelector('.map-fs-btn').textContent='⛶';
    if(document.fullscreenElement){try{document.exitFullscreen().catch(function(){});}catch(e){}}
    else if(document.webkitFullscreenElement){try{document.webkitExitFullscreen();}catch(e){}}
  } else {
    w.classList.add('fullscreen');
    document.body.classList.add('map-fullscreen');
    document.body.style.overflow='hidden';
    w.querySelector('.map-fs-btn').textContent='✕';
    var fsEl=document.documentElement;
    if(fsEl.requestFullscreen)fsEl.requestFullscreen().catch(function(){});
    else if(fsEl.webkitRequestFullscreen)fsEl.webkitRequestFullscreen();
    else if(fsEl.msRequestFullscreen)fsEl.msRequestFullscreen();
  }
  setTimeout(function(){if(map)map.invalidateSize();},100);
}

function initMap(){
  const r = regions[selectedRegion];
  document.getElementById('mapRegionName').textContent = r.name;

  if(map){map.remove();map=null;}
  map = L.map('map',{zoomControl:true}).setView(r.center, r.zoom);

  // Heatmap legend (Leaflet native control)
  var legend=L.control({position:'bottomleft'});
  legend.onAdd=function(){
    var d=L.DomUtil.create('div','map-legend-ctrl');
    d.id='mapLegendCtrl';
    d.innerHTML='<div id="legendTitle" style="font-weight:700;color:var(--gold);margin-bottom:4px;font-size:.8rem">🗺️ Couche : Collectes</div>'
      +'<div id="legendContent" style="line-height:1.5;color:var(--text);font-size:.75rem">Marqueurs = sites de collecte</div>'
      +'<div id="legendGradient" style="display:none;margin-top:8px">'
      +'<div style="display:flex;align-items:center;gap:6px">'
      +'<span style="color:var(--ok-text);font-size:.75rem">Faible</span>'
      +'<div style="flex:1;height:10px;border-radius:5px;background:linear-gradient(90deg,var(--ok),var(--ok-text),var(--warn),var(--crit),var(--red))"></div>'
      +'<span style="color:var(--crit-text);font-size:.75rem">Élevé</span></div></div>';
    return d;
  };
  legend.addTo(map);
  // Also inject a fallback legend outside Leaflet (in case Leaflet hides it)
  var mw=document.getElementById('map').parentNode;
  if(!document.getElementById('mapLegendFallback')){
    var fb=document.createElement('div');
    fb.id='mapLegendFallback';
    fb.style.cssText='position:absolute;bottom:12px;left:12px;z-index:9999;background:rgba(var(--dark-rgb),.92);backdrop-filter:blur(8px);border:1px solid rgba(var(--gold-rgb),.25);border-radius:8px;padding:10px 14px;font-size:.75rem;max-width:280px;color:var(--text);line-height:1.4;box-shadow:0 2px 12px rgba(0,0,0,.5);pointer-events:none';
    fb.innerHTML='<div id="legendTitle2" style="font-weight:700;color:var(--gold);margin-bottom:4px;font-size:.8rem">🗺️ Couche : Collectes</div>'
      +'<div id="legendContent2" style="line-height:1.5;color:var(--text)">Marqueurs = sites de collecte</div>'
      +'<div id="legendGradient2" style="display:none;margin-top:8px">'
      +'<div style="display:flex;align-items:center;gap:6px">'
      +'<span style="color:var(--ok-text);font-size:.75rem">Faible</span>'
      +'<div style="flex:1;height:10px;border-radius:5px;background:linear-gradient(90deg,var(--ok),var(--ok-text),var(--warn),var(--crit),var(--red))"></div>'
      +'<span style="color:var(--crit-text);font-size:.75rem">Élevé</span></div></div>';
    mw.appendChild(fb);
  }

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
    attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',maxZoom:19
  }).addTo(map);
  map.getContainer().classList.add('map-dark');
  if(map.attributionControl) map.attributionControl.getContainer().setAttribute('translate','no');

  setTimeout(()=>map.invalidateSize(),150);

  mapMarkers=[];mapCircles=[];
  updateMapLayer();
  filterCollectes();
}

function getNeedColor(s){return s>=.8?'var(--crit)':s>=.6?'var(--warn)':'var(--ok)';}
function getDonorColor(donors,pop){const r=donors/pop;return r>.04?'var(--ok)':r>.025?'var(--warn)':'var(--crit)';}

function updateMapLayer(){
  if(!map||!regions[selectedRegion])return;
  mapMarkers.forEach(m=>map.removeLayer(m));
  mapCircles.forEach(c=>map.removeLayer(c));
  mapMarkers=[];mapCircles=[];

  const r = regions[selectedRegion];
  const layer = document.getElementById('mapLayer').value;
  const heatmap = document.getElementById('heatmapToggle').checked;

  // Heatmap layer (real heat gradient via leaflet.heat)
  // Update legend (both Leaflet control + fallback)
  var lgT=document.getElementById('legendTitle'),lgC=document.getElementById('legendContent'),lgG=document.getElementById('legendGradient');
  var lgT2=document.getElementById('legendTitle2'),lgC2=document.getElementById('legendContent2'),lgG2=document.getElementById('legendGradient2');
  if(lgT||lgT2){
    var descs={
      collectes:['Collectes','Marqueurs = sites (bleu = en cours, orange = planifié)',false],
      besoins:['Besoins transfusionnels','Heatmap : score de besoin par quartier (population, pathologies, fréquence des collectes). Plus c’est rouge, plus le besoin est élevé.',true],
      donneurs:['Densité de donneurs','Heatmap : ratio donneurs actifs / population. Rouge = faible densité de donneurs.',true],
      stocks:['Niveau des stocks','Heatmap : niveau moyen des stocks PSL. Rouge = stocks critiques.',true]};
    var d=descs[layer]||descs.collectes;
    var title='🗺️ Couche : '+d[0];
    if(lgT){lgT.textContent=title;lgC.textContent=d[1];if(lgG)lgG.style.display=(heatmap&&d[2])?'block':'none';}
    if(lgT2){lgT2.textContent=title;lgC2.textContent=d[1];if(lgG2)lgG2.style.display=(heatmap&&d[2])?'block':'none';}
  }
  if(heatmap){
    // Heatmap via large blurred CSS circles
    // Color ramp: 5 stops from blue (low) to red (high)
    var ramp=[[15,149,241],[66,162,228],[242,169,59],[230,110,103],[179,38,30]];
    function heatColor(t){
      t=Math.max(0,Math.min(1,t));
      var idx=t*(ramp.length-1), lo=Math.floor(idx), hi=Math.min(lo+1,ramp.length-1), f=idx-lo;
      return 'rgb('+Math.round(ramp[lo][0]+(ramp[hi][0]-ramp[lo][0])*f)+','
        +Math.round(ramp[lo][1]+(ramp[hi][1]-ramp[lo][1])*f)+','
        +Math.round(ramp[lo][2]+(ramp[hi][2]-ramp[lo][2])*f)+')';
    }
    r.quartiers.forEach(q=>{
      var intensity;
      if(layer==='besoins') intensity=q.needScore||0;
      else if(layer==='donneurs') intensity=Math.min(1,(q.donors/q.pop)*20);
      else if(layer==='stocks'){var avg=Object.values(r.stock).reduce((a,b)=>a+b,0)/8;intensity=1-(avg/100);}
      else {
        // Collectes: needScore normalized to span full color range
        intensity=Math.max(0,(q.needScore-0.4)/0.6);
      }
      var circle=L.circle([q.lat,q.lng],{
        radius:Math.max(800,intensity*2800),
        color:'transparent',
        fillColor:heatColor(intensity),
        fillOpacity:0.4,
        className:'heat-circle'
      }).addTo(map);
      mapCircles.push(circle);
    });
  }

  // Quartier circles (subtle rings when heatmap off)
  r.quartiers.forEach(q=>{
    let color,radius,fillOpacity;
    if(layer==='besoins'){color=getNeedColor(q.needScore);radius=Math.max(400,q.needScore*1000);fillOpacity=heatmap?0:.12;}
    else if(layer==='donneurs'){color=getDonorColor(q.donors,q.pop);radius=Math.max(400,(q.donors/q.pop)*15000);fillOpacity=heatmap?0:.12;}
    else if(layer==='stocks'){color=r.stock.oNeg>=50?'var(--ok)':'var(--crit)';radius=600;fillOpacity=heatmap?0:.1;}
    else{color='var(--muted)';radius=400;fillOpacity=heatmap?0:.08;}

    if(!heatmap){
      const circle=L.circle([q.lat,q.lng],{radius,color:color,fillColor:color,fillOpacity,weight:1,opacity:.4}).addTo(map);
      mapCircles.push(circle);
    }

    // Marker
    const hasCollecte = allCollectes.some(c=>c.quartier===q.id && c.status==='active');
    const iconColor = hasCollecte?'var(--ok)':color;
    const icon = L.divIcon({
      className:'',
      html:`<div class="custom-marker" style="width:28px;height:28px;background:${iconColor};${hasCollecte?'animation:pulse 2s infinite;':''}">${layer==='besoins'?Math.round(q.needScore*100):layer==='donneurs'?q.donors:''}</div>`,
      iconSize:[28,28],iconAnchor:[14,14]
    });
    const marker = L.marker([q.lat,q.lng],{icon,title:q.name}).addTo(map);
    marker.bindPopup(`<strong translate="no">${q.name}</strong><br>Pop: ${proNb(q.pop)}<br>Donneurs: ${q.donors}<br>Score besoin: ${Math.round(q.needScore*100)}%<br>Dernière collecte: ${q.lastCollecte}${hasCollecte?'<br><span style="color:var(--ok-text)">● Collecte active</span>':''}`);
    marker.on('click',()=>showQuartierDetail(q));
    mapMarkers.push(marker);
  });

  // Fixed centers
  const fixedCenters = [
    {name:'HUG — Centre fixe',lat:46.1935,lng:6.1490,active:true},
    ...(selectedRegion==='vaud'?[{name:'CHUV — Centre fixe',lat:46.5254,lng:6.6428,active:true}]:[]),
    ...(selectedRegion==='valais'?[{name:'Hôpital de Sion',lat:46.2340,lng:7.3510,active:true}]:[]),
  ];
  if(selectedRegion==='geneve'||selectedRegion==='vaud'||selectedRegion==='valais'){
    fixedCenters.forEach(fc=>{
      const icon = L.divIcon({
        className:'',
        html:`<div style="background:var(--red);border:2px solid var(--card);border-radius:6px;width:30px;height:30px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:14px;color:#fff;box-shadow:0 2px 8px rgba(0,0,0,.4)">H</div>`,
        iconSize:[30,30],iconAnchor:[15,15]
      });
      const m = L.marker([fc.lat,fc.lng],{icon,title:fc.name}).addTo(map);
      m.bindPopup(`<strong>${fc.name}</strong><br><span style="color:var(--ok-text)">● Centre permanent actif</span>`);
      mapMarkers.push(m);
    });
  }

  // ALL collectes on map (active + future) — geolocated
  allCollectes.filter(c=>c.region===selectedRegion&&c.status!=='past').forEach(c=>{
    let lat,lng;
    if(c.lat&&c.lng){lat=c.lat;lng=c.lng;}
    else{const q=r.quartiers.find(q=>q.id===c.quartier);if(q){lat=q.lat+(Math.random()-.5)*.005;lng=q.lng+(Math.random()-.5)*.005;}else return;}
    const isActive=c.status==='active';
    const bg=isActive?'var(--ok)':'var(--warn)';
    const border='var(--card)';
    const emoji=c.type==='fixe'?'🏥':'🚌';
    const anim=isActive?'animation:pulse 2s infinite;':'';
    const icon=L.divIcon({className:'',html:`<div style="background:${bg};border:2px solid ${border};border-radius:8px;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:13px;box-shadow:0 2px 8px rgba(0,0,0,.3);${anim}cursor:pointer">${emoji}</div>`,iconSize:[28,28],iconAnchor:[14,14]});
    const m=L.marker([lat,lng],{icon,title:c.lieu+', '+c.ville}).addTo(map);
    const pct=c.actual?((c.actual/c.capacity)*100).toFixed(0)+'%':'—';
    m.bindPopup(`<div style="min-width:200px"><strong translate="no">${c.lieu}</strong><br><span style="color:var(--muted)" translate="no">${c.ville} · ${proDate(c.date,{weekday:'short',day:'numeric',month:'short'})}</span><br>⏰ ${c.heure}<br>${isActive?'<span style="color:var(--ok-text)">● EN COURS</span> · '+pct+' rempli':'<span style="color:var(--warn)">◆ Planifiée</span> · ~'+c.prev+' prévus'}<br>Capacité: ${c.capacity} dons<br><button onclick="openCollecteDetail(${c.id})" style="margin-top:6px;padding:4px 12px;border-radius:4px;background:var(--gold);color:var(--on-gold);border:none;font-weight:600;cursor:pointer;font-size:12px">Voir détails</button></div>`);
    mapMarkers.push(m);
  });
}

function showQuartierDetail(q){
  const el = document.getElementById('quartierDetail');
  el.classList.remove('hidden');
  const qCollectes = allCollectes.filter(c=>c.quartier===q.id && c.status!=='past').slice(0,3);
  el.innerHTML = `
    <h4 aria-level="3"><span translate="no">${q.name}</span> <button class="close-btn" onclick="document.getElementById('quartierDetail').classList.add('hidden')">✕</button></h4>
    <div class="quartier-grid">
      <div class="quartier-stat"><div class="val">${proNb(q.pop)}</div><div class="lbl">Population</div></div>
      <div class="quartier-stat"><div class="val">${q.donors}</div><div class="lbl">Donneurs</div></div>
      <div class="quartier-stat"><div class="val">${q.collectes}</div><div class="lbl">Collectes/an</div></div>
      <div class="quartier-stat"><div class="val" style="color:${getNeedColor(q.needScore)}">${Math.round(q.needScore*100)}%</div><div class="lbl">Score besoin</div></div>
    </div>
    <p style="font-size:.85rem;color:var(--slate-400)">Dernière collecte : ${q.lastCollecte}</p>
    ${qCollectes.length?`<p style="font-size:.85rem;font-weight:600;margin-top:.75rem">Collectes planifiées :</p>${qCollectes.map(c=>`<div style="font-size:.8rem;background:rgba(var(--text-rgb),.08);border-radius:.35rem;padding:.4rem .6rem;margin-top:.35rem;display:flex;justify-content:space-between"><span translate="no">${c.lieu}</span><span style="color:var(--slate-400)" translate="no">${proDate(c.date)}</span></div>`).join('')}`:''}
  `;
}

function setTimeRange(btn,range){
  document.querySelectorAll('.map-time-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  showToast('info','Vue: '+({day:'Jour',week:'Semaine',month:'Mois'}[range]||range)+' sélectionnée. La carte affiche la période '+({day:'du jour',week:'de la semaine',month:'du mois'}[range]||range)+'.');
  updateMapLayer();
}
function shiftDate(d){
  showToast('info',d>0?'Date +1 jour':'Date -1 jour');
  updateMapLayer();
}
function setToday(){
  showToast('info','Retour à aujourd’hui.');
  updateMapLayer();
}

// ========================= COLLECTE SIDEBAR =========================

function voirSurCarte(collecteId){
  switchTab('carto');
  setTimeout(function(){
    var c=allCollectes.find(function(x){return x.id===collecteId;});
    if(!c)return;
    var mapEl=document.getElementById('map');
    if(mapEl)mapEl.scrollIntoView({behavior:'smooth',block:'center'});
    if(map&&c.lat&&c.lng){
      map.invalidateSize();
      map.flyTo([c.lat,c.lng],15,{duration:1.2});
      setTimeout(function(){
        mapMarkers.forEach(function(m){
          var ll=m.getLatLng();
          if(Math.abs(ll.lat-c.lat)<0.002&&Math.abs(ll.lng-c.lng)<0.002){
            m.openPopup();
          }
        });
      },1400);
    }
  },350);
}

function filterCollectes(){
  const search = (document.getElementById('collecteSearchInput')?.value||'').toLowerCase();
  const filter = document.getElementById('collecteFilterSelect')?.value||'all';
  let list = allCollectes.filter(c=>c.region===selectedRegion).filter(c=>{
    if(filter==='active'&&c.status!=='active')return false;
    if(filter==='future'&&c.status!=='future')return false;
    if(filter==='past'&&c.status!=='past')return false;
    if(search&&!c.lieu.toLowerCase().includes(search)&&!c.ville.toLowerCase().includes(search))return false;
    return true;
  });
  const container = document.getElementById('collecteListContainer');
  if(!container)return;
  // exemple en filigrane tiré des collectes de la région, pour qu'il donne toujours un résultat
  const champ = document.getElementById('collecteSearchInput');
  if(champ){ const reg = allCollectes.filter(c=>c.region===selectedRegion), nomR = (regions[selectedRegion]&&regions[selectedRegion].name)||''; const ex = reg.find(c=>c.ville&&nomR.indexOf(c.ville)<0) || reg[0]; const ph = ex ? 'Par ex. '+ex.ville : 'Lieu, ville...'; if(champ.dataset.ex!==ph){ champ.dataset.ex=ph; champ.setAttribute('placeholder', ph); } }
  container.innerHTML = list.map(c=>{
    const cls = c.status==='active'?'active-c':c.status==='future'?'future-c':'past-c';
    const pct = c.actual?((c.actual/c.capacity)*100).toFixed(0):0;
    return `<div class="collecte-card ${cls}" style="cursor:pointer" onclick="openCollecteDetail(${c.id})">
      <div class="collecte-card-header">
        <div><div class="collecte-card-name" translate="no">${c.lieu}</div><div class="collecte-card-meta" translate="no">${c.ville} • ${c.heure}</div></div>
        <span class="type-badge ${c.type==='fixe'?'type-fixe':'type-mobile'}">${c.type==='fixe'?'Fixe':'Mobile'}</span>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:.5rem">
        <span style="font-size:.75rem;color:var(--slate-400)" translate="no">${proDate(c.date,{weekday:'short',day:'numeric',month:'short'})}</span>
        <span style="font-size:.75rem">${c.status==='past'?c.dons+' dons':'~'+c.prev+' prévus'}</span>
      </div>
      <div style="margin-top:.4rem;text-align:right"><button onclick="event.stopPropagation();voirSurCarte(${c.id})" style="padding:2px 8px;font-size:.75rem;border-radius:4px;background:var(--slate-600);color:var(--amber-400);border:1px solid rgba(var(--gold-rgb),.2);cursor:pointer;font-weight:600">Carte</button></div>
      ${c.status==='active'&&c.actual?`<div style="margin-top:.5rem"><div style="display:flex;justify-content:space-between;font-size:.75rem;margin-bottom:.25rem"><span>Progression</span><span>${c.actual}/${c.capacity}</span></div><div class="progress" style="height:6px"><div class="progress-fill" style="width:${pct}%;background:var(--ok)"></div></div></div>`:''}
    </div>`;
  }).join('')||'<p style="font-size:.85rem;color:var(--slate-500);text-align:center;padding:1rem">Aucune collecte trouvée</p>';
}
