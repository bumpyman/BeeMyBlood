/*
 * BeeMyBlood : nettoyage du HTML reçu d'un assistant (BeeBot) avant affichage.
 * La réponse d'un modèle de langage n'est pas un contenu de confiance : elle peut reprendre un texte glissé dans la
 * question. Seules quelques balises de mise en forme sont gardées, sans attribut, sauf l'adresse d'un lien web,
 * d'un courriel ou d'un téléphone. Toute autre balise est remplacée par son texte ; scripts et styles sont retirés.
 * Usage : element.innerHTML = window.bmbNettoyerHtml(html);
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
(function(){
  'use strict';
  var GARDEES = { B:1, STRONG:1, I:1, EM:1, U:1, BR:1, P:1, UL:1, OL:1, LI:1, SUP:1, SUB:1, CODE:1, H3:1, H4:1, A:1 };
  var RETIREES = { SCRIPT:1, STYLE:1, TEMPLATE:1, NOSCRIPT:1, IFRAME:1, OBJECT:1, EMBED:1, SVG:1, MATH:1, TEXTAREA:1, TITLE:1 };
  function copier(source, cible, doc){
    Array.prototype.forEach.call(source.childNodes, function(n){
      if(n.nodeType === 3){ cible.appendChild(doc.createTextNode(n.nodeValue)); return; }
      if(n.nodeType !== 1) return;
      var nom = n.nodeName.toUpperCase();
      if(RETIREES[nom]) return;
      if(!GARDEES[nom]){ copier(n, cible, doc); return; }
      var e = doc.createElement(nom);
      if(nom === 'A'){
        var href = (n.getAttribute('href') || '').trim();
        if(!/^(https?:\/\/|mailto:|tel:)/i.test(href)){ copier(n, cible, doc); return; }
        e.setAttribute('href', href);
        e.setAttribute('style', 'color:var(--gold)');
        if(/^https?:/i.test(href)){ e.setAttribute('target', '_blank'); e.setAttribute('rel', 'noopener noreferrer'); }
      }
      copier(n, e, doc);
      cible.appendChild(e);
    });
  }
  window.bmbNettoyerHtml = function(html){
    // document inerte : aucun script ne s'exécute et aucune image ne se charge pendant l'analyse
    var doc = new DOMParser().parseFromString(String(html == null ? '' : html), 'text/html');
    var boite = doc.createElement('div');
    copier(doc.body, boite, doc);
    return boite.innerHTML;
  };
})();
