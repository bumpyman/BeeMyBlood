/* Lueur des trois entrées : la position du pointeur dans l'entrée est donnée à la feuille de style (--lx, --ly). */
(function(){
  [].forEach.call(document.querySelectorAll('.portals .portal'), function(a){
    a.addEventListener('pointermove', function(e){
      if(e.pointerType === 'touch') return;
      var r = a.getBoundingClientRect();
      a.style.setProperty('--lx', (e.clientX - r.left) + 'px'); a.style.setProperty('--ly', (e.clientY - r.top) + 'px');
    });
    a.addEventListener('pointerleave', function(){ a.style.removeProperty('--lx'); a.style.removeProperty('--ly'); });
  });
})();
/* « 2,5 % » compte de zéro jusqu'à sa valeur quand il arrive à l'écran, une seule fois.
   Le vrai nombre reste dans la page pour les lecteurs d'écran et la traduction ; le décompte se joue dans un double masqué aux lecteurs d'écran.
   Avec « réduire les animations », le nombre s'affiche directement. */
(function(){
  var vrai = document.querySelector('.geant-nombre span');
  if(!vrai || !window.IntersectionObserver || !window.requestAnimationFrame) return;
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var vu = new IntersectionObserver(function(entrees){
    if(!entrees[0].isIntersecting) return;
    vu.disconnect();
    var texte = vrai.textContent.trim(), virgule = texte.indexOf('.') < 0 ? ',' : '.', cible = parseFloat(texte.replace(',', '.'));
    if(isNaN(cible)) return;
    var decimales = (texte.split(/[.,]/)[1] || '').length;
    var double = document.createElement('span'); double.className = 'compte'; double.setAttribute('aria-hidden', 'true'); double.setAttribute('data-no-i18n', '');
    double.textContent = (0).toFixed(decimales).replace('.', virgule);
    vrai.parentNode.insertBefore(double, vrai); vrai.classList.add('compte-cache');
    var debut = 0, duree = 1400;
    function pas(t){
      if(!debut) debut = t;
      var k = Math.min((t - debut) / duree, 1), v = cible * (1 - Math.pow(1 - k, 3));
      virgule = vrai.textContent.indexOf('.') < 0 ? ',' : '.'; // la traduction peut arriver pendant le décompte
      if(k < 1){ double.textContent = v.toFixed(decimales).replace('.', virgule); requestAnimationFrame(pas); }
      else { double.parentNode.removeChild(double); vrai.classList.remove('compte-cache'); }
    }
    requestAnimationFrame(pas);
  }, { threshold: 0.6 });
  vu.observe(vrai.parentNode);
})();
