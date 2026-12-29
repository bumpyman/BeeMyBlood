/* Ouverture en histoire : une phrase à la fois. Défilement automatique une seule fois (jamais en boucle), qui s'arrête dès que la personne
   prend la main ou met en pause ; sans animation si le système demande moins de mouvement. Sans script, les cinq phrases s'affichent à la suite. */
(function(){
  var h = document.getElementById('histoire'); if(!h) return;
  var d = [].slice.call(h.querySelectorAll('.hi-diapo')), b = [].slice.call(h.querySelectorAll('.hi-barres span'));
  var scene = document.getElementById('hiScene'), prec = document.getElementById('hiPrec'), suiv = document.getElementById('hiSuiv');
  var bPause = document.getElementById('hiPause'), ico = document.getElementById('hiPauseIco'), compte = document.getElementById('hiCompte');
  var DUREE = 6500, i = 0, minuterie = null;
  var calme = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var auto = !calme;
  function T(t){ return (window.bmbT || String)(t); }
  h.style.setProperty('--hi-duree', DUREE + 'ms');
  function libelles(){
    bPause.setAttribute('aria-label', T(auto ? 'Pause' : 'Lecture')); ico.textContent = auto ? '❚❚' : '▶';
  }
  function montrer(n){
    i = Math.max(0, Math.min(d.length - 1, n));
    d.forEach(function(p, k){ p.classList.toggle('actif', k === i); });
    b.forEach(function(s, k){ s.className = ''; void s.offsetWidth; s.className = k < i ? 'fait' : (k === i ? (auto ? 'cours' : 'fait') : ''); });
    compte.textContent = (i + 1) + ' / ' + d.length;
    prec.disabled = i === 0; suiv.disabled = i === d.length - 1;
    scene.setAttribute('aria-live', auto ? 'off' : 'polite');
    clearTimeout(minuterie);
    if(auto) minuterie = setTimeout(function(){ if(i < d.length - 1) montrer(i + 1); else arreter(); }, DUREE);
    libelles();
  }
  function arreter(){ auto = false; clearTimeout(minuterie); b.forEach(function(s, k){ s.className = k <= i ? 'fait' : ''; }); scene.setAttribute('aria-live', 'polite'); libelles(); }
  function aller(n){ arreter(); montrer(n); }
  prec.addEventListener('click', function(){ aller(i - 1); });
  suiv.addEventListener('click', function(){ aller(i + 1); });
  bPause.addEventListener('click', function(){ if(auto) arreter(); else { auto = true; montrer(i === d.length - 1 ? 0 : i); } });
  scene.addEventListener('click', function(e){ if(e.target.closest('a,.bmb-term')) return; aller(i === d.length - 1 ? 0 : i + 1); });
  h.addEventListener('keydown', function(e){ if(!h.classList.contains('hi-on')) return; if(e.key === 'ArrowRight'){ aller(i + 1); e.preventDefault(); } else if(e.key === 'ArrowLeft'){ aller(i - 1); e.preventDefault(); } });
  var x0 = null;
  scene.addEventListener('touchstart', function(e){ x0 = e.changedTouches[0].clientX; }, { passive:true });
  scene.addEventListener('touchend', function(e){ if(x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if(Math.abs(dx) > 40){ aller(dx < 0 ? i + 1 : i - 1); e.preventDefault(); } });
  document.addEventListener('visibilitychange', function(){ if(document.hidden && auto) arreter(); });
  window.addEventListener('bmb-lang', libelles);
  h.classList.add('hi-pret', 'hi-on');
  montrer(0);
})();
