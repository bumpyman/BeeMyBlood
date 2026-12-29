/* Stocks, collectes et actualités officiels. */
var CANTON_STOCKS={
  GE:{label:'CTS HUG — Genève',ce:[{g:'O−',w:18,s:'crit'},{g:'O+',w:55,s:'ok'},{g:'A−',w:35,s:'low'},{g:'A+',w:68,s:'ok'},{g:'B−',w:12,s:'crit'},{g:'B+',w:42,s:'low',me:true},{g:'AB−',w:60,s:'ok'},{g:'AB+',w:82,s:'good'}],total:'199',plaq:[{g:'Mélanges',w:38,s:'low'},{g:'Aphérèse',w:62,s:'ok'}],pfc:[{g:'PFC AB',w:78,s:'good'}],maj:'12.02.2026'},
  VD:{label:'CTS CHUV — Vaud',ce:[{g:'O−',w:28,s:'low'},{g:'O+',w:61,s:'ok'},{g:'A−',w:44,s:'low'},{g:'A+',w:72,s:'ok'},{g:'B−',w:22,s:'low'},{g:'B+',w:51,s:'ok',me:true},{g:'AB−',w:65,s:'ok'},{g:'AB+',w:80,s:'good'}],total:'242',plaq:[{g:'Mélanges',w:55,s:'ok'},{g:'Aphérèse',w:70,s:'ok'}],pfc:[{g:'PFC AB',w:82,s:'good'}],maj:'12.02.2026'},
  VS:{label:'CTS Hôpital de Sion — Valais',ce:[{g:'O−',w:10,s:'crit'},{g:'O+',w:48,s:'low'},{g:'A−',w:20,s:'low'},{g:'A+',w:58,s:'ok'},{g:'B−',w:8,s:'crit'},{g:'B+',w:35,s:'low',me:true},{g:'AB−',w:55,s:'ok'},{g:'AB+',w:70,s:'ok'}],total:'128',plaq:[{g:'Mélanges',w:30,s:'low'},{g:'Aphérèse',w:50,s:'ok'}],pfc:[{g:'PFC AB',w:65,s:'ok'}],maj:'11.02.2026'},
  FR:{label:'CTS HFR — Fribourg',ce:[{g:'O−',w:32,s:'low'},{g:'O+',w:63,s:'ok'},{g:'A−',w:40,s:'low'},{g:'A+',w:75,s:'ok'},{g:'B−',w:25,s:'low'},{g:'B+',w:55,s:'ok',me:true},{g:'AB−',w:68,s:'ok'},{g:'AB+',w:85,s:'good'}],total:'176',plaq:[{g:'Mélanges',w:60,s:'ok'},{g:'Aphérèse',w:72,s:'ok'}],pfc:[{g:'PFC AB',w:80,s:'good'}],maj:'12.02.2026'},
  NE:{label:'CTS HNE — Neuchâtel',ce:[{g:'O−',w:15,s:'crit'},{g:'O+',w:50,s:'ok'},{g:'A−',w:30,s:'low'},{g:'A+',w:60,s:'ok'},{g:'B−',w:18,s:'crit'},{g:'B+',w:40,s:'low',me:true},{g:'AB−',w:58,s:'ok'},{g:'AB+',w:74,s:'ok'}],total:'112',plaq:[{g:'Mélanges',w:35,s:'low'},{g:'Aphérèse',w:55,s:'ok'}],pfc:[{g:'PFC AB',w:70,s:'ok'}],maj:'11.02.2026'},
  JU:{label:'CTS Hôpital du Jura — Delémont',ce:[{g:'O−',w:22,s:'low'},{g:'O+',w:58,s:'ok'},{g:'A−',w:38,s:'low'},{g:'A+',w:65,s:'ok'},{g:'B−',w:14,s:'crit'},{g:'B+',w:45,s:'low',me:true},{g:'AB−',w:62,s:'ok'},{g:'AB+',w:78,s:'good'}],total:'94',plaq:[{g:'Mélanges',w:42,s:'low'},{g:'Aphérèse',w:60,s:'ok'}],pfc:[{g:'PFC AB',w:72,s:'ok'}],maj:'10.02.2026'}
};
var STOCK_COLORS={crit:'var(--red-soft)',low:'var(--orange)',ok:'var(--green)',good:'var(--teal)'};
var STOCK_LABELS={crit:'Critique',low:'Bas',ok:'OK',good:'Bon'};
function stockRow(g,w,s,me){
  var lbl=STOCK_LABELS[s]+(me?' ← toi':'');
  var col=STOCK_COLORS[s];
  return '<div class="stock-row"><span class="stock-grp" style="color:'+col+'">'+g+'</span><div class="stock-bar-bg"><div class="stock-bar bar-'+s+'" style="width:'+w+'%"></div></div><span class="stock-lbl" style="color:'+col+'">'+lbl+'</span></div>';
}
function selectCanton(btn){
  document.querySelectorAll('.canton-btn').forEach(function(b){b.classList.remove('active');});
  btn.classList.add('active');
  if(btn.dataset.institut){ bmbAfficherStock(btn.dataset.institut); return; }
  var d=CANTON_STOCKS[btn.dataset.canton];
  if(!d)return;
  document.getElementById('stock-canton-label').textContent='🩸 '+d.label;
  var rows=d.ce.map(function(r){return stockRow(r.g,r.w,r.s,r.me);}).join('');
  rows+='<div style="font-size:12px;color:var(--text-muted);padding:6px 0;border-top:1px solid var(--dark-border);display:flex;justify-content:space-between"><span>Total CE : <strong style="color:var(--text)">'+d.total+' poches</strong></span><span>MAJ '+d.maj+'</span></div>';
  document.getElementById('stock-canton-rows').innerHTML=rows;
  var extra='<div style="font-size:12px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;margin-bottom:8px">💜 Plaquettes &nbsp;·&nbsp; 🧊 Plasma</div>';
  d.plaq.forEach(function(r){extra+=stockRow(r.g,r.w,r.s,false);});
  d.pfc.forEach(function(r){extra+=stockRow(r.g,r.w,r.s,false);});
  document.getElementById('stock-canton-extra').innerHTML=extra;
}

var BMB_DONNEES=null;
function bmbAfficherStock(code){
  if(!BMB_DONNEES) return;
  var r=BMB_DONNEES.stocks.filter(function(s){return s.code===code;})[0]; if(!r) return;
  var lbl=document.getElementById('stock-canton-label'); if(lbl) lbl.textContent='🩸 '+r.label+(r.date?' · '+r.date:'');
  var map={eleve:'good',normal:'ok',bas:'low',critique:'crit',inconnu:'low'};
  var rows=r.groupes.map(function(g){ var s=map[g.niveau]||'low'; var col=g.niveau==='inconnu'?'var(--text-muted)':STOCK_COLORS[s];
    return '<div class="stock-row"><span class="stock-grp" style="color:'+col+'">'+g.groupe+'</span><div class="stock-bar-bg"><div class="stock-bar bar-'+s+'" style="width:'+g.taux+'%"></div></div><span class="stock-lbl" style="color:'+col+'">'+g.libelle+'</span></div>'; }).join('');
  var el=document.getElementById('stock-canton-rows'); if(el) el.innerHTML=rows;
  var ex=document.getElementById('stock-canton-extra'); if(ex) ex.innerHTML='';
  var src=document.getElementById('stock-source'); if(src) src.innerHTML='Source : baromètre officiel de Transfusion CRS Suisse (blutspende.ch), mis à jour quotidiennement · Élevé, Normal, Bas, Critique. <a href="https://www.blutspende.ch/fr" target="_blank" aria-describedby="ext-link-notice" rel="noopener" style="color:var(--gold)">Voir le baromètre</a>';
}
function bmbRenderDonnees(d){
  BMB_DONNEES=d;
  // stocks : boutons par région
  var btns=document.getElementById('canton-btns');
  if(btns){
    if(d.stocks&&d.stocks.length){
      btns.innerHTML=d.stocks.map(function(s,i){ return '<button class="canton-btn'+(i===0?' active':'')+'" data-institut="'+s.code+'" onclick="selectCanton(this)">'+bmbEsc(s.court)+'</button>'; }).join('');
      bmbAfficherStock(d.stocks[0].code);
      var crit=(d.stocks[0].groupes||[]).filter(function(g){return g.niveau==='critique';}).map(function(g){return g.groupe;});
      bmbAlerteStock(d.stocks[0], crit);
    } else {
      btns.innerHTML='<span style="font-size:12px;color:var(--text-muted)">Baromètre officiel indisponible pour le moment · <a href="https://www.blutspende.ch/fr" target="_blank" aria-describedby="ext-link-notice" rel="noopener" style="color:var(--gold)">le consulter sur blutspende.ch</a></span>';
      var rows=document.getElementById('stock-canton-rows'); if(rows) rows.innerHTML='';
    }
  }
  // actualités : carrousel de l'accueil + liste dans la vue Actualités
  var feed=document.getElementById('newsFeed'), dotsWrap=document.querySelector('.news-dot')&&document.querySelector('.news-dot').parentElement;
  var actus=(d.actualites||[]).slice(0,8);
  if(feed){
    if(actus.length){
      feed.innerHTML=actus.slice(0,5).map(function(a){ return '<div class="news-slide" style="min-width:100%;padding:16px;border:1px solid rgba(179,38,30,.15);border-radius:var(--radius)"><div style="font-size:12px;color:var(--text-muted);margin-bottom:6px">📰 '+bmbEsc(a.source)+' · '+bmbEsc(a.date)+'</div><div style="font-size:15px;font-weight:700;color:var(--text);line-height:1.4;margin-bottom:8px">'+bmbEsc(a.titre)+'</div><a href="'+bmbEsc(a.url)+'" target="_blank" aria-describedby="ext-link-notice" rel="noopener" style="color:var(--gold);font-size:12px;font-weight:600">Lire l’article →</a></div>'; }).join('');
      newsTotal=Math.min(5,actus.length); newsIdx=0; feed.style.transform='translateX(0)';
      if(dotsWrap) dotsWrap.innerHTML=actus.slice(0,5).map(function(_,i){ return '<span class="news-dot'+(i===0?' active':'')+'" onclick="goNewsSlide('+i+')"></span>'; }).join('');
    } else {
      feed.innerHTML='<div class="news-slide" style="min-width:100%;padding:16px;border:1px solid rgba(179,38,30,.15);border-radius:var(--radius);text-align:center;font-size:13px;color:var(--text-muted)">Actualités indisponibles pour le moment. <a href="https://www.blutspende.ch/fr" target="_blank" aria-describedby="ext-link-notice" rel="noopener" style="color:var(--gold)">Transfusion CRS Suisse</a></div>';
      newsTotal=1; if(dotsWrap) dotsWrap.innerHTML='';
    }
  }
  var liste=document.getElementById('actus-jour-liste');
  if(liste){
    liste.innerHTML=actus.length ? actus.map(function(a){ return '<div style="display:flex;gap:10px;padding:8px 0;border-bottom:1px solid var(--dark-border)"><div style="min-width:74px;font-family:var(--font-mono);font-size:12px;color:var(--gold);padding-top:2px">'+bmbEsc(a.date)+'</div><div style="flex:1"><a href="'+bmbEsc(a.url)+'" target="_blank" aria-describedby="ext-link-notice" rel="noopener" style="color:var(--text);font-weight:600;font-size:13px;line-height:1.4">'+bmbEsc(a.titre)+'</a><div style="font-size:12px;color:var(--text-muted)">'+bmbEsc(a.source)+'</div></div></div>'; }).join('')+'<div style="font-size:12px;color:var(--text-muted);margin-top:8px">Sélection automatique (Google Actualités, Suisse, français), actualisée chaque jour. Les titres sont ceux des médias.</div>'
      : 'Actualités indisponibles pour le moment.';
    var dd=document.getElementById('actus-jour-date'); if(dd&&d.maj) dd.textContent=new Date(d.maj).toLocaleDateString(bmbLoc());
  }
  // collectes : Genève en liste (calendrier HUG lu chaque jour), autres régions vers leur calendrier officiel
  // les 26 cantons, par ordre alphabétique ; Genève garde le calendrier du CTS des HUG
  var REGIONS_COLL=[
    {id:'AI',label:'Appenzell Rhodes-Intérieures'},{id:'AR',label:'Appenzell Rhodes-Extérieures'},{id:'AG',label:'Argovie'},{id:'BL',label:'Bâle-Campagne'},{id:'BS',label:'Bâle-Ville'},{id:'BE',label:'Berne'},
    {id:'FR',label:'Fribourg'},{id:'geneve',label:'Genève',liste:true},{id:'GL',label:'Glaris'},{id:'GR',label:'Grisons'},{id:'JU',label:'Jura'},{id:'LU',label:'Lucerne'},{id:'NE',label:'Neuchâtel'},
    {id:'NW',label:'Nidwald'},{id:'OW',label:'Obwald'},{id:'SG',label:'Saint-Gall'},{id:'SH',label:'Schaffhouse'},{id:'SZ',label:'Schwytz'},{id:'SO',label:'Soleure'},{id:'TI',label:'Tessin'},
    {id:'TG',label:'Thurgovie'},{id:'UR',label:'Uri'},{id:'VS',label:'Valais'},{id:'VD',label:'Vaud'},{id:'ZG',label:'Zoug'},{id:'ZH',label:'Zurich'}
  ];
  var CANTONS_DATA=(d.collectes&&d.collectes.cantons)||{};
  // Lien vers la page officielle de la collecte ou l'outil de rendez-vous du centre, avec comptage anonyme du clic (aucune donnée personnelle)
  window.bmbReserver=function(url, ref, region){
    try { var sb = window.BeeAcces && window.BeeAcces.client && window.BeeAcces.client(); if(sb) sb.rpc('cd_evenement', { p:{ region:region||'geneve', type:'clic_reservation', ref:String(ref||url||'').slice(0,200) } }).then(function(){}, function(){}); } catch(e){}
    return true;
  };
  function bmbReserverBtn(url, ref, region){ if(!url) return ''; return '<a href="'+bmbEsc(url)+'" target="_blank" aria-describedby="ext-link-notice" rel="noopener" onclick="bmbReserver(this.href,'+bmbEsc(JSON.stringify(String(ref||'')))+','+bmbEsc(JSON.stringify(String(region||'geneve')))+')" style="flex:none;align-self:center;background:linear-gradient(135deg,var(--gold),var(--gold-glow));color:var(--dark);border-radius:8px;padding:5px 10px;font-size:12px;font-weight:700;text-decoration:none;white-space:nowrap">'+bmbLibelleLien(url)+'</a>'; }
  // Fichier d'agenda (.ics) pour une collecte : date ISO, horaire « 13h30 – 19h30 », lieu, lien officiel
  window.bmbIcs=function(titre, dateIso, horaire, lieu, url){
    var m=(horaire||'').match(/(\d{1,2})h(\d{2})?\D+(\d{1,2})h(\d{2})?/), d=(dateIso||'').replace(/-/g,'');
    if(!d){ return; }
    var deb=m? m[1].padStart(2,'0')+(m[2]||'00')+'00' : '080000', fin=m? m[3].padStart(2,'0')+(m[4]||'00')+'00' : '180000';
    var esc=function(s){ return String(s||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n'); };
    var ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//BeeMyBlood//Collectes//FR','BEGIN:VEVENT','UID:bmb-'+d+'-'+Math.random().toString(36).slice(2,8)+'@beemyblood.ch','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART;TZID=Europe/Zurich:'+d+'T'+deb,'DTEND;TZID=Europe/Zurich:'+d+'T'+fin,'SUMMARY:'+esc('Don de sang · '+titre),'LOCATION:'+esc(lieu),'DESCRIPTION:'+esc('Collecte mobile. Détails et réservation : '+(url||'')+' — Rappel : mangez et buvez avant, apportez une pièce d’identité.'),'URL:'+(url||''),'BEGIN:VALARM','TRIGGER:-P1D','ACTION:DISPLAY','DESCRIPTION:'+esc('Demain : don de sang à '+lieu),'END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
    var b=new Blob([ics],{type:'text/calendar;charset=utf-8'}), a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='don-de-sang-'+d+'.ics'; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },500);
  };
  function bmbIcsBtn(titre, dateIso, horaire, lieu, url){ if(!dateIso) return ''; var arg=[titre,dateIso,horaire,lieu,url].map(function(v){ return "'"+String(v||'').replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/</g,'')+"'"; }).join(','); return '<button type="button" onclick="bmbIcs('+bmbEsc(arg)+')" title="Ajouter à mon agenda" style="flex:none;align-self:center;margin-left:6px;background:none;border:1px solid var(--dark-border);color:var(--gold);border-radius:8px;padding:4px 8px;font-size:12px;cursor:pointer">📅</button>'; }
  function bmbCantonHtml(code){
    var c=CANTONS_DATA[code]; if(!c||!c.items||!c.items.length) return '<div style="padding:6px 0">Aucune date publiée pour ce canton en ce moment. <a href="https://www.blutspende.ch/fr/dates-de-collecte-de-sang" target="_blank" aria-describedby="ext-link-notice" rel="noopener" style="color:var(--gold)">Recherche officielle</a></div>';
    return '<div style="font-size:12px;color:var(--text-muted);margin-bottom:4px">'+bmbEsc(c.nom)+' — dates publiées par Transfusion CRS Suisse (collectes mobiles d’abord, puis rendez-vous en centre)</div>'
      + c.items.map(function(x){ return '<div style="display:flex;flex-wrap:wrap;gap:6px 10px;padding:8px 0;border-bottom:1px solid var(--dark-border)"><div style="min-width:104px;font-family:var(--font-mono);font-size:12px;color:var(--gold);font-weight:700">'+bmbEsc((x.jour?x.jour+' ':'')+(x.date||''))+'</div><div style="flex:1 1 150px;min-width:0;overflow-wrap:anywhere"><a href="'+bmbEsc(x.url||'https://www.blutspende.ch/fr/dates-de-collecte-de-sang')+'" target="_blank" aria-describedby="ext-link-notice" rel="noopener" style="color:var(--text);font-weight:600;font-size:13px">'+(x.mobile?'🚌 ':'🏥 ')+bmbEsc(x.localite||'')+'</a><div style="font-size:12px;color:var(--text-muted)">'+bmbEsc([x.lieu,x.horaire].filter(Boolean).join(' · '))+(x.type&&x.type!=='Don de sang'?' · '+bmbEsc(x.type):'')+'</div></div>'+bmbReserverBtn(x.url||'https://www.blutspende.ch/fr/dates-de-collecte-de-sang', (x.date_iso||'')+' '+(x.localite||''), (x.canton||code||'').toLowerCase()==='ge'?'geneve':(x.canton||code||'').toLowerCase())+bmbIcsBtn((x.lieu||x.localite||'Collecte'), x.date_iso, x.horaire, [x.lieu,x.localite].filter(Boolean).join(', '), x.url)+'</div>'; }).join('')
      + '<div style="font-size:12px;color:var(--text-muted);margin-top:8px">Source : Transfusion CRS Suisse (blutspende.ch), actualisé chaque jour · <a href="'+bmbEsc(c.url)+'" target="_blank" aria-describedby="ext-link-notice" rel="noopener" style="color:var(--gold)">toutes les dates et réservation</a></div>';
  }
  window.bmbCollectesRegion=function(id){
    var r=REGIONS_COLL.filter(function(x){return x.id===id;})[0]||REGIONS_COLL.filter(function(x){return x.liste;})[0];
    var sel=document.getElementById('collectes-canton'); if(sel&&sel.value!==r.id) sel.value=r.id;
    // le rendez-vous aux HUG ne concerne que Genève
    document.querySelectorAll('[data-canton-geneve]').forEach(function(el){ el.hidden=!r.liste; });
    if(window.bmbCarteCanton) window.bmbCarteCanton(r.liste?'GE':r.id);
    var cl2=document.getElementById('collectes-hug-liste'); if(!cl2) return;
    cl2.innerHTML = r.liste ? (window.bmbCollectesGeneveHtml||'') : bmbCantonHtml(r.id);
  };
  var rg=document.getElementById('collectes-regions');
  if(rg) rg.innerHTML='<label for="collectes-canton" style="align-self:center;font-size:13px;font-weight:600;color:var(--text)">Canton</label><select id="collectes-canton" class="canton-select" onchange="bmbCollectesRegion(this.value)">'+REGIONS_COLL.map(function(r){ return '<option value="'+r.id+'"'+(r.liste?' selected':'')+'>'+bmbEsc(r.label)+'</option>'; }).join('')+'</select>';
  var cl=document.getElementById('collectes-hug-liste');
  if(cl){
    var cs=(d.collectes&&d.collectes.geneve)||[];
    window.bmbCollectesGeneveHtml=(cs.length ? '<div style="font-size:12px;color:var(--text-muted);margin-bottom:4px">Genève — calendrier du CTS des HUG</div>'+cs.map(function(c){ return '<div style="display:flex;flex-wrap:wrap;gap:6px 10px;padding:8px 0;border-bottom:1px solid var(--dark-border)"><div style="min-width:86px;font-family:var(--font-mono);font-size:12px;color:var(--gold);font-weight:700">'+bmbEsc(c.date||'')+'</div><div style="flex:1 1 150px;min-width:0;overflow-wrap:anywhere"><a href="'+bmbEsc(c.url||'#')+'" target="_blank" aria-describedby="ext-link-notice" rel="noopener" style="color:var(--text);font-weight:600;font-size:13px">'+bmbEsc(c.titre)+'</a><div style="font-size:12px;color:var(--text-muted)">'+bmbEsc([c.adresse,(c.npa||'')+' '+(c.localite||'')].filter(Boolean).join(', '))+(c.debut?' · '+bmbEsc(c.debut)+(c.fin?'–'+bmbEsc(c.fin):''):'')+'</div></div>'+bmbReserverBtn(c.url, (c.date_iso||'')+' '+(c.localite||''), 'geneve')+bmbIcsBtn(c.titre, c.date_iso, (c.debut||'')+' – '+(c.fin||''), [c.adresse,(c.npa||'')+' '+(c.localite||'')].filter(Boolean).join(', '), c.url)+'</div>'; }).join('') : '<div>Aucune collecte annoncée par les HUG pour le moment.</div>')
      +'<div style="font-size:12px;color:var(--text-muted);margin-top:8px">Source : calendrier officiel du CTS des HUG, actualisé chaque jour.</div>';
    cl.innerHTML=window.bmbCollectesGeneveHtml;
    var cd=(/[?&]canton=([A-Za-z]{2})\b/.exec(location.search)||[])[1]; cd=cd?cd.toUpperCase():'';
    if(cd && cd!=='GE' && REGIONS_COLL.some(function(x){return x.id===cd;})) window.bmbCollectesRegion(cd);
    var cm=document.getElementById('collectes-hug-maj'); if(cm&&d.maj) cm.textContent='màj '+new Date(d.maj).toLocaleDateString(bmbLoc());
  }
}
function bmbChargerDonnees(){
  fetch('/api/donnees.php',{cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.json(); })
    .then(bmbRenderDonnees)
    .catch(function(){ bmbRenderDonnees({stocks:[],actualites:[],collectes:{geneve:[]}}); });
}
document.addEventListener('DOMContentLoaded', bmbChargerDonnees);

document.addEventListener("keydown",function(e){if(e.key==="F11"){e.preventDefault();if(document.fullscreenElement){document.exitFullscreen().catch(function(){});}else{document.documentElement.requestFullscreen().catch(function(){});}}});

// ===== Partage de l'état des stocks (baromètre officiel) =====
function bmbPartagerStocks(){
  var actif=document.querySelector('#canton-btns .canton-btn.active');
  var code=(actif&&actif.dataset.institut)||'geneve';
  if(window.BeePartage) window.BeePartage.stocks({code:code,ton:'donneur',donnees:(BMB_DONNEES&&BMB_DONNEES.stocks&&BMB_DONNEES.stocks.length)?BMB_DONNEES:null});
}
