(function(){
  var GROUPES = ['O−','O+','A−','A+','B−','B+','AB−','AB+'];
  var LIB = { green:'bon', blue:'élevé', yellow:'à surveiller', red:'critique', grey:'inconnu' };
  var donnees = null, sigFlux = '';
  // traduction de l'affichage : T() traduit, la locale de la langue choisie formate dates et heures
  function T(s){ return window.bmbT ? window.bmbT(s) : s; }
  function loc(){ return window.bmbLocale || 'fr-CH'; }
  function h(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  var VUE = (new URLSearchParams(location.search).get('vue')) || 'tab', EMBED = !!(new URLSearchParams(location.search).get('embed')), tension = null;
  if(EMBED){ var selL = document.getElementById('bmbLangue'); if(selL) selL.style.display = 'none'; } // intégré au portail : la langue suit celle du portail
  function montrer(v){ VUE = v; document.getElementById('vue-carte').classList.toggle('on', v==='carte'); document.querySelector('main').classList.toggle('off', v==='carte'); document.getElementById('b-tab').classList.toggle('on', v!=='carte'); document.getElementById('b-carte').classList.toggle('on', v==='carte'); document.getElementById('b-tab').setAttribute('aria-pressed', v!=='carte' ? 'true' : 'false'); document.getElementById('b-carte').setAttribute('aria-pressed', v==='carte' ? 'true' : 'false'); }
  document.getElementById('b-tab').onclick=function(){ montrer('tab'); clearInterval(alt); };
  document.getElementById('b-carte').onclick=function(){ montrer('carte'); clearInterval(alt); };
  var CALME = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(CALME){ var carteFlux = document.getElementById('flux-map'); if(carteFlux && carteFlux.pauseAnimations) carteFlux.pauseAnimations(); }
  var alt = (EMBED || CALME) ? null : setInterval(function(){ montrer(VUE==='carte'?'tab':'carte'); }, 45000);
  montrer(VUE);
  function tick(){ document.getElementById('clock').textContent = new Date().toLocaleTimeString(loc(),{hour:'2-digit',minute:'2-digit'}); }
  function rendreDonnees(j){
    donnees = j;
    var r = regions[selectedRegion]||{}, code = r.api||'gesamt', e = (j.stocks||[]).filter(function(s){ return s.code===code; })[0] || (j.stocks||[])[0];
    document.getElementById('lieu').textContent = (r.site? r.site+' · ' : '')+(r.name||selectedRegion);
    if(e && e.groupes){
      document.getElementById('stockSrc').textContent = 'baromètre officiel, '+h(e.label)+(e.date?' · '+e.date:'');
      document.getElementById('stocks').innerHTML = GROUPES.map(function(g){ var x = e.groupes.filter(function(y){ return y.groupe.replace('-','−')===g; })[0]; if(!x) return ''; var taux = x.taux!=null? x.taux : ({green:80,blue:100,yellow:55,red:30,grey:60}[x.couleur]||60); var col = {green:'var(--ok-text)',blue:'var(--ok-text)',yellow:'var(--warn)',red:'var(--crit-text)',grey:'var(--dim)'}[x.couleur]||'var(--dim)'; return '<div class="g '+(x.couleur||'grey')+'"><b>'+g+'</b><div class="bar"><i data-w="'+Math.min(100,taux)+'" style="background:'+col+'"></i></div><small translate="no">'+h(T(x.libelle||LIB[x.couleur]||''))+'</small></div>'; }).join('');
      setTimeout(function(){ document.querySelectorAll('#stocks .bar i').forEach(function(i){ i.style.width = i.dataset.w+'%'; }); }, 50);
      tension = e.groupes.filter(function(x){ return x.couleur==='red'||x.couleur==='yellow'; }).map(function(x){ return x.groupe; }); document.getElementById('fx-stock').textContent = tension.length ? tension.join(' ') : 'aucun';
    } else { document.getElementById('stocks').innerHTML = '<div class="vide">Baromètre indisponible pour le moment.</div>'; }
    var cs = ((j.collectes||{}).geneve||[]); var cantonKey = { geneve:'GE', vaud:'VD', valais:'VS', fribourg:'FR', neuchatel:'NE', jura:'JU', berne:'BE', zurich:'ZH', tessin:'TI' }[selectedRegion];
    if(selectedRegion!=='geneve' && j.collectes && j.collectes.cantons && j.collectes.cantons[cantonKey]) cs = (j.collectes.cantons[cantonKey].items||[]).map(function(x){ return { titre:(x.lieu||x.localite||'Collecte'), date:x.date, localite:x.localite, debut:(x.horaire||'').split('–')[0], fin:(x.horaire||'').split('–')[1] }; });
    document.getElementById('collSrc').textContent = selectedRegion==='geneve' ? 'calendrier des HUG' : 'Transfusion CRS Suisse';
    document.getElementById('collectes').innerHTML = cs.length ? cs.slice(0,4).map(function(c){ return '<div class="it" translate="no"><b>'+h(c.date||'')+'</b> · '+h(c.titre||'')+'<small>'+h([c.adresse,c.localite].filter(Boolean).join(', '))+(c.debut?' · '+h(String(c.debut).trim())+(c.fin?'–'+h(String(c.fin).trim()):''):'')+'</small></div>'; }).join('') : '<div class="vide">Aucune collecte annoncée.</div>';
    var news = (j.actualites||[]).slice(0,5);
    document.getElementById('newsSrc').textContent = 'presse suisse';
    document.getElementById('news').innerHTML = news.length ? news.map(function(n){ return '<div class="it" translate="no">'+h(n.titre)+'<small>'+h(n.source||'')+(n.date?' · '+h(n.date):'')+'</small></div>'; }).join('') : '<div class="vide">Aucune actualité.</div>';
  }
  function rendreFlux(F, mode){
    var sig = JSON.stringify([F.lits, F.file, F.encours, F.dons_jour, F.par_heure, mode]); if(sig===sigFlux) return; sigFlux = sig;
    document.getElementById('mode').textContent = mode==='serveur' ? '' : 'Démonstration pour l’activité du jour · stocks et collectes réels';
    var dj = F.dons_jour||{}, tot = 0; GROUPES.forEach(function(g){ tot += dj[g]||0; });
    document.getElementById('jourSrc').textContent = new Date().toLocaleDateString(loc(),{weekday:'long',day:'numeric',month:'long'});
    document.getElementById('nDons').textContent = tot;
    document.getElementById('nLits').textContent = (F.encours||[]).length; document.getElementById('nLitsSub').textContent = 'lits occupés sur '+(F.lits||0);
    document.getElementById('nAtt').textContent = (F.file||[]).length;
    document.getElementById('fx-in').textContent = tot; document.getElementById('fx-out').textContent = (F.encours||[]).length; document.getElementById('fx-plaq').textContent = (F.file||[]).length;
    document.getElementById('parGroupe').innerHTML = GROUPES.filter(function(g){ return dj[g]; }).map(function(g){ return '<span>'+g+' <b>'+dj[g]+'</b></span>'; }).join('') || '<span class="vide">Aucun don terminé pour l’instant.</span>';
    var ph = F.par_heure||[], max = Math.max.apply(null, ph.concat([1]));
    document.getElementById('heures').innerHTML = []; var hh=''; for(var k=8;k<=18;k++){ hh += '<div><i data-h="'+Math.round((ph[k]||0)/max*90)+'"></i>'+k+'h</div>'; } document.getElementById('heures').innerHTML = hh;
    setTimeout(function(){ document.querySelectorAll('#heures i').forEach(function(i){ i.style.height = i.dataset.h+'px'; }); }, 50);
  }
  function rafraichir(){
    fetch('../../api/donnees.php').then(function(r){ return r.json(); }).then(rendreDonnees).catch(function(){});
    if(window.BeeCycle && BeeCycle.flux) BeeCycle.flux(function(F, mode){ rendreFlux(F, mode); document.getElementById('maj').textContent = 'Mis à jour à '+new Date().toLocaleTimeString(loc(),{hour:'2-digit',minute:'2-digit',second:'2-digit'})+' · toutes les 30 secondes'; });
  }
  tick(); setInterval(tick, 10000); rafraichir(); setInterval(rafraichir, 30000);
  // changement de langue : horloge, date du jour et libellés du baromètre redessinés
  window.addEventListener('bmb-lang', function(){ tick(); if(donnees) rendreDonnees(donnees); sigFlux = ''; if(window.BeeCycle && BeeCycle.flux) BeeCycle.flux(function(F, mode){ rendreFlux(F, mode); }); });
  if(window.BeeAcces && window.BeeAcces.onDeverrouille) window.BeeAcces.onDeverrouille(function(){ rafraichir(); });
})();
