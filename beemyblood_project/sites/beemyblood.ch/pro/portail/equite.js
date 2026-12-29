/* Équité. */
// ========================= EQUITY =========================
function renderEquity(){
  const r = regions[selectedRegion]; if(!r) return;
  const donorRate = ((r.donors/r.pop)*100).toFixed(2);
  const fulfillRate = ((r.fulfilled/r.need)*100).toFixed(0);
  const gapPct = ((r.gap/r.need)*100).toFixed(1);
  const accessTime = selectedRegion==='geneve'?'72–168':selectedRegion==='vaud'?'48–120':selectedRegion==='zurich'?'36–96':selectedRegion==='berne'?'24–72':selectedRegion==='valais'?'120–240':selectedRegion==='jura'?'168–336':'96–192';
  const phenoAvail = Math.round(60+r.equity*30);
  document.getElementById('equityKpis').innerHTML = `
    <div class="equity-kpi" style="background:rgba(var(--gold-rgb),.08);border-color:rgba(var(--gold-rgb),.3)"><div class="val">${r.criticalPatients}</div><div class="lbl">Patients critiques suivis</div></div>
    <div class="equity-kpi" style="background:rgba(var(--crit-rgb),.08);border-color:rgba(var(--crit-rgb),.3)"><div class="val">${r.hemoglobinopathies}</div><div class="lbl">Hémoglobinopathies (SCD/thal.)</div></div>
    <div class="equity-kpi" style="background:rgba(var(--ok-rgb),.08);border-color:rgba(var(--ok-rgb),.3)"><div class="val">${accessTime}</div><div class="lbl">Délai moyen accès CE phénotypé (heures)</div></div>
    <div class="equity-kpi" style="background:rgba(var(--ok-rgb),.08);border-color:rgba(var(--ok-rgb),.3)"><div class="val">${fulfillRate}<span style="font-size:1rem">%</span></div><div class="lbl">Couverture besoins (${r.fulfilled}/${r.need})</div></div>
  `;
  const kpis = [
    {l:'Taux de don dans la population',v:parseFloat(donorRate)*20,t:48,trend:r.trend,actual:proDec(donorRate,2)+'%'},
    {l:'Disponibilité phénotypes rares (Duffy, Kidd)',v:phenoAvail,t:90,trend:r.trend>0?2:-3,actual:phenoAvail+'%'},
    {l:'Couverture géographique équitable',v:Math.round(r.equity*100),t:85,trend:r.trend>0?1:-2,actual:Math.round(r.equity*100)+'%'},
    {l:'Temps réponse urgences vitales (<2h)',v:selectedRegion==='geneve'?92:selectedRegion==='vaud'?88:75,t:95,trend:r.trend>0?3:-1,actual:(selectedRegion==='geneve'?92:selectedRegion==='vaud'?88:75)+'%'},
    {l:'Déficit approvisionnement (gap)',v:100-parseFloat(gapPct),t:95,trend:-r.trend,actual:r.gap+' unités/j'},
  ];
  const barsEl = document.getElementById('equityBars');
  barsEl.innerHTML = '<h4 aria-level="3" style="font-weight:600;margin-bottom:1rem">Indicateurs d’équité — '+r.name+'</h4>' + kpis.map(k=>{
    const color = k.v>=k.t?'var(--ok)':'var(--amber-500)';
    const trendColor = k.trend>=0?'var(--ok-text)':'var(--red-400)';
    return '<div class="kpi-bar-row"><div class="kpi-bar-header"><span>'+k.l+'</span><span style="display:flex;align-items:center;gap:.75rem"><span style="color:'+trendColor+'">'+(k.trend>=0?'+':'')+proDec(k.trend,1)+'%</span><span style="font-weight:700">'+k.actual+'</span></span></div><div class="kpi-bar-track"><div class="kpi-bar-fill" style="width:'+Math.min(k.v,100)+'%;background:'+color+'"></div><div class="kpi-bar-target" style="left:'+k.t+'%"><div class="target-line"></div><div class="target-label">Cible '+k.t+'%</div></div></div></div>';
  }).join('') +
  '<div style="margin-top:1.5rem;padding:1rem;background:rgba(var(--gold-rgb),.05);border:1px solid rgba(var(--gold-rgb),.2);border-radius:.5rem;font-size:.8rem;color:var(--slate-300);line-height:1.7">'+
  '<b style="color:var(--purple-400)">Analyse '+r.name+'</b><br>'+
  'Population : '+proNb(r.pop)+' · Donneurs actifs : '+proNb(r.activeDonors)+' · Nouveaux donneurs/mois : '+r.newDonors+'<br>'+
  'Patients hémoglobinopathies : '+r.hemoglobinopathies+' (dont ~'+(Math.round(r.hemoglobinopathies*.7))+' personnes vivant avec une drépanocytose nécessitant CE phénotypés réguliers)<br>'+
  'Score d’équité : <b style="color:'+(r.equity>=0.8?'var(--ok-text)':r.equity>=0.7?'var(--amber-400)':'var(--red-400)')+'">'+(r.equity*100).toFixed(0)+'%</b>'+
  (r.equity<0.75?' — <span style="color:var(--red-400)">Action requise : augmenter les collectes mobiles dans les zones sous-desservies</span>':'')+'</div>';
}
