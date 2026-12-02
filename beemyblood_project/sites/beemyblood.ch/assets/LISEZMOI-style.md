# Feuille de style commune des pages hors espace donneur

`assets/bmb.css` porte sur tout le site la charte graphique accessible conçue par Oscar Sirgado Dias Novo pour l’espace donneur (travail de Bachelor, HEG-Genève, 2026 : `donor/assets/styles.css` et `donor/tools/check-contrast.js`). Les couleurs ont les mêmes valeurs dans les deux feuilles, en thème sombre comme en thème clair. L’espace donneur garde sa propre feuille ; `bmb.css` sert l’accueil, le projet, les récits, les collectes, les chiffres, le réseau, le référentiel, les annonces, les audits, l’accès, la connexion, l’administration, le portail professionnel et l’espace receveur.

## Chargement

```html
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Playfair+Display:wght@700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/bmb.css?v=20261206">
<script src="../assets/theme.js?v=20261206"></script>
<style>/* mise en page propre à la page */</style>
<link rel="stylesheet" href="../a11y.css">
```

Le numéro `?v=` change à chaque modification de la feuille, sur toutes les pages qui l’appellent. Les navigateurs gardent sinon l’ancienne version.

Une page écrite avec les composants porte `<html lang="fr" class="bmb">`. Sans cette classe, la page reçoit les jetons et le menu du site, et ses propres règles restent maîtresses de sa mise en page.

## Thèmes sombre et clair

Le thème sombre est celui par défaut, comme dans l’espace donneur. `assets/theme.js`, chargé dans le `<head>` juste après `bmb.css`, lit le choix mémorisé et pose la classe `light-mode` sur `<html>` avant l’affichage. Le choix est rangé sous la même clé que dans l’espace donneur (`localStorage` « bmb-theme », valeur `light` ou `dark`) : une personne qui passe au thème clair dans les paramètres de l’espace donneur le retrouve sur les autres pages, et inversement. Un changement fait dans un autre onglet suit aussitôt. L’espace donneur ne lit pas `prefers-color-scheme` ; ces pages non plus.

Le script place un bouton à côté du sélecteur de langue (à défaut, en fin de barre de navigation) : une icône de soleil, nommée « Thème clair », à l’état pressé quand le thème clair est actif. Le nom est traduit dans le lot `outils-i18n/traductions-47-theme.js`.

Une page qui ne charge pas `theme.js` reste en thème sombre. Le portail professionnel (avec la maturité, Flux CTS et Flux donneurs) et l’espace receveur le chargent : le bouton se place à côté de leur propre sélecteur de langue. L’espace donneur garde sa bascule dans ses paramètres, sur la même clé.

À chaque changement, `theme.js` envoie l’événement `bmb-theme` sur `window`. Une page qui dessine en `canvas` (le jumeau numérique) l’écoute pour redessiner ses graphiques avec les couleurs du nouveau thème : un `canvas` ne lit pas `var()`, il lit la valeur du jeton par `getComputedStyle(document.documentElement).getPropertyValue('--ok')`. Les attributs SVG (`fill`, `stroke`, y compris ceux que Leaflet écrit pour ses cercles) acceptent `var(--ok)` et suivent le thème sans rien redessiner.

## Jetons

| Jeton | Thème sombre | Thème clair | Emploi |
|---|---|---|---|
| `--dark` | `#1A1A1A` | `#F5F4F2` | Fond de page |
| `--card` | `#212121` | `#FFFFFF` | Fond des cartes |
| `--field` | `#282828` | `#EFEDE9` | Fond des champs, des images en attente, des sections en retrait |
| `--tag` | `#282828` | `#EFEDE9` | Fond des étiquettes neutres |
| `--bar` | `#1A1A1A` à 92 % | `#F5F4F2` à 92 % | Barre du haut |
| `--gold` | `#F2A93B` | `#925B0A` | Accent orange de l’identité : liens, surtitres, bouton principal |
| `--gold-light` | `#F7C167` | `#7A4C08` | Texte des boutons secondaires, du menu, du filtre actif |
| `--gold-deep` | `#E08906` | `#7A4C08` | Fin du dégradé des boutons d’origine |
| `--on-gold` | `#1A1A1A` | `#FFFFFF` | Texte posé sur l’accent |
| `--tint`, `--tint-strong` | orange à 10 % et 14 % | orange foncé à 8 % et 12 % | Fond d’un bouton secondaire, d’un filtre actif |
| `--logo-my` | `--gold` | `--gold` | « My » du logo |
| `--text` | `#F2F0EC` | `#1A1A1A` | Texte courant |
| `--dim`, `--text-dim` | `#AEACA7` | `#56534F` | Texte secondaire |
| `--muted` | `#95918C` | `#6C6863` | Texte discret : légendes, pieds de page, texte d’exemple |
| `--line`, `--line-strong` | orange à 16 % et 45 % | orange foncé à 22 % et 50 % | Traits décoratifs des cartes, des filtres, des boutons |
| `--field-line` | `#716D68` | `#5D5A56` | Contour des champs (3:1 au moins) |
| `--focus` | `#F2A93B` | `#925B0A` | Contour de focus, fond du lien d’évitement |
| `--ok`, `--ok-text`, `--ok-bg` | `#0F95F1`, `#42A2E4`, bleu à 12 % | `#0A67A8`, `#0A67A8`, bleu à 10 % | État positif, « efficace », « normal » |
| `--warn`, `--warn-text`, `--warn-bg` | `#F2A93B`, `#F7C167`, orange à 12 % | `#925B0A`, `#7A4C08`, orange à 16 % | Alerte |
| `--crit`, `--crit-text`, `--crit-bg` | `#E66E67`, `#E66E67`, rouge à 12 % | `#B3261E`, `#B3261E`, rouge à 8 % | État critique, erreur |
| `--red` | `#B3261E` | `#B3261E` | Aplat rouge (épingle de carte, pastille avec texte blanc) |
| `--neutral`, `--neutral-text` | `#95918C`, `#D8D5D0` | `#6C6863`, `#56534F` | État neutre, non communiqué |
| `--on-ok`, `--on-crit` | `#1A1A1A` | `#FFFFFF` | Texte posé sur un aplat `--ok`, `--warn` ou `--crit` (bulle de message, repère de carte, case de couverture) |

Pour une teinte translucide, les pages écrivent `rgba(var(--gold-rgb),.12)` : `--gold-rgb`, `--dark-rgb`, `--ok-rgb`, `--warn-rgb`, `--crit-rgb` et `--red-rgb` donnent la couleur du thème courant en triplet. `--text-rgb` sert aux voiles neutres (`rgba(var(--text-rgb),.05)`) : clairs sur fond sombre, sombres sur fond clair. Un voile neutre reste sous 10 % ; au-delà, le texte d’état posé dessus perd son contraste.

Un texte blanc fixe ne se pose que sur `--red` (6,5:1 dans les deux thèmes). Sur un aplat bleu, orange ou rouge clair, le texte prend `--on-ok`, `--on-gold` ou `--on-crit`.

Les anciens noms `--dark-card`, `--dark-surface`, `--text-muted` et `--red-soft` renvoient vers `--card`, `--field`, `--muted` et `--crit`.

Le bleu porte les états positifs, l’orange l’alerte, le rouge le critique, comme dans l’espace donneur, pour les personnes daltoniennes. Un texte ou un symbole accompagne toujours la couleur d’un état.

## Logo bicolore

Le logo s’écrit `Bee<span style="color:#C8A960">My</span>Blood™` : « Bee » et « Blood™ » prennent la couleur du texte, « My » l’accent. `bmb.css` remplace la couleur fixe de ce `span` par le jeton `--logo-my`, qui passe 4,5:1 dans les deux thèmes (la couleur fixe tombait à 2,05:1 sur le fond clair). L’écran d’accès dessiné par `acces.js` emploie le même jeton.

Les portails écrivent directement le jeton : `Bee<span style="color:var(--logo-my)">My</span>Blood™` dans le portail professionnel, `.brand span{color:var(--logo-my)}` sur la maturité, Flux CTS et Flux donneurs, et dans l’espace donneur `<span style="white-space:nowrap;color:var(--text)">Bee<span style="color:var(--gold)">My</span>Blood™</span>` (barre) et `<div class="app-footer-brand" style="color:var(--text)">` (pied de page), avec les jetons de `donor/assets/styles.css`. Le relais que `acces.js` posait sur l’espace donneur est retiré.

## Composants

Ces classes s’appliquent sur une page qui porte `class="bmb"`.

| Besoin | Balisage |
|---|---|
| Barre du haut et nom du site | `<nav><a class="brand" href="../">Bee<span style="color:#C8A960">My</span>Blood™</a> … </nav>`, premier enfant de `<body>` |
| En-tête de page | `<header class="tete"><h1>Titre</h1><p>Accroche</p></header>` |
| Colonne de contenu | `<main class="page">`, largeur réglée par `--col` (1040 px) |
| Surtitre | `<span class="maillon">` |
| Bouton | `.btn` (secondaire), `.btn.plein` (principal), `.btn.discret`, `.btn.refus` |
| Champ | `<label for="…">` suivi de `input`, `select` ou `textarea` ; la barre d’outils `.outils` les aligne |
| Filtres | `<div class="filtres"><button class="filtre" aria-pressed="true">Nom <small>12</small></button></div>` |
| Carte | `.boite` (carte simple), `.fiche` avec `.fiche-tete`, `h2`, `p`, `ul` |
| Pastille d’état | `<span class="verdict est-ok"><span aria-hidden="true">✓</span><span>Efficace</span></span>` ; états `est-ok`, `est-probable`, `est-alerte`, `est-critique`, `est-neutre` |
| Niveau du baromètre | `<span class="puce green">A+ <small>Normal</small></span>` ; la classe reprend la couleur publiée par le baromètre officiel, et `green` s’affiche en bleu |
| Étiquette neutre | `.portee`, `.guide` |
| Bloc dépliable | `<details class="methode"><summary>…</summary>…</details>` |
| Message d’état | `<div class="message ok" role="status">` ou `<div class="message err" role="status">` |
| Ligne discrète | `<p class="note">` |

Les liens prennent l’accent. `a11y.css` souligne ceux qui sont placés dans un texte et impose le contour de focus ; ses couleurs viennent des mêmes jetons.

## Menu du site

```html
<details class="bmb-menu">
  <summary>Menu</summary>
  <div class="bmb-menu-liens"><a href="../recits/" aria-current="page">Récits</a><a href="../collectes/">Collectes</a><a href="../reseau/">Réseau</a><a href="../referentiel/">Référentiel</a><a href="../projet/">Le projet</a></div>
</details>
```

Le bloc se place dans la barre, après le nom du site. Sur un écran large, les liens s’affichent à plat. Sous 1400 px, ils se rangent derrière le bouton « Menu », qui s’ouvre avec Entrée ou Espace et se ferme avec Échap (`a11y.js`). Le lien de la page courante porte `aria-current="page"` ; sur une sous-page, le lien de sa rubrique porte `aria-current="true"`. Un bouton d’action de la page (« Proposer un récit », « Soutenir le projet ») se place en dernier dans `.bmb-menu-liens` : il garde son style et suit le menu quand il se replie.

Le sélecteur de langue de `i18n/i18n.js` vient se ranger à droite du menu, suivi de la bascule de thème. `bmb.css` lui donne les couleurs de la charte. « Le projet » et « Menu » sont traduits dans `outils-i18n/traductions-08-menu.js`. Une nouvelle rubrique s’ajoute au menu de chaque page qui le porte.

## Vérification des contrastes

```
node assets/outils/verifier-contraste.js
```

Le script lit les jetons des deux thèmes de `bmb.css`, liste chaque couple texte et fond ou trait et fond, et s’arrête en erreur si un texte passe sous 4,5:1 ou un composant d’interface sous 3:1, dans l’un ou l’autre thème. Il contrôle aussi que `a11y.css` emploie les jetons `--focus`, `--field-line` et `--muted`, avec en repli la valeur du thème sombre. Un nouveau jeton de couleur s’ajoute dans les deux blocs de `bmb.css` puis dans les listes `TEXTE` ou `INTERFACE` du script, avec les fonds où il sert.

Le script contrôle enfin les couleurs de catégorie des portails, hors charte et définies une fois par thème : les produits et services du schéma de Flux CTS (`--cat-urg`, `--cat-cp`, `--cat-pfc`, `--cat-mat` dans `pro/flux/index.html`, libellés à 4,5:1 sur `--field`) et les huit groupes sanguins du jumeau numérique (`COUL` dans `pro/jumeau.js`, courbes à 3:1 sur `--card`). Aucune n’est verte.

`node donor/tools/check-contrast.js` vérifie de son côté la feuille de l’espace donneur.

## Pages

| Pages | État |
|---|---|
| Récits (et relecture, affiche), collectes, chiffres, réseau, référentiel, annonces (et relecture), audits | Composants et jetons communs, thèmes sombre et clair ; le `<style>` de la page garde sa mise en page |
| Accueil, projet et ses trois sous-pages, demande d’accès, connexion, administration | Jetons communs, thèmes sombre et clair ; les règles de la page restent dans son `<style>`, leurs teintes translucides passent par les triplets |
| Écran d’accès (`acces.js`) et lexique (`lexique.js`) | Jetons de la page, avec en repli les valeurs du thème sombre ; dans l’espace donneur, ils suivent les jetons de `styles.css`, thème clair compris |
| Portail professionnel (`pro/`, `cycle.js`, `jumeau.js`), maturité, Flux CTS, Flux donneurs | Jetons communs, thèmes sombre et clair, bascule à côté du sélecteur de langue ; anciens noms (`--slate-*`, `--amber-*`, `--blue-*`) reliés aux jetons en tête du `<style>` |
| Espace receveur | Jetons communs dans le `<style>` et les attributs `style`, thèmes sombre et clair ; ses noms courts (`--dk`, `--txt`, `--gs`…) renvoient aux jetons |
| Espace donneur | Feuille propre, mêmes valeurs |

## Reste à migrer

- Espace receveur : les graphiques dessinés en `canvas` (`MiniChart` et les jeux de données de suivi, dans ses `<script>`) gardent leurs couleurs propres, dont un vert pour les seuils optimaux et la compliance, et leurs traits gris `#5C5C72` ; le bouton « Plus » recolorié par script garde l’or `rgba(200,169,96,.08)`. À reprendre après la fusion de la branche `defauts-portails`, qui corrige le code de cet espace.
- Espace donneur : quelques couleurs écrites dans ses scripts, hors de cette passe.
- Images de partage des récits (`recits/partage.js`, `recits/recits.js`) et affiche imprimable : couleurs propres, gardées dans les deux thèmes.
- Rapports imprimés du portail professionnel : couleurs du thème clair écrites en clair dans le script d’impression (papier blanc).
