# Accessibilité de l’espace donneur — rapport de décembre 2026

Le rapport `rapport-toutes-pages-2026-12.md` signalait en passant quatre défauts dans l’espace donneur (section 9, point 6), « à confirmer à la main ». Ce rapport les confirme, décrit leur correction, puis rend compte de l’audit des 18 pages de l’espace pour les mêmes familles de défauts : contraste, accès au clavier des éléments cliquables, maintien du focus dans les fenêtres et les menus, liens reconnaissables sans la couleur. Il accompagne la branche `accessibilite-espace-donneur`.

L’espace donneur a été reconstruit pour l’accessibilité par Oscar Sirgado Dias Novo (travail de Bachelor, HEG-Genève, 2026). Ses conventions sont reprises telles quelles : jetons de `donor/assets/styles.css`, palette orange, rouge, bleu et neutres, seuils de 4,5:1 pour le texte et de 3:1 pour les composants, vérification par `donor/tools/check-contrast.js`, état d’un choix porté par `aria-pressed` et une coche.

Audit et corrections réalisés avec l’aide d’une IA (Claude). Les mesures sont automatiques, complétées par une passe au clavier faite avec de vraies touches. La section 10 dit ce qu’une personne doit encore vérifier.

## 1. Périmètre et méthode

Pages auditées : `donor/index.html` et les 17 pages de `donor/pages/`. La page `profil.html` redirige vers `tableau-de-bord.html` ; elle est mesurée comme les autres et donne les mêmes chiffres.

Le site a été servi en local par PHP. Chaque page a été ouverte dans Microsoft Edge 158 piloté par puppeteer-core, puis analysée par axe-core 4.14.1 avec les règles WCAG 2.0 et 2.1 de niveaux A et AA et les bonnes pratiques d’axe-core. L’état « avant » est celui du commit `a59b6bf` de `main`, l’état « après » celui de cette branche. Les deux séries utilisent les mêmes scripts.

Les pages chargent le vrai `acces.js`, avec un faux client Supabase qui répond à sa place : une personne connectée, aucune requête vers la base réelle. Les envois de formulaire sont bloqués pendant l’audit.

Chaque page est mesurée deux fois : telle qu’elle s’ouvre, puis une fois tous ses accordéons dépliés. Quatre états principaux sont couverts :

- les données de la personne, avec un profil presque vide, en thème sombre ;
- le même état en thème clair ;
- le mode démonstration (`bmb-demo`), en thème sombre ;
- le mode démonstration en thème clair.

Trois états complémentaires s’y ajoutent : la visite sans connexion, et un profil d’essai rempli (six dons, groupe O+) dans les deux thèmes. Ce profil d’essai existe seulement dans le navigateur de l’audit ; rien n’en est écrit dans le dépôt.

32 états ouverts par une action sont mesurés dans les deux thèmes : étapes du tutoriel d’accueil et du tutoriel HémoRush, formulaire de profil, résultats du test d’éligibilité, menus ouverts, panneau BeeBot, partie d’HémoRush en cours, étapes du questionnaire, pages en largeur de téléphone (375 px).

axe-core ne mesure ni l’accès au clavier ni les textes posés sur un dégradé. Les contrôles complémentaires du rapport précédent sont repris :

- contraste calculé de chaque texte visible, fonds composés d’ancêtre en ancêtre, pire couleur d’un dégradé retenue ;
- éléments cliquables (`onclick` ou curseur main) qui ne reçoivent pas le focus ;
- parcours complet à la touche Tab, avec relevé du contour de focus et des arrêts sur un élément masqué ou recouvert.

Deux résultats du calcul de contraste sont écartés des totaux, avant comme après, parce que la capture d’écran montre qu’ils sont faux : les valeurs et les libellés du graphique « stock par groupe » de la page Flux, posés au-dessus et au-dessous des barres et non dessus, et les mois de la série de dons, posés sous les pastilles. Le mot « My » du logotype est compté à part (section 8).

Les scripts d’audit sont restés hors du dépôt.

## 2. Les quatre constats signalés

| Constat du rapport précédent | Confirmé | Ce qui a été mesuré | Cause |
|---|---|---|---|
| Six textes à 2,53:1 sur « Mon profil » | Oui | « 1 don », « 2 dons », « 3 dons », « 5 dons », « 8 dons », « 10 dons » à 2,52:1 en thème sombre. En thème clair, douze textes : ces six à 2,26:1 et les six noms de palier à 3,89:1. La page Défis affiche le même bloc et le même défaut. | Une opacité de 0,55 posée sur tout le palier à venir, texte compris (`mon-profil.js`). |
| Deux liens sans soulignement | Oui | Les trois liens de la carte « Mon premier don » (axe-core en signale deux). Une dizaine d’autres liens sont dans le même cas sur l’accueil, les actualités, le guide, l’éligibilité, le questionnaire et les collectes, ainsi que le lien du fil d’Ariane. | `a{text-decoration:none}` et une couleur à 1,75:1 du texte voisin. |
| Options du test d’éligibilité et bloc « Le savais-tu ? » hors d’atteinte du clavier | Oui | 60 tabulations depuis le haut de la page sans atteindre une option ; 60 tabulations sur « Mon profil » sans atteindre le bloc. | Des `div` porteurs d’un `onclick`, sans rôle ni `tabindex`. |
| Fenêtre d’accueil qui laisse la tabulation passer derrière elle | Oui | Le focus restait sur la page à l’ouverture ; 8 tabulations sur 8 s’arrêtaient sur la barre de navigation, masquée par la fenêtre. | Aucune gestion du focus dans `showOnboard()`. |

La passe au clavier a précisé le quatrième constat :

- Échap fermait bien la fenêtre ;
- fermée, la fenêtre restait dans la page à l’opacité zéro, et ses boutons « Passer » et « Suivant » recevaient encore le focus sans être visibles ;
- après la fermeture du formulaire de profil qui suit le tutoriel, le focus revenait sur ce bouton « Suivant » invisible ;
- le formulaire de profil laissait lui aussi la tabulation sortir (28 arrêts sur 40 hors du formulaire).

## 3. Ce que l’audit étendu a trouvé

### Accès au clavier

- Sur un écran étroit ou à fort zoom, le bouton « Plus » qui ouvre le menu de navigation était un `div` : la navigation entière était hors d’atteinte du clavier.
- HémoRush ne se jouait pas au clavier. Les patients, les poches, les réponses du quiz et les cartes de mode étaient des `div` cliquables.
- Même défaut pour les catégories de critères d’aptitude, les cellules de l’explorateur de compatibilité, les points du carrousel d’actualités, les animations de la page Vidéos, les univers de la page VR, le cercle de respiration, les deux choix de thème, le bouton de plein écran, le recentrage de la carte, les raccourcis de question de BeeBot et sa croix de fermeture, « Tout marquer comme lu ». En mode démonstration s’y ajoutent les interrupteurs, les cartes de collecte, les filtres d’escouade, les cartes à retourner et les actions du fil communautaire.
- Le contenu des accordéons repliés recevait le focus sans être visible : 15 arrêts invisibles sur l’accueil, où les cartes « Actualités » et « Stocks » s’ouvrent repliées.
- Les diapositives hors champ du carrousel d’actualités recevaient aussi le focus, de même que la croix de l’alerte de stock sur les pages où cette alerte reste masquée.
- Les boutons « Continuer » du questionnaire paraissaient désactivés tant que la case n’était pas cochée, mais Entrée les activait quand même.
- Les accordéons n’annonçaient pas leur état déplié ou replié.

### Fenêtres et menus

- Le tutoriel HémoRush avait le défaut de la fenêtre d’accueil, et Échap ne le fermait pas.
- Le menu « ⋯ Plus » s’ouvrait sans recevoir le focus, n’annonçait pas son état et restait ouvert après Échap.
- Le panneau des notifications était placé dans la cloche, qui a un rôle de bouton : axe-core le signale dès qu’il est ouvert (`nested-interactive`, `label-content-name-mismatch`). Échap ne le fermait pas.
- Le menu mobile ouvert laissait la tabulation passer dans la page qu’il recouvre.

### Contraste

- Thème clair : le texte des boutons dorés (`.btn-gold`) et des initiales du profil tombait à 3,28:1 sur la fin de leur dégradé. Le bouton « ▶ JOUER » et les boutons « Détails sur hug.ch ↗ » étaient à 3,23:1.
- Thème clair : la tuile « Mode sombre » des paramètres affichait un texte sombre sur fond bleu nuit (1,09:1). En mode démonstration, la carte de donneur, le récapitulatif « Wrapped » et le message vidéo avaient le même défaut, jusqu’à 1,01:1.
- Les pastilles (`.badge-blue`, `.badge-purple`, `.badge-green`, `.badge-red`, `.badge-gold`) posent un texte de couleur sur une teinte à 12 % de cette couleur. Sur la surface la plus claire, le bleu tombait à 3,96:1 en thème sombre et à 4,09:1 en thème clair.
- Le texte discret (`--text-muted`) posé sur un encart teinté tombait entre 3,6:1 et 4,45:1 : compteur des tutoriels, sous-titre de BeeBot, une quinzaine de textes du mode démonstration.
- Blocs estompés par une opacité : badges à débloquer (1,78:1), étapes et modules verrouillés (2,67:1).
- Thème clair : libellés du bandeau de score d’HémoRush (3,44:1), « Plasma » en jaune sur blanc dans la FAQ (1,60:1).

### Autres règles d’axe-core

- Liste « Sujet » de la page Contact et curseur du rayon de recherche sans nom.
- Deux zones défilantes de la page Flux sans accès au clavier, ainsi que la rangée de paliers de « Mon profil » sur téléphone.
- Titre de niveau 3 sans niveau 2 sur la page VR et dans le résultat du test d’éligibilité.
- Trois éléments hors repère sur chaque page : le fil d’Ariane, la note des liens externes, le bouton de retour en haut.

## 4. Violations avant et après

« WCAG » compte les éléments en défaut pour les règles rattachées à un critère WCAG. Les chiffres sont donnés avant → après ; un zéro seul signifie zéro avant et après.

En résumé, sur les quatre états principaux et les 18 pages :

| Mesure | Avant | Après |
|---|---|---|
| Éléments en défaut pour une règle WCAG, pages telles qu’elles s’ouvrent | 100 | 0 |
| Éléments en défaut pour une règle WCAG, tous les accordéons dépliés | 216 | 0 |
| Éléments en défaut pour une bonne pratique d’axe-core | 216 | 0 |
| Textes sous le seuil de contraste (calcul), tous les accordéons dépliés | 534 | 0 |
| Éléments cliquables hors d’atteinte du clavier, tous les accordéons dépliés | 440 | 18 |
| Arrêts de tabulation sur un élément masqué ou recouvert (données de la personne, sombre) | 34 | 14 |

Ces chiffres laissent de côté le logotype et les faux positifs décrits en section 1. Les états complémentaires passent de 69 à 0 élément en défaut pour une règle WCAG, et les états ouverts par une action de 25 à 0 en thème sombre et de 36 à 0 en thème clair.

### 4.1 Règles WCAG 2.0 et 2.1, niveaux A et AA (axe-core), éléments en défaut avant → après

#### Page telle qu’elle s’ouvre

| Page | Données de la personne, sombre | Données de la personne, clair | Démonstration, sombre | Démonstration, clair | Total |
|---|---|---|---|---|---|
| Accueil `index.html` | 0 | 0 | 0 | 0 | 0 |
| Mon profil `tableau-de-bord.html` | **8** → 0 | **12** → 0 | 0 | 0 | **20** → 0 |
| Profil `profil.html` (redirige vers Mon profil) | **8** → 0 | **12** → 0 | 0 | 0 | **20** → 0 |
| Impact `impact.html` | 0 | 0 | 0 | 0 | 0 |
| Défis `defis.html` | **6** → 0 | **12** → 0 | 0 | 0 | **18** → 0 |
| Flux `flux.html` | 0 | 0 | **2** → 0 | **3** → 0 | **5** → 0 |
| Actualités `actualites.html` | **2** → 0 | **3** → 0 | **2** → 0 | **3** → 0 | **10** → 0 |
| Éligibilité `eligibilite.html` | 0 | 0 | 0 | 0 | 0 |
| Questionnaire `questionnaire.html` | 0 | 0 | 0 | 0 | 0 |
| HémoRush `hemorush.html` | 0 | **1** → 0 | 0 | 0 | **1** → 0 |
| Collectes `centres.html` | **1** → 0 | **1** → 0 | **1** → 0 | **1** → 0 | **4** → 0 |
| Guide `guide.html` | 0 | 0 | 0 | 0 | 0 |
| Vidéos `videos.html` | 0 | 0 | 0 | 0 | 0 |
| VR `vr.html` | 0 | 0 | 0 | 0 | 0 |
| BeeBot `beebot.html` | 0 | 0 | 0 | 0 | 0 |
| FAQ `faq.html` | 0 | **1** → 0 | 0 | **1** → 0 | **2** → 0 |
| Contact `contact.html` | **1** → 0 | **1** → 0 | **1** → 0 | **1** → 0 | **4** → 0 |
| Paramètres `parametres.html` | **1** → 0 | **2** → 0 | **5** → 0 | **8** → 0 | **16** → 0 |
| **Total** | **27 → 0** | **45 → 0** | **11 → 0** | **17 → 0** | **100 → 0** |

#### Tous les accordéons dépliés

Même page, après ouverture de tout ce qui est replié. Une page sans accordéon reprend le chiffre du tableau précédent.

| Page | Données de la personne, sombre | Données de la personne, clair | Démonstration, sombre | Démonstration, clair | Total |
|---|---|---|---|---|---|
| Accueil `index.html` | **1** → 0 | **1** → 0 | **1** → 0 | **1** → 0 | **4** → 0 |
| Mon profil `tableau-de-bord.html` | **8** → 0 | **12** → 0 | **10** → 0 | **15** → 0 | **45** → 0 |
| Profil `profil.html` (redirige vers Mon profil) | **8** → 0 | **12** → 0 | **10** → 0 | **15** → 0 | **45** → 0 |
| Impact `impact.html` | 0 | 0 | **3** → 0 | **3** → 0 | **6** → 0 |
| Défis `defis.html` | **6** → 0 | **12** → 0 | **10** → 0 | **9** → 0 | **37** → 0 |
| Flux `flux.html` | 0 | 0 | **3** → 0 | **9** → 0 | **12** → 0 |
| Actualités `actualites.html` | **2** → 0 | **3** → 0 | **2** → 0 | **3** → 0 | **10** → 0 |
| Éligibilité `eligibilite.html` | **1** → 0 | **1** → 0 | **1** → 0 | **1** → 0 | **4** → 0 |
| Questionnaire `questionnaire.html` | **1** → 0 | **1** → 0 | **1** → 0 | **1** → 0 | **4** → 0 |
| HémoRush `hemorush.html` | 0 | **1** → 0 | 0 | 0 | **1** → 0 |
| Collectes `centres.html` | **1** → 0 | **1** → 0 | **2** → 0 | **2** → 0 | **6** → 0 |
| Guide `guide.html` | **4** → 0 | **3** → 0 | **4** → 0 | **3** → 0 | **14** → 0 |
| Vidéos `videos.html` | 0 | **1** → 0 | 0 | **1** → 0 | **2** → 0 |
| VR `vr.html` | 0 | 0 | **2** → 0 | **2** → 0 | **4** → 0 |
| BeeBot `beebot.html` | 0 | 0 | 0 | 0 | 0 |
| FAQ `faq.html` | 0 | **1** → 0 | 0 | **1** → 0 | **2** → 0 |
| Contact `contact.html` | **1** → 0 | **1** → 0 | **1** → 0 | **1** → 0 | **4** → 0 |
| Paramètres `parametres.html` | **1** → 0 | **2** → 0 | **5** → 0 | **8** → 0 | **16** → 0 |
| **Total** | **34 → 0** | **52 → 0** | **55 → 0** | **75 → 0** | **216 → 0** |

#### États complémentaires, tous les accordéons dépliés

| Page | Visite sans connexion, sombre | Profil d’essai rempli, sombre | Profil d’essai rempli, clair | Total |
|---|---|---|---|---|
| Accueil `index.html` | **1** → 0 | **1** → 0 | **1** → 0 | **3** → 0 |
| Mon profil `tableau-de-bord.html` | **2** → 0 | **3** → 0 | **6** → 0 | **11** → 0 |
| Profil `profil.html` (redirige vers Mon profil) | **2** → 0 | **3** → 0 | **6** → 0 | **11** → 0 |
| Impact `impact.html` | 0 | 0 | 0 | 0 |
| Défis `defis.html` | 0 | **3** → 0 | **6** → 0 | **9** → 0 |
| Flux `flux.html` | 0 | 0 | 0 | 0 |
| Actualités `actualites.html` | **2** → 0 | **2** → 0 | **3** → 0 | **7** → 0 |
| Éligibilité `eligibilite.html` | **1** → 0 | **1** → 0 | **1** → 0 | **3** → 0 |
| Questionnaire `questionnaire.html` | **1** → 0 | **1** → 0 | **1** → 0 | **3** → 0 |
| HémoRush `hemorush.html` | 0 | 0 | 0 | 0 |
| Collectes `centres.html` | **1** → 0 | **1** → 0 | **1** → 0 | **3** → 0 |
| Guide `guide.html` | **4** → 0 | **4** → 0 | **3** → 0 | **11** → 0 |
| Vidéos `videos.html` | 0 | 0 | **1** → 0 | **1** → 0 |
| VR `vr.html` | 0 | 0 | 0 | 0 |
| BeeBot `beebot.html` | 0 | 0 | 0 | 0 |
| FAQ `faq.html` | 0 | 0 | **1** → 0 | **1** → 0 |
| Contact `contact.html` | **1** → 0 | **1** → 0 | **1** → 0 | **3** → 0 |
| Paramètres `parametres.html` | 0 | **1** → 0 | **2** → 0 | **3** → 0 |
| **Total** | **15 → 0** | **21 → 0** | **33 → 0** | **69 → 0** |

### 4.2 Bonnes pratiques d’axe-core (repères, ordre des titres), éléments en défaut avant → après

#### Page telle qu’elle s’ouvre

| Page | Données de la personne, sombre | Données de la personne, clair | Démonstration, sombre | Démonstration, clair | Total |
|---|---|---|---|---|---|
| Accueil `index.html` | **2** → 0 | **2** → 0 | **2** → 0 | **2** → 0 | **8** → 0 |
| Mon profil `tableau-de-bord.html` | **3** → 0 | **3** → 0 | **3** → 0 | **3** → 0 | **12** → 0 |
| Profil `profil.html` (redirige vers Mon profil) | **3** → 0 | **3** → 0 | **3** → 0 | **3** → 0 | **12** → 0 |
| Impact `impact.html` | **3** → 0 | **3** → 0 | **3** → 0 | **3** → 0 | **12** → 0 |
| Défis `defis.html` | **3** → 0 | **3** → 0 | **3** → 0 | **3** → 0 | **12** → 0 |
| Flux `flux.html` | **3** → 0 | **3** → 0 | **3** → 0 | **3** → 0 | **12** → 0 |
| Actualités `actualites.html` | **3** → 0 | **3** → 0 | **3** → 0 | **3** → 0 | **12** → 0 |
| Éligibilité `eligibilite.html` | **3** → 0 | **3** → 0 | **3** → 0 | **3** → 0 | **12** → 0 |
| Questionnaire `questionnaire.html` | **3** → 0 | **3** → 0 | **3** → 0 | **3** → 0 | **12** → 0 |
| HémoRush `hemorush.html` | **3** → 0 | **3** → 0 | **3** → 0 | **3** → 0 | **12** → 0 |
| Collectes `centres.html` | **3** → 0 | **3** → 0 | **3** → 0 | **3** → 0 | **12** → 0 |
| Guide `guide.html` | **3** → 0 | **3** → 0 | **3** → 0 | **3** → 0 | **12** → 0 |
| Vidéos `videos.html` | **3** → 0 | **3** → 0 | **3** → 0 | **3** → 0 | **12** → 0 |
| VR `vr.html` | **4** → 0 | **4** → 0 | **4** → 0 | **4** → 0 | **16** → 0 |
| BeeBot `beebot.html` | **3** → 0 | **3** → 0 | **3** → 0 | **3** → 0 | **12** → 0 |
| FAQ `faq.html` | **3** → 0 | **3** → 0 | **3** → 0 | **3** → 0 | **12** → 0 |
| Contact `contact.html` | **3** → 0 | **3** → 0 | **3** → 0 | **3** → 0 | **12** → 0 |
| Paramètres `parametres.html` | **3** → 0 | **3** → 0 | **3** → 0 | **3** → 0 | **12** → 0 |
| **Total** | **54 → 0** | **54 → 0** | **54 → 0** | **54 → 0** | **216 → 0** |

### 4.3 Contrôles complémentaires, tous les accordéons dépliés, avant → après

#### Textes sous le seuil de contraste (calcul), hors logotype

| Page | Données de la personne, sombre | Données de la personne, clair | Démonstration, sombre | Démonstration, clair | Total |
|---|---|---|---|---|---|
| Accueil `index.html` | 0 | **1** → 0 | 0 | **2** → 0 | **3** → 0 |
| Mon profil `tableau-de-bord.html` | **6** → 0 | **13** → 0 | **29** → 0 | **117** → 0 | **165** → 0 |
| Profil `profil.html` (redirige vers Mon profil) | **6** → 0 | **13** → 0 | **29** → 0 | **117** → 0 | **165** → 0 |
| Impact `impact.html` | 0 | **1** → 0 | **3** → 0 | **5** → 0 | **9** → 0 |
| Défis `defis.html` | **6** → 0 | **12** → 0 | **16** → 0 | **19** → 0 | **53** → 0 |
| Flux `flux.html` | 0 | 0 | **4** → 0 | **9** → 0 | **13** → 0 |
| Actualités `actualites.html` | 0 | **1** → 0 | 0 | **2** → 0 | **3** → 0 |
| Éligibilité `eligibilite.html` | 0 | **2** → 0 | 0 | **3** → 0 | **5** → 0 |
| Questionnaire `questionnaire.html` | **1** → 0 | **1** → 0 | **1** → 0 | **2** → 0 | **5** → 0 |
| HémoRush `hemorush.html` | **1** → 0 | **3** → 0 | **1** → 0 | **3** → 0 | **8** → 0 |
| Collectes `centres.html` | **4** → 0 | **4** → 0 | **4** → 0 | **6** → 0 | **18** → 0 |
| Guide `guide.html` | **4** → 0 | **6** → 0 | **4** → 0 | **7** → 0 | **21** → 0 |
| Vidéos `videos.html` | 0 | **1** → 0 | 0 | **2** → 0 | **3** → 0 |
| VR `vr.html` | **3** → 0 | **2** → 0 | **11** → 0 | **19** → 0 | **35** → 0 |
| BeeBot `beebot.html` | 0 | 0 | 0 | **1** → 0 | **1** → 0 |
| FAQ `faq.html` | 0 | **2** → 0 | 0 | **3** → 0 | **5** → 0 |
| Contact `contact.html` | 0 | **1** → 0 | 0 | **2** → 0 | **3** → 0 |
| Paramètres `parametres.html` | **1** → 0 | **3** → 0 | **5** → 0 | **10** → 0 | **19** → 0 |
| **Total** | **32 → 0** | **66 → 0** | **107 → 0** | **329 → 0** | **534 → 0** |

#### Éléments cliquables hors d’atteinte du clavier

| Page | Données de la personne, sombre | Données de la personne, clair | Démonstration, sombre | Démonstration, clair | Total |
|---|---|---|---|---|---|
| Accueil `index.html` | **6** → 0 | **6** → 0 | **6** → 0 | **6** → 0 | **24** → 0 |
| Mon profil `tableau-de-bord.html` | **9** → 0 | **9** → 0 | **19** → 0 | **19** → 0 | **56** → 0 |
| Profil `profil.html` (redirige vers Mon profil) | **9** → 0 | **9** → 0 | **19** → 0 | **19** → 0 | **56** → 0 |
| Impact `impact.html` | 0 | 0 | **33** → 0 | **33** → 0 | **66** → 0 |
| Défis `defis.html` | 0 | 0 | **17** → 9 | **17** → 9 | **34** → 18 |
| Flux `flux.html` | 0 | 0 | **10** → 0 | **10** → 0 | **20** → 0 |
| Actualités `actualites.html` | 0 | 0 | 0 | 0 | 0 |
| Éligibilité `eligibilite.html` | **14** → 0 | **14** → 0 | **14** → 0 | **14** → 0 | **56** → 0 |
| Questionnaire `questionnaire.html` | 0 | 0 | 0 | 0 | 0 |
| HémoRush `hemorush.html` | **6** → 0 | **6** → 0 | **6** → 0 | **6** → 0 | **24** → 0 |
| Collectes `centres.html` | **2** → 0 | **2** → 0 | **8** → 0 | **8** → 0 | **20** → 0 |
| Guide `guide.html` | 0 | 0 | 0 | 0 | 0 |
| Vidéos `videos.html` | **8** → 0 | **8** → 0 | **10** → 0 | **10** → 0 | **36** → 0 |
| VR `vr.html` | **5** → 0 | **5** → 0 | **5** → 0 | **5** → 0 | **20** → 0 |
| BeeBot `beebot.html` | 0 | 0 | 0 | 0 | 0 |
| FAQ `faq.html` | 0 | 0 | 0 | 0 | 0 |
| Contact `contact.html` | 0 | 0 | 0 | 0 | 0 |
| Paramètres `parametres.html` | **2** → 0 | **2** → 0 | **12** → 0 | **12** → 0 | **28** → 0 |
| **Total** | **61 → 0** | **61 → 0** | **159 → 9** | **159 → 9** | **440 → 18** |

#### États complémentaires : textes sous le seuil (calcul), hors logotype

| Page | Visite sans connexion, sombre | Profil d’essai rempli, sombre | Profil d’essai rempli, clair | Total |
|---|---|---|---|---|
| Accueil `index.html` | 0 | 0 | **2** → 0 | **2** → 0 |
| Mon profil `tableau-de-bord.html` | 0 | **3** → 0 | **8** → 0 | **11** → 0 |
| Profil `profil.html` (redirige vers Mon profil) | 0 | **3** → 0 | **8** → 0 | **11** → 0 |
| Impact `impact.html` | 0 | 0 | **1** → 0 | **1** → 0 |
| Défis `defis.html` | 0 | **3** → 0 | **7** → 0 | **10** → 0 |
| Flux `flux.html` | 0 | 0 | **1** → 0 | **1** → 0 |
| Actualités `actualites.html` | 0 | 0 | **2** → 0 | **2** → 0 |
| Éligibilité `eligibilite.html` | 0 | 0 | **3** → 0 | **3** → 0 |
| Questionnaire `questionnaire.html` | **1** → 0 | **1** → 0 | **2** → 0 | **4** → 0 |
| HémoRush `hemorush.html` | **1** → 0 | **1** → 0 | **3** → 0 | **5** → 0 |
| Collectes `centres.html` | **4** → 0 | **4** → 0 | **5** → 0 | **13** → 0 |
| Guide `guide.html` | **4** → 0 | **4** → 0 | **7** → 0 | **15** → 0 |
| Vidéos `videos.html` | 0 | 0 | **2** → 0 | **2** → 0 |
| VR `vr.html` | 0 | **3** → 0 | **3** → 0 | **6** → 0 |
| BeeBot `beebot.html` | 0 | 0 | **1** → 0 | **1** → 0 |
| FAQ `faq.html` | 0 | 0 | **3** → 0 | **3** → 0 |
| Contact `contact.html` | 0 | 0 | **2** → 0 | **2** → 0 |
| Paramètres `parametres.html` | 0 | **1** → 0 | **4** → 0 | **5** → 0 |
| **Total** | **10 → 0** | **23 → 0** | **64 → 0** | **97 → 0** |

#### États complémentaires : cliquables hors d’atteinte du clavier

| Page | Visite sans connexion, sombre | Profil d’essai rempli, sombre | Profil d’essai rempli, clair | Total |
|---|---|---|---|---|
| Accueil `index.html` | **6** → 0 | **6** → 0 | **6** → 0 | **18** → 0 |
| Mon profil `tableau-de-bord.html` | 0 | **9** → 0 | **9** → 0 | **18** → 0 |
| Profil `profil.html` (redirige vers Mon profil) | 0 | **9** → 0 | **9** → 0 | **18** → 0 |
| Impact `impact.html` | 0 | 0 | 0 | 0 |
| Défis `defis.html` | 0 | 0 | 0 | 0 |
| Flux `flux.html` | 0 | 0 | 0 | 0 |
| Actualités `actualites.html` | 0 | 0 | 0 | 0 |
| Éligibilité `eligibilite.html` | **14** → 0 | **14** → 0 | **14** → 0 | **42** → 0 |
| Questionnaire `questionnaire.html` | 0 | 0 | 0 | 0 |
| HémoRush `hemorush.html` | **6** → 0 | **6** → 0 | **6** → 0 | **18** → 0 |
| Collectes `centres.html` | **2** → 0 | **2** → 0 | **2** → 0 | **6** → 0 |
| Guide `guide.html` | 0 | 0 | 0 | 0 |
| Vidéos `videos.html` | **8** → 0 | **8** → 0 | **8** → 0 | **24** → 0 |
| VR `vr.html` | 0 | **5** → 0 | **5** → 0 | **10** → 0 |
| BeeBot `beebot.html` | 0 | 0 | 0 | 0 |
| FAQ `faq.html` | 0 | 0 | 0 | 0 |
| Contact `contact.html` | 0 | 0 | 0 | 0 |
| Paramètres `parametres.html` | 0 | **2** → 0 | **2** → 0 | **4** → 0 |
| **Total** | **36 → 0** | **61 → 0** | **61 → 0** | **158 → 0** |

### 4.4 Par règle d’axe-core, sur les quatre états principaux, tous les accordéons dépliés

| Règle | Avant | Après |
|---|---|---|
| color-contrast | 171 | 5 |
| heading-order (bonne pratique) | 4 | 0 |
| label | 4 | 0 |
| link-in-text-block | 38 | 0 |
| region (bonne pratique) | 212 | 0 |
| scrollable-region-focusable | 4 | 0 |
| select-name | 4 | 0 |

Les cinq éléments restants de `color-contrast` sont le mot « My » du logotype (section 8).

### 4.5 Parcours complet à la touche Tab (données de la personne, thème sombre)

| Page | Arrêts avant → après | Arrêts sur un élément masqué ou recouvert avant → après | Arrêts sans contour de focus avant → après |
|---|---|---|---|
| Accueil `index.html` | 45 → 30 | **3** → 0 | 0 |
| Mon profil `tableau-de-bord.html` | 47 → 48 | **1** → 0 | 0 |
| Profil `profil.html` (redirige vers Mon profil) | 47 → 48 | **1** → 0 | 0 |
| Impact `impact.html` | 28 → 27 | **1** → 0 | 0 |
| Défis `defis.html` | 28 → 28 | **1** → 0 | 0 |
| Flux `flux.html` | 35 → 34 | **1** → 0 | 0 |
| Actualités `actualites.html` | 46 → 43 | **1** → 0 | 0 |
| Éligibilité `eligibilite.html` | 30 → 31 | **2** → 0 | 0 |
| Questionnaire `questionnaire.html` | 36 → 34 | **1** → 0 | 0 |
| HémoRush `hemorush.html` | 29 → 34 | **1** → 0 | 0 |
| Collectes `centres.html` | 68 → 69 | **15** → 14 | 0 |
| Guide `guide.html` | 38 → 34 | **1** → 0 | 0 |
| Vidéos `videos.html` | 15 → 15 | 0 | 0 |
| VR `vr.html` | 29 → 28 | **1** → 0 | 0 |
| BeeBot `beebot.html` | 34 → 33 | **1** → 0 | 0 |
| FAQ `faq.html` | 55 → 54 | **1** → 0 | 0 |
| Contact `contact.html` | 54 → 53 | **1** → 0 | 0 |
| Paramètres `parametres.html` | 29 → 30 | **1** → 0 | 0 |
| **Total** | | **34 → 14** | |

### 4.6 États ouverts par une action, avant → après

| État | WCAG, sombre | WCAG hors logotype, clair | Bonnes pratiques, sombre | Contraste (calcul, hors logotype), sombre | Contraste, clair | Cliquables hors clavier, sombre |
|---|---|---|---|---|---|---|
| Tutoriel d’accueil, étape 1 | 0 | 0 | **2** → 0 | **1** → 0 | **1** → 0 | 0 |
| Tutoriel d’accueil, étape 10 | 0 | 0 | **2** → 0 | **1** → 0 | **1** → 0 | 0 |
| Tutoriel d’accueil, étape 2 | 0 | 0 | **2** → 0 | **1** → 0 | **1** → 0 | 0 |
| Tutoriel d’accueil, étape 4 | 0 | 0 | **2** → 0 | **1** → 0 | **1** → 0 | 0 |
| Tutoriel d’accueil, étape 6 | 0 | 0 | **2** → 0 | **1** → 0 | **1** → 0 | 0 |
| Tutoriel d’accueil, étape 8 | 0 | 0 | **2** → 0 | **1** → 0 | **1** → 0 | 0 |
| Panneau BeeBot ouvert | 0 | 0 | **6** → 0 | **1** → 0 | 0 | **5** → 0 |
| Collectes, région Vaud | **2** → 0 | **2** → 0 | **3** → 0 | **13** → 0 | **13** → 0 | **2** → 0 |
| Éligibilité, résultat « à vérifier » | 0 | 0 | **4** → 0 | 0 | **3** → 0 | 0 |
| Éligibilité, critères dépliés | **1** → 0 | **1** → 0 | **3** → 0 | 0 | **2** → 0 | **14** → 0 |
| Éligibilité, question 3 | 0 | 0 | **3** → 0 | 0 | **2** → 0 | **2** → 0 |
| Éligibilité, résultat favorable | 0 | 0 | **4** → 0 | 0 | **4** → 0 | 0 |
| HémoRush, écran de départ | 0 | 0 | **3** → 0 | **1** → 0 | **2** → 0 | **6** → 0 |
| HémoRush, partie en cours | 0 | 0 | **3** → 0 | 0 | **7** → 0 | **7** → 0 |
| Tutoriel HémoRush, étape 1 | 0 | **1** → 0 | **3** → 0 | **2** → 0 | **4** → 0 | **6** → 0 |
| Tutoriel HémoRush, étape 2 | 0 | **1** → 0 | **3** → 0 | **2** → 0 | **3** → 0 | **6** → 0 |
| Tutoriel HémoRush, étape 3 | 0 | **1** → 0 | **3** → 0 | **2** → 0 | **3** → 0 | **6** → 0 |
| Tutoriel HémoRush, étape 4 | 0 | **1** → 0 | **3** → 0 | **2** → 0 | **3** → 0 | **6** → 0 |
| Tutoriel HémoRush, étape 5 | 0 | **1** → 0 | **3** → 0 | **2** → 0 | **3** → 0 | **6** → 0 |
| Menu « Mon espace » ouvert | 0 | 0 | **3** → 0 | 0 | 0 | 0 |
| Menu « Plus » ouvert (900 px) | 0 | 0 | **3** → 0 | 0 | 0 | 0 |
| Accueil, 375 px | 0 | 0 | **2** → 0 | 0 | 0 | **1** → 0 |
| Éligibilité, 375 px | 0 | 0 | **2** → 0 | 0 | **2** → 0 | **5** → 0 |
| Menu mobile ouvert, 375 px | 0 | 0 | **3** → 0 | 0 | 0 | **1** → 0 |
| Mon profil en démonstration, 375 px | 0 | 0 | **2** → 0 | **1** → 0 | **7** → 0 | **3** → 0 |
| Mon profil, 375 px | **7** → 0 | **9** → 0 | **2** → 0 | **6** → 0 | **13** → 0 | **2** → 0 |
| Notifications ouvertes, démonstration | **2** → 0 | **2** → 0 | **2** → 0 | 0 | **1** → 0 | 0 |
| Notifications ouvertes | **2** → 0 | **2** → 0 | **2** → 0 | 0 | 0 | 0 |
| Formulaire de profil ouvert | **10** → 0 | **14** → 0 | **3** → 0 | **6** → 0 | **13** → 0 | **1** → 0 |
| Questionnaire, étape du consentement | 0 | 0 | **3** → 0 | **1** → 0 | **1** → 0 | 0 |
| Questionnaire, questions | **1** → 0 | **1** → 0 | **3** → 0 | 0 | 0 | 0 |
| Partage des stocks ouvert | 0 | 0 | **2** → 0 | 0 | 0 | 0 |
| **Total** | **25 → 0** | **36 → 0** | **88 → 0** | **45 → 0** | **92 → 0** | **79 → 0** |

## 5. Corrections apportées

### Couche commune (`donor/assets/app.js`)

- La convention de la cloche des notifications (rôle de bouton, `tabindex="0"`, Entrée et Espace) est étendue à tout élément porteur d’un `onclick`, y compris ceux qui arrivent après le chargement. Les patients, les poches et les réponses d’HémoRush, dont le clic est posé par script, la reçoivent aussi.
- L’état est exposé à partir de la classe que chaque page modifie déjà : `aria-pressed` pour un choix, `aria-expanded` pour un accordéon ou un menu, `aria-checked` et le rôle `switch` pour un interrupteur, `aria-disabled` pour un mode verrouillé.
- Les commandes sans texte reçoivent un nom : « Plein écran », « Recentrer la carte », « Fermer », « Actualité 1 », « Message 1 », et pour un interrupteur le libellé de sa ligne.
- Un bloc cliquable qui contient d’autres commandes garde son clic ; la touche est portée par son en-tête (catégories de critères, animations de la page Vidéos).
- Tutoriel d’accueil, tutoriel HémoRush, formulaire de profil et menu mobile : le reste de la page devient inerte, le focus entre dans la fenêtre, y tourne, et revient à l’élément d’origine à la fermeture. Échap ferme le tutoriel HémoRush et le menu mobile. Une fenêtre fermée sort de l’affichage. Chaque étape d’un tutoriel est annoncée aux lecteurs d’écran.
- Menus « Plus », « Mon espace », « Découvrir », notifications et BeeBot : ouvert au clavier, le menu reçoit le focus ; Échap le ferme et rend le focus à son bouton ; il se referme quand la tabulation en sort. Le panneau des notifications est sorti de la cloche.
- Les liens entourés de texte sont repérés et soulignés. Les liens isolés, comme les titres d’une liste, gardent leur apparence.
- Le carrousel d’actualités ne laisse le focus qu’à la diapositive affichée.
- L’alerte de stock reçoit son texte au moment où elle s’affiche, pour être annoncée à ce moment-là.
- Le fil d’Ariane devient un repère de navigation, comme les menus posés hors de l’en-tête ; le panneau BeeBot devient un repère complémentaire. La note des liens externes est masquée et continue de décrire les liens.

### Feuille de style (`donor/assets/styles.css`)

- Soulignement des liens placés dans un texte.
- Contenu d’un accordéon replié, d’une catégorie de critères repliée et de l’alerte masquée retiré de l’ordre de tabulation (`visibility`), après l’animation de fermeture.
- Jetons ajustés (section 6), pastilles bleues alignées sur la variante `--green-soft` comme les pastilles vertes et rouges.
- Blocs à fond bleu nuit ou noir : en thème clair, ils gardent les jetons du thème sombre.
- Badges à débloquer : seul le pictogramme est estompé, et un cadenas reprend la convention des modes verrouillés d’HémoRush.
- Libellé des jauges de stock sur une pastille au fond de carte.

### Pages et modules

- `eligibilite.html` : les options sont de vrais boutons avec `aria-pressed` ; après une réponse, le focus va sur la question suivante, puis sur le résultat ; le résultat porte un titre de niveau 2.
- `tableau-de-bord.html` : « Le savais-tu ? » se commande par un vrai bouton dont la zone cliquable couvre tout le bloc ; le fait affiché est annoncé.
- `mon-profil.js` : paliers à venir sans opacité sur le texte ; rangée de paliers atteignable au clavier quand elle défile.
- `questionnaire.html` : boutons « Continuer » réellement désactivés tant que la condition manque.
- `contact.html` : libellés rattachés à leur champ. `centres.html` : curseur du rayon nommé, repères de la carte nommés d’après leur centre.
- `flux.html` : zones défilantes atteignables ; chiffres du graphique horaire en jetons de texte.
- `vr.html`, `guide.html`, `hemorush.html`, `parametres.html`, `defis.html`, `impact.html` : couleurs de texte reprises dans les jetons existants, opacités remplacées (section 6).

Les textes visibles sont inchangés. Les ajouts sont des noms lus par les lecteurs d’écran : « Plein écran », « Recentrer la carte », « Fermer », « Actualité n », « Message n », « Fil d’Ariane », « Paliers du parcours », « Activité live », « Derniers donneurs », « Rayon de recherche, en kilomètres », le nom des repères (« Plus », « Mon espace », « Découvrir », « Menu », « BeeBot™ »), le nom du centre sur chaque repère de la carte, et l’annonce de l’étape en cours dans les tutoriels.

La version des fichiers partagés (`styles.css`, `app.js`, `mon-profil.js`) passe de `0.7.0d` à `0.7.0e` sur les 17 pages qui les chargent.

## 6. Jetons et couleurs modifiés

### Jetons

Chaque jeton est déplacé du plus petit pas qui atteint le seuil, vers le blanc en thème sombre, vers le noir en thème clair. Les couples mesurés sont ajoutés à `donor/tools/check-contrast.js`, qui passe dans les deux thèmes.

| Thème | Jeton | Avant | Après | Couple qui fixait le seuil | Contraste avant | Contraste après |
|---|---|---|---|---|---|---|
| Sombre | `--green-soft`, `--teal` | `#369CE2` | `#42A2E4` | Texte de pastille sur teinte bleue à 12 % posée sur `--dark-surface` (`#253540`) | 4,21 | 4,52 |
| Sombre | `--red-soft` | `#E56A63` | `#E66E67` | Texte de pastille sur teinte rouge à 12 % posée sur `--dark-surface` (`#392827`) | 4,38 | 4,51 |
| Clair | `--gold`, `--orange` | `#965E0A` | `#925B0A` | Texte de pastille sur teinte orange à 12 % posée sur `--dark-surface` (`#EFE5D4`) | 4,31 | 4,52 |
| Clair | `--blue`, `--green`, `--green-soft`, `--purple`, `--teal` | `#0B6EB3` | `#0A67A8` | Texte de pastille sur teinte bleue à 12 % posée sur `--dark-surface` (`#D4E2EA`) | 4,09 | 4,51 |
| Clair | `--gold-glow` | `#B87A12` | `#99650F` | Texte du bouton doré (`--dark`, `#F5F4F2`) sur la fin de son dégradé | 3,28 | 4,52 |
| Clair | `--stock-yellow` | `#F7C167` (valeur du thème sombre) | `#925B0A` | Texte « Plasma » sur fond de carte blanc | 1,64 | 5,64 |

Sur les trois surfaces nues, ces jetons restent au-dessus du seuil : `--green-soft` sombre de 5,28 à 6,23 ; `--red-soft` sombre de 4,77 à 5,63 ; `--gold` clair de 4,82 à 5,64 ; bleu clair de 5,10 à 5,97.

Les jetons `--blue`, `--green` et `--purple` du thème sombre gardent `#0F95F1`. Les éclaircir aurait fait tomber sous 3:1 le bouton blanc des interrupteurs sur leur rail (3,19:1 aujourd’hui).

Les copies en dur de ces teintes dans les règles du thème clair de `styles.css` suivent le jeton : `#965E0A` → `#925B0A` (7 règles), `#0B6EB3` → `#0A67A8` (3 règles).

### Couleurs reprises dans les jetons existants

| Fichier | Élément | Avant | Après | Contraste avant | Contraste après | Seuil |
|---|---|---|---|---|---|---|
| `mon-profil.js` | Palier à venir : nombre de dons | `--text-muted` à 55 % d’opacité | `--text-muted` | 2,52 (sombre), 2,26 (clair) | 5,14 ; 5,53 | 4,5 |
| `mon-profil.js` | Palier à venir : nom | texte à 55 % d’opacité | `--text-dim` | 5,25 (sombre), 3,89 (clair) | 7,10 ; 7,65 | 4,5 |
| `styles.css` | Pastilles `.badge-blue`, `.badge-purple` | `--blue`, `--purple` | `--green-soft` | 3,96 (sombre), 4,09 (clair) | 4,52 ; 4,51 | 4,5 |
| `styles.css` | Compteur d’étape des tutoriels, sous-titre et croix de BeeBot | `--text-muted` sur en-tête teinté | `--text-dim` | 4,42 ; 3,80 | 6,09 ; 5,28 | 4,5 |
| `styles.css` | Bouton « ▶ JOUER » et boutons de fin de partie, thème clair | `#1A1A1A` imposé | `--dark` | 3,23 | 4,52 | 4,5 |
| `styles.css` | Bandeau de score d’HémoRush, thème clair | voile noir à 20 % | `--dark-surface` | 3,44 | 4,73 | 4,5 |
| `styles.css` | Encarts au voile noir à 20 %, thème clair (démonstration) | gris moyen | `--dark-card` | 2,56 à 3,01 | 5,53 à 5,97 | 4,5 |
| `styles.css` | Carte de donneur, « Wrapped », message vidéo, tuile « Mode sombre », thème clair | jetons du thème clair sur fond bleu nuit | jetons du thème sombre | 1,01 à 2,98 | 5,04 à 14,09 | 4,5 |
| `styles.css` | Badges à débloquer | opacité 0,35 sur le bloc | opacité sur le pictogramme, nom en `--text-dim` | 1,78 à 2,98 | 5,14 à 7,10 | 4,5 |
| `styles.css` | Groupe sanguin en grand (`.blood-big`, démonstration) | dégradé depuis `--red` | `--red-soft` | 2,46 | 5,21 | 3 |
| `styles.css` | Libellé des jauges de stock (démonstration) | blanc ombré sur le remplissage | `--text` sur `--dark-card` | 2,0 sur l’orange | 14,15 | 4,5 |
| `styles.css` | « ▼ Choisis ton mode de jeu ▼ », thème clair | opacité animée jusqu’à 0,85 | opacité constante | 4,03 | 5,64 | 4,5 |
| `styles.css` | Mention de source de la carte | fond blanc à 80 % | fond blanc | 3,28 | 4,94 | 4,5 |
| `app.js` | Boutons « Détails sur hug.ch ↗ », « Prendre rendez-vous ↗ » | `#1A1A1A` sur dégradé jusqu’à `#965E0A` | recette du bouton doré | 3,23 | 6,42 (sombre), 4,52 (clair) | 4,5 |
| `hemorush.html` | « poche » dans la règle du jeu | `--green` sur doré à 18 % | `--green-soft` sur doré à 12 % | 3,79 | 4,95 | 4,5 |
| `guide.html` | Numéros d’étape 1 à 5 | teinte à 15 %, `--blue`, `--green`, `--purple` | teinte à 12 %, `--green-soft` | 4,49 (sombre), 4,19 (clair) | 4,93 à 5,36 ; 4,79 à 5,23 | 4,5 |
| `vr.html` | « Clique ici » du cercle de respiration | `--blue` | `--green-soft` | 4,13 | 4,72 | 4,5 |
| `vr.html` (démonstration) | Étiquette « En cours », thème clair | teinte orange à 12 % sur un encart déjà teinté | teinte à 6 % | 4,46 | 5,22 | 4,5 |
| `parametres.html` | « Cliquer pour activer » | `--text-muted` | `--text-dim` | 4,32 | 5,99 | 4,5 |
| `flux.html` | Chiffres du graphique horaire | teintes des barres en dur | `--blue`, `--orange`, `--red-soft` | 2,46 (sombre), 1,6 à 3,19 (clair) | 5,05 à 8,06 ; 5,64 à 6,54 | 4,5 |
| `vr.html`, `defis.html`, `parametres.html` | Étapes, modules et connexion « bientôt » | opacité 0,6 sur la ligne | `--text-dim`, sans opacité | 2,67 | 4,71 à 6,50 | 4,5 |
| `tableau-de-bord.html`, `defis.html`, `vr.html`, `impact.html`, `centres.html`, `flux.html` (démonstration) | 19 étiquettes bleues écrites dans la page | teinte à 15 %, `--blue`, `--green`, `--purple` | teinte à 12 %, `--green-soft` | 3,89 à 4,45 | 4,52 à 5,36 | 4,5 |
| `tableau-de-bord.html`, `defis.html`, `vr.html` (démonstration) | 17 textes discrets sur encart teinté | `--text-muted` | `--text-dim` | 3,6 à 4,45 | 5,04 à 6,16 | 4,5 |
| `tableau-de-bord.html` (démonstration) | Étiquette « URGENT » | blanc sur `--red-soft` | blanc sur `--red` | 3,19 | 6,54 | 4,5 |
| `tableau-de-bord.html` (démonstration) | « Argent », « 10 dons », « Bronze », « 5 dons » | `silver`, `rgb(224,137,6)` en dur | `--text-dim`, `--gold` | 1,56 à 2,56 (clair) | 4,82 à 7,21 | 4,5 |
| `tableau-de-bord.html` (démonstration) | Six mots en couleur sur encart teinté ou bleu nuit | `--blue`, `--purple`, `--green`, `--gold`, `--red-soft` | `--green-soft`, `--text`, `--text-dim`, `--gold` | 3,57 à 4,39 | 4,83 à 12,72 | 4,5 |

## 7. Passe au clavier

La passe a été conduite dans Edge par envoi de vraies touches (Tab, Maj+Tab, Entrée, Espace, Échap), avant et après, avec capture d’écran aux arrêts examinés.

### Fenêtre d’accueil (`index.html`, première visite)

- À l’ouverture, le focus est sur « Suivant → » et le reste de la page est inerte. Avant, le focus restait sur le corps de la page.
- 8 tabulations puis 4 Maj+Tab : le focus alterne entre « Passer » et « Suivant → ». Aucun arrêt hors de la fenêtre, contre 12 sur 12 avant.
- Entrée puis Espace sur « Suivant → » : le compteur passe à 2 / 10 puis 3 / 10, le focus reste sur le bouton, et l’étape est annoncée (« 2 / 10. Comment naviguer… »).
- Échap ferme la fenêtre, qui sort de l’affichage. Le formulaire de profil s’ouvre à la suite, focus dans le champ du prénom.
- 40 tabulations dans le formulaire de profil : aucun arrêt hors du formulaire, contre 28 avant. Échap le ferme ; la page redevient active.
- 70 tabulations après la fermeture : aucun arrêt sur un bouton de la fenêtre fermée, contre 3 avant.
- Rouverte par « Tour guidé » dans le pied de page, la fenêtre prend le focus ; Échap le rend au bouton « Tour guidé ».

### Éligibilité (`eligibilite.html`)

- La première option est atteinte à la 14e tabulation. Avant, 60 tabulations n’y menaient pas.
- Entrée sur « 18 à 35 ans » : l’option porte la coche et `aria-pressed="true"`, puis la question 2/8 s’affiche et reçoit le focus. Espace répond de la même façon.
- « ← Retour » est atteint en trois tabulations ; Entrée ramène à la question précédente, focus sur la question.
- Les huit questions menées au clavier aboutissent au résultat « Vous êtes probablement éligible ! », qui reçoit le focus. Les trois tabulations suivantes mènent aux trois boutons du résultat.
- Critères d’aptitude : l’accordéon annonce son état ; l’en-tête d’une catégorie reçoit le focus, Entrée la déplie (`aria-expanded="true"`), Espace la replie.

### Mon profil (`tableau-de-bord.html`)

- « Le savais-tu ? » est atteint au 34e arrêt. Entrée puis Espace font passer au fait suivant, le focus reste sur le bouton.
- Ordre relevé dans le contenu : « Compléter mon profil », « J’ai donné », « Puis-je donner ? », les trois liens de « Mon premier don », la rangée de paliers, « + Ajouter un don », les régions du baromètre, « Partager l’état des stocks », les collectes. Tous les arrêts portent le contour ; aucun n’est masqué.
- Entrée sur « J’ai donné » ouvre le formulaire et place le focus dans la date.
- Explorateur de compatibilité : une cellule est atteinte en une tabulation ; Entrée sur « O+ » affiche le résultat de ce groupe et la cellule passe à `aria-pressed="true"`.

### Menus (`index.html`)

- « ⋯ Plus », fenêtre de 900 px : Entrée ouvre le menu, `aria-expanded` passe à vrai et le focus va sur « Mon profil ». Quatre tabulations parcourent le menu. Échap le ferme et rend le focus au bouton. Avant, le focus restait sur le bouton, les deux tabulations suivantes passaient par la cloche et le profil, et Échap restait sans effet.
- « Mon espace » : comportement d’origine conservé ; le menu se referme maintenant quand la tabulation en sort.
- Cloche : Entrée ouvre le panneau, focus sur « Tout marquer comme lu », puis sur chaque notification. Échap ferme et rend le focus à la cloche. Avant, Échap restait sans effet.
- Menu mobile, 375 × 812 : le bouton est atteint à la 4e tabulation ; avant, jamais. Entrée ouvre le menu. 30 tabulations : 21 arrêts dans le menu, 9 dans la barre, aucun dans la page recouverte. Échap ferme et rend le focus au bouton.
- BeeBot : Entrée ouvre le panneau, focus dans le champ de question. Échap ferme et rend le focus au bouton. Avant, le focus restait sur le bouton et Échap restait sans effet.

### HémoRush, paramètres, questionnaire

- Tutoriel HémoRush : focus sur « Suivant → », 10 tabulations sans sortir de la fenêtre (10 sorties avant), Échap ferme. Rouvert par « Revoir le tutoriel », il rend le focus à ce bouton.
- Une manche en mode Apprentissage : Entrée sur « ▶ JOUER », le premier patient est atteint en deux tabulations, Entrée le sélectionne, la poche compatible est atteinte en deux tabulations, Espace la donne : le score passe de 0 à 100. Avant, 40 tabulations n’atteignaient aucun patient.
- Paramètres : Espace bascule un interrupteur du mode démonstration (`aria-checked`) ; Entrée sur « Mode clair » et Espace sur « Mode sombre » changent le thème.
- Questionnaire : « Continuer » est désactivé tant que la case de lecture n’est pas cochée ; Espace coche la case, Tab mène au bouton, Entrée affiche l’étape 2.

## 8. Ce qui reste, et pourquoi

- **Logotype.** Le mot « My » de « BeeMyBlood™ », en `#C8A960`, est à 2,05:1 sur le fond du thème clair. axe-core le signale encore (23 éléments sur l’ensemble des états, 30 avant). Il est conservé tel quel : c’est le logotype, que le critère 1.4.3 exempte, et la consigne demandait de ne pas y toucher. Les tableaux le comptent à part.
- **Repères de la carte des collectes.** Ils reçoivent le focus et portent maintenant le nom de leur centre. Le parcours Tab relève encore 14 arrêts sur un repère recouvert par un voisin ou sorti du cadre de la carte (15 avant). Leur position vient de la géographie, et la liste des centres donne le même accès.
- **Fil communautaire de la page Défis, mode démonstration.** Neuf compteurs (« ❤️ 142 », « 💬 12 », « 📤 Partager ») affichent un curseur main et restent comptés comme cliquables hors clavier, dans les deux thèmes. Aucune action ne leur est attachée.
- **Bouton rond de retour en haut.** Il reste un raccourci de souris, hors de l’ordre de tabulation et de la lecture d’écran. Le bouton BeeBot le recouvre sur la plupart des pages ; le pied de page offre « ↑ Haut de page ».
- **Faux positifs du calcul de contraste.** 42 résultats sont écartés avant comme après : valeurs et libellés du graphique des stocks de la page Flux, mois de la série de dons (section 1).
- **Page derrière une fenêtre.** Tant qu’un tutoriel ou le formulaire de profil est ouvert, le reste de la page est inerte et axe-core ne l’examine plus. Les chiffres « après » de ces états portent donc sur la fenêtre seule ; la page elle-même est mesurée dans les états sans fenêtre.
- **Nombre d’arrêts de tabulation.** Il varie de quelques unités d’une série à l’autre avec les données officielles chargées à ce moment-là (actualités, régions du baromètre). Sur la page Vidéos, le parcours s’arrête au lecteur vidéo natif, qui garde la tabulation pour ses propres commandes.

## 9. Changements visibles

- Liens soulignés quand ils sont placés dans un texte, fil d’Ariane compris.
- Paliers à venir de « Mon profil » et de Défis : texte plus lisible, pictogramme estompé comme avant.
- Thème clair : doré et bleu très légèrement plus foncés ; dégradé du bouton doré resserré.
- Thème sombre : bleu des pastilles un peu plus clair.
- Thème clair : carte de donneur, « Wrapped », message vidéo et tuile « Mode sombre » lisibles, avec leur texte clair sur fond bleu nuit.
- Mode démonstration : cadenas sur les badges à débloquer ; lignes « bientôt » et modules verrouillés sans voile ; libellé des jauges dans une pastille ; teinte des étiquettes bleues passée de 15 % à 12 %.
- Le bouton rond de retour en haut reste un raccourci de souris. Il est le plus souvent recouvert par le bouton BeeBot ; le clavier et les lecteurs d’écran ont le bouton « ↑ Haut de page » du pied de page.

## 10. Limites de cet audit

- Aucun essai avec un lecteur d’écran (NVDA, VoiceOver, TalkBack). Les noms, rôles, états et annonces sont vérifiés par axe-core et par lecture des attributs ; leur rendu vocal reste à écouter, en particulier l’annonce des étapes des tutoriels et le déroulement d’une partie d’HémoRush.
- Aucun essai sur un vrai téléphone. La largeur de 375 px est émulée dans Edge.
- Un seul navigateur, Edge 158. L’attribut `inert`, qui garde le focus dans les fenêtres, est absent des navigateurs antérieurs à 2023 ; une boucle de tabulation le double.
- La connexion est simulée. Le parcours réel (courriel, code, accord) reste à refaire une fois au clavier.
- HémoRush : une manche en mode Apprentissage a été jouée au clavier. Les modes Rush, Survie, Quiz et Vagues reçoivent le même traitement mais n’ont pas été joués ; les modes chronométrés restent limités dans le temps.
- Le zoom à 200 % et 400 %, le contraste élevé du système et la préférence de mouvement réduit n’ont pas été essayés.
- Le calcul de contraste retient la pire couleur d’un dégradé et ignore les fonds apportés par un élément superposé qui n’est pas un ancêtre du texte : il peut signaler à tort ou manquer un cas.
- Les fenêtres du lexique et du partage des stocks viennent de fichiers hors de l’espace donneur (`lexique.js`, `partage.js`) ; elles sont mesurées par axe-core ici, sans passe au clavier.

## 11. Remarques hors du périmètre

- Deux contenus du persona s’affichent hors du mode démonstration sur « Mon profil » : le fait « Ton phénotype Duffy négatif… » du bloc « Le savais-tu ? » et la note « Ton groupe, Amine ! » de l’explorateur de compatibilité. Le compteur du bloc affiche « 1/12 » à l’ouverture alors que la liste compte 14 faits.
- Sous les deux tuiles de thème, « Actuel » et « Cliquer pour activer » ne changent pas quand le thème change. L’état est maintenant porté par `aria-pressed`.
- Plusieurs animations tournent sans fin (bouton « ▶ JOUER », règle du jeu, bandeau du Flux) et la feuille de style ne coupe que le halo du focus quand la personne demande moins d’animations. `a11y.css` le fait pour les autres espaces.
- Les animations dessinées sur `canvas` (page Vidéos) et le plan animé du Flux n’ont pas d’équivalent textuel.
- `CHANGELOG.md` et le `README.md` de ce dossier restent à compléter : la consigne limitait les modifications à l’espace donneur et à ce rapport.
