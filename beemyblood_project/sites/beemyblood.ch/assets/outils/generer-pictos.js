/* Pictogrammes du site, dessinés dans le style de l'abeille du logo : contour brun épais, aplats jaune et rouge,
   liseré clair pour rester lisibles sur fond sombre. Ce script écrit assets/pictos.svg, une planche de symboles.
   Usage dans une page : <svg class="picto" aria-hidden="true" focusable="false"><use href="assets/pictos.svg?v=1#goutte"></use></svg>
   Après tout changement : node assets/outils/generer-pictos.js, puis changer le ?v= dans les pages.

   Chaque pictogramme tient dans une grille de 64 sur 64 et se décrit par une liste de formes :
     p  tracé avec contour      { t:'p', d, f }        c  cercle avec contour   { t:'c', x, y, r, f }
     r  rectangle avec contour  { t:'r', x, y, w, h, rx, f }
     l  trait brun avec liseré  { t:'l', d }           t  trait brun de détail, sans liseré  { t:'t', d }
     s  trait de couleur        { t:'s', d, c }        k  pastille sans contour { t:'k', x, y, r, f }
     a  aplat sans contour      { t:'a', d, f }
   sw change l'épaisseur du trait ; rot fait tourner tout le pictogramme autour de son centre. */
const fs = require('fs'), path = require('path');
const K = '#2C1C10', J = '#F5B40E', R = '#DF4940', B = '#FFFFFF', CLAIR = '#FFFAF0';
const BULLE = 'M10 11h44a4 4 0 0 1 4 4v25a4 4 0 0 1-4 4H30L18 55V44h-8a4 4 0 0 1-4-4V15a4 4 0 0 1 4-4Z';
const hexa = (x, y, r) => 'M' + [0, 1, 2, 3, 4, 5].map(i => { const a = Math.PI / 3 * i - Math.PI / 2; return (x + r * Math.cos(a)).toFixed(1) + ' ' + (y + r * Math.sin(a)).toFixed(1); }).join('L') + 'Z';

const PICTOS = {
  goutte: [{ t:'p', d:'M32 7C32 7 13 28 13 40a19 19 0 0 0 38 0C51 28 32 7 32 7Z', f:R }, { t:'s', d:'M22 39c0 5 3 9 7 10', c:B }],
  coeur: [{ t:'p', d:'M32 55C13 42 7 32 7 23A12.5 12.5 0 0 1 32 19A12.5 12.5 0 0 1 57 23C57 32 51 42 32 55Z', f:J }, { t:'s', d:'M16 24c0-4 3-7 7-7', c:B }],
  stethoscope: [{ t:'l', d:'M19 9v15a12 12 0 0 0 24 0V9M31 36v7a10 10 0 0 0 20 0v-3' }, { t:'c', x:51, y:33, r:7, f:J }, { t:'c', x:19, y:9, r:4, f:R, sw:3 }, { t:'c', x:43, y:9, r:4, f:R, sw:3 }],
  reseau: [{ t:'l', d:'M32 16L14 46H50Z' }, { t:'c', x:32, y:16, r:8.5, f:J }, { t:'c', x:14, y:46, r:8.5, f:R }, { t:'c', x:50, y:46, r:8.5, f:J }],
  epingle: [{ t:'p', d:'M32 58C32 58 13 37 13 25a19 19 0 0 1 38 0C51 37 32 58 32 58Z', f:R }, { t:'c', x:32, y:25, r:7, f:B, sw:4 }],
  livre: [{ t:'p', d:'M32 18C26 13 16 12 7 14v35c9-2 19-1 25 4c6-5 16-6 25-4V14c-9-2-19-1-25 4Z', f:J }, { t:'t', d:'M32 18v35' }, { t:'s', d:'M14 24c4-.5 8 0 11 1.500M14 32c4-.5 8 0 11 1.500', c:B, sw:3 }],
  bouclier: [{ t:'p', d:'M32 6L53 13v16c0 13-8 23-21 29C19 52 11 42 11 29V13Z', f:J }, { t:'t', d:'M22 31l7 7 13-14', sw:5 }],
  boussole: [{ t:'c', x:32, y:32, r:24, f:J }, { t:'p', d:'M44 20L36 36 20 44 28 28Z', f:B, sw:3.5 }, { t:'a', d:'M44 20L36 36 28 28Z', f:R }, { t:'p', d:'M44 20L36 36 20 44 28 28Z', f:'none', sw:3.5, halo:false }],
  prevision: [{ t:'p', d:'M17 52c0-5 6-8 15-8s15 3 15 8v5H17Z', f:J }, { t:'c', x:32, y:27, r:20, f:R }, { t:'s', d:'M21 25c1-6 5-10 10-10', c:B }],
  loupe: [{ t:'l', d:'M41 41L55 55', sw:8 }, { t:'c', x:27, y:27, r:19, f:B }, { t:'p', d:'M27 15c0 0-8 9-8 14a8 8 0 0 0 16 0c0-5-8-14-8-14Z', f:R, sw:3, halo:false }],
  cadenas: [{ t:'l', d:'M22 29V19a10 10 0 0 1 20 0v3' }, { t:'r', x:12, y:29, w:40, h:28, rx:7, f:J }, { t:'k', x:32, y:40, r:4, f:K }, { t:'t', d:'M32 42v7', sw:4 }],
  bulle: [{ t:'p', d:BULLE, f:J }, { t:'k', x:21, y:27.5, r:3.4, f:K }, { t:'k', x:32, y:27.5, r:3.4, f:K }, { t:'k', x:43, y:27.5, r:3.4, f:K }],
  question: [{ t:'p', d:BULLE, f:J }, { t:'t', d:'M25.500 23a6.500 6.500 0 1 1 9.500 5.700c-2 1.100-3 2.300-3 4.300', sw:4.5 }, { t:'k', x:32, y:38.500, r:2.800, f:K }],
  barres: [{ t:'r', x:8, y:35, w:13, h:21, rx:3, f:J }, { t:'r', x:25.5, y:22, w:13, h:34, rx:3, f:R }, { t:'r', x:43, y:9, w:13, h:47, rx:3, f:J }],
  liste: [{ t:'r', x:12, y:11, w:40, h:47, rx:6, f:B }, { t:'r', x:22, y:5, w:20, h:12, rx:4, f:J }, { t:'t', d:'M21 29h22M21 38h22M21 47h13', sw:4 }],
  robot: [{ t:'l', d:'M32 15V8' }, { t:'c', x:32, y:7, r:3.5, f:R, sw:3 }, { t:'r', x:10, y:15, w:44, h:36, rx:10, f:J }, { t:'k', x:22.5, y:31, r:4.2, f:K }, { t:'k', x:41.5, y:31, r:4.2, f:K }, { t:'t', d:'M25 42h14', sw:4 }],
  manette: [{ t:'p', d:'M19 19h26c9 0 14 9 14 19 0 7-3 10-7 10s-6-4-9-8H21c-3 4-5 8-9 8s-7-3-7-10c0-10 5-19 14-19Z', f:J }, { t:'t', d:'M16 32h11M21.500 26.500v11', sw:4 }, { t:'k', x:40, y:35, r:3.2, f:R }, { t:'k', x:47, y:29, r:3.2, f:K }],
  globe: [{ t:'c', x:32, y:32, r:24, f:J }, { t:'t', d:'M8 32h48M32 8c-10 8-10 40 0 48M32 8c10 8 10 40 0 48', sw:3.5 }],
  jumeau: [{ t:'c', x:23, y:32, r:16.5, f:J }, { t:'c', x:41, y:32, r:16.5, f:R }, { t:'t', d:'M32 18.200A16.500 16.500 0 0 1 32 45.800', sw:5 }],
  lecture: [{ t:'c', x:32, y:32, r:24, f:J }, { t:'p', d:'M27 21.500L44 32 27 42.500Z', f:K, sw:3, halo:false }],
  coupe: [{ t:'l', d:'M19 14h-8c0 9 3 13 9 14M45 14h8c0 9-3 13-9 14' }, { t:'l', d:'M32 36v11' }, { t:'p', d:'M18 8h28v15a14 14 0 0 1-28 0Z', f:J }, { t:'r', x:20, y:47, w:24, h:10, rx:3, f:J }, { t:'s', d:'M25 15v7', c:B }],
  ecran: [{ t:'l', d:'M32 46v8M20 55h24' }, { t:'r', x:6, y:9, w:52, h:37, rx:6, f:J }, { t:'t', d:'M15 35l9-8 8 5 14-13', sw:4 }, { t:'k', x:15.500, y:18.500, r:3.400, f:R }],
  camion: [{ t:'p', d:'M38 25h11l10 11v11H38Z', f:R }, { t:'r', x:5, y:15, w:33, h:32, rx:4, f:J }, { t:'c', x:17, y:48, r:6.5, f:B, sw:4.5 }, { t:'c', x:46, y:48, r:6.5, f:B, sw:4.5 }],
  calendrier: [{ t:'r', x:8, y:13, w:48, h:44, rx:7, f:B }, { t:'a', d:'M8 20a7 7 0 0 1 7-7h34a7 7 0 0 1 7 7v8H8Z', f:R }, { t:'r', x:8, y:13, w:48, h:44, rx:7, f:'none', halo:false }, { t:'t', d:'M8 28h48', sw:4 }, { t:'l', d:'M21 7v11M43 7v11' }, { t:'k', x:21, y:38, r:2.800, f:K }, { t:'k', x:32, y:38, r:2.800, f:K }, { t:'k', x:43, y:38, r:2.800, f:K }, { t:'k', x:21, y:48, r:2.800, f:K }, { t:'k', x:32, y:48, r:2.800, f:K }],
  fleur: [[32, 17], [46.3, 27.4], [40.8, 44.100], [23.200, 44.100], [17.700, 27.400]].map(p => ({ t:'c', x:p[0], y:p[1], r:9.5, f:J })).concat([{ t:'c', x:32, y:32, r:8.5, f:R }]),
  rayon: [{ t:'p', d:hexa(20, 23, 13.5), f:J }, { t:'p', d:hexa(44, 23, 13.5), f:J }, { t:'p', d:hexa(32, 43.500, 13.5), f:R }],
  seringue: { rot:-45, formes: [{ t:'l', d:'M17 32H5', sw:4 }, { t:'l', d:'M45 32h11M56 24v16' }, { t:'r', x:17, y:23, w:28, h:18, rx:4, f:B }, { t:'a', d:'M20 26h13v12H20Z', f:R }, { t:'t', d:'M38 23v6M38 35v6', sw:3 }] },
  danse: [{ t:'l', d:'M32 32c-6-11-22-11-22 0s16 11 22 0c6-11 22-11 22 0s-16 11-22 0Z', sw:10 }, { t:'s', d:'M32 32c-6-11-22-11-22 0s16 11 22 0c6-11 22-11 22 0s-16 11-22 0Z', c:J, sw:4 }, { t:'k', x:32, y:32, r:4.5, f:R }],
  etincelle: [{ t:'p', d:'M32 5C34 20 44 30 59 32C44 34 34 44 32 59C30 44 20 34 5 32C20 30 30 20 32 5Z', f:J }, { t:'s', d:'M24 30c3-2 5-4 6-8', c:B, sw:3.5 }],
  benevole: [{ t:'l', d:'M32 27L17 13M32 27L47 13M32 44L23 58M32 44l9 14' }, { t:'r', x:24, y:24, w:16, h:24, rx:7, f:R }, { t:'c', x:32, y:14, r:8, f:J }],
  fiole: [{ t:'p', d:'M26 9v15L12 48c-2 5 1 9 6 9h28c5 0 8-4 6-9L38 24V9Z', f:B }, { t:'a', d:'M20.500 41h23l5 8.500c1 2.500-.5 4.500-3 4.500H18.500c-2.500 0-4-2-3-4.500Z', f:R }, { t:'l', d:'M22 9h20' }],
  portable: [{ t:'p', d:'M5 45h54l-3 9H8Z', f:B }, { t:'r', x:11, y:10, w:42, h:31, rx:5, f:J }, { t:'t', d:'M27 19l-6 6.500 6 6.500M37 19l6 6.500-6 6.500', sw:4 }],
  cible: [{ t:'c', x:32, y:32, r:24, f:B }, { t:'c', x:32, y:32, r:14.5, f:R, halo:false }, { t:'c', x:32, y:32, r:5, f:J, sw:4, halo:false }],
  coche: [{ t:'c', x:32, y:32, r:24, f:J }, { t:'t', d:'M21 33l8 8 15-17', sw:6 }],
  maison: [{ t:'p', d:'M13 30v25h38V30', f:B }, { t:'p', d:'M6 32L32 9l26 23Z', f:R }, { t:'r', x:26, y:39, w:12, h:16, rx:2, f:J, sw:4, halo:false }],
  journal: [{ t:'r', x:9, y:11, w:46, h:42, rx:5, f:B }, { t:'a', d:'M16 18h32v8H16Z', f:J }, { t:'a', d:'M36 32h12v13H36Z', f:R }, { t:'t', d:'M16 34h13M16 42h13', sw:3.5 }],
  poumons: [{ t:'l', d:'M32 8v17' }, { t:'p', d:'M27 21c-9 3-17 14-17 27c0 6 5 8 10 6c4-1.5 7-5 7-10Z', f:R }, { t:'p', d:'M37 21c9 3 17 14 17 27c0 6-5 8-10 6c-4-1.5-7-5-7-10Z', f:R }, { t:'s', d:'M17 44c0-5 2-9 4-12', c:B, sw:3 }],
  carte: [{ t:'r', x:6, y:14, w:52, h:36, rx:6, f:B }, { t:'c', x:21, y:28, r:5.5, f:J, sw:3.5, halo:false }, { t:'a', d:'M12 43c0-5 4-8 9-8s9 3 9 8Z', f:R }, { t:'t', d:'M37 26h14M37 34h14M37 42h9', sw:3.5 }],
  epees: [{ t:'l', d:'M13 12L46 47M51 12L18 47' }, { t:'s', d:'M13 12L40 41M51 12L24 41', c:J, sw:2 }, { t:'l', d:'M38 51l12-10M26 51L14 41', sw:5 }, { t:'c', x:50, y:52, r:4, f:R, sw:3 }, { t:'c', x:14, y:52, r:4, f:R, sw:3 }],
  casque: [{ t:'l', d:'M10 26c4-9 12-13 22-13s18 4 22 13' }, { t:'p', d:'M8 26h48a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H42l-5-7h-10l-5 7H8a4 4 0 0 1-4-4V30a4 4 0 0 1 4-4Z', f:J }, { t:'s', d:'M13 33h10M41 33h10', c:B, sw:3.5 }],
  enveloppe: [{ t:'r', x:6, y:14, w:52, h:38, rx:6, f:J }, { t:'t', d:'M8 18l24 19 24-19', sw:4.5 }],
  engrenage: [{ t:'l', d:'M49.0 32.0L57.0 32.0M44.0 44.0L49.7 49.7M32.0 49.0L32.0 57.0M20.0 44.0L14.3 49.7M15.0 32.0L7.0 32.0M20.0 20.0L14.3 14.3M32.0 15.0L32.0 7.0M44.0 20.0L49.7 14.3', sw:8 }, { t:'c', x:32, y:32, r:17, f:J }, { t:'c', x:32, y:32, r:6.5, f:B, sw:4, halo:false }],
  chapiteau: [{ t:'l', d:'M32 6v9' }, { t:'a', d:'M32 6h10l-3 3.5 3 3.500H32Z', f:R }, { t:'p', d:'M32 15C24 24 15 29 7 31v25h50V31C49 29 40 24 32 15Z', f:B }, { t:'a', d:'M7 31c8-2 17-7 25-16c8 9 17 14 25 16Z', f:R }, { t:'p', d:'M32 15C24 24 15 29 7 31v25h50V31C49 29 40 24 32 15Z', f:'none', halo:false }, { t:'t', d:'M7 31h50', sw:4 }, { t:'p', d:'M26 56V44a6 6 0 0 1 12 0v12Z', f:J, sw:4, halo:false }],
  cloche: [{ t:'p', d:'M32 9c-10 0-16 7-16 17v11l-6 9h44l-6-9V26c0-10-6-17-16-17Z', f:J }, { t:'l', d:'M27 53a5 5 0 0 0 10 0' }, { t:'s', d:'M23 26c0-5 3-9 7-10', c:B, sw:3.5 }],
  personne: [{ t:'c', x:32, y:21, r:11.5, f:J }, { t:'p', d:'M10 57c0-13 9-21 22-21s22 8 22 21Z', f:R }],
  etoile: [{ t:'p', d:'M32 6l7.600 16.400 18 2.200-13.300 12.300 3.500 17.800L32 45.800 16.200 54.700l3.500-17.800L6.400 24.600l18-2.200Z', f:J }, { t:'s', d:'M24 27l4-8', c:B, sw:3 }],
  imprimante: [{ t:'r', x:18, y:6, w:28, h:17, rx:3, f:B }, { t:'r', x:6, y:20, w:52, h:27, rx:6, f:J }, { t:'r', x:16, y:38, w:32, h:20, rx:3, f:B }, { t:'t', d:'M23 46h18M23 52h11', sw:3 }, { t:'k', x:48, y:28.500, r:3, f:R }],
  interdit: [{ t:'c', x:32, y:32, r:24, f:R }, { t:'s', d:'M19 19L45 45', c:B, sw:8 }],
  pilule: { rot:-45, formes: [{ t:'r', x:6, y:20, w:52, h:24, rx:12, f:J }, { t:'a', d:'M32 20h14a12 12 0 0 1 0 24H32Z', f:R }, { t:'r', x:6, y:20, w:52, h:24, rx:12, f:'none', halo:false }, { t:'t', d:'M32 20v24', sw:4 }, { t:'s', d:'M15 28h8', c:B, sw:3.5 }] },
  avion: { rot:45, formes: [{ t:'p', d:'M32 5c3 0 5 4 5 9v10l20 12v7l-20-6v12l6 5v5l-11-3-11 3v-5l6-5V37L7 43v-7l20-12V14c0-5 2-9 5-9Z', f:J }, { t:'s', d:'M32 12v6', c:B, sw:3 }] },
  microbe: [{ t:'l', d:'M45.9 37.7L55.1 41.6M37.7 45.9L41.6 55.1M26.3 45.9L22.4 55.1M18.1 37.7L8.9 41.6M18.1 26.3L8.9 22.4M26.3 18.1L22.4 8.9M37.7 18.1L41.6 8.9M45.9 26.3L55.1 22.4', sw:5 }, { t:'c', x:32, y:32, r:17, f:R }, { t:'k', x:26, y:27, r:3.400, f:B }, { t:'k', x:38, y:31, r:2.600, f:K }, { t:'k', x:29, y:39, r:2.600, f:K }],
  dent: [{ t:'p', d:'M32 14c-4-4-8-6-13-6C12 8 8 14 8 21c0 6 3 10 4 16 1.500 8 2 19 7 19 5 0 3-15 13-15s8 15 13 15c5 0 5.500-11 7-19 1-6 4-10 4-16 0-7-4-13-11-13-5 0-9 2-13 6Z', f:B }, { t:'s', d:'M16 20c0-4 2-6 5-6', c:J, sw:3.500 }],
  biberon: [{ t:'p', d:'M26 18c0-5 2-6 3-9a3 3 0 0 1 6 0c1 3 3 4 3 9Z', f:R }, { t:'r', x:20, y:24, w:24, h:34, rx:7, f:B }, { t:'a', d:'M22.500 38h19v13a4.500 4.500 0 0 1-4.500 4.500H27a4.500 4.500 0 0 1-4.500-4.500Z', f:J }, { t:'r', x:20, y:24, w:24, h:34, rx:7, f:'none', halo:false }, { t:'r', x:17, y:17, w:30, h:9, rx:3, f:J }, { t:'t', d:'M37 33h7M37 41h7M37 49h7', sw:3 }],
  citation: [{ t:'p', d:'M8 43c0-13 6-22 17-25v9c-4 1.500-6 4-6 7h7v16H8Z', f:J }, { t:'p', d:'M36 43c0-13 6-22 17-25v9c-4 1.500-6 4-6 7h7v16H36Z', f:J }]
};

const n = v => String(v).replace(/(\.\d*?)0+(?=\D|$)/g, '$1').replace(/\.(?=\D|$)/g, '');
function forme(e, trait) {
  const sw = 'stroke-width="' + n(trait.sw) + '"', st = trait.c ? ' stroke="' + trait.c + '" ' + sw : '', fill = ' fill="' + (trait.f || 'none') + '"';
  if (e.t === 'c') return '<circle cx="' + n(e.x) + '" cy="' + n(e.y) + '" r="' + n(e.r) + '"' + fill + st + '/>';
  if (e.t === 'r') return '<rect x="' + n(e.x) + '" y="' + n(e.y) + '" width="' + n(e.w) + '" height="' + n(e.h) + '" rx="' + n(e.rx || 0) + '"' + fill + st + '/>';
  return '<path d="' + n(e.d) + '"' + fill + st + '/>';
}
function symbole(nom, def) {
  const formes = Array.isArray(def) ? def : def.formes, rot = Array.isArray(def) ? 0 : def.rot;
  let liseres = '', dessin = '';
  formes.forEach(e => {
    const contour = e.t === 'p' || e.t === 'c' || e.t === 'r' || e.t === 'l';
    const sw = e.sw || (e.t === 't' ? 4 : e.t === 's' ? 4 : 5);
    if (contour && e.halo !== false) liseres += forme(e.t === 'l' ? e : Object.assign({}, e), { c: CLAIR, sw: sw + 6 });
    if (e.t === 'k' || e.t === 'a') dessin += e.t === 'k' ? forme({ t:'c', x:e.x, y:e.y, r:e.r }, { f:e.f, sw:0 }).replace(/ stroke-width="0"/, '') : forme(e, { f:e.f, sw:0 });
    else if (e.t === 's') dessin += forme(e, { c:e.c, sw });
    else if (e.t === 'l' || e.t === 't') dessin += forme(e, { c:K, sw });
    else dessin += forme(e, { f:e.f, c:K, sw });
  });
  const g = rot ? '<g transform="rotate(' + rot + ' 32 32)">' + liseres + dessin + '</g>' : liseres + dessin;
  return '<symbol id="' + nom + '" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round">' + g + '</symbol>';
}
const svg = '<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n<!-- Écrit par assets/outils/generer-pictos.js : ne pas modifier à la main. -->\n'
  + Object.keys(PICTOS).map(k => symbole(k, PICTOS[k])).join('\n') + '\n</svg>\n';
const cible = path.join(__dirname, '..', 'pictos.svg');
fs.writeFileSync(cible, svg);
console.log(Object.keys(PICTOS).length + ' pictogrammes, ' + svg.length + ' octets : ' + cible);
if (process.argv[2]) { // planche de contrôle : node generer-pictos.js planche.html
  const noms = Object.keys(PICTOS);
  const cases = fond => '<div style="background:' + fond + ';padding:18px;display:grid;grid-template-columns:repeat(11,84px);gap:10px">' + noms.map(k => '<div style="text-align:center;font:11px sans-serif;color:' + (fond === '#242424' ? '#ccc' : '#444') + '"><svg width="64" height="64"><use href="#' + k + '"/></svg><br>' + k + '</div>').join('') + '</div>';
  fs.writeFileSync(process.argv[2], '<!doctype html><meta charset="utf-8"><body style="margin:0">' + svg + cases('#FFFFFF') + cases('#242424') + '</body>');
}
