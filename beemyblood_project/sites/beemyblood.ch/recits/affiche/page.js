(function(){
  'use strict';
  var carton = '<div class="carton"><div class="f-marque">Bee<span>My</span>Blood™</div><p class="f-titre">Racontez votre histoire</p><p class="f-accroche">Donner du sang, en recevoir, en attendre. La Suisse romande témoigne.</p>' +
    '<ul class="f-promesses"><li>Environ trois minutes.</li><li>Aucun compte à créer.</li><li>Un prénom ou un pseudonyme suffit.</li></ul>' +
    '<p class="f-adresse" data-adresse>beemyblood.ch/raconter</p><div class="f-bas"><div class="f-qr" data-qr></div><div><p class="f-relu">Chaque témoignage est relu et modéré avant publication.</p></div></div></div>';
  document.getElementById('cartons').innerHTML = carton + carton + carton + carton;

  // Adresse courte de dépôt ; la langue choisie suit dans le code QR
  function codes(){
    var l = window.bmbLangue && window.bmbLangue !== 'fr' ? window.bmbLangue : '';
    var court = 'beemyblood.ch/raconter' + (l ? '/?lang=' + l : '');
    var url = 'https://www.beemyblood.ch/raconter/' + (l ? '?lang=' + l : '');
    var svg = window.BeeQR.svg(url, { fonce:'#14141f', clair:'#ffffff', titre: 'Code QR vers ' + court });
    Array.prototype.forEach.call(document.querySelectorAll('[data-qr]'), function(el){ el.innerHTML = svg; });
    Array.prototype.forEach.call(document.querySelectorAll('[data-adresse]'), function(el){ el.innerHTML = court.replace('/?', '<wbr>/?'); });
  }
  codes();
  window.addEventListener('bmb-lang', codes);
  function imprimer(cl){ document.body.classList.remove('imprimer-affiche', 'imprimer-cartons'); document.body.classList.add(cl); window.print(); }
  document.getElementById('impAffiche').addEventListener('click', function(){ imprimer('imprimer-affiche'); });
  document.getElementById('impCartons').addEventListener('click', function(){ imprimer('imprimer-cartons'); });
  window.addEventListener('afterprint', function(){ document.body.classList.remove('imprimer-affiche', 'imprimer-cartons'); });
})();
