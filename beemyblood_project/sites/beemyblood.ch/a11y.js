/*
 * BeeMyBlood — Accessibilité commune aux pages hors espace donneur
 * Ajoute le lien d'évitement, le repère principal, l'annonce des liens qui ouvrent une nouvelle fenêtre,
 * l'accès au clavier des éléments cliquables, le rattachement des libellés à leur champ
 * et le comportement des fenêtres modales (rôle, focus, touche Échap). Complète a11y.css.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
(function(){
  'use strict';
  var NATIFS = 'a[href],button,input,select,textarea,summary,label,option,[tabindex],[contenteditable="true"]';
  var compteur = 0;
  function init(){
    if(!document.querySelector('.lien-evitement')){
      var cible = document.querySelector('main,[role="main"],#contenu,#mainApp,.app,h1');
      if(cible){
        if(!cible.id) cible.id = 'contenu';
        if(!cible.hasAttribute('tabindex')) cible.setAttribute('tabindex','-1');
        if(cible.tagName !== 'MAIN' && cible.tagName !== 'H1' && !cible.getAttribute('role') && !document.querySelector('main,[role="main"]')) cible.setAttribute('role','main');
        var a = document.createElement('a'); a.className = 'lien-evitement'; a.href = '#' + cible.id; a.textContent = 'Aller au contenu';
        document.body.insertBefore(a, document.body.firstChild);
      }
    }
    if(!document.getElementById('ext-link-notice')){
      // masqué : il sert seulement de description aux liens (aria-describedby lit aussi un élément masqué)
      var n = document.createElement('span'); n.id = 'ext-link-notice'; n.hidden = true; n.textContent = '(ouvre une nouvelle fenêtre)'; document.body.appendChild(n);
    }
    marquer();
    // contenus rendus après le chargement (listes, cartes, onglets, fenêtres) : on repasse à chaque ajout dans la page
    if(window.MutationObserver){
      var attente = null;
      new MutationObserver(function(){ if(attente) return; attente = setTimeout(function(){ attente = null; marquer(); }, 150); }).observe(document.body, { childList:true, subtree:true });
    } else setTimeout(marquer, 2500);
  }
  function marquer(){
    document.querySelectorAll('a[target="_blank"]:not([aria-describedby])').forEach(function(a){
      a.setAttribute('aria-describedby','ext-link-notice');
      if(!/noopener/.test(a.getAttribute('rel') || '')) a.setAttribute('rel', ((a.getAttribute('rel') || '') + ' noopener').trim());
    });
    // éléments cliquables qui ne sont ni un lien ni un bouton : atteignables au clavier, activables par Entrée ou Espace
    document.querySelectorAll('[onclick]:not([data-a11y-clic])').forEach(function(el){
      el.setAttribute('data-a11y-clic','1');
      if(el.matches(NATIFS) || /^(dialog|alertdialog|presentation|none)$/.test(el.getAttribute('role') || '') || el === document.body || /^(HTML|BODY|FORM|SVG|PATH|CANVAS|IFRAME|VIDEO|AUDIO|DIALOG)$/i.test(el.tagName)) return;
      if(/overlay|modal|backdrop|gate/i.test(el.getAttribute('class') || '') || !(el.textContent || '').trim()) return;
      if(el.closest('a[href],button')) return;
      // une ligne ou une cellule de tableau garde son rôle, pour ne pas casser la lecture du tableau ;
      // un bloc qui contient déjà des boutons ou des liens reste un simple bloc atteignable
      if(!el.getAttribute('role') && !/^(TR|TD|TH|TBODY|THEAD|TABLE)$/.test(el.tagName) && !el.querySelector('a[href],button,input,select,textarea')) el.setAttribute('role','button');
      el.setAttribute('tabindex','0');
    });
    // cellules d'en-tête de colonne : on précise leur portée pour les lecteurs d'écran (tableaux écrits à la main ou construits par les pages)
    document.querySelectorAll('thead th:not([scope])').forEach(function(th){ th.setAttribute('scope','col'); });
    // libellé posé juste avant son champ sans attribut « for » : on les rattache
    document.querySelectorAll('label:not([for]):not([data-a11y-lbl])').forEach(function(l){
      l.setAttribute('data-a11y-lbl','1');
      if(l.querySelector('input,select,textarea,button')) return;
      var c = l.nextElementSibling;
      if(!c || !/^(INPUT|SELECT|TEXTAREA)$/.test(c.tagName) || c.type === 'hidden') return;
      if((c.labels && c.labels.length) || c.getAttribute('aria-label') || c.getAttribute('aria-labelledby')) return;
      if(!c.id) c.id = 'a11y-champ-' + (++compteur);
      l.setAttribute('for', c.id);
    });
    // fenêtres modales construites par les pages : rôle de dialogue, focus placé dedans puis rendu, fermeture par Échap
    document.querySelectorAll('.modal-overlay:not([data-a11y-dlg])').forEach(function(ov){
      ov.setAttribute('data-a11y-dlg','1');
      var boite = ov.querySelector('.modal-box') || ov, avant = document.activeElement, parent = ov.parentNode;
      boite.setAttribute('role','dialog'); boite.setAttribute('aria-modal','true');
      var titre = boite.querySelector('h1,h2,h3,h4,[role="heading"],.modal-title');
      if(titre){ if(!titre.id) titre.id = 'a11y-titre-' + (++compteur); boite.setAttribute('aria-labelledby', titre.id); }
      var croix = ov.querySelector('.modal-close'); if(croix && !croix.getAttribute('aria-label')) croix.setAttribute('aria-label','Fermer');
      var premier = boite.querySelector('input:not([type=hidden]),select,textarea') || boite.querySelector('button:not(.modal-close),a[href]') || croix;
      if(premier && !boite.contains(document.activeElement)){ try{ premier.focus(); }catch(e){} }
      ov.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ e.stopPropagation(); if(croix) croix.click(); else ov.remove(); } });
      if(window.MutationObserver && parent){
        var veille = new MutationObserver(function(){ if(!document.body.contains(ov)){ veille.disconnect(); if(avant && avant.focus && document.body.contains(avant) && (!document.activeElement || document.activeElement === document.body)){ try{ avant.focus(); }catch(e){} } } });
        veille.observe(parent, { childList:true });
      }
    });
  }
  document.addEventListener('keydown', function(e){
    var t = e.target;
    if((e.key !== 'Enter' && e.key !== ' ') || !t || !t.getAttribute || t.matches('a[href],button,input,select,textarea,summary')) return;
    if((t.getAttribute('data-a11y-clic') && t.getAttribute('tabindex') === '0') || t.hasAttribute('data-clavier')){ e.preventDefault(); t.click(); }
  });
  // menu du site (assets/bmb.css) : Échap le referme et rend le focus à son bouton, un clic ailleurs le referme
  document.addEventListener('keydown', function(e){
    if(e.key !== 'Escape') return;
    var m = document.querySelector('details.bmb-menu[open]'); if(!m) return;
    var s = m.querySelector('summary'); m.open = false; if(s && s.offsetParent !== null) s.focus();
  });
  document.addEventListener('click', function(e){
    var m = document.querySelector('details.bmb-menu[open]');
    if(m && !m.contains(e.target)) m.open = false;
  });
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
