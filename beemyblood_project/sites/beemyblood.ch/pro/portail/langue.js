/* Langue des cartes, itinéraires, planification et campagnes. */
// ========================= LANGUE (carte, itinéraires, planification, PSL, campagnes) =========================
// Dates et nombres dans la langue choisie (bmbLocale) ; le navigateur n'a pas de dates romanches : noms écrits ici.
var PRO_RM_J=['dumengia','glindesdi','mardi','mesemna','gievgia','venderdi','sonda'], PRO_RM_M=['schaner','favrer','mars','avrigl','matg','zercladur','fanadur','avust','settember','october','november','december'];
function proLoc(){ return window.bmbLocale||'fr-CH'; }
function proDate(d,o){
  d=new Date(d);
  if(!/^rm/.test(proLoc())) return d.toLocaleDateString(proLoc(),o);
  var j=PRO_RM_J[d.getDay()], m=PRO_RM_M[d.getMonth()];
  if(o&&o.weekday==='short') return j.slice(0,3)+'., '+d.getDate()+' '+m.slice(0,3)+'.';
  if(o&&o.year) return j+', '+d.getDate()+' da '+m+' '+d.getFullYear();
  if(o&&o.month==='long') return j+', '+d.getDate()+' da '+m;
  return d.toLocaleDateString('fr-CH',o);
}
function proNb(n){ return Number(n).toLocaleString(/^rm/.test(proLoc())?'fr-CH':proLoc()); }
// nombre décimal au format de la langue (virgule en français) ; max et min : décimales affichées
function proDec(n,max,min){ n=Number(n); if(!isFinite(n)) return String(n); return n.toLocaleString(/^rm/.test(proLoc())?'fr-CH':proLoc(),{minimumFractionDigits:min||0,maximumFractionDigits:max}); }
// singulier pour une unité exactement, pluriel sinon (règle commune aux cinq langues du site)
function proPl(n,sing,plur){ return Math.abs(Number(n))===1?sing:plur; }
// Le soulignement du lexique (français) découpe les phrases : il est coupé dans ces onglets dans les autres langues.
var PRO_PANNEAUX=['panel-carto','panel-route','panel-collectes','panel-match','panel-campagnes','mainApp']; // mainApp : tout le portail (en-tête, tableau de bord, stocks, équité, BeeBot, protocoles)
function proSansLex(){ return (window.bmbLangue||'fr')==='fr'?'':' data-sans-lexique'; } // fenêtres ouvertes depuis ces onglets
// Avant de quitter le français : les termes soulignés par le lexique redeviennent du texte simple, pour que chaque phrase soit traduite entière
function proSansAbbr(){ document.querySelectorAll('#mainApp abbr.bmb-term').forEach(function(a){ var p=a.parentNode; p.replaceChild(document.createTextNode(a.textContent), a); p.normalize(); }); }
function proLexique(l){ PRO_PANNEAUX.forEach(function(id){ var el=document.getElementById(id); if(!el) return; if(l==='fr') el.removeAttribute('data-sans-lexique'); else el.setAttribute('data-sans-lexique',''); }); }
var proModale=null; // fiche ou rapport de collecte ouvert, redessiné au changement de langue
