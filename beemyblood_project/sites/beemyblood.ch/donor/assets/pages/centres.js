updateBreadcrumb('collectes');

// ===== MAP =====
let map=null;
var radiusCircle=null;
function updateRadius(km){
  document.getElementById('radius-label').textContent=km+' km';
  if(!map)return;
  var c=window._userPos||[46.1926,6.1492];
  if(radiusCircle)map.removeLayer(radiusCircle);
  radiusCircle=L.circle(c,{radius:km*1000,color:'rgba(15,149,241,.5)',fillColor:'rgba(15,149,241,.08)',fillOpacity:0.15,weight:1.5,dashArray:'6 4'}).addTo(map);
}
function initMap(){
  if(map)return;
  try{
    const mapEl=document.getElementById('mapid');
    mapEl.style.background=document.body.classList.contains('light-mode')?'#EFEDE9':'#1A1A1A';
    map=L.map('mapid',{zoomControl:true,preferCanvas:true,zoomAnimation:true,markerZoomAnimation:true,inertia:true,inertiaDeceleration:3000,inertiaMaxSpeed:1500,tapTolerance:15,touchZoom:'center',bounceAtZoomLimits:false}).setView([46.1926,6.1492],14);
    // Force background on all Leaflet panes
    map.getContainer().style.background=document.body.classList.contains('light-mode')?'#EFEDE9':'#1A1A1A';
    var darkTiles='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', lightTiles='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'; // OSM sans clé ; le mode sombre est un filtre CSS (.map-dark)
    map.getContainer().classList.toggle('map-dark',!document.body.classList.contains('light-mode'));
    window._mapTileLayer=L.tileLayer(document.body.classList.contains('light-mode')?lightTiles:darkTiles,{
      attribution:'©OpenStreetMap contributors',maxZoom:19,updateWhenIdle:false,updateWhenZooming:false,keepBuffer:4
    }).addTo(map);
    // ResizeObserver for bulletproof fullscreen resize
    if(window.ResizeObserver){
      new ResizeObserver(()=>{if(map)map.invalidateSize({animate:false});}).observe(mapEl);
    }
    const ico=(color,emoji)=>L.divIcon({className:'',html:`<div style="width:36px;height:36px;border-radius:50%;background:${color};display:flex;align-items:center;justify-content:center;font-size:18px;border:2px solid rgba(255,255,255,.3);box-shadow:0 2px 10px rgba(0,0,0,.4)">${emoji}</div>`,iconSize:[36,36],iconAnchor:[18,18]});
    const pts=[
      // === GENÈVE (CTS HUG) ===
      {lat:46.1931,lng:6.1496,name:'Centre de transfusion sanguine HUG',detail:'Rue Gabrielle-Perret-Gentil 6<br><a href="https://www.hug.ch/don-du-sang/donner-mon-sang" target="_blank" rel="noopener" aria-describedby="ext-link-notice">Horaires à jour sur le site des HUG</a><br><a class="popup-btn" href="https://www.hug.ch/don-du-sang/rendez-vous-ligne" onclick="bmbReserver(this.href,&quot;hug&quot;,&quot;geneve&quot;)" target="_blank" rel="noopener" aria-describedby="ext-link-notice">📅 Prendre rendez-vous sur le site des HUG</a>',color:'rgba(179,38,30,.25)',emoji:'🏥'},
      {lat:46.1993,lng:6.1428,demo:1,name:'Collecte mobile — Uni Dufour',detail:'Rue Charles-Galland 2<br>Auj. 10h–17h · ☕ Café offert<br>Affluence : <span style="color:#0F95F1">calme</span> · 200m de Uni Mail<br><a class="popup-btn" href="https://www.onedoc.ch/fr/hopital/geneve/e1jf/don-du-sang-hug" onclick="bmbReserver(this.href,&quot;onedoc&quot;,&quot;geneve&quot;)" target="_blank" aria-describedby="ext-link-notice">📅 RDV</a>',color:'rgba(242,169,59,.25)',emoji:'🎪'},
      {lat:46.2017,lng:6.1500,demo:1,name:'Collecte — Place du Molard',detail:'Place du Molard, centre-ville<br>Demain 11h–18h · 🎵 Musique',color:'rgba(242,169,59,.25)',emoji:'🎪'},
      {lat:46.1780,lng:6.1395,demo:1,name:'Collecte — Campus HES-SO Battelle',detail:'Route de Drize 7, Carouge<br>Jeudi 10h–16h · 🎓 Étudiants',color:'rgba(242,169,59,.25)',emoji:'🎪'},
      {lat:46.1920,lng:6.1830,demo:1,name:'Clinique des Grangettes',detail:'Chemin des Grangettes 7, Chêne-Bougeries<br>Lun–Ven 8h–16h<br>Affluence : <span style="color:#F2A93B">modéré</span>',color:'rgba(179,38,30,.25)',emoji:'🏥'},
      {lat:46.2100,lng:6.1427,demo:1,name:'Collecte Gare Cornavin',detail:'Place de Cornavin · Hall principal<br>Vendredi 9h–16h · 🚂',color:'rgba(242,169,59,.25)',emoji:'🎪'},
      // === Transfusion Interrégionale CRS (Berne / Vaud / Valais) ===
      {lat:46.9480,lng:7.4260,name:'Transfusion Interrégionale CRS Berne (siège)',detail:'Murtenstrasse 133, 3008 Bern<br>Centre permanent · 0800 148 148<br><a class="popup-btn" href="https://reservation.ichspendeblut.ch" target="_blank" aria-describedby="ext-link-notice">📅 Réserver</a>',color:'rgba(15,149,241,.25)',emoji:'🏛️'},
      {lat:47.1370,lng:7.2455,name:'Transfusion Interrégionale CRS Bienne',detail:'Bahnhofstr. 50, 4e étage, 2502 Biel/Bienne<br>Centre permanent<br><a class="popup-btn" href="https://reservation.ichspendeblut.ch" target="_blank" aria-describedby="ext-link-notice">📅 Réserver</a>',color:'rgba(15,149,241,.25)',emoji:'🏛️'},
      {lat:47.0585,lng:7.6275,name:'Transfusion Interrégionale CRS Berthoud',detail:'Mergele-Zentrum, Lyssachstrasse 23, 3400 Burgdorf<br>Centre permanent<br><a class="popup-btn" href="https://reservation.ichspendeblut.ch" target="_blank" aria-describedby="ext-link-notice">📅 Réserver</a>',color:'rgba(15,149,241,.25)',emoji:'🏛️'},
      {lat:46.5370,lng:6.6630,name:'Transfusion Interrégionale CRS Épalinges (Lausanne)',detail:'BIOPÔLE - Bâtiment Metio, Route de la Corniche 2, 1066 Épalinges<br>M2 Croisettes · Centre permanent<br><a class="popup-btn" href="https://reservation.ichspendeblut.ch" target="_blank" aria-describedby="ext-link-notice">📅 Réserver</a>',color:'rgba(15,149,241,.25)',emoji:'🏛️'},
      {lat:47.2135,lng:7.7900,name:'Transfusion Interrégionale CRS Langenthal',detail:'Centre permanent, 4900 Langenthal<br><a class="popup-btn" href="https://reservation.ichspendeblut.ch" target="_blank" aria-describedby="ext-link-notice">📅 Réserver</a>',color:'rgba(15,149,241,.25)',emoji:'🏛️'},
      {lat:46.2340,lng:7.3780,name:'Transfusion Interrégionale CRS Sion',detail:'Av. du Grand-Champsec 86, 1950 Sion<br>Centre permanent<br><a class="popup-btn" href="https://reservation.ichspendeblut.ch" target="_blank" aria-describedby="ext-link-notice">📅 Réserver</a>',color:'rgba(15,149,241,.25)',emoji:'🏛️'},
      {lat:46.7520,lng:7.6300,name:'Transfusion Interrégionale CRS Thoune',detail:'Krankenhausstrasse 3 (Haus F), 3600 Thun<br>Centre permanent<br><a class="popup-btn" href="https://reservation.ichspendeblut.ch" target="_blank" aria-describedby="ext-link-notice">📅 Réserver</a>',color:'rgba(15,149,241,.25)',emoji:'🏛️'},
      // === AUTRES SERVICES RÉGIONAUX CRS ===
      {lat:47.5596,lng:7.5830,name:'Transfusion CRS Suisse Nord-Ouest — Bâle',detail:'Hebelstrasse 10, 4031 Basel<br>Centre permanent · Tél. 058 404 01 00<br><a class="popup-btn" href="https://www.blutspende-nordwestschweiz.ch" target="_blank" aria-describedby="ext-link-notice">🌐 Site web</a>',color:'rgba(15,149,241,.25)',emoji:'🏛️'},
      {lat:46.7944,lng:7.1476,name:'Transfusion CRS Fribourg',detail:'Hôpital cantonal, Chemin des Pensionnats 2–6, 1708 Fribourg<br>Centre permanent · Tél. 026 306 28 50<br><a class="popup-btn" href="https://www.transfusion-fr.ch" target="_blank" aria-describedby="ext-link-notice">🌐 Site web</a>',color:'rgba(15,149,241,.25)',emoji:'🏛️'},
      {lat:46.8510,lng:9.5332,name:'Transfusion CRS Grisons — Coire',detail:'Kantonsspital, Loëstrasse 170, 7000 Chur<br>Centre permanent · Tél. 081 353 15 54<br><a class="popup-btn" href="https://blutspende-gr.ch" target="_blank" aria-describedby="ext-link-notice">🌐 Site web</a>',color:'rgba(15,149,241,.25)',emoji:'🏛️'},
      {lat:47.1040,lng:6.8277,name:'Transfusion CRS Neuchâtel-Jura',detail:'Rue Sophie-Mairet 29, 2303 La Chaux-de-Fonds<br>Centre permanent · Tél. 032 967 20 31<br><a class="popup-btn" href="https://www.srnjts.ch" target="_blank" aria-describedby="ext-link-notice">🌐 Site web</a>',color:'rgba(15,149,241,.25)',emoji:'🏛️'},
      {lat:47.4270,lng:9.3986,name:'Transfusion CRS Suisse de l\'Est — St-Gall',detail:'Rorschacher Strasse 111, 9000 St. Gallen<br>Centre permanent · Tél. 071 494 28 11<br><a class="popup-btn" href="https://www.blutspende-sg.ch" target="_blank" aria-describedby="ext-link-notice">🌐 Site web</a>',color:'rgba(15,149,241,.25)',emoji:'🏛️'},
      {lat:46.0121,lng:8.9620,name:'Transfusion CRS Suisse italienne — Lugano',detail:'Via Tesserete 50, 6900 Lugano<br>Centre permanent · Tél. 091 960 26 00<br><a class="popup-btn" href="https://www.donatori.ch" target="_blank" aria-describedby="ext-link-notice">🌐 Site web</a>',color:'rgba(15,149,241,.25)',emoji:'🏛️'},
      {lat:47.0551,lng:8.3193,name:'Transfusion CRS Suisse centrale — Lucerne',detail:'Maihofstrasse 1, 6004 Luzern<br>Centre permanent · Tél. 041 418 70 20<br><a class="popup-btn" href="https://www.bsd-luzern.ch" target="_blank" aria-describedby="ext-link-notice">🌐 Site web</a>',color:'rgba(15,149,241,.25)',emoji:'🏛️'},
      {lat:47.3960,lng:8.4478,name:'Transfusion CRS Zürich — Schlieren',detail:'Rütistrasse 19, 8952 Schlieren<br>Centre permanent · Tél. 058 272 52 52<br><a class="popup-btn" href="https://www.blutspendezurich.ch" target="_blank" aria-describedby="ext-link-notice">🌐 Site web</a>',color:'rgba(15,149,241,.25)',emoji:'🏛️'},
    ];
    // hors mode démonstration : seuls les centres réels, sans les collectes fictives ni l'affluence simulée
    pts.filter(function(p){ return bmbDemo() || !p.demo; }).forEach(p=>{
      const repere=L.marker([p.lat,p.lng],{icon:ico(p.color,p.emoji)}).addTo(map)
        .bindPopup('<strong>'+p.name+'</strong><br>'+(bmbDemo()?p.detail:p.detail.replace(/<br>Affluence : <span[^>]*>[^<]*<\/span>/,'')),{maxWidth:250});
      // le repère reçoit le focus : il porte le nom du centre, et plus seulement son pictogramme
      const el=repere.getElement&&repere.getElement(); if(el) el.setAttribute('aria-label',p.name);
    });
    // User position — only fly if high-accuracy GPS (not IP-based)
    const defaultPos=[46.1955,6.1405];
    const userMarkerIcon=L.divIcon({className:'',html:'<div style="width:14px;height:14px;border-radius:50%;background:var(--blue);border:3px solid #fff;box-shadow:0 0 12px rgba(15,149,241,.5)"></div>',iconSize:[14,14],iconAnchor:[7,7]});
    const pulseIcon=L.divIcon({className:'',html:'<div style="width:18px;height:18px;border-radius:50%;background:var(--blue);border:3px solid #fff;box-shadow:0 0 16px rgba(15,149,241,.7);animation:pulseG 2s infinite"></div>',iconSize:[18,18],iconAnchor:[9,9]});

    if(navigator.geolocation){
      navigator.geolocation.getCurrentPosition(
        function(pos){
          try{
            var lat=pos.coords.latitude,lng=pos.coords.longitude;
            var accuracy=pos.coords.accuracy;
            window._userPos=[lat,lng];
            // Place user marker
            var um=L.marker([lat,lng],{icon:pulseIcon}).addTo(map).bindPopup('<strong>📍 Tu es ici</strong><br>Précision : ~'+Math.round(accuracy)+'m');
            // la carte se centre sur le visiteur, sauf si un canton est choisi
            if(!window._bmbCanton) map.flyTo([lat,lng],14,{duration:1.2});
            setTimeout(function(){map.invalidateSize();updateRadius(document.getElementById('radius-slider').value);},1500);
          }catch(e){}
        },
        function(){
          // Geolocation failed → stay on CTS HUG (default)
        },
        {enableHighAccuracy:true,timeout:10000,maximumAge:120000}
      );
    }
    if(window._bmbCanton) window.bmbCarteCanton(window._bmbCanton);
    setTimeout(()=>{map.invalidateSize();updateRadius(1);},500);
  }catch(e){document.getElementById('mapid').innerHTML='<div style="height:100%;display:flex;align-items:center;justify-content:center;color:var(--text-dim)">Carte en chargement... (Leaflet CDN requis)</div>';}
}

function flyTo(lat,lng,zoom){if(map)map.flyTo([lat,lng],zoom);}

// Vue de la carte pour un canton : son chef-lieu (simple cadrage, les repères restent ceux des centres). Genève cadre le centre des HUG.
var VUES_CANTONS={GE:[46.1926,6.1492,13],VD:[46.5197,6.6323,10],VS:[46.2331,7.3606,10],BE:[46.948,7.4474,10],FR:[46.8065,7.162,10],NE:[46.99,6.9293,10],JU:[47.3649,7.3445,10],
  ZH:[47.3769,8.5417,10],LU:[47.0502,8.3093,10],UR:[46.8804,8.6444,10],SZ:[47.0207,8.653,10],OW:[46.896,8.2455,10],NW:[46.957,8.366,10],GL:[47.0404,9.0672,10],ZG:[47.1662,8.5155,11],
  SO:[47.2088,7.5323,10],BS:[47.5596,7.5886,12],BL:[47.484,7.734,10],SH:[47.697,8.634,10],AR:[47.386,9.279,10],AI:[47.331,9.409,10],SG:[47.4245,9.3767,10],GR:[46.8508,9.532,9],
  AG:[47.3925,8.0442,10],TG:[47.5536,8.8988,10],TI:[46.193,9.017,10]};
window.bmbCarteCanton=function(code){
  var v=VUES_CANTONS[code]; if(!v) return;
  window._bmbCanton=code;
  if(map) map.setView([v[0],v[1]],v[2],{animate:false});
};

function recenterMap(){
  if(!map)return;
  var btn=document.getElementById('map-recenter');
  btn.style.color='var(--blue)';btn.style.borderColor='var(--blue)';
  if(window._userPos){
    map.flyTo(window._userPos,14,{duration:1});
    setTimeout(function(){btn.style.color='';btn.style.borderColor='';},1500);
    return;
  }
  if(navigator.geolocation){
    navigator.geolocation.getCurrentPosition(
      function(pos){
        try{
          var lat=pos.coords.latitude,lng=pos.coords.longitude;
          window._userPos=[lat,lng];
          map.flyTo([lat,lng],14,{duration:1});
          map.eachLayer(function(l){if(l.getPopup&&l.getPopup()&&l.getPopup().getContent().indexOf('📍')>-1){l.setLatLng([lat,lng]);}});
        }catch(e){}
        setTimeout(function(){btn.style.color='';btn.style.borderColor='';},1500);
      },
      function(){
        map.flyTo([46.1926,6.1492],14,{duration:1});
        setTimeout(function(){btn.style.color='';btn.style.borderColor='';},1500);
      },
      {enableHighAccuracy:true,timeout:10000,maximumAge:120000}
    );
  } else {
    map.flyTo([46.1926,6.1492],14,{duration:1});
    setTimeout(function(){btn.style.color='';btn.style.borderColor='';},1500);
  }
}

setTimeout(initMap,200);
if(typeof updateARPosition==='function')setTimeout(updateARPosition,1000);
