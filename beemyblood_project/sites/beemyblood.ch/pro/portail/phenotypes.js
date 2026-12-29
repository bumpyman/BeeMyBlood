/* Jumeau numérique : écran des phénotypes. */
// ========================= JUMEAU NUMÉRIQUE =========================
// Fonctionnel twin (configurer → simuler → analyser), inspiré du TB « Digital Twin des
// urgences pédiatriques HUG » : tirages reproductibles (graine), variables aléatoires
// communes entre scénarios, résultats donnés en médiane + intervalle P10–P90.
// Fréquences antigéniques populationnelles, ordonnées par numéro ISBT.
const twinAboFreq = { A:0.40, B:0.11, O:0.44, AB:0.05 };
const twinGroupes = {
  MNS:  { actif:false, antigenes:['M','N','S','s'], freq:{M:0.78,N:0.72,S:0.55,s:0.89}, positifs:{} },
  Rh:   { actif:false, antigenes:['D','C','E','c','e'], freq:{D:0.85,C:0.68,E:0.29,c:0.80,e:0.98}, positifs:{} },
  Kell: { actif:false, antigenes:['K','k','Kpa','Kpb','Jsa','Jsb'], freq:{K:0.09,k:0.99,Kpa:0.02,Kpb:0.99,Jsa:0.01,Jsb:0.99}, positifs:{} },
  Duffy:{ actif:false, antigenes:['Fya','Fyb'], freq:{Fya:0.66,Fyb:0.83}, positifs:{} }
};
// rare : modificateur (%) sur les poches à phénotype rare ; generale : sur le stock total
const twinScenarios = {
  'Situation normale (référence)': { rare:  0, generale:  0 },
  'Pandémie':                     { rare:-40, generale: 20 },
  'Catastrophe phase aiguë':      { rare: 40, generale: 20 },
  'Catastrophe « worst case »':   { rare:-40, generale:-60 },
  'Vacances d’été':              { rare:-30, generale:-30 },
  'Fêtes de fin d’année':        { rare:-40, generale:-30 },
  'Campagne de sensibilisation':  { rare: 50, generale: 30 },
  'Marketing':                    { rare: 40, generale: 60 },
  'Appel d’urgence':             { rare:100, generale: 70 },
  'Sensibilisation TV-radio':     { rare: 30, generale: 20 },
  'Autre':                        { rare:  0, generale:  0 }
};
const twinPlages = ['08h00 – 10h00','10h00 – 12h00','12h00 – 14h00','14h00 – 16h00','16h00 – 18h00','18h00 – 20h00'];
const twinTauxRareBase = 0.07;      // part de poches à phénotype rare dans le stock
const twinSeuilJours = 5;           // cible de couverture (jours) ; < 3 = critique
const twinRamp = [[15,149,241],[66,162,228],[242,169,59],[230,110,103],[179,38,30]]; // même rampe que Cartographie (bleu à rouge, sans vert)
var twinMap = null, twinLayers = null, twinInit = false, twinLast = null;

// --- aléatoire reproductible (mulberry32) + lois utilitaires ---
function twinRng(seed){ var a=seed>>>0; return function(){ a|=0; a=a+0x6D2B79F5|0; var t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function twinBinom(n,p,rnd){ if(n<=0||p<=0) return 0; if(p>=1) return n; if(n<300){ var k=0; for(var i=0;i<n;i++) if(rnd()<p) k++; return k; }
  var u1=rnd()||1e-9, u2=rnd(), z=Math.sqrt(-2*Math.log(u1))*Math.cos(2*Math.PI*u2); return Math.max(0,Math.min(n,Math.round(n*p+z*Math.sqrt(n*p*(1-p))))); }
function twinQ(arr,q){ var a=arr.slice().sort(function(x,y){return x-y;}); var i=(a.length-1)*q, lo=Math.floor(i), hi=Math.ceil(i); return a[lo]+(a[hi]-a[lo])*(i-lo); }
function twinStats(arr){ return { med:Math.round(twinQ(arr,.5)), p10:Math.round(twinQ(arr,.1)), p90:Math.round(twinQ(arr,.9)) }; }
function twinHeatColor(t){ t=Math.max(0,Math.min(1,t)); var idx=t*(twinRamp.length-1), lo=Math.floor(idx), hi=Math.min(lo+1,twinRamp.length-1), f=idx-lo;
  return 'rgb('+Math.round(twinRamp[lo][0]+(twinRamp[hi][0]-twinRamp[lo][0])*f)+','+Math.round(twinRamp[lo][1]+(twinRamp[hi][1]-twinRamp[lo][1])*f)+','+Math.round(twinRamp[lo][2]+(twinRamp[hi][2]-twinRamp[lo][2])*f)+')'; }

// Sites = quartiers de la région sélectionnée ; stock de base dérivé du bassin de donneurs
function twinSites(){
  var r = regions[selectedRegion];
  return (r.quartiers||[]).filter(function(q){return q.lat&&q.lng;}).map(function(q){
    return { id:q.id, nom:q.name, lat:q.lat, lng:q.lng, base:Math.max(40, Math.round(q.donors*0.18)), need:q.needScore||0.5 };
  });
}

function twinBuildForm(){
  if(twinInit) return;
  twinInit = true;
  document.getElementById('twinGroups').innerHTML = Object.keys(twinGroupes).map(function(gname){
    var grp = twinGroupes[gname];
    return '<div class="twin-group"><div class="twin-group-row" onclick="twinToggleGroup(\''+gname+'\')">'
      +'<input type="checkbox" id="twinGrpCb-'+gname+'" onclick="event.stopPropagation();twinToggleGroup(\''+gname+'\',this.checked)">'
      +'<span class="gname">'+gname+'</span><span class="ghint" id="twinGrpHint-'+gname+'">ignoré</span></div>'
      +'<div class="twin-antigens hidden" id="twinAg-'+gname+'">'
      +grp.antigenes.map(function(ag){ return '<label><input type="checkbox" onchange="twinGroupes[\''+gname+'\'].positifs[\''+ag+'\']=this.checked"> '+ag+'</label>'; }).join('')
      +'</div></div>';
  }).join('');
  document.getElementById('twinHeure').innerHTML = twinPlages.map(function(p){return '<option>'+p+'</option>';}).join('');
  document.getElementById('twinScenario').innerHTML = Object.keys(twinScenarios).map(function(n){return '<option>'+n+'</option>';}).join('');
  document.getElementById('twinDate').value = new Date().toISOString().slice(0,10);
}
function twinToggleGroup(gname, forced){
  var grp = twinGroupes[gname];
  grp.actif = (typeof forced==='boolean') ? forced : !grp.actif;
  document.getElementById('twinGrpCb-'+gname).checked = grp.actif;
  document.getElementById('twinAg-'+gname).classList.toggle('hidden', !grp.actif);
  document.getElementById('twinGrpHint-'+gname).textContent = grp.actif ? 'inclus dans la recherche' : 'ignoré';
}
function twinScenarioChange(){ document.getElementById('twinAutreWrap').classList.toggle('hidden', document.getElementById('twinScenario').value!=='Autre'); }
function twinSetStep(n){ [1,2,3].forEach(function(i){ document.getElementById('twinStep'+i).classList.toggle('on', i<=n); }); }

function initTwinMap(){
  twinBuildForm();
  var r = regions[selectedRegion];
  document.getElementById('twinRegionName').textContent = r.name;
  if(twinMap){ twinMap.remove(); twinMap = null; }
  twinMap = L.map('twinMap',{zoomControl:true}).setView(r.center, r.zoom);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',maxZoom:19}).addTo(twinMap);
  twinMap.getContainer().classList.add('map-dark');
  twinLayers = L.layerGroup().addTo(twinMap);
  var legend=L.control({position:'bottomleft'});
  legend.onAdd=function(){ var d=L.DomUtil.create('div','map-legend-ctrl'); d.innerHTML='<div style="font-weight:700;color:var(--gold);margin-bottom:4px;font-size:.8rem">🗺️ Jumeau numérique</div>'
    +'<div id="twinLegendTxt" style="line-height:1.5;color:var(--text);font-size:.75rem">Lancez une recherche ou un scénario</div>'
    +'<div style="margin-top:8px;display:flex;align-items:center;gap:6px"><span style="color:var(--ok-text);font-size:.75rem">Faible</span><div style="flex:1;height:10px;border-radius:5px;background:linear-gradient(90deg,var(--ok),var(--ok-text),var(--warn),var(--crit),var(--red))"></div><span style="color:var(--crit-text);font-size:.75rem">Élevé</span></div>'; return d; };
  legend.addTo(twinMap);
  twinSetStep(1);
  document.getElementById('twinKpis').classList.add('hidden');
  document.getElementById('twinEmpty').classList.remove('hidden');
  document.getElementById('twinStatus').textContent=''; document.getElementById('twinRun').textContent='';
  document.getElementById('twinResult').classList.remove('show');
  setTimeout(function(){ if(twinMap) twinMap.invalidateSize(); },150);
}

// Probabilité qu'une poche corresponde au phénotype demandé
function twinProbabilite(){
  var p = 1, abo = document.getElementById('twinAbo').value;
  if(abo) p *= twinAboFreq[abo];
  Object.keys(twinGroupes).forEach(function(gname){ var grp=twinGroupes[gname]; if(!grp.actif) return;
    grp.antigenes.forEach(function(ag){ p *= grp.positifs[ag] ? grp.freq[ag] : (1-grp.freq[ag]); }); });
  return p;
}
function twinPhenoLabel(){
  var parts=[]; var abo=document.getElementById('twinAbo').value; if(abo) parts.push(abo);
  Object.keys(twinGroupes).forEach(function(g){ var grp=twinGroupes[g]; if(!grp.actif) return;
    parts.push(g+' '+grp.antigenes.map(function(ag){return ag+(grp.positifs[ag]?'+':'−');}).join('')); });
  return parts.length?parts.join(' · '):'tout phénotype';
}
function twinDateFr(){ var iso=document.getElementById('twinDate').value||new Date().toISOString().slice(0,10); return new Date(iso+'T00:00:00').toLocaleDateString('fr-CH',{weekday:'long',day:'2-digit',month:'long',year:'numeric'}); }

// Un « run » = N tirages sur tous les sites. mode 'pheno' : poches compatibles ; mode 'scen' : poches rares.
// Le même seed sert au scénario et à sa référence (variables aléatoires communes).
function twinRun(mode, mod, proba, seed, runs){
  var sites = twinSites(), rnd = twinRng(seed), perSite = sites.map(function(){return {tot:[],val:[]};});
  for(var k=0;k<runs;k++){
    sites.forEach(function(s,i){
      var bruit = 0.85 + rnd()*0.30;                          // aléa d'approvisionnement ±15 %
      var total = Math.max(0, Math.round(s.base*(1+mod.generale/100)*bruit));
      var p = mode==='pheno' ? proba : Math.min(1, twinTauxRareBase*(1+mod.rare/100));
      var val = twinBinom(total, p, rnd);
      perSite[i].tot.push(total); perSite[i].val.push(val);
    });
  }
  var out = sites.map(function(s,i){ return { site:s, tot:twinStats(perSite[i].tot), val:twinStats(perSite[i].val) }; });
  var totals = [], vals = [];
  for(var k2=0;k2<runs;k2++){ var t=0,v=0; perSite.forEach(function(ps){t+=ps.tot[k2];v+=ps.val[k2];}); totals.push(t); vals.push(v); }
  return { sites:out, total:twinStats(totals), val:twinStats(vals) };
}

function twinOverlap(a,b){ return !(a.p90 < b.p10 || b.p90 < a.p10); }

// Dessine heat (cercles flous, comme Cartographie) + marqueurs + KPIs + tableau
function twinDessiner(res, ref, ctx){
  if(!twinMap) initTwinMap();
  twinLayers.clearLayers();
  var r = regions[selectedRegion];
  var maxVal = Math.max.apply(null, res.sites.map(function(x){return x.val.med;}))||1;
  res.sites.forEach(function(x){
    var t = x.val.med/maxVal;
    L.circle([x.site.lat,x.site.lng],{radius:Math.max(800,t*2800),color:'transparent',fillColor:twinHeatColor(t),fillOpacity:.45,className:'heat-circle'}).addTo(twinLayers);
    var icon = L.divIcon({className:'',html:'<div class="twin-marker" style="width:30px;height:30px;background:'+twinHeatColor(t)+';color:'+(t>.85?'#FFFFFF':'#1A1A1A')+'">'+x.val.med+'</div>',iconSize:[30,30],iconAnchor:[15,15]});
    L.marker([x.site.lat,x.site.lng],{icon:icon}).addTo(twinLayers).bindTooltip(
      '<div class="t">'+x.site.nom+'</div>'
      +'<div class="r"><span class="k">'+ctx.labelValeur+'</span><span class="v">'+x.val.med+' <span style="color:var(--dim);font-weight:400">['+x.val.p10+'–'+x.val.p90+']</span></span></div>'
      +'<div class="r"><span class="k">'+ctx.labelTotal+'</span><span class="v">'+x.tot.med+'</span></div>'
      +'<div class="r"><span class="k">Date · plage</span><span class="v">'+ctx.dateFr+' · '+ctx.heure+'</span></div>',
      {direction:'top',opacity:1,className:'twin-tip'});
  });
  var lg=document.getElementById('twinLegendTxt'); if(lg) lg.textContent = ctx.legend;

  // KPIs : chaque valeur avec sa cible ou son seuil
  var jours = res.total.med / Math.max(1, r.need);                       // couverture stock total (jours de besoin régional)
  var joursCls = jours<3?'bad':jours<twinSeuilJours?'warn':'ok';
  var tension = res.sites.filter(function(x){ return x.val.med < 0.5*maxVal; }).length;
  var kpis = [
    { cls:'neutral', v:res.val.med, l:ctx.labelValeur+' sur la région (valeur la plus probable)', t:'8 fois sur 10 entre '+res.val.p10+' et '+res.val.p90+' · '+ctx.runs+' simulations' },
    { cls:joursCls, v:proDec(jours,1,1)+' j', l:'Jours de besoin couverts par le stock ('+r.need+' poches/jour)', t:'objectif ≥ '+twinSeuilJours+' jours · critique sous 3 jours' },
    { cls:tension?'warn':'ok', v:tension+'/'+res.sites.length, l:'Sites en tension', t:'sites avec moins de la moitié du meilleur site' }
  ];
  if(ref){
    var same = twinOverlap(res.val, ref.val);
    var delta = ref.val.med ? Math.round((res.val.med-ref.val.med)/ref.val.med*100) : 0;
    kpis.push({ cls:same?'neutral':(delta>=0?'ok':'bad'), v:same?'≈':(delta>0?'+':'')+delta+' %', l:'Écart avec la situation normale', t:same?'différence trop faible pour être sûre':'normalement '+ref.val.med+' (entre '+ref.val.p10+' et '+ref.val.p90+')' });
  } else {
    kpis.push({ cls:'neutral', v:(ctx.proba*100<0.01?'< '+proDec(0.01,2,2):proDec(ctx.proba*100,2,2))+' %', l:'Chance qu’une poche prise au hasard soit compatible', t:'profil : '+ctx.pheno });
  }
  document.getElementById('twinKpis').innerHTML = kpis.map(function(k){ return '<div class="twin-kpi '+k.cls+'"><div class="v">'+k.v+'</div><div class="l">'+k.l+'</div><div class="t">'+k.t+'</div></div>'; }).join('');
  document.getElementById('twinKpis').classList.remove('hidden');
  document.getElementById('twinEmpty').classList.add('hidden');
  document.getElementById('twinStatus').textContent = ctx.statut;
  document.getElementById('twinRun').innerHTML = 'simulation <code>'+ctx.runId+'</code> · numéro de tirage <code>'+ctx.seed+'</code> (le même numéro redonne le même résultat)';

  // Tableau par site, trié par valeur
  var rows = res.sites.slice().sort(function(a,b){return b.val.med-a.val.med;}).map(function(x){
    var t = x.val.med/maxVal;
    return '<tr><td>'+x.site.nom+'</td><td class="num" style="color:var(--amber-400)">'+x.val.med+'</td><td class="rng">'+x.val.p10+'–'+x.val.p90+'</td><td class="num">'+x.tot.med+'</td>'
      +'<td><div class="twin-bar"><i style="width:'+Math.round(t*100)+'%;background:'+twinHeatColor(t)+'"></i></div></td></tr>';
  }).join('');
  var html = '<table><tr><th>Site</th><th style="text-align:right">'+ctx.labelValeur+'</th><th style="text-align:right">8 fois sur 10 entre</th><th style="text-align:right">'+ctx.labelTotal+'</th><th style="width:26%">Intensité</th></tr>'+rows+'</table>';
  if(ref){
    var same2 = twinOverlap(res.val, ref.val);
    html += '<div class="twin-cmp"><b>Comparé à la situation normale</b> (mêmes tirages, numéro '+ctx.seed+') : '
      +(same2 ? 'les deux fourchettes se chevauchent, la différence est trop faible pour être attribuée au scénario plutôt qu\'au hasard des dons.'
              : 'poches rares '+ref.val.med+' → '+res.val.med+', stock total '+ref.total.med+' → '+res.total.med+' (valeurs les plus probables).')+'</div>';
    html += '<div class="twin-reco"><b>Piste d’action</b> : '+ctx.reco+' Nous n’annonçons aucun chiffre avant de l’avoir simulé : changez le scénario et relancez avec le même numéro de tirage pour comparer à conditions égales.</div>';
  } else {
    html += '<div class="twin-reco"><b>Lecture</b> : '+res.val.med+' poche(s) compatible(s) attendue(s) sur la région (8 fois sur 10 entre '+res.val.p10+' et '+res.val.p90+'). '
      +(res.val.med<3 ? 'Sang rare : passer par la recherche de produits sanguins en Suisse et en Europe (onglet Recherche PSL) et le registre des donneurs rares plutôt que par le stock local.' : 'Le stock local suffit pour une demande courante ; réservez via l’onglet Recherche PSL.')+'</div>';
  }
  document.getElementById('twinResult').innerHTML = html;
  document.getElementById('twinResult').classList.add('show');
  twinSetStep(3);
  setTimeout(function(){ if(twinMap) twinMap.invalidateSize(); },100);
}

function twinCtxBase(){
  return { seed:parseInt(document.getElementById('twinSeed').value,10)||42, runs:parseInt(document.getElementById('twinRuns').value,10)||30,
           heure:document.getElementById('twinHeure').value, dateFr:twinDateFr(), runId:(Date.now()%100000).toString(36).toUpperCase() };
}
function twinBusy(btnId, on){ var b=document.getElementById(btnId); if(!b) return; b.disabled=on; if(on){ b.dataset.txt=b.textContent; b.textContent='⏳ Simulation en cours…'; } else if(b.dataset.txt){ b.textContent=b.dataset.txt; } }

// Panneau 01 — ne dépend que de l'ABO et des antigènes (aucun modificateur de scénario)
function twinRechercher(){
  twinSetStep(2); twinBusy('twinBtnSearch',true);
  setTimeout(function(){
    var c = twinCtxBase(); c.proba = twinProbabilite(); c.pheno = twinPhenoLabel();
    var res = twinRun('pheno', {rare:0,generale:0}, c.proba, c.seed, c.runs);
    c.labelValeur='Poches compatibles'; c.labelTotal='Poches en stock';
    c.legend='Poches compatibles ('+c.pheno+') par site'; c.statut='Recherche phénotype — '+c.pheno+' — '+c.dateFr+' — '+c.heure;
    twinDessiner(res, null, c); twinLast={mode:'pheno',res:res};
    twinBusy('twinBtnSearch',false);
    showToast('success', res.val.med+' poche(s) compatible(s) attendue(s) sur '+res.sites.length+' site(s).');
  },250);
}

// Panneau 02 — ne dépend que du scénario / date / plage (aucun filtre de phénotype)
function twinSimuler(){
  twinSetStep(2); twinBusy('twinBtnSim',true);
  setTimeout(function(){
    var c = twinCtxBase(), nom = document.getElementById('twinScenario').value, mod = twinScenarios[nom]||{rare:0,generale:0};
    var res = twinRun('scen', mod, 0, c.seed, c.runs);
    var ref = twinRun('scen', {rare:0,generale:0}, 0, c.seed, c.runs);
    var fmt=function(v){return (v>0?'+':'')+v+' %';};
    c.labelValeur='Poches rares'; c.labelTotal='Poches en stock';
    c.legend='Poches à phénotype rare par site — scénario « '+nom+' »';
    c.statut='Scénario « '+nom+' » (sangs rares '+fmt(mod.rare)+', stock total '+fmt(mod.generale)+') — '+c.dateFr+' — '+c.heure;
    c.reco = mod.rare<0 ? 'lancer une campagne ciblée « groupes rares » ou un appel d\'urgence pour compenser la baisse des phénotypes rares.'
           : mod.generale<0 ? 'renforcer les collectes mobiles sur les sites en tension avant la baisse de stock.'
           : 'prolonger les créneaux des sites les plus rentables et sécuriser la logistique de stockage.';
    twinDessiner(res, nom.indexOf('Situation normale')===0?null:ref, c); twinLast={mode:'scen',res:res,ref:ref};
    twinBusy('twinBtnSim',false);
    showToast('success','Scénario « '+nom+' » simulé : '+res.val.med+' poches rares, 8 fois sur 10 entre '+res.val.p10+' et '+res.val.p90+'.');
  },250);
}
