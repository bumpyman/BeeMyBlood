#!/usr/bin/env node
// Vérifie les rapports de contraste WCAG des jetons de assets/bmb.css, la feuille de style commune
// aux pages hors espace donneur. Même principe que donor/tools/check-contrast.js :
// chaque couple texte/fond ou trait/fond réellement utilisé est listé, et le script échoue
// dès qu'un couple passe sous son seuil (4,5:1 pour un texte, 3:1 pour un composant d'interface).
// Il contrôle aussi que a11y.css emploie les mêmes couleurs que les jetons --focus, --field-line et --muted.
// Usage : node verifier-contraste.js   (aucune dépendance externe)

const fs = require('fs');
const path = require('path');

const CSS = fs.readFileSync(path.join(__dirname, '..', 'bmb.css'), 'utf8');
const A11Y = fs.readFileSync(path.join(__dirname, '..', '..', 'a11y.css'), 'utf8');

// ---------- Lecture des jetons : thème sombre (:root) et thème clair (:root.light-mode) ----------
function lireBloc(re, nomBloc) {
  const bloc = CSS.match(re);
  if (!bloc) throw new Error('Bloc ' + nomBloc + ' introuvable dans bmb.css');
  const out = {};
  bloc[1].replace(/\/\*[\s\S]*?\*\//g, '').split(';').forEach((d) => {
    const m = d.match(/^\s*--([a-z0-9-]+)\s*:\s*([\s\S]+?)\s*$/);
    if (m) out[m[1]] = m[2];
  });
  return out;
}
const SOMBRE = lireBloc(/:root\{([\s\S]*?)\n\}/, ':root');
const CLAIR = Object.assign({}, SOMBRE, lireBloc(/:root\.light-mode\{([\s\S]*?)\n\}/, ':root.light-mode'));
let bruts = SOMBRE;

function couleur(nom, vus) {
  if (!(nom in bruts)) throw new Error('Jeton --' + nom + ' absent de bmb.css');
  const v = bruts[nom];
  const alias = v.match(/^var\(--([a-z0-9-]+)\)$/);
  if (alias) {
    if ((vus || []).indexOf(nom) >= 0) throw new Error('Jetons en boucle : --' + nom);
    return couleur(alias[1], (vus || []).concat(nom));
  }
  let m = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (m) {
    let h = m[1]; if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 1, ecrit: v };
  }
  m = v.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/i);
  if (m) return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4], ecrit: v };
  throw new Error('Jeton --' + nom + ' : « ' + v + ' » n’est pas une couleur');
}

// ---------- Calcul ----------
function poser(dessus, dessous) { // couleur translucide posée sur un fond opaque
  const a = dessus.a;
  return { r: dessus.r * a + dessous.r * (1 - a), g: dessus.g * a + dessous.g * (1 - a), b: dessus.b * a + dessous.b * (1 - a), a: 1 };
}
function luminance(c) {
  const k = [c.r, c.g, c.b].map((x) => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); });
  return 0.2126 * k[0] + 0.7152 * k[1] + 0.0722 * k[2];
}
function rapport(a, b) { const la = luminance(a), lb = luminance(b); return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05); }
function hex(c) { return '#' + [c.r, c.g, c.b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join(''); }
function fond(couches) { // première couche opaque, les suivantes posées dessus
  return couches.map((n) => couleur(n)).reduce((acc, c) => (acc ? poser(c, acc) : c), null);
}

// ---------- Couples vérifiés ----------
// [libellé, jeton du texte ou du trait, [fond, teinte posée dessus…]]
const TEXTE = [
  ['text sur dark (texte courant)', 'text', ['dark']],
  ['text sur card (texte d’une carte)', 'text', ['card']],
  ['text sur field (texte saisi dans un champ)', 'text', ['field']],
  ['text sur ok-bg (message de succès)', 'text', ['dark', 'ok-bg']],
  ['text sur crit-bg (message d’erreur)', 'text', ['dark', 'crit-bg']],
  ['dim sur dark (accroche, texte secondaire)', 'dim', ['dark']],
  ['dim sur card', 'dim', ['card']],
  ['dim sur tag (étiquette neutre)', 'dim', ['tag']],
  ['text-dim sur dark (texte secondaire des pages d’origine, menu)', 'text-dim', ['dark']],
  ['text-dim sur card (menu replié)', 'text-dim', ['card']],
  ['muted sur dark (légende, pied de page)', 'muted', ['dark']],
  ['muted sur card', 'muted', ['card']],
  ['muted sur field (texte d’exemple d’un champ)', 'muted', ['field']],
  ['dim sur tint-strong (nombre d’un filtre actif)', 'dim', ['dark', 'tint-strong']],
  ['gold sur dark (lien, surtitre)', 'gold', ['dark']],
  ['gold sur card', 'gold', ['card']],
  ['gold-light sur dark', 'gold-light', ['dark']],
  ['gold-light sur card (bouton « Menu »)', 'gold-light', ['card']],
  ['gold-light sur tint (bouton secondaire)', 'gold-light', ['dark', 'tint']],
  ['gold-light sur tint, dans une carte', 'gold-light', ['card', 'tint']],
  ['gold-light sur tint-strong (filtre actif)', 'gold-light', ['dark', 'tint-strong']],
  ['on-gold sur gold (bouton principal)', 'on-gold', ['gold']],
  ['on-gold sur gold-deep (fin du dégradé des boutons d’origine)', 'on-gold', ['gold-deep']],
  ['on-gold sur focus (lien d’évitement)', 'on-gold', ['focus']],
  ['on-gold sur crit (bouton de refus survolé)', 'on-gold', ['crit']],
  ['logo-my sur dark (« My » du logo, dans une page)', 'logo-my', ['dark']],
  ['logo-my sur card (« My » du logo, écran d’accès)', 'logo-my', ['card']],
  ['logo-my sur bar (« My » du logo, barre du haut)', 'logo-my', ['dark', 'bar']],
  ['text sur bar (« Bee » et « Blood™ » du logo)', 'text', ['dark', 'bar']],
  ['gold-light sur card (sélecteur de langue, bascule de thème)', 'gold-light', ['card']],
  ['on-gold sur gold (bascule de thème active)', 'on-gold', ['gold']],
  ['text sur tag', 'text', ['tag']],
  ['dim sur field', 'dim', ['field']],
  ['gold sur field', 'gold', ['field']],
  ['ok sur dark (texte bleu seul)', 'ok', ['dark']],
  ['ok sur card', 'ok', ['card']],
  ['ok-text sur dark (pastille en contour)', 'ok-text', ['dark']],
  ['ok-text sur card', 'ok-text', ['card']],
  ['ok-text sur ok-bg (pastille pleine)', 'ok-text', ['dark', 'ok-bg']],
  ['ok-text sur ok-bg, dans une carte', 'ok-text', ['card', 'ok-bg']],
  ['warn sur dark (texte ambre seul)', 'warn', ['dark']],
  ['warn sur card', 'warn', ['card']],
  ['warn-text sur warn-bg', 'warn-text', ['dark', 'warn-bg']],
  ['warn-text sur warn-bg, dans une carte', 'warn-text', ['card', 'warn-bg']],
  ['bas-text sur bas-bg (niveau bas du baromètre)', 'bas-text', ['dark', 'bas-bg']],
  ['bas-text sur bas-bg, dans une carte', 'bas-text', ['card', 'bas-bg']],
  ['crit sur dark (message d’erreur en texte seul)', 'crit', ['dark']],
  ['crit sur card', 'crit', ['card']],
  ['crit-text sur crit-bg', 'crit-text', ['dark', 'crit-bg']],
  ['crit-text sur crit-bg, dans une carte', 'crit-text', ['card', 'crit-bg']],
  ['neutral-text sur dark', 'neutral-text', ['dark']],
  ['neutral-text sur card', 'neutral-text', ['card']],
  // portails (seconde passe) : texte posé sur un aplat d'état, texte d'état sur fond de champ
  ['on-ok sur ok (bulle de message, repère de carte, case de couverture)', 'on-ok', ['ok']],
  ['on-ok sur warn (case de couverture en tension)', 'on-ok', ['warn']],
  ['on-ok sur crit (case de couverture critique)', 'on-ok', ['crit']],
  ['on-crit sur crit', 'on-crit', ['crit']],
  ['ok-text sur field (état positif dans un champ, une case)', 'ok-text', ['field']],
  ['crit-text sur card (texte rouge d’une carte)', 'crit-text', ['card']],
  ['warn-text sur card (texte ambre d’une carte)', 'warn-text', ['card']],
  // outils par étapes (Audits, Conformité SoHO, Maturité numérique)
  ['gold-light sur tint-strong, dans une carte (réponse choisie)', 'gold-light', ['card', 'tint-strong']],
  ['text sur ok-bg, dans une carte (critère coché, maturité)', 'text', ['card', 'ok-bg']],
  ['gold-light sur ok-bg, dans une carte (numéro du critère coché)', 'gold-light', ['card', 'ok-bg']],
  ['text sur tint, dans une carte (ligne de critère survolée)', 'text', ['card', 'tint']],
  ['text-dim sur card (mots-clés, consignes des outils)', 'text-dim', ['card']],
];
const INTERFACE = [
  ['field-line sur dark (contour d’un champ, vu de la page)', 'field-line', ['dark']],
  ['field-line sur card (contour d’un champ dans une carte)', 'field-line', ['card']],
  ['focus sur dark (contour de focus)', 'focus', ['dark']],
  ['focus sur card', 'focus', ['card']],
  ['gold sur dark (contour d’un filtre actif, d’une vignette choisie)', 'gold', ['dark']],
  ['gold sur card', 'gold', ['card']],
  ['ok sur dark (contour d’une pastille)', 'ok', ['dark']],
  ['ok sur card', 'ok', ['card']],
  ['warn sur dark', 'warn', ['dark']],
  ['warn sur card', 'warn', ['card']],
  ['crit sur dark', 'crit', ['dark']],
  ['crit sur card', 'crit', ['card']],
  ['neutral sur dark', 'neutral', ['dark']],
  ['neutral sur card', 'neutral', ['card']],
  ['field-line sur card (contour de la bascule de thème)', 'field-line', ['card']],
  ['field-line sur dark (contour d’un bloc des outils : carte, question, critère)', 'field-line', ['dark']],
  ['field-line sur card (contour d’une question ou d’un critère dans une carte)', 'field-line', ['card']],
  ['ok sur card (contour d’un critère coché ou d’une réponse En place)', 'ok', ['card']],
  ['gold sur card (contour de la réponse choisie)', 'gold', ['card']],
  ['gold sur dark (barre de progression des outils)', 'gold', ['dark']],
];
// Aplats rouges qui portent un texte blanc (pastille de compte, épingle de carte bordée de blanc)
const BLANC_SUR = [
  ['blanc sur red (aplat rouge, épingle bordée de blanc)', 'red'],
];
// Traits décoratifs : affichés pour mémoire, sans seuil (WCAG 1.4.11 ne les vise pas).
// Ne pas s'en servir pour le contour d'un champ : prendre --field-line.
const DECOR = [
  ['line sur dark (bord d’une carte, d’un filtre au repos)', 'line', ['dark']],
  ['line sur card', 'line', ['card']],
  ['line-strong sur dark (bord d’un bouton secondaire)', 'line-strong', ['dark']],
  // le fond de carte se distingue peu du fond de page : le contour --field-line (3:1, plus haut) délimite les blocs
  ['card sur dark (fond d’un bloc des outils, vu de la page)', 'card', ['dark']],
  // WCAG 1.4.11 compare le contour d'un champ à ce qui l'entoure (page, carte), vérifié plus haut.
  // Vu de l'intérieur, le contour reste sous 3:1 en thème sombre, comme dans l'espace donneur (#716D68 sur #282828).
  ['field-line sur field (contour d’un champ, vu de l’intérieur)', 'field-line', ['field']],
];

let echec = false;
function ligne(etat, lib, c1, c2, r, seuil) {
  console.log('[' + etat + '] ' + lib.padEnd(66) + ' ' + hex(c1) + ' / ' + hex(c2) + '  ' + r.toFixed(2) + ':1' + (seuil ? ' (seuil ' + seuil + ':1)' : ''));
}
function verifier(titre, couples, seuil) {
  console.log('\n' + titre + '\n');
  couples.forEach(([lib, jeton, couches]) => {
    const f = fond(couches), c = poser(couleur(jeton), f), r = rapport(c, f);
    const ok = !seuil || r >= seuil;
    if (!ok) echec = true;
    ligne(seuil ? (ok ? 'OK  ' : 'FAIL') : 'info', lib, c, f, r, seuil);
  });
}

console.log('Vérification des contrastes WCAG - BeeMyBlood, feuille commune assets/bmb.css');
[['THÈME SOMBRE (:root, par défaut)', SOMBRE], ['THÈME CLAIR (:root.light-mode)', CLAIR]].forEach(([nomTheme, jetons]) => {
  bruts = jetons;
  console.log('\n========== ' + nomTheme + ' ==========');
  verifier('Textes (seuil 4,5:1)', TEXTE, 4.5);
  verifier('Composants d’interface : contours de champ, focus, pastilles (seuil 3:1)', INTERFACE, 3);
  console.log('\nTexte blanc sur aplat (seuil 4,5:1)\n');
  BLANC_SUR.forEach(([lib, jeton]) => {
    const f = couleur(jeton), b = { r: 255, g: 255, b: 255, a: 1 }, r = rapport(b, f), ok = r >= 4.5;
    if (!ok) echec = true;
    ligne(ok ? 'OK  ' : 'FAIL', lib, b, f, r, 4.5);
  });
  verifier('Traits décoratifs (pour mémoire, sans seuil)', DECOR, 0);
});
bruts = SOMBRE;

// ---------- a11y.css emploie les mêmes jetons (et, en repli, les valeurs du thème sombre) ----------
console.log('\nAccord avec a11y.css\n');
[
  ['contour de focus', /:focus-visible\{outline:3px solid var\(--([a-z-]+),(#[0-9a-f]{6})\)/i, 'focus'],
  ['contour des champs', /textarea[^{]*\{border-color:var\(--([a-z-]+),(#[0-9a-f]{6})\)/i, 'field-line'],
  ['texte d’exemple des champs', /::placeholder\{color:var\(--([a-z-]+),(#[0-9a-f]{6})\)/i, 'muted'],
  ['fond du lien d’évitement', /\.lien-evitement\{[^}]*background:var\(--([a-z-]+),(#[0-9a-f]{6})\)/i, 'focus'],
].forEach(([lib, re, jeton]) => {
  const m = A11Y.match(re), attendu = hex(couleur(jeton));
  const ok = !!m && m[1] === jeton && m[2].toLowerCase() === attendu;
  if (!ok) echec = true;
  console.log('[' + (ok ? 'OK  ' : 'FAIL') + '] ' + (lib + ' : a11y.css ' + (m ? 'var(--' + m[1] + ',' + m[2] + ')' : 'introuvable') + ', attendu var(--' + jeton + ',' + attendu + ')'));
});

// ---------- Contraste renforcé : bloc @media (prefers-contrast: more) de a11y.css ----------
// Mêmes couples que ci-dessus, redéfinis par le bloc : texte à 7:1 (niveau AAA), contours et focus à 4,5:1.
console.log('\nContraste renforcé (@media (prefers-contrast: more) dans a11y.css)');
(function () {
  const m = A11Y.match(/@media \(prefers-contrast: more\)\s*\{\s*:root\{([\s\S]*?)\}\s*:root\.light-mode\{([\s\S]*?)\}/);
  if (!m) { echec = true; console.log('[FAIL] bloc prefers-contrast: more introuvable dans a11y.css'); return; }
  const lire = (txt) => {
    const o = {};
    txt.replace(/\/\*[\s\S]*?\*\//g, '').split(';').forEach((d) => { const x = d.match(/^\s*--([a-z0-9-]+)\s*:\s*([\s\S]+?)\s*$/); if (x) o[x[1]] = x[2]; });
    return o;
  };
  [['THÈME SOMBRE, contraste renforcé', Object.assign({}, SOMBRE, lire(m[1]))], ['THÈME CLAIR, contraste renforcé', Object.assign({}, CLAIR, lire(m[2]))]].forEach(([nom, jetons]) => {
    bruts = jetons;
    console.log('\n========== ' + nom + ' ==========');
    verifier('Textes (seuil 7:1)', TEXTE, 7);
    verifier('Contours de champ, de carte, de bouton et focus (seuil 4,5:1)', INTERFACE, 4.5);
    console.log('\nTexte blanc sur aplat rouge (seuil 7:1)\n');
    BLANC_SUR.forEach(([lib, jeton]) => {
      const f = couleur(jeton), b = { r: 255, g: 255, b: 255, a: 1 }, r = rapport(b, f), ok = r >= 7;
      if (!ok) echec = true;
      ligne(ok ? 'OK  ' : 'FAIL', lib, b, f, r, 7);
    });
  });
  bruts = SOMBRE;
})();

// ---------- Couleurs de catégorie des portails, hors charte (une valeur par thème) ----------
// Schéma de Flux CTS (pro/flux/index.html) : libellés en couleur pleine sur le fond du schéma (--field), seuil 4,5:1.
// Groupes sanguins du jumeau numérique (pro/jumeau.js, COUL) : courbes et points sur le fond d'une carte (--card), seuil 3:1.
console.log('\nCouleurs de catégorie des portails\n');
(function () {
  const lire = (p) => { try { return fs.readFileSync(path.join(__dirname, '..', '..', p), 'utf8'); } catch (e) { return ''; } };
  const hexa = (h) => { const n = parseInt(h.replace('#', ''), 16); return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 1 }; };
  const FLUX = lire('pro/flux/index.html'), JUMEAU = lire('pro/jumeau.js');
  const bloc = (re) => { const m = FLUX.match(re), o = {}; if (m) m[1].replace(/--(cat-[a-z]+):(#[0-9a-f]{6})/gi, (x, k, v) => { o[k] = v; }); return o; };
  const fluxClair = bloc(/:root\.light-mode\{([^}]*)\}/);
  const fluxS = bloc(/(:root\{--slate-900[\s\S]*?\})/);
  const coul = {}; (JUMEAU.match(/var COUL = \{([^}]*)\}/) || ['', ''])[1].replace(/'([^']+)':'(#[0-9a-f]{6})'/gi, (x, g, v) => { coul[g] = v; });
  if (!Object.keys(fluxS).length || !Object.keys(fluxClair).length || !Object.keys(coul).length) { echec = true; console.log('[FAIL] couleurs de catégorie introuvables (pro/flux/index.html ou pro/jumeau.js)'); return; }
  [['THÈME SOMBRE', SOMBRE, fluxS], ['THÈME CLAIR', CLAIR, fluxClair]].forEach(([nom, jetons, cats]) => {
    bruts = jetons;
    const field = couleur('field'), card = couleur('card');
    Object.keys(cats).forEach((k) => { const r = rapport(hexa(cats[k]), field), ok = r >= 4.5; if (!ok) echec = true; ligne(ok ? 'OK  ' : 'FAIL', nom + ' · Flux CTS --' + k + ' sur field', hexa(cats[k]), field, r, 4.5); });
    Object.keys(coul).forEach((g) => { const r = rapport(hexa(coul[g]), card), ok = r >= 3; if (!ok) echec = true; ligne(ok ? 'OK  ' : 'FAIL', nom + ' · jumeau, groupe ' + g + ' sur card', hexa(coul[g]), card, r, 3); });
  });
  bruts = SOMBRE;
})();
console.log('\n' + (echec ? 'ÉCHEC : au moins un couple est sous son seuil, ou a11y.css s’écarte des jetons.' : 'OK : tous les couples vérifiés respectent leur seuil WCAG.'));
process.exit(echec ? 1 : 0);
