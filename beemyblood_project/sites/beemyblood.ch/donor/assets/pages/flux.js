updateBreadcrumb('flux');
// refonte-multipage : page reservee, meme garde qu'impact.html au chargement.
try{
  if(window.BeeAcces && !window.BeeAcces.deverrouille()){
    window.BeeAcces.exiger(function(){});
  }
}catch(e){}

// ===== FLUX CTS CANVAS ENGINE =====
let fluxAnim=null;
const FX_GROUPS=['O-','O+','A-','A+','B-','B+','AB-','AB+'];
const FX_COLORS={rbc:'#B3261E',plasma:'#F7C167',plaq:'#0F95F1',whole:'#0F95F1'};
const FX_TYPES=['rbc','plasma','plaq','whole'];
const FX_LABELS={rbc:'CE',plasma:'PFC',plaq:'CP',whole:'ST'};
const FX_DESTS=['Chirurgie cardiaque','Oncologie HUG','Urgences','Obstétrique','Pédiatrie','Néonatologie','Soins intensifs','Hématologie','Brûlés','Médecine interne'];
const FX_SOURCES=['Don CTS HUG','Commande externe','Don CTS HUG','Commande externe','Don CTS HUG','Don CTS HUG'];
let fxPouches=[],fxIn=0,fxOut=0,fxStock=199,fxPlaq=18,fxFeedItems=[];

function flashVal(el){if(!el)return;el.classList.remove('val-flash');void el.offsetWidth;el.classList.add('val-flash');}
let fxTarget=50;
function updateObjGauge(){
  const fill=document.getElementById('fx-obj-fill');
  const txt=document.getElementById('fx-obj-txt');
  if(!fill||!txt)return;
  const pct=Math.min(100,Math.round(fxIn/fxTarget*100));
  fill.style.width=pct+'%';
  txt.textContent=fxIn+' / '+fxTarget;
  if(fxIn>=fxTarget&&fxIn<fxTarget*1.3){fill.style.background='var(--green)';txt.style.color='var(--green)';}
  else if(fxIn>=fxTarget*1.3){fill.style.background='var(--gold)';txt.style.color='var(--gold)';}
  else{fill.style.background='linear-gradient(90deg,var(--red),var(--orange),var(--green))';txt.style.color='var(--text-muted)';}
  // Update label
  var lbl=document.getElementById('fx-obj-label');if(lbl){
    var prefix=document.getElementById('fx-obj-title');
    var isBilan=prefix&&(prefix.textContent.indexOf('Bilan')>-1||prefix.textContent.indexOf('\u2705')===0); // titre traduit : le bilan commence aussi par la coche
    lbl.textContent=isBilan?(fxIn>=fxTarget?'(objectif '+fxTarget+' atteint \u2705)':'(objectif '+fxTarget+')'):'(cible '+fxTarget+')';
  }
}
function initFlux(){
  const wrap=document.getElementById('flux-wrap');if(!wrap)return;
  // ===== TIME-AWARE INITIALIZATION =====
  // CTS HUG hours: Lu/Ma/Me/Ve 7h30-15h · Jeudi 11h-19h
  // Cible de la simulation : 50 dons par jour (environ 50 dons par jour dans le canton de Genève, communiqué des HUG du 10 juin 2025)
  const now=new Date();
  const h=now.getHours()+(now.getMinutes()/60);
  const day=now.getDay(); // 0=dim, 6=sam
  const isSunday=(day===0);
  const isSaturday=(day===6);
  // CTS ouvert les 1er et 3e samedis du mois, 8h30–12h00
  const satWeek=Math.ceil(now.getDate()/7); // 1=1er sam, 2=2e, 3=3e...
  const isCTSSaturday=isSaturday&&(satWeek===1||satWeek===3);
  const ctsOff=isSunday||(isSaturday&&!isCTSSaturday);
  // Simulate last open day if CTS closed
  const simDay=ctsOff?(isSunday&&isCTSSaturday?6:5):day; // dim après sam ouvert → sam, sinon ven
  const isThursday=(simDay===4);
  const isSaturdayHours=(simDay===6); // samedi ouvert : 8h30-12h
  const openH=isSaturdayHours?8.5:isThursday?11:7.5;
  const closeH=isSaturdayHours?12:isThursday?19:15;
  const isClosed=ctsOff||(h<openH||h>=closeH);
  const effH=ctsOff?closeH:Math.min(h,closeH);
  // Hourly distribution curve (fraction of daily total per hour)
  // CTS opens 7h30 (Thu 11h), so hours before opening = 0
  // Normal days: ramp 7h30, peak 9-11h, taper to 15h
  const hourlyNormal=[0,0,0,0,0,0,0,0.01,0.05,0.11,0.14,0.15,0.14,0.13,0.12,0.10,0.05,0,0,0,0,0,0,0];
  // Thursday: 11h-19h, peak 13-16h
  const hourlyThursday=[0,0,0,0,0,0,0,0,0,0,0,0.05,0.10,0.14,0.15,0.14,0.14,0.13,0.10,0.05,0,0,0,0];
  const hourlyRate=isThursday?hourlyThursday:hourlyNormal;
  let cumulative=0;
  for(let i=0;i<Math.min(Math.floor(effH),24);i++) cumulative+=hourlyRate[i];
  if(Math.floor(effH)<24) cumulative+=hourlyRate[Math.floor(effH)]*(effH-Math.floor(effH));
  const satMax=20+Math.floor(Math.random()*11); // samedi matin : 20-30 dons
  const dailyMax=isSaturdayHours?satMax:(50+Math.floor(Math.random()*11)); // sem : 50-60
  const dayEntries=ctsOff?dailyMax:Math.min(Math.round(cumulative*dailyMax),dailyMax);
  const dayExits=Math.round(dayEntries*0.75); // ~75% dispatched
  fxPouches=[];
  fxIn=dayEntries;
  fxOut=dayExits;
  fxStock=180+dayEntries-dayExits+Math.floor(Math.random()*20);
  fxPlaq=12+Math.floor(Math.random()*10);
  // Update HUD stats
  const inEl=document.getElementById('fx-in');if(inEl)inEl.textContent=fxIn;
  const outEl=document.getElementById('fx-out');if(outEl)outEl.textContent=fxOut;
  const stEl=document.getElementById('fx-stock');if(stEl)stEl.textContent=fxStock;
  const plEl=document.getElementById('fx-plaq');if(plEl)plEl.textContent=fxPlaq;
  fxTarget=isSaturdayHours?25:50;
  updateObjGauge();
  // Dynamic objectif title
  var objTitle=document.getElementById('fx-obj-title');
  if(objTitle){
    if(ctsOff){
      var lastDay=simDay===6?'samedi':'vendredi';
      objTitle.textContent='\u2705 Bilan '+lastDay;
    } else if(isSaturdayHours){
      objTitle.textContent='\ud83c\udfaf Objectif samedi matin';
    }
  }
  if(ctsOff){
    var lb=document.getElementById('fx-live-badge');if(lb)lb.style.display='none';
    var cb=document.getElementById('fx-closed-badge');if(cb){cb.style.display='';
      var lastDay=simDay===6?'samedi':'vendredi';
      cb.textContent='\u23f8 CTS ferm\u00e9 \u00b7 Donn\u00e9es '+lastDay;}
    var hs=document.getElementById('fx-hourly-sub');if(hs){
      var lastDayH=simDay===6?'Bilan samedi matin':'Bilan vendredi';
      hs.textContent=lastDayH+' \u2014 dons / tranche de 2h';}
    var ab=document.getElementById('fx-activity-badge');if(ab){ab.textContent='\u23f8 Garde';ab.style.animation='none';ab.style.background='rgba(242,169,59,.15)';ab.style.color='var(--gold)';}
  } else if(isClosed){var lb2=document.getElementById('fx-live-badge');if(lb2){lb2.style.animation='none';lb2.textContent='\u25cf HORS HEURES';lb2.style.background='rgba(242,169,59,.15)';lb2.style.color='var(--gold)';}}
  // Populate ticker — dynamic, updates every 30s
  const tickerEl=document.getElementById('fx-ticker');
  function updateTicker(){
    if(!tickerEl)return;
    const msgs=ctsOff?[
      '🩸 Stock O- : '+Math.max(8,14+Math.floor(Math.random()*5-2))+' poches — surveillance week-end',
      '🏥 Garde CTS : '+(1+Math.floor(Math.random()*2))+' sortie(s) urgences depuis minuit',
      '🤰 Maternité : '+(Math.floor(Math.random()*2))+' CE distribué(s) cette nuit',
      '⏸ CTS fermé — Bilan '+(simDay===6?'sam.':'ven.')+' : '+fxIn+' dons / '+fxOut+' sorties',
      '⏰ Réouverture CTS : lundi 7h30 — pensez à prendre rendez-vous !',
      '🧊 Équipe de garde : surveillance stocks + urgences vitales',
    ]:[
      '🩸 Stock O- : '+Math.max(8,14+Math.floor(Math.random()*5-2))+' poches — NIVEAU CRITIQUE',
      '💜 '+(2+Math.floor(Math.random()*4))+' CP expirent ce soir → attribution prioritaire oncologie',
      '📊 Dons du jour : '+fxIn+'/'+fxTarget+' (objectif) · '+fxOut+' sorties'+(fxIn>=fxTarget?' ✅':''),
      '🚨 Convocations O- envoyées ('+Math.floor(6+Math.random()*8)+' donneurs contactés)',
      '🏥 Prescription urgente : '+(1+Math.floor(Math.random()*3))+' CE O+ → Obstétrique',
      '🎪 Collecte mobile Uni Dufour : '+(3+Math.floor(Math.random()*6))+' dons validés ce matin',
      '⏰ Prochaine collecte Cornavin : vendredi 9h–16h',
      '🧬 Don rare Duffy-négatif validé → réserve phénotypée',
    ];
    const doubled=msgs.concat(msgs);
    tickerEl.innerHTML=doubled.map(m=>'<span>'+m+'</span>').join('');
  }
  if(tickerEl){
    updateTicker();
    setInterval(updateTicker,30000);
  }
  // Seed feed — generate the day's full history based on fxIn/fxOut
  fxFeedItems=[];
  const totalEvents=fxIn+fxOut;
  const fxGrps=FX_GROUPS;
  const fxSrcs=FX_SOURCES;
  const fxDsts=FX_DESTS;
  // Generate events spread across the day up to now
  const startH=isThursday?11:7.5;
  const endH=ctsOff?closeH:Math.min(h,closeH);
  let inCount=0,outCount=0;
  for(let e=0;e<Math.min(totalEvents,20);e++){
    const progress=totalEvents>1?e/(totalEvents-1):0;
    const evtH=startH+progress*(endH-startH);
    const hh=Math.floor(evtH);
    const mm=Math.floor((evtH-hh)*60);
    const timeStr=String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');
    const grp=fxGrps[Math.floor(Math.random()*fxGrps.length)];
    const isIncoming=(inCount<fxIn&&(outCount>=fxOut||Math.random()<0.55));
    if(isIncoming){
      inCount++;
      const src=fxSrcs[Math.floor(Math.random()*fxSrcs.length)];
      const icons=['🩸','🩸','🩸','💜','💛'];
      const icon=icons[Math.floor(Math.random()*icons.length)];
      const label=icon==='💜'?'CP':icon==='💛'?'PFC':'CE';
      addFeedItem(icon,'↓ '+label+' '+grp+' validé — '+src+' → Stock CTS',timeStr,'in');
    }else{
      outCount++;
      const dest=fxDsts[Math.floor(Math.random()*fxDsts.length)];
      const types=[['🏥','CE'],['💜','CP'],['💛','PFC']];
      const tp=types[Math.floor(Math.random()*types.length)];
      addFeedItem(tp[0],'↑ '+tp[1]+' '+grp+' #'+Math.floor(3000+Math.random()*2000)+' → '+dest,timeStr,'out');
    }
  }
  // Add a few info events
  if(fxIn>5)addFeedItem('🔬','Tubes CTS → Bât. Laboratoires (sérologie + RAI)',String(Math.floor(startH+2)).padStart(2,'0')+':15','info');
  if(fxIn>10)addFeedItem('✅','RAI négatif — Bât. Lab → CTS : lot validé',String(Math.floor(startH+3)).padStart(2,'0')+':30','info');
  if(fxStock<190)addFeedItem('⚠️','Alerte : stock O- sous seuil de sécurité',String(Math.floor(endH-1)).padStart(2,'0')+':00','info');
  // Reverse so newest is on top
  fxFeedItems.sort((a,b)=>b.time.localeCompare(a.time));
  replayDayActivity(); // Rapid cascade replay of the day's events
  // Hourly chart — derived from same hourlyRate curve, scaled to actual fxIn
  const hourlyEl=document.getElementById('fx-hourly');
  if(hourlyEl){
    // 2h buckets: 7-9, 9-11, 11-13, 13-15, 15-17, 17-19, 19-21
    const bucketLabels=isSaturdayHours?['8-10','10-12']:isThursday?['11-13','13-15','15-17','17-19']:['7-9','9-11','11-13','13-15'];
    const bucketStart=isSaturdayHours?8:isThursday?11:7;
    const buckets=[];
    for(let b=0;b<bucketLabels.length;b++){var s=bucketStart+b*2;buckets.push((hourlyRate[s]||0)+(hourlyRate[s+1]||0));}
    const totalRate=buckets.reduce((a,b)=>a+b,0)||1;
    const hourlyData=buckets.map(r=>Math.round(r/totalRate*dayEntries));
    const currentBucket=Math.max(0,Math.min(buckets.length-1,Math.floor((effH-bucketStart)/2)));
    const maxH=Math.max(...hourlyData,1);
    hourlyEl.innerHTML=hourlyData.map((v,idx)=>{
      const isFuture=!ctsOff&&idx>currentBucket;
      const pct=Math.max(8,Math.round(v/maxH*100));
      const color=isFuture?'rgba(255,255,255,.15)':v>=10?'#0F95F1':v>=6?'#F7C167':'#B3261E';
      const colorSoft=isFuture?'rgba(255,255,255,.05)':v>=10?'rgba(15,149,241,.3)':v>=6?'rgba(247,193,103,.3)':'rgba(179,38,30,.3)';
      const valColor=isFuture?'rgba(255,255,255,.2)':(v>=10?'var(--blue)':v>=6?'var(--orange)':'var(--red-soft)'); // jetons de texte : les teintes des barres tombaient sous 4,5:1 en chiffres
      return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:end">'+
        '<div style="font-family:var(--font-mono);font-size:15px;font-weight:700;color:'+valColor+'">'+(isFuture?'–':v)+'</div>'+
        '<div style="width:100%;max-width:80px;height:'+pct+'%;background:linear-gradient(to top,'+color+','+colorSoft+');border-radius:6px 6px 0 0;min-height:8px;transition:height 1s ease;'+(isFuture?'':'box-shadow:0 0 8px '+colorSoft)+'"></div>'+
        '<div style="font-size:12px;color:var(--text-muted);margin-top:4px">'+bucketLabels[idx]+'h</div></div>';
    }).join('');
  }
  // Clock
  function updateClock(){
    const now=new Date();
    const el=document.getElementById('fx-clock');if(el)el.textContent=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0')+':'+String(now.getSeconds()).padStart(2,'0');
    const dEl=document.getElementById('fx-date');if(dEl)dEl.textContent=now.toLocaleDateString(window.bmbLocale||'fr-CH',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  }
  updateClock();setInterval(updateClock,1000);
  // Periodic HUD updates (simulate live flux)
  if(!window._fxInterval){
    function isCTSOpen(){
      var now=new Date(),h=now.getHours()+(now.getMinutes()/60),d=now.getDay();
      if(d===0)return false; // dimanche toujours fermé
      if(d===6){var sw=Math.ceil(now.getDate()/7);return(sw===1||sw===3)&&h>=8.5&&h<12;} // 1er/3e sam 8h30-12h
      return d===4?(h>=11&&h<19):(h>=7.5&&h<15);
    }
    function scheduleFluxEvent(){
      // Slower at night (sorties only), faster during day
      const open=isCTSOpen();
      const isWE=(function(){var d=new Date(),day=d.getDay(),sun=day===0,sat=day===6,sw=Math.ceil(d.getDate()/7),ctsSat=sat&&(sw===1||sw===3);return sun||(sat&&!ctsSat);})();
      const delay=isWE?(15000+Math.random()*25000):open?(4000+Math.random()*6000):(8000+Math.random()*15000);
      window._fxInterval=setTimeout(()=>{
        if(document.getElementById('v-flux')?.classList.contains('active')){
          // Randomly update stats — entries only during CTS open hours
          const r=Math.random();
          const ctsOpen=isCTSOpen();
          if(isWE){
            // Weekend: sorties urgences/maternité only, no entries
            if(r<0.4){fxOut++;fxStock=Math.max(fxStock-1,100);const eo=document.getElementById('fx-out');eo.textContent=fxOut;flashVal(eo);const es=document.getElementById('fx-stock');es.textContent=fxStock;flashVal(es);}
          } else if(r<0.3&&ctsOpen&&fxIn<70){fxIn++;fxStock++;const e=document.getElementById('fx-in');e.textContent=fxIn;flashVal(e);updateObjGauge();}
          else if(r<0.6){fxOut++;fxStock=Math.max(fxStock-1,100);const eo=document.getElementById('fx-out');eo.textContent=fxOut;flashVal(eo);const es=document.getElementById('fx-stock');es.textContent=fxStock;flashVal(es);}
          // Add feed item — entrées only during CTS open hours
          const evtsOut=[
            ['🏥','↑ CE A+ #'+Math.floor(3000+Math.random()*2000)+' → Chirurgie (Bât. Opéra)','out'],
            ['💜','↑ CP B+ → Radio-Oncologie','out'],
            ['💛','↑ PFC AB+ → Soins Intensifs (Bât. Opéra)','out'],
            ['🏥','↑ CE O- → Urgences Adultes','out'],
            ['🧬','↑ CE phénotypé Fy(a−) → Érythrocytaphérèse','out'],
            ['🟢','↑ CE B+ → Maternité / Obstétrique','out'],
            ['💙','↑ CE CMV- → Néonatologie (Hôp. Enfants)','out'],
            ['🔬','Tubes CTS → Bât. Laboratoires (sérologie + RAI)','info'],
            ['🔬','Groupage ABO confirmé — Bât. Lab → CTS','info'],
          ];
          const evtsIn=[
            ['🩸','↓ Don O+ validé → Stock CTS Morier','in'],
            ['🩸','↓ Don A- validé → Stock CTS Morier','in'],
            ['🩸','↓ Don B+ validé — Commande externe → Stock CTS','in'],
            ['🩸','↓ Don O- validé — Don CTS HUG → Stock CTS','in'],
            ['✅','↓ RAI négatif — Bât. Lab → CTS : CE validé #'+Math.floor(4000+Math.random()*1000),'in'],
          ];
          const evtsWE=[
            ['🏥','\u2191 CE O+ → Urgences Adultes (garde week-end)','out'],
            ['🤰','\u2191 CE A+ → Maternit\u00e9 — accouchement en cours','out'],
            ['🏥','\u2191 CE O- → Soins Intensifs (urgence vitale)','out'],
            ['💜','\u2191 CP → Oncologie (expiration imminente)','out'],
            ['🧊','Stock v\u00e9rifi\u00e9 par l\u2019\u00e9quipe de garde','info'],
          ];
          const pool=isWE?evtsWE:ctsOpen?evtsOut.concat(evtsIn):evtsOut;
          const ev=pool[Math.floor(Math.random()*pool.length)];
          const now=new Date();
          addFeedItem(ev[0],ev[1],String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0'),ev[2]);
          renderFeed();
          if(typeof updateTicker==='function')updateTicker();
        }
        scheduleFluxEvent();
      },delay);
    }
    scheduleFluxEvent();
  }
}

function spawnPouch(w,h){
  const type=FX_TYPES[Math.floor(Math.random()*FX_TYPES.length)];
  const grp=FX_GROUPS[Math.floor(Math.random()*FX_GROUPS.length)];
  const goingOut=Math.random()>0.5;
  const centerX=w/2,centerY=h/2;
  const angle=Math.random()*Math.PI*2;
  const startR=goingOut?80:Math.max(w,h)*0.6;
  const endR=goingOut?Math.max(w,h)*0.6:80;
  fxPouches.push({
    type,grp,goingOut,
    x:centerX+Math.cos(angle)*startR,
    y:centerY+Math.sin(angle)*startR,
    tx:centerX+Math.cos(angle)*endR,
    ty:centerY+Math.sin(angle)*endR,
    progress:0,speed:0.003+Math.random()*0.004,
    size:16+Math.random()*12,alpha:1,
    trail:[]
  });
}

function drawFlux(ctx,w,h){
  ctx.clearRect(0,0,w,h);
  // Background gradient
  const bg=ctx.createRadialGradient(w/2,h/2,50,w/2,h/2,w*0.5);
  bg.addColorStop(0,'rgba(242,169,59,0.03)');bg.addColorStop(1,'transparent');
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  // Center hub
  ctx.beginPath();ctx.arc(w/2,h/2,60,0,Math.PI*2);
  ctx.fillStyle='rgba(242,169,59,0.06)';ctx.fill();
  ctx.strokeStyle='rgba(242,169,59,0.15)';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='rgba(242,169,59,0.8)';ctx.font='bold 24px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText('CTS',w/2,h/2-10);ctx.font='12px sans-serif';ctx.fillText('HUG',w/2,h/2+14);
  // Orbit rings
  for(let r=120;r<w*0.5;r+=100){
    ctx.beginPath();ctx.arc(w/2,h/2,r,0,Math.PI*2);
    ctx.strokeStyle='rgba(255,255,255,0.02)';ctx.lineWidth=1;ctx.stroke();
  }
  // Draw pouches
  for(let i=fxPouches.length-1;i>=0;i--){
    const p=fxPouches[i];
    p.progress+=p.speed;
    if(p.progress>=1){fxPouches.splice(i,1);continue;}
    const ease=p.progress<0.5?2*p.progress*p.progress:1-Math.pow(-2*p.progress+2,2)/2;
    p.x=lerp(p.x,p.tx,p.speed*2);
    p.y=lerp(p.y,p.ty,p.speed*2);
    p.alpha=p.progress>0.8?1-(p.progress-0.8)/0.2:Math.min(p.progress/0.1,1);
    // Trail
    p.trail.push({x:p.x,y:p.y,a:p.alpha});
    if(p.trail.length>15)p.trail.shift();
    for(let t=0;t<p.trail.length;t++){
      const tr=p.trail[t];
      ctx.beginPath();ctx.arc(tr.x,tr.y,p.size*0.3*(t/p.trail.length),0,Math.PI*2);
      ctx.fillStyle=FX_COLORS[p.type].replace(')',`,${tr.a*0.15*(t/p.trail.length)})`).replace('rgb','rgba');
      ctx.fill();
    }
    // Pouch body
    ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);
    const grd=ctx.createRadialGradient(p.x-p.size*0.3,p.y-p.size*0.3,0,p.x,p.y,p.size);
    grd.addColorStop(0,FX_COLORS[p.type]);grd.addColorStop(1,FX_COLORS[p.type]+'88');
    ctx.fillStyle=grd;ctx.globalAlpha=p.alpha;ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,0.2)';ctx.lineWidth=1;ctx.stroke();
    // Label
    ctx.fillStyle='#fff';ctx.font=`bold ${p.size*0.65}px sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(p.grp,p.x,p.y);
    // Type label
    ctx.font=`${p.size*0.4}px sans-serif`;ctx.fillStyle='rgba(255,255,255,0.6)';
    ctx.fillText(FX_LABELS[p.type],p.x,p.y+p.size+10);
    // Direction arrow
    if(p.goingOut){ctx.fillStyle='rgba(179,38,30,0.5)';ctx.fillText('↑',p.x,p.y-p.size-8);}
    else{ctx.fillStyle='rgba(15,149,241,0.5)';ctx.fillText('↓',p.x,p.y-p.size-8);}
    ctx.globalAlpha=1;
  }
  // Update HUD
  document.getElementById('fx-in').textContent=fxIn;
  document.getElementById('fx-out').textContent=fxOut;
  document.getElementById('fx-stock').textContent=fxStock;
  document.getElementById('fx-plaq').textContent=fxPlaq;
}
function lerp(a,b,t){return a+(b-a)*t;}

function fluxEvent(w,h){
  spawnPouch(w,h);
  const isIn=Math.random()>0.4;
  const type=FX_TYPES[Math.floor(Math.random()*FX_TYPES.length)];
  const grp=FX_GROUPS[Math.floor(Math.random()*FX_GROUPS.length)];
  const now=new Date();const t=now.getHours()+':'+String(now.getMinutes()).padStart(2,'0');
  if(isIn){
    if(fxIn>=70)return; // plafond de la simulation
    fxIn++;fxStock++;
    const src=FX_SOURCES[Math.floor(Math.random()*FX_SOURCES.length)];
    addFeedItem(type==='plaq'?'💜':type==='plasma'?'💛':'🩸',
      `↓ ${FX_LABELS[type]} ${grp} validé — ${src} → Stock CTS`,t,'in');
  }else{
    fxOut++;fxStock=Math.max(fxStock-1,100);
    const dest=FX_DESTS[Math.floor(Math.random()*FX_DESTS.length)];
    addFeedItem('🏥',`↑ ${FX_LABELS[type]} ${grp} prescrit → ${dest} HUG`,t,'out');
  }
  renderFeed();
}
function addFeedItem(icon,text,time,dir){
  fxFeedItems.unshift({icon,text,time,dir:dir||'info'});
  if(fxFeedItems.length>20)fxFeedItems.pop();
}
function renderFeed(){
  const el=document.getElementById('fx-feed');if(!el)return;
  el.innerHTML=fxFeedItems.map(f=>{
    const cls=f.dir==='in'?'feed-in':f.dir==='out'?'feed-out':'';
    return `<div class="flux-feed-item ${cls}"><span class="flux-feed-icon">${f.icon}</span><span class="flux-feed-text">${f.text}</span><span class="flux-feed-time">${f.time}</span></div>`;
  }).join('');
}
// Rapid replay: cascade feed items + count up HUD on first open
function replayDayActivity(){
  const el=document.getElementById('fx-feed');if(!el)return;
  const items=fxFeedItems.slice().reverse(); // oldest first for replay
  el.innerHTML=''; // start empty
  // Count-up HUD from 0 to final values
  const targetIn=fxIn,targetOut=fxOut,targetStock=fxStock,targetPlaq=fxPlaq;
  const steps=Math.min(items.length,20);
  const countDur=Math.max(1,steps*80); // total replay time (au moins 1 ms : sans événement, 0/0 affichait NaN)
  let startTime=null;
  function countUp(ts){
    if(!startTime)startTime=ts;
    const p=Math.min((ts-startTime)/countDur,1);
    const eased=1-Math.pow(1-p,2); // ease-out
    document.getElementById('fx-in').textContent=Math.round(eased*targetIn);
    document.getElementById('fx-out').textContent=Math.round(eased*targetOut);
    document.getElementById('fx-stock').textContent=Math.round(180+(eased*(targetStock-180)));
    document.getElementById('fx-plaq').textContent=Math.round(12+(eased*(targetPlaq-12)));
    if(p<1)requestAnimationFrame(countUp);
  }
  requestAnimationFrame(countUp);
  // Cascade feed items in 80ms intervals (newest last = on top)
  items.forEach((f,i)=>{
    setTimeout(()=>{
      const cls=f.dir==='in'?'feed-in':f.dir==='out'?'feed-out':'';
      const div=document.createElement('div');
      div.className='flux-feed-item '+cls;
      div.innerHTML=`<span class="flux-feed-icon">${f.icon}</span><span class="flux-feed-text">${f.text}</span><span class="flux-feed-time">${f.time}</span>`;
      el.insertBefore(div,el.firstChild);
      el.scrollTop=0;
    },i*80);
  });
}

setTimeout(initFlux,200);
