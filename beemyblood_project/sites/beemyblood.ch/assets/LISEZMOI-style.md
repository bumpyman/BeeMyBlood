# Feuille de style commune des pages hors espace donneur

`assets/bmb.css` réunit les couleurs et les composants des pages or sur noir bleuté : accueil, projet, récits, collectes, référentiel, réseau, accès, administration, portail professionnel, espace receveur. Elle suit le modèle posé par Oscar Sirgado Dias Novo pour l’espace donneur (`donor/assets/styles.css` et `donor/tools/check-contrast.js`). L’espace donneur garde sa propre feuille et sa palette orange sur gris.

## Chargement

```html
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Playfair+Display:wght@700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/bmb.css?v=20261202">
<style>/* mise en page propre à la page */</style>
<link rel="stylesheet" href="../a11y.css">
```

Le numéro `?v=` change à chaque modification de la feuille, sur toutes les pages qui l’appellent. Les navigateurs gardent sinon l’ancienne version.

Une page écrite avec les composants porte `<html lang="fr" class="bmb">`. Sans cette classe, la page reçoit les jetons et le menu du site, et ses propres règles restent maîtresses de sa mise en page.

## Jetons

| Jeton | Valeur | Emploi |
|---|---|---|
| `--dark` | `#0a0a12` | Fond de page |
| `--card` | `#12121e` | Fond des cartes |
| `--field` | `#191926` | Fond des champs, des images en attente, de la carte géographique |
| `--tag` | `#1f1f2e` | Fond des étiquettes neutres |
| `--gold` | `#C8A960` | Or de l’identité : liens, surtitres, bouton principal |
| `--gold-light` | `#E8D5A3` | Or clair : texte des boutons secondaires, filtre actif |
| `--gold-deep` | `#B89730` | Fin du dégradé des boutons d’origine |
| `--on-gold` | `#0a0a12` | Texte posé sur l’or |
| `--tint`, `--tint-strong` | or à 10 % et 14 % | Fond d’un bouton secondaire, d’un filtre actif |
| `--text` | `#f0ece2` | Texte courant |
| `--dim` | `#b4b4c4` | Texte secondaire |
| `--text-dim` | `#8b8b9e` | Texte secondaire des pages d’origine, liens du menu |
| `--muted` | `#8686A1` | Texte discret : légendes, pieds de page, texte d’exemple |
| `--line`, `--line-strong` | or à 16 % et 45 % | Traits décoratifs des cartes, des filtres, des boutons |
| `--field-line` | `#6B6B89` | Contour des champs (3:1 au moins) |
| `--focus` | `#E8D5A3` | Contour de focus |
| `--ok`, `--ok-text`, `--ok-bg` | `#60a5fa`, `#cfe5ff`, bleu à 12 % | État positif, « efficace », « normal » |
| `--warn`, `--warn-text`, `--warn-bg` | `#f2c14e`, `#ffe9b0`, ambre à 10 % | Alerte |
| `--crit`, `--crit-text`, `--crit-bg` | `#ff6b6b`, `#ffd0d0`, rouge à 12 % | État critique, erreur |
| `--red` | `#E63946` | Aplat rouge (épingle de carte) |
| `--neutral`, `--neutral-text` | `#9a9ab0`, `#d6d6e2` | État neutre, non communiqué |

Les anciens noms `--dark-card`, `--text-muted` et `--red-soft` renvoient vers `--card`, `--muted` et `--crit`.

Le bleu porte les états positifs, comme dans l’espace donneur, pour les personnes daltoniennes. Un texte ou un symbole accompagne toujours la couleur d’un état.

## Composants

Ces classes s’appliquent sur une page qui porte `class="bmb"`.

| Besoin | Balisage |
|---|---|
| Barre du haut et nom du site | `<nav><a class="brand" href="../">Bee<span style="color:#C8A960">My</span>Blood™</a> … </nav>`, premier enfant de `<body>` |
| En-tête de page | `<header class="tete"><h1>Titre</h1><p>Accroche</p></header>` |
| Colonne de contenu | `<main class="page">`, largeur réglée par `--col` (1040 px) |
| Surtitre doré | `<span class="maillon">` |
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

Les liens sont dorés. `a11y.css` souligne ceux qui sont placés dans un texte et impose le contour de focus.

## Menu du site

```html
<details class="bmb-menu">
  <summary>Menu</summary>
  <div class="bmb-menu-liens"><a href="../recits/" aria-current="page">Récits</a><a href="../collectes/">Collectes</a><a href="../reseau/">Réseau</a><a href="../referentiel/">Référentiel</a><a href="../projet/">Le projet</a></div>
</details>
```

Le bloc se place dans la barre, après le nom du site. Sur un écran large, les liens s’affichent à plat. Sous 1200 px, ils se rangent derrière le bouton « Menu », qui s’ouvre avec Entrée ou Espace et se ferme avec Échap (`a11y.js`). Le lien de la page courante porte `aria-current="page"` ; sur une sous-page, le lien de sa rubrique porte `aria-current="true"`. Un bouton d’action de la page (« Proposer un récit », « Soutenir le projet ») se place en dernier dans `.bmb-menu-liens` : il garde son style et suit le menu quand il se replie.

Le sélecteur de langue de `i18n/i18n.js` vient se ranger à droite du menu. « Le projet » et « Menu » sont traduits dans `outils-i18n/traductions-08-menu.js`. Une nouvelle rubrique s’ajoute au menu de chaque page qui le porte.

## Vérification des contrastes

```
node assets/outils/verifier-contraste.js
```

Le script lit les jetons de `bmb.css`, liste chaque couple texte et fond ou trait et fond, et s’arrête en erreur si un texte passe sous 4,5:1 ou un composant d’interface sous 3:1. Il contrôle aussi que `a11y.css` emploie les couleurs des jetons `--focus`, `--field-line` et `--muted`. Un nouveau jeton de couleur s’ajoute dans `bmb.css` puis dans les listes `TEXTE` ou `INTERFACE` du script, avec les fonds où il sert.

## Pages

| Pages | État |
|---|---|
| Récits, relecture des récits, collectes, référentiel, réseau | Composants et jetons communs ; le `<style>` de la page garde sa mise en page |
| Accueil, projet et ses trois sous-pages, demande d’accès, connexion, administration, maturité, Flux CTS, Flux donneurs | Jetons communs ; les règles de la page restent dans son `<style>` |
| Portail professionnel, espace receveur | Jetons communs pour les couleurs de même valeur ; le reste de la palette reste dans la page |
| Espace donneur | Feuille et palette propres, inchangées |

## Reste à migrer

- Accueil, projet, accès, administration : barre, boutons, cartes et champs gardent leurs règles propres. Leurs bordures dorées translucides (de 5 % à 55 % selon l’élément) restent écrites en clair.
- Texte secondaire : `--text-dim` (`#8b8b9e`) sur les pages d’origine, `--dim` (`#b4b4c4`) sur les pages récentes. Le choix d’une seule valeur reste à faire.
- Maturité, Flux CTS, Flux donneurs : noms de jetons `--slate-*` et `--amber-*`, reliés aux jetons communs ; gris `#26263a` et `#3a3a52`, violet `#c084fc` et teintes blanches translucides propres à ces pages. Le schéma des flux de Flux CTS garde ses couleurs de catégorie, dont un vert `#2ECC71`.
- Portail professionnel : bleus `#3b82f6` et `#2563eb`, rouge `#c0392b`, violets, et les couleurs écrites dans les attributs `style` et dans `cycle.js` et `jumeau.js`.
- Espace receveur : fonds `#0D0D14`, `#161622`, `#1C1C2E`, rouge `#DC2626`, bleu `#3b82f6`, orange `#f59e0b`, violet, turquoise et textes `#E8E6E3` et `#9A9AB0`.
- Vert restant, à passer au bleu dans un second temps : `#22c55e` et ses teintes dans le portail professionnel (une quarantaine d’emplois, avec `#34d399` et `#16a34a`), dans l’espace receveur (une vingtaine d’emplois), dans `cycle.js` et dans `jumeau.js`.
- `acces.js` et `lexique.js` : leurs styles restent écrits en clair, avec les valeurs des jetons. Ces scripts tournent aussi dans l’espace donneur, qui charge une autre feuille.
