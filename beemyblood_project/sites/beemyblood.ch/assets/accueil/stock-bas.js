/* Stock de sang sous le titre : la région du baromètre où le stock est le plus bas.
   Seuls les groupes au niveau bas ou critique s’affichent, les plus critiques d’abord. Rien ne s’affiche si aucun groupe ne manque. */
(function(){
  // Toutes les régions du baromètre (la ligne « Suisse entière » n’est pas une région).
  var REGIONS = { geneve:'Stock de sang à Genève', irb:'Stock de sang: Berne, Vaud et Valais', zuerich:'Stock de sang à Zurich',
    basel:'Stock de sang à Bâle', zentralschweiz:'Stock de sang en Suisse centrale', graubuenden:'Stock de sang aux Grisons' };
  // « Où donner » mène à la page des centres de l'espace donneur, quelle que soit la région (lien dicté par l'auteur).
  // La page s'ouvre sur le canton où siège le service régional affiché ; le visiteur y choisit ensuite son canton.
  var CANTON = { geneve:'GE', irb:'BE', zuerich:'ZH', basel:'BS', zentralschweiz:'LU', graubuenden:'GR' };
  var rang = { critique:0, bas:1 };
  function esc(t){ return String(t).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
  function manques(s){ return (s.groupes || []).map(function(x, i){ return [x, i]; }).filter(function(c){ return rang[c[0].niveau] != null; }).sort(function(a, b){ return (rang[a[0].niveau] - rang[b[0].niveau]) || (a[1] - b[1]); }); }
  function nombre(g, niveau){ return g.filter(function(c){ return c[0].niveau === niveau; }).length; }
  fetch('api/donnees.php').then(function(r){ return r.ok ? r.json() : null; }).then(function(d){
    if(!d || !d.stocks) return;
    // la région retenue : le plus de groupes critiques, puis le plus de groupes bas ; à égalité, l’ordre de REGIONS
    var choix = null;
    Object.keys(REGIONS).forEach(function(code){
      var s = d.stocks.filter(function(x){ return x.code === code; })[0]; if(!s) return;
      var g = manques(s); if(!g.length) return;
      var c = { code:code, g:g, crit:nombre(g, 'critique'), bas:nombre(g, 'bas'), date:s.date };
      if(!choix || c.crit > choix.crit || (c.crit === choix.crit && c.bas > choix.bas)) choix = c;
    });
    if(!choix) return;
    // date du relevé, telle que le baromètre officiel la donne (JJ/MM/AAAA), écrite JJ.MM.AAAA ; rien si elle manque
    var j = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(choix.date || '');
    // avec une date, le titre se termine par « au » et la date suit ; sans date, le titre reste seul
    document.getElementById('heroStockTitre').textContent = REGIONS[choix.code] + (j ? ' au' : '');
    document.getElementById('heroStockDate').textContent = j ? j[1] + '.' + j[2] + '.' + j[3] : '';
    document.getElementById('heroStockGroupes').innerHTML = choix.g.map(function(c){ var x = c[0]; return '<span class="hs-puce ' + (x.niveau === 'critique' ? 'red' : 'yellow') + '"><span data-no-i18n>' + esc(x.groupe) + '</span> <small>' + esc(x.libelle) + '</small></span>'; }).join('');
    var lien = document.getElementById('heroStockLien'); if(lien && CANTON[choix.code]) lien.href = 'donor/pages/centres.html?canton=' + CANTON[choix.code];
    document.getElementById('heroStock').hidden = false;
  }).catch(function(){});
})();
