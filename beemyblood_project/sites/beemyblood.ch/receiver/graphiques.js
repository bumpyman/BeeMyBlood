// Lightweight inline chart renderer (no CDN dependency)
// Traduction des textes dessinés : légendes par le dictionnaire (bmbT), mois et jours par la langue choisie (le français reste tel quel)
window.bmbTr=function(s){return typeof window.bmbT==='function'?window.bmbT(s):s};
window.bmbEtiq=function(l,jours){var lang=window.bmbLangue||'fr',loc=window.bmbLocale||'fr-CH';if(lang==='fr')return l;
  var M={'Jan':0,'Fév':1,'Mar':2,'Avr':3,'Mai':4,'Jun':5,'Jul':6,'Aoû':7,'Sep':8,'Sept':8,'Oct':9,'Nov':10,'Déc':11},J={'Lun':0,'Mar':1,'Mer':2,'Jeu':3,'Ven':4,'Sam':5,'Dim':6};
  try{if(jours&&J[l]!==undefined)return new Date(2026,1,2+J[l]).toLocaleDateString(loc,{weekday:'short'});if(!jours&&M[l]!==undefined)return new Date(2026,M[l],15).toLocaleDateString(loc,{month:'short'});}catch(e){}return l};
// couleurs du thème courant (assets/bmb.css), lues au moment du dessin
window.bmbTok=function(n,d){var v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();return v||d};
window.MiniChart={draw:function(canvasId,cfg){
  var c=document.getElementById(canvasId);if(!c)return;
  var ctx=c.getContext('2d');if(!ctx)return;
  var W=c.parentElement.clientWidth||300,H=c.parentElement.clientHeight||200;
  c.width=W*2;c.height=H*2;c.style.width=W+'px';c.style.height=H+'px';
  ctx.scale(2,2);// retina
  var pad={t:25,r:15,b:28,l:38},cw=W-pad.l-pad.r,ch=H-pad.t-pad.b;
  var data=cfg.d,labels=cfg.l.map(function(l){return bmbEtiq(l,cfg.j)}),color=cfg.c||'#DC2626',name=bmbTr(cfg.n||'');
  var zones=(cfg.z||[]).map(function(z){return {v:z.v,c:z.c,n:bmbTr(z.n)}});
  // calc range
  var allV=data.filter(function(v){return v!==null});
  zones.forEach(function(z){allV.push(z.v)});
  var mn=Math.min.apply(null,allV),mx=Math.max.apply(null,allV);
  var rng=mx-mn;if(rng===0)rng=1;mn-=rng*.12;mx+=rng*.12;rng=mx-mn;
  function xP(i){return pad.l+i/(data.length-1)*cw}
  function yP(v){return pad.t+(1-(v-mn)/rng)*ch}
  // grid
  ctx.strokeStyle='rgba('+bmbTok('--text-rgb','242,240,236')+',.1)';ctx.lineWidth=.5;
  for(var g=0;g<5;g++){var gy=pad.t+g*(ch/4);ctx.beginPath();ctx.moveTo(pad.l,gy);ctx.lineTo(pad.l+cw,gy);ctx.stroke();
    ctx.fillStyle=bmbTok('--muted','#95918C');ctx.font='9px DM Sans,sans-serif';ctx.textAlign='right';ctx.fillText((mx-g*(rng/4)).toFixed(0),pad.l-4,gy+3)}
  // zones
  zones.forEach(function(z){var zy=yP(z.v);ctx.strokeStyle=z.c+'66';ctx.lineWidth=1;ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(pad.l,zy);ctx.lineTo(pad.l+cw,zy);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle=z.c+'99';ctx.font='8px DM Sans';ctx.textAlign='left';ctx.fillText(z.n+' ('+z.v+')',pad.l+cw-60,zy-4)});
  // area fill
  ctx.beginPath();ctx.moveTo(xP(0),yP(data[0]));
  var prev=0;for(var i=0;i<data.length;i++){if(data[i]!==null){if(prev===0&&i>0)ctx.moveTo(xP(i),yP(data[i]));else ctx.lineTo(xP(i),yP(data[i]));prev=1}else{prev=0}}
  ctx.lineTo(xP(data.length-1),pad.t+ch);ctx.lineTo(xP(0),pad.t+ch);ctx.closePath();
  ctx.fillStyle=color+'18';ctx.fill();
  // line
  ctx.beginPath();prev=0;for(var i=0;i<data.length;i++){if(data[i]!==null){if(prev===0)ctx.moveTo(xP(i),yP(data[i]));else ctx.lineTo(xP(i),yP(data[i]));prev=1}else{prev=0}}
  ctx.strokeStyle=color;ctx.lineWidth=2;ctx.setLineDash([]);ctx.stroke();
  // dots
  for(var i=0;i<data.length;i++){if(data[i]!==null){ctx.beginPath();ctx.arc(xP(i),yP(data[i]),3,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle=bmbTok('--card','#212121');ctx.lineWidth=1.5;ctx.stroke()}}
  // x labels
  ctx.fillStyle=bmbTok('--muted','#95918C');ctx.font='8px DM Sans,sans-serif';ctx.textAlign='center';
  var step=Math.max(1,Math.floor(labels.length/7));
  for(var i=0;i<labels.length;i+=step)ctx.fillText(labels[i],xP(i),H-4);
  // legend
  ctx.fillStyle=color;ctx.font='bold 9px DM Sans';ctx.textAlign='left';ctx.fillText('● '+name,pad.l,14);
  // le canvas n'est pas lisible par un lecteur d'écran : son nom donne le titre et les valeurs
  try{c.setAttribute('role','img');c.setAttribute('aria-label',name+' : '+labels.map(function(l,i){return data[i]===null?'':l+' '+data[i]}).filter(Boolean).join(', ')+zones.map(function(z){return '. '+z.n+' '+z.v}).join(''))}catch(e){}
},
drawMulti:function(canvasId,datasets,labels,yMin,yMax){
  var c=document.getElementById(canvasId);if(!c)return;
  var ctx=c.getContext('2d');if(!ctx)return;
  var W=c.parentElement.clientWidth||300,H=c.parentElement.clientHeight||200;
  c.width=W*2;c.height=H*2;c.style.width=W+'px';c.style.height=H+'px';ctx.scale(2,2);
  var pad={t:25,r:15,b:28,l:38},cw=W-pad.l-pad.r,ch=H-pad.t-pad.b;
  var mn=yMin!=null?yMin:0,mx=yMax!=null?yMax:12,rng=mx-mn;
  function xP(i){return pad.l+i/(labels.length-1)*cw}
  function yP(v){return pad.t+(1-(v-mn)/rng)*ch}
  // grid
  ctx.strokeStyle='rgba('+bmbTok('--text-rgb','242,240,236')+',.1)';ctx.lineWidth=.5;
  for(var g=0;g<5;g++){var gy=pad.t+g*(ch/4);ctx.beginPath();ctx.moveTo(pad.l,gy);ctx.lineTo(pad.l+cw,gy);ctx.stroke();ctx.fillStyle=bmbTok('--muted','#95918C');ctx.font='9px sans-serif';ctx.textAlign='right';ctx.fillText((mx-g*(rng/4)).toFixed(0),pad.l-4,gy+3)}
  // threshold at 7
  var zy=yP(7);ctx.strokeStyle='#DC262644';ctx.lineWidth=1;ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(pad.l,zy);ctx.lineTo(pad.l+cw,zy);ctx.stroke();ctx.setLineDash([]);
  // datasets
  var lx=pad.l;
  datasets.forEach(function(ds){
    ctx.beginPath();var started=false;
    for(var i=0;i<ds.data.length;i++){if(ds.data[i]!==null){if(!started){ctx.moveTo(xP(i),yP(ds.data[i]));started=true}else ctx.lineTo(xP(i),yP(ds.data[i]))}}
    ctx.strokeStyle=ds.color;ctx.lineWidth=2;if(ds.dash)ctx.setLineDash(ds.dash);else ctx.setLineDash([]);ctx.stroke();ctx.setLineDash([]);
    for(var i=0;i<ds.data.length;i++){if(ds.data[i]!==null){ctx.beginPath();ctx.arc(xP(i),yP(ds.data[i]),2.5,0,Math.PI*2);ctx.fillStyle=ds.color;ctx.fill()}}
    var nom=bmbTr(ds.name);ctx.fillStyle=ds.color;ctx.font='bold 8px sans-serif';ctx.textAlign='left';ctx.fillText('● '+nom,lx,14);lx+=ctx.measureText('● '+nom).width+12;
  });
  // x labels
  ctx.fillStyle=bmbTok('--muted','#95918C');ctx.font='8px sans-serif';ctx.textAlign='center';
  var step=Math.max(1,Math.floor(labels.length/7));
  for(var i=0;i<labels.length;i+=step)ctx.fillText(labels[i],xP(i),H-4);
  try{c.setAttribute('role','img');c.setAttribute('aria-label',datasets.map(function(ds){return bmbTr(ds.name)+' : '+labels.map(function(l,i){return ds.data[i]===null||ds.data[i]===undefined?'':l+' '+ds.data[i]}).filter(Boolean).join(', ')}).join('. '))}catch(e){}
}};
