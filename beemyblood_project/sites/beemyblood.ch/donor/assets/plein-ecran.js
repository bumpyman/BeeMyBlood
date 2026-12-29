/* Vidéos et écrans en plein écran. */
var _fsScrollY=0;
function toggleFS(el){
  var isGoingFS=!el.classList.contains('fullscreen');
  if(isGoingFS) _fsScrollY=window.scrollY;
  el.classList.toggle('fullscreen');
  const isFS=el.classList.contains('fullscreen');
  // Toggle body class — CSS uses this to hide nav, kill view animation stacking context
  document.body.classList.toggle('has-fullscreen',isFS);
  // Also hide/show footer via JS for older browsers
  const af=document.querySelector('.app-footer');
  if(isFS){
    if(af){af.style.display='none';}
    document.body.style.paddingBottom='0';
    document.body.style.overflow='hidden';
    document.documentElement.style.overflow='hidden';
    // Request native fullscreen to hide browser chrome (Edge tab bar, etc.)
    try{
      var fsTarget=el;
      var fsPromise=fsTarget.requestFullscreen?fsTarget.requestFullscreen():fsTarget.webkitRequestFullscreen?fsTarget.webkitRequestFullscreen():Promise.resolve();
      Promise.resolve(fsPromise).then(function(){
        // Landscape lock only for Flux CTS on mobile
        if(el.id==='flux-wrap'&&window.innerWidth<=640){
          try{screen.orientation.lock('landscape').catch(function(){});}catch(e){}
        }
      }).catch(function(){});
    }catch(e){}
  } else {
    if(af){af.style.display='';}
    document.body.style.paddingBottom='';
    document.body.style.overflow='';
    document.documentElement.style.overflow='';
    // Exit native fullscreen if active
    if(document.fullscreenElement){
      try{document.exitFullscreen().catch(function(){});}catch(e){}
      try{screen.orientation.unlock();}catch(e){}
    }
    // Restore scroll position
    requestAnimationFrame(function(){window.scrollTo(0,_fsScrollY);});
  }
  // SVG auto-scales via viewBox, no resize needed
  // Resize map if needed
  if(el.id==='map-card'&&window.map){
    el.style.transition='none';
    [0,50,150,300,600,1000].forEach(d=>setTimeout(()=>{map.invalidateSize({animate:false});},d));
    setTimeout(()=>{el.style.transition='';},1100);
  }
  // Resize video canvas if present
  const vc=el.querySelector('.vid-player canvas');
  if(vc){
    const resizeVid=()=>{
      const wrap=vc.parentElement;
      const dpr=window.devicePixelRatio||1;
      const cssW=wrap.offsetWidth;
      const cssH=wrap.offsetHeight||Math.floor(cssW*9/16);
      vc.style.width=cssW+'px';vc.style.height=cssH+'px';
      vc.width=Math.floor(cssW*dpr);vc.height=Math.floor(cssH*dpr);
      const ctx=vc.getContext('2d');
      ctx.setTransform(dpr,0,0,dpr,0,0);
      // Re-find video index and restart if playing
      const idx=['vc-0','vc-1','vc-2','vc-3'].indexOf(vc.id);
      if(idx>=0&&vidStates[idx]&&vidStates[idx].playing){
        vidStates[idx].w=cssW;vidStates[idx].h=cssH;
        vidStates[idx].ctx=ctx;vidStates[idx].canvas=vc;
      }
    };
    [0,50,150,300,500,800,1200].forEach(d=>setTimeout(resizeVid,d));
  }
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){var hadFS=document.querySelectorAll('.fullscreen').length>0;document.querySelectorAll('.fullscreen').forEach(el=>{el.classList.remove('fullscreen');if(el.id==='map-card')el.style.transition='none';const vc=el.querySelector('.vid-player canvas');if(vc){[0,50,200,400,700,1000].forEach(d=>setTimeout(()=>{const wrap=vc.parentElement;const dpr=window.devicePixelRatio||1;const cssW=wrap.offsetWidth;const cssH=wrap.offsetHeight||Math.floor(cssW*9/16);vc.style.width=cssW+'px';vc.style.height=cssH+'px';vc.width=Math.floor(cssW*dpr);vc.height=Math.floor(cssH*dpr);const ctx=vc.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);const idx=['vc-0','vc-1','vc-2','vc-3'].indexOf(vc.id);if(idx>=0&&vidStates[idx]&&vidStates[idx].playing){vidStates[idx].w=cssW;vidStates[idx].h=cssH;vidStates[idx].ctx=ctx;vidStates[idx].canvas=vc;}},d));}});if(hadFS){document.body.classList.remove('has-fullscreen');document.body.style.overflow='';document.documentElement.style.overflow='';document.body.style.paddingBottom='';var af=document.querySelector('.app-footer');if(af)af.style.display='';if(document.fullscreenElement){try{document.exitFullscreen().catch(function(){});}catch(e2){}}try{screen.orientation.unlock();}catch(e3){}requestAnimationFrame(function(){window.scrollTo(0,_fsScrollY);});}if(window.map)[0,50,200,500,1000].forEach(d=>setTimeout(()=>{map.invalidateSize({animate:false});document.getElementById('map-card').style.transition='';},d));}});

// Catch native fullscreen exit (browser ESC on Flux CTS mobile)
document.addEventListener('fullscreenchange',function(){
  if(!document.fullscreenElement){
    document.querySelectorAll('.fullscreen').forEach(function(el){el.classList.remove('fullscreen');});
    document.body.classList.remove('has-fullscreen');
    document.body.style.overflow='';document.documentElement.style.overflow='';document.body.style.paddingBottom='';
    var af=document.querySelector('.app-footer');if(af)af.style.display='';
    try{screen.orientation.unlock();}catch(e){}
    requestAnimationFrame(function(){window.scrollTo(0,_fsScrollY);});
  }
});
document.addEventListener('webkitfullscreenchange',function(){
  if(!document.webkitFullscreenElement&&!document.fullscreenElement){
    document.querySelectorAll('.fullscreen').forEach(function(el){el.classList.remove('fullscreen');});
    document.body.classList.remove('has-fullscreen');
    document.body.style.overflow='';document.documentElement.style.overflow='';document.body.style.paddingBottom='';
    var af=document.querySelector('.app-footer');if(af)af.style.display='';
  }
});
// Safety net: if has-fullscreen is stuck but no .fullscreen elements exist, clean up
window.addEventListener('resize',function(){
  if(document.body.classList.contains('has-fullscreen')&&!document.querySelector('.fullscreen')){
    document.body.classList.remove('has-fullscreen');
    document.body.style.overflow='';document.documentElement.style.overflow='';document.body.style.paddingBottom='';
    var af=document.querySelector('.app-footer');if(af)af.style.display='';
  }
});

// ===== SQUAD FILTER =====

function openVideoFullscreen(vidId){
  const v=document.getElementById(vidId);
  if(!v)return;
  if(v.requestFullscreen)v.requestFullscreen();
  else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();
  else if(v.webkitRequestFullscreen)v.webkitRequestFullscreen();
  try{v.play();}catch(e){}
}
// Detect MP4 load errors and show fallback
function setupVideoFallback(vidId,fallbackId){
  const v=document.getElementById(vidId);
  const fb=document.getElementById(fallbackId);
  if(!v||!fb)return;
  const showFallback=()=>{v.style.display='none';fb.style.display='flex';};
  v.addEventListener('error',showFallback);
  const src=v.querySelector('source');
  if(src)src.addEventListener('error',showFallback);
  // Also check after timeout - if no data loaded
  setTimeout(()=>{
    if(v.networkState===3||v.readyState===0){showFallback();}
  },3000);
}
