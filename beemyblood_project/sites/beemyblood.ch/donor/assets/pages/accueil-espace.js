updateBreadcrumb('hero');
// ===== CHEMIN COURT pour qui a déjà donné (profil : « As-tu déjà donné ton sang ? » ou un don enregistré) =====
(function(){
  function maj(){
    var connu=bmbDonneurConnu(), pc=document.getElementById('parcours-court'), ha=document.getElementById('hero-actions-decouverte');
    if(pc) pc.hidden=!connu;
    if(ha) ha.hidden=connu;
  }
  maj();
  document.addEventListener('DOMContentLoaded',maj);
  document.addEventListener('bmb-profil',maj);
  // le profil du compte arrive après la connexion : profil.js pose alors la classe bmb-profil-ok sur body
  new MutationObserver(maj).observe(document.body,{attributes:true,attributeFilter:['class']});
})();
// ===== ACCORDION AUTO-CLOSE ON MOBILE/ZFOLD (actus & stocks) =====
document.addEventListener('DOMContentLoaded',function(){
  if(window.innerWidth<=1024){
    // Mobile / ZFold : close both
    ['actu-home-toggle','stock-home-toggle'].forEach(function(btnId){
      var btn=document.getElementById(btnId);
      var body=btn&&document.getElementById(btn.dataset.target);
      if(btn&&body){btn.classList.remove('open');body.classList.remove('open');}
    });
  }
});

// ===== ANIMATED COUNTERS =====
// Run counters when hero is visible
const cntObs=new IntersectionObserver((entries)=>{
  entries.forEach(e=>{if(e.isIntersecting){
    // chiffres publiés : 260 349 dons en 2024 et 700 poches par jour (Transfusion CRS Suisse), 50 dons par jour à Genève (HUG), litres = dons × 0,45
    animateCounter(document.getElementById('cnt-dons-ch'),260349,'');
    animateCounter(document.getElementById('cnt-poches-ch'),700,'');
    animateCounter(document.getElementById('cnt-dons-ge'),50,'');
    animateCounter(document.getElementById('cnt-litres-ch'),117000,'');
    cntObs.disconnect();
  }});
},{threshold:0.3});
const heroEl=document.getElementById('v-hero');if(heroEl)cntObs.observe(heroEl);

// ===== BLOOD CELLS HERO ANIMATION =====
(function(){
  const cont=document.getElementById('hero-cells');if(!cont)return;
  const colors=['#B3261E','#F7C167','#0F95F1','#F2A93B'];
  for(let i=0;i<15;i++){
    const cell=document.createElement('div');cell.className='cell';
    const size=10+Math.random()*30;
    cell.style.width=size+'px';cell.style.height=size+'px';
    cell.style.left=Math.random()*100+'%';
    cell.style.background=colors[Math.floor(Math.random()*colors.length)];
    cell.style.animationDuration=(15+Math.random()*25)+'s';
    cell.style.animationDelay=(-Math.random()*30)+'s';
    cont.appendChild(cell);
  }
})();

// ===== DONNÉES DU JOUR (stocks officiels, collectes HUG, actualités) — api/donnees.php, cache 6 h =====

// News feed carousel
var newsIdx=0,newsTotal=3,newsTimer;
function goNewsSlide(i){
  newsIdx=i;
  var feed=document.getElementById('newsFeed');
  if(feed)feed.style.transform='translateX(-'+newsIdx*100+'%)';
  var dots=document.querySelectorAll('.news-dot');
  dots.forEach(function(d,j){d.classList.toggle('active',j===newsIdx);});
  resetNewsTimer();
}
function nextNewsSlide(){goNewsSlide((newsIdx+1)%newsTotal);}
function resetNewsTimer(){clearInterval(newsTimer);newsTimer=setInterval(nextNewsSlide,6000);}
resetNewsTimer();
