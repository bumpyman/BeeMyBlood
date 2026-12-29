/* Fond de ruche sous le titre. La grille reste immobile ; les hexagones s'éclairent sous le pointeur et s'éteignent en moins d'une seconde.
   Une onde part du logo à l'ouverture, puis de chaque clic. Avec « réduire les animations », aucune onde et aucune traînée.
   Le dessin s'arrête dès que tous les hexagones sont éteints : rien ne tourne en continu. */
(function(){
  var toile = document.getElementById('heroRuche'), hero = toile && toile.parentNode;
  if(!toile || !toile.getContext) return;
  var ctx = toile.getContext('2d'), R = 26, L = 0, H = 0, ratio = 1, cases = [], ondes = [], image = 0, avant = 0, or = '242,169,59';
  var calme = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function couleur(){ var v = getComputedStyle(document.documentElement).getPropertyValue('--gold-rgb').trim(); if(v) or = v; }
  function chemin(x, y){
    for(var k = 0; k < 6; k++){ var a = Math.PI / 180 * (60 * k - 90), px = x + (R - 1.5) * Math.cos(a), py = y + (R - 1.5) * Math.sin(a); if(k) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
    ctx.closePath();
  }
  function mesurer(){
    var r = hero.getBoundingClientRect(); L = Math.round(r.width); H = Math.round(r.height);
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    toile.width = L * ratio; toile.height = H * ratio;
    var pas = Math.sqrt(3) * R, haut = 1.5 * R; cases = [];
    for(var l = 0; l * haut < H + R; l++) for(var q = 0; q * pas < L + pas; q++) cases.push({ x: q * pas + (l % 2 ? pas / 2 : 0), y: l * haut, v: 0 });
    dessiner();
  }
  function dessiner(){
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.clearRect(0, 0, L, H);
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(' + or + ',.14)'; ctx.beginPath();
    cases.forEach(function(c){ chemin(c.x, c.y); }); ctx.stroke();
    cases.forEach(function(c){
      if(c.v <= 0) return;
      ctx.beginPath(); chemin(c.x, c.y);
      ctx.fillStyle = 'rgba(' + or + ',' + (0.2 * c.v).toFixed(3) + ')'; ctx.fill();
      ctx.strokeStyle = 'rgba(' + or + ',' + (0.7 * c.v).toFixed(3) + ')'; ctx.stroke();
    });
  }
  function tour(t){
    var dt = Math.min((t - (avant || t)) / 1000, 0.05), vivant = false; avant = t;
    ondes = ondes.filter(function(o){
      var rayon = (t - o.t) / 1000 * 520; if(rayon > o.max) return false;
      var force = 0.6 * (1 - rayon / o.max);
      cases.forEach(function(c){ var d = Math.sqrt((c.x - o.x) * (c.x - o.x) + (c.y - o.y) * (c.y - o.y)); if(Math.abs(d - rayon) < R * 1.1 && c.v < force) c.v = force; });
      return true;
    });
    cases.forEach(function(c){ if(c.v > 0){ c.v = Math.max(0, c.v - dt / 0.8); if(c.v > 0) vivant = true; } });
    dessiner();
    if(vivant || ondes.length) image = requestAnimationFrame(tour); else { image = 0; avant = 0; }
  }
  function lancer(){ if(!image) image = requestAnimationFrame(tour); }
  function position(e){ var r = hero.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function onde(x, y){ if(calme) return; ondes.push({ x: x, y: y, t: performance.now(), max: Math.sqrt(L * L + H * H) * 0.6 }); lancer(); }
  hero.addEventListener('pointermove', function(e){
    var p = position(e);
    cases.forEach(function(c){
      var d = Math.sqrt((c.x - p.x) * (c.x - p.x) + (c.y - p.y) * (c.y - p.y));
      if(d < R) c.v = 1; else if(d < R * 2.2 && c.v < 0.4) c.v = 0.4;
    });
    if(calme){ cases.forEach(function(c){ var d = Math.sqrt((c.x - p.x) * (c.x - p.x) + (c.y - p.y) * (c.y - p.y)); if(d >= R * 2.2) c.v = 0; }); dessiner(); }
    else lancer();
  });
  hero.addEventListener('pointerleave', function(){ if(calme){ cases.forEach(function(c){ c.v = 0; }); dessiner(); } });
  var dernier = 0;
  hero.addEventListener('pointerdown', function(e){ var t = performance.now(); if(t - dernier < 600) return; dernier = t; var p = position(e); onde(p.x, p.y); });
  couleur(); mesurer();
  if(window.ResizeObserver) new ResizeObserver(function(){ mesurer(); }).observe(hero); else window.addEventListener('resize', mesurer);
  // le thème clair ou sombre change la couleur de l'or
  if(window.MutationObserver) new MutationObserver(function(){ couleur(); dessiner(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  // à l'ouverture, une onde part du logo
  setTimeout(function(){ var t = hero.querySelector('h1'); if(!t) return; var a = t.getBoundingClientRect(), r = hero.getBoundingClientRect(); onde(a.left + a.width / 2 - r.left, a.top + a.height / 2 - r.top); }, 500);
})();
