/*
 * BeeMyBlood — Choix du thème (sombre ou clair) sur les pages hors espace donneur
 * Même mémoire que l'espace donneur (donor/assets/affichage.js, setTheme) : localStorage « bmb-theme » vaut « light » ou « dark ».
 * Une personne qui choisit le thème clair dans l'espace donneur le retrouve donc ici, et inversement.
 * Comme dans l'espace donneur, le thème sombre est celui par défaut.
 * À charger dans le <head>, sans defer, après assets/bmb.css : la classe est posée avant l'affichage.
 * <script src="../assets/theme.js?v=AAAAMMJJ"></script>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
(function () {
  'use strict';
  var CLE = 'bmb-theme';
  var racine = document.documentElement;

  function lire() { try { return window.localStorage.getItem(CLE); } catch (e) { return null; } }
  function ecrire(v) { try { window.localStorage.setItem(CLE, v); } catch (e) {} }
  function clair() { return racine.classList.contains('light-mode'); }

  function appliquer(t) {
    var avant = clair();
    racine.classList.toggle('light-mode', t === 'light');
    var b = document.getElementById('bmbTheme');
    if (b) b.setAttribute('aria-pressed', t === 'light' ? 'true' : 'false');
    // Les pages qui dessinent en canvas (jumeau numérique du portail professionnel) redessinent à l'écoute de cet événement
    if (avant !== clair()) { try { window.dispatchEvent(new CustomEvent('bmb-theme', { detail: t })); } catch (e) {} }
  }

  racine.classList.add('bmb-themes');
  appliquer(lire() === 'light' ? 'light' : 'dark');

  // Un changement fait dans un autre onglet (page du site ou espace donneur) suit ici
  window.addEventListener('storage', function (e) { if (e.key === CLE) appliquer(e.newValue === 'light' ? 'light' : 'dark'); });

  // Bouton : soleil, état « pressé » quand le thème clair est actif. Le libellé est traduit par i18n/i18n.js.
  function bouton() {
    if (document.getElementById('bmbTheme')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'bmbTheme';
    b.className = 'bmb-theme';
    b.setAttribute('aria-label', 'Thème clair');
    b.setAttribute('title', 'Thème clair');
    b.setAttribute('aria-pressed', clair() ? 'true' : 'false');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.3M12 19.2v2.3M2.5 12h2.3M19.2 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg><span class="bmb-theme-texte">Thème clair</span>';
    b.addEventListener('click', function () {
      var t = clair() ? 'dark' : 'light';
      appliquer(t);
      ecrire(t);
    });
    // Près du sélecteur de langue s'il existe, sinon en fin de barre de navigation, sinon en haut à droite
    var langue = document.getElementById('bmbLangue');
    var nav = document.querySelector('body > nav, nav');
    if (langue && langue.classList.contains('bmb-langue-fixe')) {
      // Page sans barre : le sélecteur et le bouton se rangent côte à côte en haut à droite
      var boite = document.createElement('span');
      boite.className = 'bmb-theme-fixe';
      langue.classList.remove('bmb-langue-fixe');
      langue.parentNode.insertBefore(boite, langue);
      boite.appendChild(langue);
      boite.appendChild(b);
    }
    else if (langue && langue.parentNode) langue.parentNode.insertBefore(b, langue.nextSibling);
    else if (nav) nav.appendChild(b);
    else { b.className += ' bmb-theme-fixe'; document.body.appendChild(b); }

    // Barre trop étroite (téléphone, tablette) : le bouton passe dans le menu du site, avec son libellé visible
    var origine = b.parentNode, suivant = b.nextSibling;
    var menu = document.querySelector('nav .bmb-menu-liens');
    function placer() {
      if (!menu) return;
      if (b.parentNode !== origine) { origine.insertBefore(b, suivant && suivant.parentNode === origine ? suivant : null); b.classList.remove('bmb-theme-menu'); }
      var barre = b.closest('nav');
      var r = b.getBoundingClientRect(), largeur = document.documentElement.clientWidth;
      var l = langue ? langue.getBoundingClientRect().width : 100;
      if (r.right > largeur - 2 || (barre && barre.scrollWidth > barre.clientWidth + 1) || l < 60) {
        menu.appendChild(b);
        b.classList.add('bmb-theme-menu');
      }
    }
    placer();
    var attente = null;
    window.addEventListener('resize', function () { clearTimeout(attente); attente = setTimeout(placer, 120); });
    // Les traductions changent la largeur des libellés
    window.addEventListener('bmb-lang', function () { setTimeout(placer, 50); });
  }

  // Après i18n/i18n.js, qui place son sélecteur au même moment
  function plusTard() { setTimeout(bouton, 0); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', plusTard); else plusTard();
})();

/* Filtres repliés sur téléphone : details[data-repli-mobile]. Ouverts d'office au-delà de 640 px ;
   sur téléphone, fermés tant que la personne ne les ouvre pas. Le résumé rappelle les filtres actifs. */
(function () {
  function init() {
    var replis = document.querySelectorAll('details[data-repli-mobile]');
    if (!replis.length || !window.matchMedia) return;
    var large = window.matchMedia('(min-width: 641px)');
    function largeur() {
      Array.prototype.forEach.call(replis, function (d) { if (large.matches) d.open = true; else if (!d._choisi) d.open = false; });
    }
    function etat(d) {
      var e = d.querySelector('.repli-etat'); if (!e) return;
      var noms = [];
      Array.prototype.forEach.call(d.querySelectorAll('button[aria-pressed="true"]'), function (b) {
        for (var k in b.dataset) { if (b.dataset[k] === '') return; } // « Toutes », « Tous » : aucun filtre
        var c = b.cloneNode(true), n = c.querySelector('small'); if (n) n.parentNode.removeChild(n);
        noms.push(c.textContent.trim());
      });
      var t = noms.length ? '· ' + noms.join(', ') : '';
      if (e.textContent !== t) e.textContent = t;
    }
    Array.prototype.forEach.call(replis, function (d) {
      d.querySelector('summary').addEventListener('click', function () { d._choisi = true; });
      new MutationObserver(function () { etat(d); }).observe(d, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed'] });
      etat(d);
    });
    largeur();
    if (large.addEventListener) large.addEventListener('change', largeur); else if (large.addListener) large.addListener(largeur);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
