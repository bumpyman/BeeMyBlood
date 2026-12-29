var obs=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('visible');obs.unobserve(e.target);}});},{threshold:.12,rootMargin:'0px 0px -30px 0px'});
document.querySelectorAll('.reveal').forEach(function(el){obs.observe(el);});

/* Cartes deux par deux : une grille marquée data-pas ne montre que quelques cartes à la fois, avec « Précédent » et « Suivant ».
   Sans JavaScript, toutes les cartes restent visibles. */
(function(){
  function T(t){ return (window.bmbT || String)(t); }
  [].forEach.call(document.querySelectorAll('.feat-grid[data-pas],.val-liste[data-pas]'), function(g){
    var cartes = [].slice.call(g.children), pas = +g.getAttribute('data-pas') || 2, debut = 0;
    if(cartes.length <= pas) return;
    if(g.hasAttribute('data-pas-etroit') && !(window.matchMedia && window.matchMedia('(max-width:640px)').matches)) return; /* deux par deux sur écran étroit seulement */
    var barre = document.createElement('div'), prec = document.createElement('button'), etat = document.createElement('p'), suiv = document.createElement('button');
    barre.className = 'pager'; barre.setAttribute('data-no-i18n', '');
    prec.type = suiv.type = 'button'; prec.className = suiv.className = 'pager-btn'; etat.className = 'pager-etat'; etat.setAttribute('role', 'status');
    barre.appendChild(prec); barre.appendChild(etat); barre.appendChild(suiv);
    g.parentNode.insertBefore(barre, g.nextSibling);
    function montrer(){
      var actif = document.activeElement, a = debut + 1, b = Math.min(debut + pas, cartes.length);
      cartes.forEach(function(c, i){ c.hidden = i < debut || i >= debut + pas; });
      etat.textContent = a === b ? T(a + ' sur ' + cartes.length) : T(a + ' et ' + b + ' sur ' + cartes.length);
      prec.textContent = '← ' + T('Précédent'); suiv.textContent = T('Suivant') + ' →';
      prec.disabled = debut === 0; suiv.disabled = debut + pas >= cartes.length;
      // un bouton désactivé perd le focus : on le donne à l'autre
      if(actif === suiv && suiv.disabled) prec.focus();
      if(actif === prec && prec.disabled) suiv.focus();
    }
    prec.addEventListener('click', function(){ debut = Math.max(0, debut - pas); montrer(); });
    suiv.addEventListener('click', function(){ if(debut + pas < cartes.length) debut += pas; montrer(); });
    window.addEventListener('bmb-lang', montrer);
    montrer();
  });
})();
document.addEventListener("keydown",function(e){if(e.key==="F11"){e.preventDefault();if(document.fullscreenElement){document.exitFullscreen().catch(function(){});}else{document.documentElement.requestFullscreen().catch(function(){});}}});
