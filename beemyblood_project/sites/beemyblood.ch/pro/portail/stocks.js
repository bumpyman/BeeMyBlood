/* Simulation d’une collecte et module des stocks. */
// ========================= SIMULATION (José TB 2.4.5) =========================
function populateSimSites(){
  var sel=document.getElementById('simSite');
  if(!sel)return;
  var r=regions[selectedRegion];
  sel.innerHTML='<option value="">— Choisir un site —</option>';
  r.quartiers.forEach(function(q){sel.innerHTML+='<option value="'+q.id+'">'+q.name+' (pop. '+proNb(q.pop)+')</option>';});
  // Add corporate sites
  allCollectes.filter(function(c){return c.region===selectedRegion&&c.lat;}).forEach(function(c){
    if(!sel.querySelector('option[value="c'+c.id+'"]'))
      sel.innerHTML+='<option value="c'+c.id+'" translate="no">'+c.lieu+'</option>';
  });
}
function runSimulation(){
  var site=document.getElementById('simSite').value;
  var date=document.getElementById('simDate').value;
  var slot=document.getElementById('simSlot').value;
  if(!site){showToast('warning','Veuillez sélectionner un site.');return;}
  var btn=document.querySelector('.btn-sim');
  btn.textContent='⏳ Calcul en cours…';btn.disabled=true;
  setTimeout(function(){
    var r=regions[selectedRegion];
    var Rh=5.8;
    var Fslot=slot==='evening'?1.20:slot==='afternoon'?1.00:0.90;
    var Fseason=1.10;
    var dayOfWeek=new Date(date).getDay();
    var Fday=[0.85,1.02,1.05,1.08,1.12,0.80,0.75][dayOfWeek];
    var Aacc=0.95+Math.random()*0.2;
    var slotDuration=slot==='evening'?3:4;
    var dons=Math.round(Rh*Fslot*Fseason*Fday*Aacc*slotDuration);
    var donsMin=Math.max(10,dons-Math.round(Math.random()*5));
    var donsMax=dons+Math.round(Math.random()*5);
    var yield_h=(dons/slotDuration).toFixed(1);
    var dayName=new Date(date).toLocaleDateString('fr-CH',{weekday:'long'});

    var el=document.getElementById('simResult');
    // Resource planning
    var postes=Math.ceil(dons/(4*slotDuration)); // 1 poste = ~4 dons/h × durée
    var infirmiers=postes+1; // 1 infirmier(e) par poste + 1 volant(e)
    var medecin=1; // obligatoire
    var benevoles=Math.max(2,Math.ceil(dons/15)); // accueil + collations
    var chauffeur=1;
    var litres=(dons*0.45).toFixed(0);
    // Hours: collecte time + 1h setup + 45min rangement
    var heures=slot==='morning'?['08:00','12:00']:slot==='afternoon'?['12:00','16:00']:['17:00','20:00'];
    var hSetup=parseInt(heures[0].split(':')[0])-1;
    var mSetup=heures[0].split(':')[1];
    var hEnd=parseInt(heures[1].split(':')[0]);
    var setupTime=(hSetup<10?'0':'')+hSetup+':'+mSetup;
    var endTime=(hEnd<10?'0':'')+hEnd+':45';
    // Collations: ~3 CHF/donneur
    var collBudget=(dons*3);
    var collDetail=Math.ceil(dons*0.3)+'L eau, '+Math.ceil(dons*0.2)+'L jus, ~'+Math.ceil(dons*1.2)+' biscuits, '+Math.ceil(dons*0.5)+' barres';

    el.innerHTML='<div style="font-weight:700;font-size:1.05rem;margin-bottom:10px;color:var(--amber-400)">📊 Estimation : '+donsMin+'–'+donsMax+' dons ('+dayName+')</div>'+
      // KPIs row
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;font-size:.8rem;margin-bottom:12px">'+
      '<div style="padding:10px;background:var(--slate-700);border-radius:8px;text-align:center"><div style="font-size:1.3rem;font-weight:800;color:var(--amber-400)">'+proDec(yield_h,1)+'</div><div style="font-size:.75rem;color:var(--slate-400)">dons/heure</div></div>'+
      '<div style="padding:10px;background:var(--slate-700);border-radius:8px;text-align:center"><div style="font-size:1.3rem;font-weight:800;color:var(--ok-text)">~'+dons+'</div><div style="font-size:.75rem;color:var(--slate-400)">CE produits</div></div>'+
      '<div style="padding:10px;background:var(--slate-700);border-radius:8px;text-align:center"><div style="font-size:1.3rem;font-weight:800;color:var(--blue-400)">~'+litres+'L</div><div style="font-size:.75rem;color:var(--slate-400)">volume collecté</div></div>'+
      '</div>'+
      // Personnel
      '<div style="padding:12px;background:var(--slate-700);border-radius:8px;margin-bottom:8px">'+
      '<div style="font-weight:700;font-size:.85rem;margin-bottom:8px;color:var(--purple-400)">👥 Personnel requis</div>'+
      '<table style="width:100%;font-size:.8rem;border-collapse:collapse">'+
      '<tr><td style="padding:4px 0;white-space:nowrap">🩺 Médecin responsable</td><td style="padding:4px 8px;text-align:right;font-weight:700;white-space:nowrap">'+medecin+'</td></tr>'+
      '<tr><td style="padding:4px 0;white-space:nowrap">💉 Infirmier·ère·s diplômé·e·s</td><td style="padding:4px 8px;text-align:right;font-weight:700;white-space:nowrap">'+infirmiers+' <span style="color:var(--slate-400);font-weight:400">(1/poste + 1 volant·e)</span></td></tr>'+
      '<tr><td style="padding:4px 0;white-space:nowrap">🤝 Bénévoles Samaritains/CRS</td><td style="padding:4px 8px;text-align:right;font-weight:700;white-space:nowrap">'+benevoles+' <span style="color:var(--slate-400);font-weight:400">(accueil + collations)</span></td></tr>'+
      '<tr><td style="padding:4px 0;white-space:nowrap">🚗 Chauffeur·euse bus CTS</td><td style="padding:4px 8px;text-align:right;font-weight:700;white-space:nowrap">'+chauffeur+'</td></tr>'+
      '<tr style="border-top:1px solid var(--slate-600)"><td style="padding:6px 0;color:var(--slate-400);font-size:.75rem">Total personnel</td><td style="padding:6px 8px;text-align:right;font-weight:700;font-size:.85rem;color:var(--amber-400)">'+(medecin+infirmiers+benevoles+chauffeur)+' personnes</td></tr>'+
      '</table>'+
      '<div style="font-size:.75rem;color:var(--slate-400);margin-top:4px">'+postes+' poste(s) de prélèvement</div>'+
      '</div>'+
      // Horaires
      '<div style="padding:12px;background:var(--slate-700);border-radius:8px;margin-bottom:8px">'+
      '<div style="font-weight:700;font-size:.85rem;margin-bottom:8px;color:var(--blue-400)">🕐 Horaires</div>'+
      '<table style="width:100%;font-size:.8rem;border-collapse:collapse">'+
      '<tr><td style="padding:3px 0;color:var(--slate-400)">Installation</td><td style="padding:3px 8px;text-align:right;font-weight:700">'+setupTime+'</td><td style="color:var(--slate-500);font-size:.75rem">1h avant</td></tr>'+
      '<tr style="background:rgba(var(--ok-rgb),.08)"><td style="padding:3px 0;color:var(--ok-text)">▶ Ouverture dons</td><td style="padding:3px 8px;text-align:right;font-weight:700;color:var(--ok-text)">'+heures[0]+'</td><td></td></tr>'+
      '<tr><td style="padding:3px 0;color:var(--slate-400)">Dernier accueil</td><td style="padding:3px 8px;text-align:right;font-weight:700">'+heures[1]+'</td><td></td></tr>'+
      '<tr style="background:rgba(var(--crit-rgb),.08)"><td style="padding:3px 0;color:var(--red-400)">⏹ Fin + rangement</td><td style="padding:3px 8px;text-align:right;font-weight:700;color:var(--red-400)">'+endTime+'</td><td style="color:var(--slate-500);font-size:.75rem">45 min après</td></tr>'+
      '</table></div>'+
      // Matériel + logistique
      '<div style="padding:12px;background:var(--slate-700);border-radius:8px;margin-bottom:8px">'+
      '<div style="font-weight:700;font-size:.85rem;margin-bottom:8px;color:var(--amber-400)">🚌 Logistique & matériel</div>'+
      '<table style="width:100%;font-size:.8rem;border-collapse:collapse">'+
      '<tr><td style="padding:3px 0">🚌 Bus CTS aménagé</td><td style="padding:3px 8px;text-align:right;font-weight:700">'+postes+' postes</td></tr>'+
      '<tr><td style="padding:3px 0">❄️ Frigo transport 2–6 °C</td><td style="padding:3px 8px;text-align:right;font-weight:700">1 + caissettes</td></tr>'+
      '<tr><td style="padding:3px 0">📦 Kits de prélèvement</td><td style="padding:3px 8px;text-align:right;font-weight:700">'+Math.ceil(dons*1.15)+'</td></tr>'+
      '<tr><td style="padding:3px 0">🧪 Tubes échantillons</td><td style="padding:3px 8px;text-align:right;font-weight:700">'+dons*3+'</td></tr>'+
      '<tr><td style="padding:3px 0">🧊 Agitateur plaquettaire</td><td style="padding:3px 8px;text-align:right;font-weight:700">si CP</td></tr>'+
      '</table></div>'+
      // Collations
      '<div style="padding:12px;background:var(--slate-700);border-radius:8px;margin-bottom:8px">'+
      '<div style="font-weight:700;font-size:.85rem;margin-bottom:8px;color:var(--ok-text)">🍪 Collations post-don</div>'+
      '<table style="width:100%;font-size:.8rem;border-collapse:collapse">'+
      '<tr><td style="padding:3px 0" translate="no">💰 Budget</td><td style="padding:3px 8px;text-align:right;font-weight:700" translate="no">~'+collBudget+' CHF</td><td style="color:var(--slate-500);font-size:.75rem">~3 CHF/donneur</td></tr>'+
      '<tr><td colspan="3" style="padding:3px 0;color:var(--slate-400)">'+collDetail+'</td></tr>'+
      '<tr><td colspan="3" style="padding:3px 0;color:var(--slate-500);font-size:.75rem">+ table, gobelets, serviettes, poubelles tri</td></tr>'+
      '</table></div>'+
      // Footer
      '<div style="font-size:.75rem;color:var(--slate-400);margin-top:6px;line-height:1.5">'+
      'Score accessibilité : '+(Aacc*100).toFixed(0)+'% · '+dayName.charAt(0).toUpperCase()+dayName.slice(1)+'<br>'+
      'Formule : Dons = Rh × F<sub translate="no">slot</sub> × F<sub translate="no">saison</sub> × F<sub translate="no">jour</sub> × A<sub translate="no">acc</sub> × durée (Bouzo, 2025 — TB HEG)</div>';
    el.classList.add('show');
    btn.textContent='🔮 Estimer les dons';btn.disabled=false;
    showToast('success','Simulation terminée : ~'+dons+' dons estimés pour '+dayName+'.');
    // Resize map to match sidebar height
    if(typeof map!=='undefined'&&map){
      setTimeout(function(){
        map.invalidateSize();
        var sidebar=document.querySelector('.grid-2-1>div:last-child');
        var mapDiv=document.getElementById('map');
        if(sidebar&&mapDiv){
          var sh=sidebar.scrollHeight;
          if(sh>mapDiv.offsetHeight){mapDiv.style.height=sh+'px';map.invalidateSize();}
        }
      },200);
    }
  },1500);
}

// ========================= STOCKS MODULE (José TB 2.4.8) =========================
function renderStocks(){
  var r=regions[selectedRegion]; if(!r) return;
  document.getElementById('stockRegionName').textContent=r.name;
  var groups=[
    {name:'O+',stock:r.stock.oPos,min:40,max:100,usage:12,expiring3d:3,expiring7d:8},
    {name:'O−',stock:r.stock.oNeg,min:50,max:100,usage:18,expiring3d:5,expiring7d:12},
    {name:'A+',stock:r.stock.aPos,min:35,max:100,usage:8,expiring3d:2,expiring7d:5},
    {name:'A−',stock:r.stock.aNeg,min:40,max:100,usage:10,expiring3d:1,expiring7d:4},
    {name:'B+',stock:r.stock.bPos,min:30,max:100,usage:6,expiring3d:1,expiring7d:3},
    {name:'B−',stock:r.stock.bNeg,min:40,max:100,usage:14,expiring3d:2,expiring7d:6},
    {name:'AB+',stock:r.stock.abPos,min:25,max:100,usage:4,expiring3d:0,expiring7d:2},
    {name:'AB−',stock:r.stock.abNeg,min:30,max:100,usage:5,expiring3d:1,expiring7d:3}
  ];
  var critical=groups.filter(function(g){return g.stock<g.min;}).length;
  var optimal=groups.filter(function(g){return g.stock>=60;}).length;
  var totalExpiring=groups.reduce(function(s,g){return s+g.expiring7d;},0);
  document.getElementById('stockKpis').innerHTML=
    '<div class="kpi"><div class="kpi-value">'+groups.length+'</div><div class="kpi-label">Groupes suivis</div></div>'+
    '<div class="kpi"><div class="kpi-value" style="color:var(--red-400)">'+critical+'</div><div class="kpi-label">En situation critique</div></div>'+
    '<div class="kpi"><div class="kpi-value" style="color:var(--ok-text)">'+optimal+'</div><div class="kpi-label">Niveau optimal</div></div>'+
    '<div class="kpi"><div class="kpi-value" style="color:var(--amber-400)">'+totalExpiring+'</div><div class="kpi-label">Expirent sous 7j</div></div>';

  document.getElementById('stockGroupGrid').innerHTML='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">'+
    groups.map(function(g){
      var color=g.stock<g.min?'var(--red-400)':g.stock>=60?'var(--ok-text)':'var(--amber-400)';
      var status=g.stock<g.min?'CRITIQUE':g.stock>=60?'OPTIMAL':'BAS';
      return '<div style="padding:14px;background:var(--slate-800);border:1px solid '+(g.stock<g.min?'rgba(var(--crit-rgb),.3)':'var(--slate-600)')+';border-radius:10px">'+
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><span style="font-weight:700;font-size:1.1rem">'+g.name+'</span><span style="font-size:.75rem;padding:2px 8px;border-radius:4px;background:'+(g.stock<g.min?'rgba(var(--crit-rgb),.15)':g.stock>=60?'rgba(var(--ok-rgb),.15)':'rgba(var(--warn-rgb),.15)')+';color:'+color+';font-weight:700">'+status+'</span></div>'+
        '<div class="progress" style="height:8px;margin-bottom:6px"><div class="progress-fill" style="width:'+g.stock+'%;background:'+color+'"></div></div>'+
        '<div style="display:flex;justify-content:space-between;font-size:.75rem;color:var(--slate-400)"><span>'+g.stock+'% · seuil min '+g.min+'%</span><span>−'+g.usage+'u/j</span></div>'+
        (g.expiring3d>0?'<div style="font-size:.75rem;color:var(--red-400);margin-top:4px">⏰ '+g.expiring3d+proPl(g.expiring3d,' unité expire',' unités expirent')+' sous 3 jours</div>':'')+
        '</div>';
    }).join('')+'</div>';

  var criticalGroups=groups.filter(function(g){return g.stock<g.min;});
  document.getElementById('stockAlerts').innerHTML=criticalGroups.length?
    '<div style="margin-top:1rem">'+criticalGroups.map(function(g){
      return '<div style="padding:12px;background:rgba(var(--crit-rgb),.06);border:1px solid rgba(var(--crit-rgb),.2);border-radius:8px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center">'+
        '<div><span style="color:var(--red-400);font-weight:700">🚨 '+g.name+' critique</span><span style="font-size:.8rem;color:var(--slate-400)"> — '+g.stock+'%, seuil '+g.min+'%</span></div>'+
        '<button style="padding:6px 14px;border-radius:6px;background:var(--red);color:#fff;font-weight:600;font-size:.75rem;border:none;cursor:pointer" onclick="showToast(\'success\',\'📢 Collecte urgente '+g.name+' lancée — 156 donneurs notifiés.\')">Collecte urgente</button>'+
        '</div>';
    }).join('')+'</div>':'<div style="padding:1rem;background:rgba(var(--ok-rgb),.06);border:1px solid rgba(var(--ok-rgb),.15);border-radius:8px;text-align:center;color:var(--ok-text);font-size:.85rem;margin-top:1rem">✓ Aucun groupe en situation critique</div>';
}
