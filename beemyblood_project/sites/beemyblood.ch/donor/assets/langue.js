/* Choix de la langue. */
// ===== LANGUE (moteur i18n/i18n.js, dictionnaire de l'espace donneur) =====
// Le sélecteur est posé ici plutôt que par le moteur : celui-ci le placerait au bout de la barre de navigation,
// hors de l'écran sur un téléphone. Grand écran : dans la barre, avant la cloche. Téléphone : en tête du menu « Plus ».
(function(){
  var NOMS={fr:'Français',en:'English',de:'Deutsch',it:'Italiano',rm:'Rumantsch'}, LANGUES=['fr','en','de','it','rm'];
  function courante(){ return window.bmbLangue||document.documentElement.lang||'fr'; }
  function liste(id){
    var s=document.createElement('select'); if(id) s.id=id;
    s.className='bmb-langue'; s.setAttribute('data-no-i18n',''); s.setAttribute('aria-label','Langue · Language · Sprache · Lingua · Lingua');
    LANGUES.forEach(function(l){ var o=document.createElement('option'); o.value=l; o.lang=l; o.textContent=l.toUpperCase()+' · '+NOMS[l]; s.appendChild(o); });
    s.value=courante();
    s.addEventListener('change',function(){ if(window.bmbI18n) window.bmbI18n.set(s.value); });
    return s;
  }
  var droite=document.querySelector('header nav .nav-right');
  if(!droite||document.getElementById('bmbLangue')) return;
  var st=document.createElement('style'); st.id='bmb-langue-css';
  st.textContent='.bmb-langue{font:inherit;font-size:13px;font-weight:600;color:var(--text);background:var(--dark-surface);border:1px solid var(--dark-border);border-radius:10px;padding:6px 6px;min-height:34px;max-width:140px;cursor:pointer}'
    +'.nav-right .bmb-langue{margin-right:2px}@media(max-width:640px){.nav-right .bmb-langue{display:none}}'
    +'.mob-langue{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 10px}.mob-langue .bmb-langue{max-width:none;min-height:44px;font-size:15px}';
  document.head.appendChild(st);
  droite.insertBefore(liste('bmbLangue'),droite.firstChild);
  var mob=document.getElementById('mob-menu');
  if(mob){
    var bloc=document.createElement('div'); bloc.className='mob-langue';
    var lab=document.createElement('label'); lab.className='mob-section-label'; lab.htmlFor='bmb-langue-mob'; lab.setAttribute('data-no-i18n',''); lab.textContent='🌐 Langue · Language · Sprache · Lingua';
    var s2=liste('bmb-langue-mob'); s2.removeAttribute('aria-label');
    bloc.appendChild(lab); bloc.appendChild(s2); mob.insertBefore(bloc,mob.firstChild);
  }
  // Tutoriel d'accueil : il recouvre la page, il porte donc son propre choix de langue
  var ob=document.querySelector('#onboard-modal .modal-header');
  if(ob){ var obl=document.createElement('div'); obl.style.cssText='display:flex;justify-content:flex-end;margin:-8px -4px 0'; obl.appendChild(liste()); ob.insertBefore(obl,ob.firstChild); }
  window.addEventListener('bmb-lang',function(e){ document.querySelectorAll('.bmb-langue').forEach(function(s){ s.value=e.detail; }); });
})();
// Textes composés par les scripts de l'espace : refaits dans la langue choisie
window.addEventListener('bmb-lang',function(){
  try{ updateNavOverflow(); }catch(e){}
  // compteurs déjà arrivés à leur valeur : nombre réécrit au format de la langue (2 s après, pour ceux encore en cours)
  setTimeout(function(){ _bmbCompteurs.forEach(function(el){ if(el._bmbFin!=null) el.textContent=Number(el._bmbFin).toLocaleString(bmbLoc())+(el._bmbSuffixe||''); }); },2100);
  try{ if(BMB_DONNEES&&BMB_DONNEES.maj){ var j=new Date(BMB_DONNEES.maj).toLocaleDateString(bmbLoc()), a=document.getElementById('actus-jour-date'), c=document.getElementById('collectes-hug-maj'); if(a) a.textContent=j; if(c) c.textContent='màj '+j; } }catch(e){}
});
