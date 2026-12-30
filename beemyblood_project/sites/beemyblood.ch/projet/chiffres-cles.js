/* Chiffres clés : compte progressif à la première ouverture de la partie ; valeur finale d'emblée si l'appareil demande moins d'animations.
   Le nombre de fiches du Référentiel et celui des défis sont relus dans leurs fichiers publics ; sans eux, la valeur écrite dans la page reste.
   Le lecteur d'écran lit la valeur finale (span.sr-only) ; le chiffre animé lui est caché. */
(function(){
  var calme = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function poser(cle, n){
    if(!(n > 0)) return;
    [].forEach.call(document.querySelectorAll('[data-compte="' + cle + '"]'), function(el){
      if(el.classList.contains('cc-val')){
        el.setAttribute('data-cible', n);
        var sr = el.querySelector('.sr-only'), vu = el.querySelector('[aria-hidden]');
        if(sr) sr.textContent = String(n);
        if(vu && !el.hasAttribute('data-en-cours')) vu.textContent = String(n);
      } else el.textContent = String(n);
    });
  }
  fetch('../referentiel/resume.json?v=20261204').then(function(r){ return r.ok ? r.json() : null; }).then(function(d){ if(d) poser('fiches', +d.total); }).catch(function(){});
  fetch('etat-de-l-art.json?v=20261231a').then(function(r){ return r.ok ? r.json() : null; }).then(function(d){
    if(!d || !d.faits) return;
    poser('defis', d.faits.length);
    poser('terrain', d.faits.filter(function(f){ return f.or === 'terrain'; }).length);
  }).catch(function(){});
  function compter(el){
    var vu = el.querySelector('[aria-hidden]'); if(!vu) return;
    if(calme || !window.requestAnimationFrame){ vu.textContent = el.getAttribute('data-cible'); return; }
    var t0 = null, DUREE = 1200;
    el.setAttribute('data-en-cours', ''); vu.textContent = '0';
    function pas(t){
      if(t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / DUREE), fin = +el.getAttribute('data-cible') || 0;
      vu.textContent = String(Math.round(fin * (1 - Math.pow(1 - k, 3))));
      if(k < 1) window.requestAnimationFrame(pas); else el.removeAttribute('data-en-cours');
    }
    window.requestAnimationFrame(pas);
  }
  var det = document.querySelector('#realisations details'), fait = false;
  if(det) det.addEventListener('toggle', function(){
    if(!det.open || fait) return;
    fait = true;
    [].forEach.call(det.querySelectorAll('.cc-val'), compter);
  });
})();
