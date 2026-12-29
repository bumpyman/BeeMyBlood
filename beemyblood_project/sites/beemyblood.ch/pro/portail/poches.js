/* Recherche de poches et tri des résultats. */
// ========================= PSL SEARCH =========================
function setUrgency(u){
  pslUrgency=u;
  document.querySelectorAll('.urgency-btn').forEach(b=>b.classList.toggle('selected',b.dataset.u===u));
}
function doPslSearch(){
  var groupe = document.getElementById('pslGroupe').value;
  if(!groupe){
    document.getElementById('pslGroupe').style.borderColor='var(--red-500)';
    document.getElementById('pslGroupe').style.boxShadow='0 0 0 3px rgba(var(--crit-rgb),.15)';
    setTimeout(function(){document.getElementById('pslGroupe').style.borderColor='';document.getElementById('pslGroupe').style.boxShadow='';},2000);
    return;
  }
  var qty = parseInt(document.getElementById('pslQty').value)||2;
  var btn = document.getElementById('btnPslSearch');
  btn.disabled=true;btn.innerHTML='<span class="spinner"></span> Interrogation du réseau…';
  setTimeout(function(){
    // Build results based on current region (distance from where we are)
    var rn=regions[selectedRegion]||regions.geneve;
    var allBanks=[
      {name:'CTS HUG — Genève',city:'Genève',country:'Suisse',flag:'🇨🇭',region:'geneve',lat:46.193,lng:6.149},
      {name:'TIR CRS Épalinges (CHUV)',city:'Épalinges',country:'Suisse',flag:'🇨🇭',region:'vaud',lat:46.533,lng:6.660},
      {name:'Transfusion Interrégionale CRS',city:'Berne',country:'Suisse',flag:'🇨🇭',region:'berne',lat:46.948,lng:7.447},
      {name:'BSD SRK Zürich',city:'Zürich',country:'Suisse',flag:'🇨🇭',region:'zurich',lat:47.377,lng:8.542},
      {name:'STS CRS Fribourg',city:'Fribourg',country:'Suisse',flag:'🇨🇭',region:'fribourg',lat:46.807,lng:7.162},
      {name:'STS CRS Neuchâtel',city:'Neuchâtel',country:'Suisse',flag:'🇨🇭',region:'neuchatel',lat:46.992,lng:6.931},
      {name:'CRS Valais — Sion',city:'Sion',country:'Suisse',flag:'🇨🇭',region:'valais',lat:46.233,lng:7.360},
      {name:'ST CRS Ticino',city:'Lugano',country:'Suisse',flag:'🇨🇭',region:'tessin',lat:46.004,lng:8.951},
      {name:'STS CRS Jura',city:'Delémont',country:'Suisse',flag:'🇨🇭',region:'jura',lat:47.364,lng:7.345},
      {name:'EFS Rhône-Alpes',city:'Lyon',country:'France',flag:'🇫🇷',region:null,lat:45.764,lng:4.835},
      {name:'EFS Alsace',city:'Strasbourg',country:'France',flag:'🇫🇷',region:null,lat:48.574,lng:7.753},
      {name:'DRK Baden-Württemberg',city:'Stuttgart',country:'Allemagne',flag:'🇩🇪',region:null,lat:48.776,lng:9.183},
      {name:'AVIS Lombardia',city:'Milan',country:'Italie',flag:'🇮🇹',region:null,lat:45.464,lng:9.190}
    ];
    var myCenter=rn.center;
    function haversine(a,b){var R=6371,dLat=(b[0]-a[0])*Math.PI/180,dLon=(b[1]-a[1])*Math.PI/180,la=a[0]*Math.PI/180,lb=b[0]*Math.PI/180,h=Math.sin(dLat/2)*Math.sin(dLat/2)+Math.cos(la)*Math.cos(lb)*Math.sin(dLon/2)*Math.sin(dLon/2);return R*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h));}
    pslLastResults=allBanks.map(function(b){
      var dist=Math.round(haversine(myCenter,[b.lat,b.lng]));
      var etaMin=Math.round(dist/80*60);
      var etaStr=etaMin<60?etaMin+'min':Math.floor(etaMin/60)+'h'+(etaMin%60>0?(etaMin%60<10?'0':'')+etaMin%60:'');
      var isLocal=b.region===selectedRegion;
      var baseUnits=isLocal?Math.max(qty,qty+Math.round(Math.random()*3)):Math.max(1,qty-1+Math.round(Math.random()*4));
      var isForeign=!b.region;
      var compat=isForeign?(95+Math.round(Math.random()*5)):100;
      var cost=isForeign?(80+Math.round(dist/50)):isLocal?0:(55+Math.round(dist/20));
      return{name:b.name,city:b.city,country:b.country,flag:b.flag,dist:dist,units:baseUnits,compat:compat,eta:isLocal?'Sur place':etaStr,cost:cost};
    }).sort(function(a,b){return a.dist-b.dist;});
    pslSortBy='eta';pslShowAll=false;
    displayPslResults();
    btn.disabled=false;
    btn.innerHTML='<svg style="width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg> Rechercher (Suisse + EBA)';
  },2000);
}

// ========================= PSL SORT =========================
var pslLastResults=[];
var pslSortBy='eta';
var pslShowAll=false;
function sortPslResults(field){
  pslSortBy=field;
  pslShowAll=false;
  displayPslResults();
}
function showAllPsl(){pslShowAll=true;displayPslResults();}
function displayPslResults(){
  var results=pslLastResults.slice();
  if(pslSortBy==='eta') results.sort(function(a,b){var ae=a.eta==='Sur place'?0:parseFloat(a.eta);var be=b.eta==='Sur place'?0:parseFloat(b.eta);return ae-be;});
  else if(pslSortBy==='dist') results.sort(function(a,b){return a.dist-b.dist;});
  else if(pslSortBy==='cost') results.sort(function(a,b){return a.cost-b.cost;});
  else if(pslSortBy==='compat') results.sort(function(a,b){return b.compat-a.compat;});
  var show=pslShowAll?results:results.slice(0,5);
  var qty=parseInt(document.getElementById('pslQty').value)||2;
  var groupe=document.getElementById('pslGroupe').value;
  var el=document.getElementById('pslResults');
  el.classList.remove('hidden');
  el.innerHTML='<div class="card">'+
    '<div class="card-title" role="heading" aria-level="2"><svg style="stroke:var(--ok-text)" viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>'+results.length+' sources pour '+groupe+'</div>'+
    '<div style="display:flex;gap:.35rem;margin-bottom:.75rem;flex-wrap:wrap">'+
    '<button class="tab" style="font-size:.75rem;padding:.3rem .6rem;'+(pslSortBy==='eta'?'background:var(--amber-500);color:var(--on-gold)':'')+'" onclick="sortPslResults(\'eta\')">⏱ ETA</button>'+
    '<button class="tab" style="font-size:.75rem;padding:.3rem .6rem;'+(pslSortBy==='dist'?'background:var(--amber-500);color:var(--on-gold)':'')+'" onclick="sortPslResults(\'dist\')">📍 Distance</button>'+
    '<button class="tab" style="font-size:.75rem;padding:.3rem .6rem;'+(pslSortBy==='cost'?'background:var(--amber-500);color:var(--on-gold)':'')+'" onclick="sortPslResults(\'cost\')">💰 Coût</button>'+
    '<button class="tab" style="font-size:.75rem;padding:.3rem .6rem;'+(pslSortBy==='compat'?'background:var(--amber-500);color:var(--on-gold)':'')+'" onclick="sortPslResults(\'compat\')">🧬 Compat.</button>'+
    '</div>'+
    show.map(function(b,i){
      var isLocal=b.eta==='Sur place';
      return '<div class="result-card '+(i===0?'recommended':'')+'" style="position:relative;'+(isLocal?'border-color:rgba(var(--gold-rgb),.3);background:rgba(var(--gold-rgb),.03)':'')+'">'+
      (i===0?'<span class="reco-badge">RECOMMANDÉ</span>':'')+
      (isLocal?'<span style="position:absolute;top:8px;right:12px;font-size:.75rem;padding:2px 8px;border-radius:4px;background:rgba(var(--gold-rgb),.15);color:var(--amber-400);font-weight:700">📍 VOTRE SITE</span>':'')+
      '<div class="result-header"><div><div class="result-name" translate="no">'+b.flag+' '+b.name+'</div><div class="result-city"><span translate="no">'+b.city+'</span>, <span>'+b.country+'</span></div></div><div class="result-units"><div class="big">'+b.units+'</div><div class="lbl">'+proPl(b.units,'unité','unités')+'</div></div></div>'+
      '<div class="result-metrics">'+
      '<div class="result-metric"><div class="m-label">Distance</div><div class="m-value">'+(isLocal?'—':b.dist+' km')+'</div></div>'+
      '<div class="result-metric"><div class="m-label">ETA</div><div class="m-value" style="color:'+(isLocal?'var(--amber-400)':parseFloat(b.eta)>6?'var(--red-400)':'var(--ok-text)')+'"'+(isLocal?'':' translate="no"')+'>'+b.eta+'</div></div>'+
      '<div class="result-metric"><div class="m-label">Compat.</div><div class="m-value">'+b.compat+'%</div></div>'+
      '<div class="result-metric"><div class="m-label">Coût/u</div><div class="m-value" translate="no">'+(isLocal?'—':b.cost+' CHF')+'</div></div>'+
      '</div>'+
      '<div class="result-actions"><button class="btn-order" onclick="showToast(\'success\',\'📦 Commande de '+qty+proPl(qty,' unité ',' unités ')+groupe+' transmise à '+b.name+'. Confirmation sous 15 min.\')">'+(isLocal?'Réserver':'Commander')+' '+qty+proPl(qty,' unité',' unités')+'</button><button class="btn-detail" onclick="showToast(\'info\',\'📋 '+b.name+', '+b.city+'. Stock: '+b.units+proPl(b.units,' unité',' unités')+', compat. '+b.compat+'%, ETA '+b.eta+'\')">Détails</button></div></div>';
    }).join('')+
    (!pslShowAll&&results.length>5?'<button style="width:100%;padding:.75rem;border-radius:.5rem;background:var(--slate-700);color:var(--slate-300);font-size:.85rem;margin-top:.5rem;cursor:pointer;border:1px solid var(--slate-600)" onclick="showAllPsl()">Afficher '+(results.length-5)+' résultats supplémentaires ▼</button>':'')+
    '<div class="note-box"><strong>Banques suisses</strong> : commande directe via Transfusion CRS. <strong>Banques EBA</strong> : accords transfrontaliers + Swissmedic (+2-4h admin).</div></div>';
}
