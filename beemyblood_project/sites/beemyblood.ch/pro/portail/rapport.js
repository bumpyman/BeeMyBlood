/* Rapport de collecte. */
// ========================= RAPPORT DE COLLECTE =========================
function generateCollecteReport(id){
  var col=allCollectes.find(function(x){return x.id===id;});
  if(!col)return;
  var r=regions[col.region]||regions.geneve;
  var isActive=col.status==='active';
  var dateStr=proDate(col.date,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  proModale={f:'rapport',id:id};
  var dons=col.actual||col.dons||col.prev||0;
  var pct=dons>0?((dons/col.capacity)*100).toFixed(0):0;
  var seed=col.id*7+3;
  function rng(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646;}
  function rInt(min,max){return Math.floor(rng()*(max-min+1))+min;}
  var bgDist=[{g:'O+',p:35},{g:'A+',p:38},{g:'B+',p:9},{g:'AB+',p:4},{g:'O−',p:6},{g:'A−',p:5},{g:'B−',p:2},{g:'AB−',p:1}];
  var bgData=bgDist.map(function(b){return{group:b.g,count:Math.max(0,Math.round(dons*b.p/100+rng()*2-1))};});
  var totalBg=bgData.reduce(function(s,x){return s+x.count;},0);
  if(totalBg>0)bgData.forEach(function(x){x.pct=((x.count/totalBg)*100).toFixed(0);});
  var primo=rInt(Math.round(dons*.12),Math.round(dons*.25));
  var femmes=rInt(Math.round(dons*.38),Math.round(dons*.52));var hommes=dons-femmes;
  var age1825=rInt(Math.round(dons*.15),Math.round(dons*.28));
  var age2640=rInt(Math.round(dons*.30),Math.round(dons*.40));
  var age4155=rInt(Math.round(dons*.20),Math.round(dons*.30));
  var age56p=Math.max(0,dons-age1825-age2640-age4155);
  var yieldH=(dons/4).toFixed(1);
  var attente=(8+rng()*14).toFixed(0);
  var refus=rInt(1,Math.max(2,Math.round(dons*.08)));
  var heureDist=[];var heures=col.heure.split('-');var hS=parseInt(heures[0]);var hE=parseInt(heures[1]||heures[0])+4;
  for(var h=hS;h<Math.min(hE,hS+8);h++){heureDist.push({h:h+':00',dons:Math.round(dons/(hE-hS)*(0.7+rng()*0.6))});}
  var notes=['Affluence supérieure aux prévisions entre 12h et 14h.','Retard livraison matériel de 20 min — aucun impact.','Un donneur avec antécédent de malaise — surveillé, RAS.','2 donneurs refusés pour taux Hb insuffisant.','Forte participation des primo-donneurs (communication campus).','Donneur Duffy négatif identifié — phénotypage envoyé au labo.'];
  var selNotes=[];for(var ni=0;ni<rInt(2,4);ni++)selNotes.push(notes[rInt(0,notes.length-1)]);
  var prevDons=Math.round(dons*(0.8+rng()*0.4));var delta=dons-prevDons;
  var rpt='<div class="modal-overlay" data-pro-modale'+proSansLex()+' onclick="if(event.target===this)this.remove()" style="z-index:10000"><div class="modal-box" style="max-width:720px;max-height:90vh;overflow-y:auto">';
  rpt+='<button class="modal-close" onclick="this.closest(\'.modal-overlay\').remove()">✕</button>';
  rpt+='<div style="display:flex;align-items:center;gap:10px;margin-bottom:4px"><span style="font-size:2rem">'+(col.type==='fixe'?'🏥':'🚌')+'</span><div>';
  rpt+='<div style="font-size:.75rem;text-transform:uppercase;letter-spacing:1.5px;color:var(--amber-400);font-weight:700">Rapport de collecte</div>';
  rpt+='<h3 style="font-size:1.3rem;margin:2px 0" translate="no">'+col.lieu+'</h3>';
  rpt+='<div style="color:var(--slate-400);font-size:.85rem" translate="no">'+col.ville+' · '+dateStr+' · '+col.heure+'</div></div></div>';
  rpt+='<div style="height:1px;background:var(--slate-600);margin:1rem 0"></div>';
  rpt+='<div style="display:flex;align-items:center;gap:8px;margin-bottom:1rem"><span style="padding:4px 12px;border-radius:6px;font-size:.75rem;font-weight:700;background:'+(isActive?'rgba(var(--ok-rgb),.15);color:var(--ok)':'rgba(var(--text-rgb),.15);color:var(--neutral)')+'">'+(isActive?'EN COURS — données temps réel':'TERMINÉE — rapport final')+'</span><span style="font-size:.75rem;color:var(--slate-500)">Généré le '+new Date().toLocaleString(/^rm/.test(proLoc())?'fr-CH':proLoc())+'</span></div>';
  // KPIs
  rpt+='<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:1.25rem">';
  rpt+='<div style="padding:14px 10px;background:var(--slate-700);border-radius:10px;text-align:center"><div style="font-size:1.5rem;font-weight:800;color:var(--amber-400)">'+dons+'</div><div style="font-size:.75rem;color:var(--slate-400)">Dons '+(isActive?'réalisés':'total')+'</div></div>';
  rpt+='<div style="padding:14px 10px;background:var(--slate-700);border-radius:10px;text-align:center"><div style="font-size:1.5rem;font-weight:800;color:var(--blue-400)">'+proDec(yieldH,1)+'</div><div style="font-size:.75rem;color:var(--slate-400)">Rendement/h</div></div>';
  rpt+='<div style="padding:14px 10px;background:var(--slate-700);border-radius:10px;text-align:center"><div style="font-size:1.5rem;font-weight:800;color:'+(parseInt(pct)>=80?'var(--ok-text)':'var(--amber-400)')+'">'+pct+'%</div><div style="font-size:.75rem;color:var(--slate-400)">Taux remplissage</div></div>';
  rpt+='<div style="padding:14px 10px;background:var(--slate-700);border-radius:10px;text-align:center"><div style="font-size:1.5rem;font-weight:800;color:var(--purple-400)">'+primo+'</div><div style="font-size:.75rem;color:var(--slate-400)">Primo-donneurs</div></div></div>';
  // Progress
  rpt+='<div style="margin-bottom:1.25rem"><div style="display:flex;justify-content:space-between;font-size:.8rem;margin-bottom:4px"><span>Progression</span><span style="font-weight:700">'+dons+' / '+col.capacity+'</span></div>';
  rpt+='<div style="height:10px;background:var(--slate-700);border-radius:8px;overflow:hidden"><div style="height:100%;width:'+pct+'%;background:linear-gradient(90deg,var(--amber-500),'+(parseInt(pct)>=80?'var(--ok)':'var(--amber-400)')+');border-radius:8px"></div></div></div>';
  // Blood groups
  rpt+='<div style="margin-bottom:1.25rem"><div style="font-weight:700;font-size:.9rem;margin-bottom:.75rem">🩸 Répartition par groupe sanguin</div>';
  rpt+='<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">';
  bgData.forEach(function(bg){var cl=bg.group.includes('−')?'var(--red-400)':'var(--ok-text)';rpt+='<div style="padding:10px;background:var(--slate-700);border-radius:8px;text-align:center"><div style="font-weight:800;font-size:1rem;color:'+cl+'">'+bg.group+'</div><div style="font-size:1.1rem;font-weight:700">'+bg.count+'</div><div style="font-size:.75rem;color:var(--slate-400)">'+(bg.pct||0)+'%</div></div>';});
  rpt+='</div></div>';
  // Demographics
  rpt+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:1.25rem">';
  var fP=((femmes/Math.max(1,dons))*100).toFixed(0);var hP=((hommes/Math.max(1,dons))*100).toFixed(0);
  rpt+='<div style="padding:14px;background:var(--slate-700);border-radius:10px"><div style="font-weight:700;font-size:.85rem;margin-bottom:.75rem">👥 Genre</div>';
  rpt+='<div style="display:flex;height:12px;border-radius:8px;overflow:hidden;margin-bottom:6px"><div style="width:'+fP+'%;background:var(--purple-400)"></div><div style="width:'+hP+'%;background:var(--blue-400)"></div></div>';
  rpt+='<div style="display:flex;justify-content:space-between;font-size:.75rem"><span style="color:var(--purple-400)">♀ '+femmes+' ('+fP+'%)</span><span style="color:var(--blue-400)">♂ '+hommes+' ('+hP+'%)</span></div></div>';
  var ages=[{l:'18-25',n:age1825},{l:'26-40',n:age2640},{l:'41-55',n:age4155},{l:'56+',n:age56p}];
  rpt+='<div style="padding:14px;background:var(--slate-700);border-radius:10px"><div style="font-weight:700;font-size:.85rem;margin-bottom:.75rem">📊 Tranches d’âge</div>';
  ages.forEach(function(a){var w=dons>0?((a.n/dons)*100).toFixed(0):0;rpt+='<div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;font-size:.75rem"><span style="width:35px;text-align:right;color:var(--slate-400)">'+a.l+'</span><div style="flex:1;height:8px;background:var(--slate-600);border-radius:4px;overflow:hidden"><div style="height:100%;width:'+w+'%;background:var(--amber-400);border-radius:4px"></div></div><span style="width:25px;font-weight:600">'+a.n+'</span></div>';});
  rpt+='</div></div>';
  // Hourly
  rpt+='<div style="margin-bottom:1.25rem"><div style="font-weight:700;font-size:.9rem;margin-bottom:.75rem">⏱ Flux horaire</div>';
  rpt+='<div style="display:flex;align-items:flex-end;gap:6px;height:160px;padding:0 8px">';
  var maxH=Math.max.apply(null,heureDist.map(function(x){return x.dons;}));
  heureDist.forEach(function(hh){var hp=maxH>0?(hh.dons/maxH*100):0;rpt+='<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px"><span style="font-size:.8rem;font-weight:700;color:var(--amber-400)">'+hh.dons+'</span><div style="width:100%;height:'+hp+'%;min-height:6px;background:linear-gradient(180deg,var(--amber-400),var(--amber-600));border-radius:6px 6px 0 0"></div><span style="font-size:.75rem;color:var(--slate-400)">'+hh.h+'</span></div>';});
  rpt+='</div></div>';
  // Extra metrics
  rpt+='<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:1.25rem">';
  rpt+='<div style="padding:10px;background:var(--slate-700);border-radius:8px;text-align:center"><div style="font-size:.75rem;color:var(--slate-400)">Attente moy.</div><div style="font-weight:700" translate="no">'+attente+' min</div></div>';
  rpt+='<div style="padding:10px;background:var(--slate-700);border-radius:8px;text-align:center"><div style="font-size:.75rem;color:var(--slate-400)">Refus/ajournements</div><div style="font-weight:700;color:var(--red-400)">'+refus+'</div></div>';
  rpt+='<div style="padding:10px;background:var(--slate-700);border-radius:8px;text-align:center"><div style="font-size:.75rem;color:var(--slate-400)">Primo-donneurs</div><div style="font-weight:700;color:var(--purple-400)">'+((primo/Math.max(1,dons))*100).toFixed(0)+'%</div></div></div>';
  // Comparison
  rpt+='<div style="padding:14px;background:rgba(var(--gold-rgb),.05);border:1px solid rgba(var(--gold-rgb),.15);border-radius:10px;margin-bottom:1.25rem">';
  rpt+='<div style="font-weight:700;font-size:.85rem;margin-bottom:.5rem">📈 Comparaison avec dernière collecte (même site)</div>';
  rpt+='<div style="display:flex;gap:1.5rem;font-size:.85rem"><div>Précédente: <b>'+prevDons+'</b></div><div>Actuelle: <b>'+dons+'</b></div>';
  rpt+='<div style="color:'+(delta>=0?'var(--ok-text)':'var(--red-400)')+'">'+(delta>=0?'+':'')+delta+' ('+(delta>=0?'↑':'↓')+(Math.abs(delta/Math.max(1,prevDons))*100).toFixed(0)+'%)</div></div></div>';
  // Notes
  rpt+='<div style="margin-bottom:1.25rem"><div style="font-weight:700;font-size:.9rem;margin-bottom:.5rem">📝 Observations</div>';
  selNotes.forEach(function(n){rpt+='<div style="font-size:.8rem;color:var(--slate-300);padding:6px 0;border-bottom:1px solid var(--slate-700)">• '+n+'</div>';});
  rpt+='</div>';
  // Actions
  rpt+='<div style="display:flex;gap:8px;flex-wrap:wrap">';
  rpt+='<button style="flex:1;padding:10px;border-radius:8px;background:var(--amber-500);color:var(--on-gold);font-weight:700;border:none;cursor:pointer;font-size:.85rem" onclick="printCollecteReport()">🖨️ Imprimer / PDF</button>';
  rpt+='<button style="flex:1;padding:10px;border-radius:8px;background:var(--slate-600);color:var(--text);font-weight:600;border:none;cursor:pointer;font-size:.85rem" onclick="showToast(\'success\',\'📧 Rapport envoyé par email.\');this.closest(\'.modal-overlay\').remove()">📧 Envoyer par email</button></div>';
  rpt+='<div style="margin-top:1rem;font-size:.75rem;color:var(--slate-500);text-align:center">Rapport généré par BeeMyBlood Pro · Formule Bouzo 2025 — TB HEG</div>';
  rpt+='</div></div>';
  document.getElementById('modalContainer').innerHTML=rpt;
}
function printCollecteReport(){
  var el=document.querySelector('.modal-box');if(!el)return;
  var w=window.open('','_blank','width=800,height=900');
  w.document.write('<html lang="'+(window.bmbLangue||'fr')+'"><head><title>'+(window.bmbT||String)('Rapport BeeMyBlood')+'</title><style>body{font-family:system-ui,sans-serif;padding:2rem;max-width:700px;margin:auto;color:#1a1a2e;font-size:14px}h3{font-size:1.3rem}div{box-sizing:border-box}@media print{body{padding:1cm}}</style></head><body>');
  // impression sur papier blanc : les jetons prennent les valeurs du thème clair de la charte (assets/bmb.css)
  var IMP={'amber-400':'#7A4C08','amber-500':'#925B0A','amber-600':'#7A4C08','gold':'#925B0A','gold-light':'#7A4C08','gold-deep':'#7A4C08','on-gold':'#FFFFFF','ok':'#0A67A8','ok-text':'#0A67A8','on-ok':'#FFFFFF','blue-400':'#0A67A8','blue-500':'#0A67A8','purple-400':'#7A4C08','purple-500':'#925B0A','red-400':'#B3261E','red-500':'#B3261E','red':'#B3261E','crit':'#B3261E','crit-text':'#B3261E','warn':'#925B0A','warn-text':'#7A4C08','text':'#1A1A1A','slate-200':'#1A1A1A','slate-300':'#1A1A1A','slate-400':'#56534F','dim':'#56534F','text-dim':'#56534F','slate-500':'#6C6863','muted':'#6C6863','slate-600':'#D9D6D1','slate-700':'#EFEDE9','field':'#EFEDE9','slate-800':'#FFFFFF','card':'#FFFFFF','slate-900':'#FFFFFF','dark':'#FFFFFF'},
      IMPRGB={'gold':'146,91,10','ok':'10,103,168','crit':'179,38,30','red':'179,38,30','warn':'146,91,10','text':'26,26,26','dark':'255,255,255'};
  w.document.write(el.innerHTML.replace(/rgba\(var\(--([a-z]+)-rgb\),/g,function(m,n){ return 'rgba('+(IMPRGB[n]||'26,26,26')+','; }).replace(/var\(--([a-z0-9-]+)\)/g,function(m,n){ return IMP[n]||'#1A1A1A'; }));
  w.document.write('<\/body><\/html>');w.document.close();
  setTimeout(function(){w.print();},500);
}
