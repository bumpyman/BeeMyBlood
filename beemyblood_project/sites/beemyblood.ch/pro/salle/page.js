(function(){
  var CONSEILS = [['💧','Buvez un grand verre d’eau avant le don, et encore après : cela aide le corps à récupérer.'],['🍲','Mangez quelque chose avant le don. Après, un bouillon, une collation et une boisson vous attendent.'],['🛋️','Après le don, restez assis·e un moment et évitez les efforts intenses aujourd’hui.'],['⏱️','Le prélèvement dure une dizaine de minutes ; le parcours complet, environ quarante-cinq minutes.'],['🩹','Gardez le pansement deux heures et évitez de porter des charges lourdes avec ce bras.'],['📅','Les hommes peuvent donner tous les 84 jours, les femmes tous les 112 jours. Réservez le prochain rendez-vous avant de partir.'],['💛','Une seule poche peut aider jusqu’à trois personnes. Merci d’être là.']];
  if(new URLSearchParams(location.search).get('embed')){ var selL = document.getElementById('bmbLangue'); if(selL) selL.style.display = 'none'; } // intégré au portail : la langue suit celle du portail
  var ci = 0;
  var signature = '';
  function rendre(F, mode){
    var sig = JSON.stringify([F.lits, F.file, F.encours, mode]); if(sig===signature) return; signature = sig;
    var r = regions[selectedRegion]||{name:selectedRegion};
    document.getElementById('lieu').textContent = (r.site? r.site+' · ' : '')+r.name;
    document.getElementById('mode').textContent = mode==='serveur' ? '' : 'Démonstration';
    var lits = F.lits||4, enCours = F.encours||[], file = F.file||[], libres = Math.max(0, lits-enCours.length);
    var html = file.map(function(x,i){ var next = i<libres; var attente = next ? 'à vous' : '≈ '+(8+Math.ceil((i-libres+1)/Math.max(1,lits))*12)+' min';
      return '<div class="row'+(next?' next':'')+'"><div class="n">'+(i+1)+'</div><div class="who"><span class="code" translate="no">'+x.code+'</span></div><span class="st '+(next?'next':(x.statut==='questionnaire'?'q':'att'))+'">'+(next?'Prochain·e, présentez-vous':(x.statut==='questionnaire'?'Questionnaire · '+attente:'En attente · '+attente))+'</span></div>'; }).join('');
    document.getElementById('file').innerHTML = html || '<div class="vide">Personne n’attend en ce moment. Bienvenue !</div>';
    document.getElementById('attenteInfo').textContent = file.length ? file.length+' personne'+(file.length>1?'s':'')+' · attente estimée '+(8+Math.ceil(Math.max(0,file.length-libres)/Math.max(1,lits))*12)+' min' : '';
    var lh = ''; for(var l=1;l<=lits;l++){ var x = enCours.filter(function(y){return y.lit===l;})[0]; lh += '<div class="lit'+(x?'':' libre')+'"><span>Lit '+l+'</span>'+(x?'<span class="code" translate="no">'+x.code+'</span><small style="display:block;margin-top:6px">prélèvement en cours</small>':'<b>Libre</b><small>prêt à accueillir</small>')+'</div>'; }
    document.getElementById('lits').innerHTML = lh;
    document.getElementById('litsInfo').textContent = enCours.length+' sur '+lits+' occupés';
  }
  function tick(){ var d=new Date(); document.getElementById('clock').textContent = d.toLocaleTimeString(window.bmbLocale||'fr-CH',{hour:'2-digit',minute:'2-digit'}); }
  function rafraichir(){ if(!window.BeeCycle || !BeeCycle.flux){ setTimeout(rafraichir, 1000); return; } BeeCycle.flux(function(F, mode){ rendre(F, mode); document.getElementById('maj').textContent = 'Mis à jour à '+new Date().toLocaleTimeString(window.bmbLocale||'fr-CH',{hour:'2-digit',minute:'2-digit',second:'2-digit'})+' · toutes les 20 secondes'; }); }
  tick(); setInterval(tick, 10000);
  rafraichir(); setInterval(rafraichir, 20000);
  function conseil(){ var el=document.getElementById('conseil'); el.classList.add('out'); setTimeout(function(){ ci=(ci+1)%CONSEILS.length; el.innerHTML='<span class="tip-ico">'+CONSEILS[ci][0]+'</span><span>'+CONSEILS[ci][1]+'</span>'; el.classList.remove('out'); }, 500); }
  document.getElementById('conseil').innerHTML='<span class="tip-ico">'+CONSEILS[0][0]+'</span><span>'+CONSEILS[0][1]+'</span>'; setInterval(conseil, 12000);
  if(window.BeeAcces && window.BeeAcces.onDeverrouille) window.BeeAcces.onDeverrouille(function(){ rafraichir(); });
  // changement de langue : horloge et file redessinées
  window.addEventListener('bmb-lang', function(){ tick(); signature = ''; rafraichir(); });
})();
