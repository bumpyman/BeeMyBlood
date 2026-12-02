# Contrôle final des trois portails, décembre 2026

Ce rapport rend compte du contrôle refait sur le site après la traduction des trois portails (espace donneur, espace receveur, portail professionnel) en anglais, allemand, italien et romanche, l’extension de la charte graphique et de ses deux thèmes à tout le site, et le logo bicolore. Les contrôles précédents n’avaient pas pu aller au bout, faute de place sur le disque. Il accompagne la branche `controle-final`.

Contrôle et corrections réalisés avec l’aide d’une IA (Claude). Toutes les mesures sont automatiques. La section 6 dit ce qu’une personne doit encore vérifier.

## 1. Méthode

Le site est servi en local par PHP 8.4. Chaque page est ouverte dans Microsoft Edge en mode sans fenêtre, piloté par puppeteer-core, puis analysée par axe-core 4.14.1 avec les règles WCAG 2.0 et 2.1 de niveaux A et AA. Un seul navigateur, un seul profil, un contexte privé neuf par essai : aucune donnée ne passe d’un essai à l’autre.

Les portails chargent le vrai `acces.js`. Le script d’essai remplace la bibliothèque Supabase, au moment de son téléchargement, par un faux client qui répond sans joindre le serveur : session ouverte ou non, accès accordé, accord de confidentialité signé ou non, profil enregistré. Rien de ce contournement n’est écrit dans le dépôt. Le PHP local ne joint pas l’extérieur : les erreurs 500 de `api/donnees.php` et `api/collectes.php` sont attendues et écartées.

Les écrans de `acces.js` sont obtenus ainsi :

- écran d’accès (courriel) : aucune session, sur l’espace receveur, le portail professionnel et la page de connexion ;
- écran « code » : le script saisit une adresse d’essai et clique sur « Recevoir mon code » ; le faux client accepte l’envoi et `acces.js` affiche l’écran de saisie du code ;
- accord de confidentialité : session ouverte, accord non signé (texte d’essai fourni par le faux client) ;
- choix de l’espace : page de connexion, compte ouvert sur les trois espaces.

Les autres états : non connecté, connecté avec un profil vide, connecté avec un profil d’essai rempli, mode démonstration, tutoriel d’accueil de l’espace donneur, formulaire de profil ouvert. Le profil d’essai n’existe que dans le navigateur de l’essai.

Chaque essai mesure la page à 1280 px, puis à 320 px, puis à 375 px :

1. infractions axe-core (WCAG 2.0 et 2.1, A et AA), à 1280 et à 320 px ;
2. défilement horizontal (largeur de la page supérieure à celle de la fenêtre) à 1280, 375 et 320 px ;
3. logo : chaque mot-symbole `BeeMyBlood™` visible ; couleur effective de « My » et de « Bee…Blood™ » (pire couleur d’un texte en dégradé), contraste de chacun sur son fond composé, seuil de 3:1 pour un logo en grand texte, de 4,5:1 sinon ;
4. sélecteur de langue : présent, visible sans défilement et non recouvert à 1280 px ; à 375 et 320 px, visible ou rendu visible par un seul geste (ouverture du menu) ; libellés des options, code seul (FR, EN, DE, IT, RM) jusqu’à 640 px, code et nom au-delà ;
5. traductions : `bmbI18n.manquants()`, restreint aux textes visibles ;
6. console : erreurs JavaScript et ressources en échec.

Le portail professionnel est mesuré onglet par onglet (`switchTab`), l’espace receveur vue par vue (`go`). Les pages longues sont passées en français, allemand et romanche dans les deux thèmes ; l’anglais et l’italien par sondage.

La conservation de la langue et du thème est contrôlée par l’interface : choix de la langue et du thème sur l’accueil, puis accueil → espace donneur → portail professionnel → espace receveur → accueil, puis changement de thème dans les paramètres de l’espace donneur et retour au portail professionnel.

Les deux contrôleurs de contraste du dépôt sont lancés : `node assets/outils/verifier-contraste.js` et `node donor/tools/check-contrast.js`.

L’en-tête `Cache-Control` est lu sur le site en ligne (le serveur PHP local ignore `.htaccess`).

L’état « avant » est celui de `origin/main` au commit `e784fa7`. L’état « après » est celui de cette branche, fusionnée avec `main` (commit `f32c969`) ; les nouveautés de `main` arrivées pendant le contrôle (sélecteurs de langue réduits au code sur téléphone, outil SoHO, pages Témoignages et Entraide) sont donc mesurées elles aussi.

En tout, environ 1 200 essais : une page dans un état, un thème et une langue, mesurée à trois largeurs, et pour le portail professionnel et l’espace receveur, onglet par onglet ou vue par vue.

## 2. Tableau de contrôle

« axe » compte les éléments en défaut pour une règle WCAG A ou AA, toutes langues passées confondues, à 1280 et 320 px. « Largeur » compte les combinaisons qui défilent en largeur. « Logo » : occurrences du mot-symbole conformes sur occurrences mesurées (somme des essais). « Langue » : sélecteur visible à 1280 px et atteignable en un geste au plus sur téléphone. Les chiffres sont donnés avant → après ; un seul chiffre vaut pour les deux.

### Espace donneur (`donor/`)

États : visite sans connexion, profil vide, profil rempli, démonstration. Langues : français, allemand et romanche pour les profils vide et démonstration ; français pour les deux autres états ; anglais et italien sur six pages (accueil, Mon profil, Éligibilité, HémoRush, Collectes, Paramètres) en thème sombre.

| Page | Thèmes | Langues | axe | Largeur 320 / 1280 | Logo | Langue |
|---|---|---|---|---|---|---|
| Accueil `index.html` | sombre, clair | fr de rm en it | 0 | 0 / 0 | conforme | oui |
| Tutoriel d’accueil (ouvert) | sombre, clair | fr de rm en it | 0 | 0 / 0 | conforme | **absent → oui** |
| Formulaire de profil (ouvert) | sombre, clair | fr de rm en it | 0 (une première version de la correction en avait introduit 34, corrigées ensuite) | 0 / 0 | conforme | **inactif → oui** |
| Actualités | sombre, clair | fr de rm | 0 | 0 / 0 | conforme | oui |
| BeeBot | sombre, clair | fr de rm | 0 | 0 / 0 | conforme | oui |
| Collectes `centres.html` | sombre, clair | fr de rm en it | 0 | 0 / 0 | conforme | oui |
| Contact | sombre, clair | fr de rm | 0 | 0 / 0 | conforme | oui |
| Défis | sombre, clair | fr de rm | 0 | 0 / 0 | conforme | oui |
| Éligibilité | sombre, clair | fr de rm en it | 0 | 0 / 0 | conforme | oui |
| FAQ | sombre, clair | fr de rm | 0 | 0 / 0 | conforme | oui |
| Flux | sombre, clair | fr de rm | **33 → 0** | 0 / 0 | conforme | oui |
| Guide | sombre, clair | fr de rm | 0 | 0 / 0 | conforme | oui |
| HémoRush | sombre, clair | fr de rm en it | **12 → 0** | 0 / 0 | conforme | oui |
| Impact | sombre, clair | fr de rm | 0 | 0 / 0 | conforme | oui |
| Paramètres | sombre, clair | fr de rm en it | 0 | 0 / 0 | conforme | oui |
| Profil `profil.html` (redirige) | sombre, clair | fr de rm | 0 | 0 / 0 | conforme | oui |
| Questionnaire | sombre, clair | fr de rm | 0 | 0 / 0 | conforme | oui |
| Mon profil `tableau-de-bord.html` | sombre, clair | fr de rm en it | 0 | **1 → 0** / 0 | conforme | oui |
| Vidéos | sombre, clair | fr de rm | 0 | 0 / 0 | conforme | oui |
| VR | sombre, clair | fr de rm | 0 | 0 / 0 | conforme | oui |

### Espace receveur (`receiver/`)

| Écran | Thèmes | Langues | axe | Largeur 320 / 1280 | Logo | Langue |
|---|---|---|---|---|---|---|
| Accueil, profil vide, rempli, démonstration | sombre, clair | fr de rm en it | 0 | 0 / 0 | conforme | oui |
| Les 16 vues (`go`), profil vide et démonstration | sombre, clair | fr de rm | **2 → 0** (vue Suivi, démonstration) | 0 / 0 | conforme | oui |
| Formulaire de profil ouvert | sombre, clair | fr de rm | 0 | 0 / 0 | conforme | oui |

### Portail professionnel (`pro/`)

| Écran | Thèmes | Langues | axe | Largeur 320 / 1280 | Logo | Langue |
|---|---|---|---|---|---|---|
| `pro/index.html`, les 16 onglets (11 du portail, 5 d’« Opérer ») | sombre, clair | fr de rm ; en it en sombre | **12 → 0** | **4 → 0** / 0 | conforme (576 occurrences) | oui |
| Outil de maturité `pro/maturite/` | sombre, clair | fr de rm en it | 0 | 0 / 0 | conforme | oui |
| Écran d’affichage `pro/flux/` | sombre, clair | fr de rm en it | 0 | 0 / 0 | conforme | oui |
| Écran d’affichage `pro/salle/` | sombre, clair | fr de rm en it | 0 | 0 / 0 | conforme | oui |
| Conformité SoHO `pro/soho/` (arrivé pendant le contrôle) | sombre, clair | fr de rm | 0 | **2 → 0** (allemand) / 0 | conforme | oui |

Les tableaux du portail professionnel tiennent à 320 px : la largeur de 375 px prévue pour eux n’a pas été nécessaire.

### Écrans de connexion (`acces.js`, `profil.js`)

| Écran | Pages | Thèmes | Langues | axe | Largeur | Logo | Langue |
|---|---|---|---|---|---|---|---|
| Accès (courriel) | connexion, espace receveur, portail professionnel | sombre, clair | fr de rm en it | 0 ; défaut arrivé avec `main` pendant le contrôle (nom des options du sélecteur), corrigé | 0 | conforme | oui |
| Code reçu par courriel | connexion, espace receveur | sombre, clair | fr de rm en it | idem | 0 | conforme | oui |
| Accord de confidentialité | connexion, espace receveur | sombre, clair | fr de rm en it | idem | 0 | conforme | oui |
| Choix de l’espace | connexion | sombre, clair | fr de rm en it | idem | 0 | conforme | oui |
| Fonction réservée (espace donneur, sans connexion) | Défis, Flux, Impact | sombre, clair | fr | 0 | 0 | conforme | oui |

### Pages publiques (sondage)

| Page | Thèmes | Langues | axe | Largeur 320 / 1280 | Logo | Langue |
|---|---|---|---|---|---|---|
| Accueil | sombre, clair | fr de rm | 0 ; même défaut arrivé avec `main`, corrigé | 0 / 0 | conforme | oui |
| Le projet | sombre, clair | fr de rm | **6 → 0** | 0 / 0 | conforme | oui |
| Témoignages (ex-Récits) | sombre, clair | fr de rm | 0 | 0 / 0 | conforme | oui |
| Collectes | sombre, clair | fr de rm | 0 | **2 → 0** / 0 | conforme | oui |
| Chiffres | sombre, clair | fr de rm | 0 | 0 / 0 | conforme | oui |
| Référentiel | sombre, clair | fr de rm | 0 | **2 → 0** / 0 | conforme | oui |

### Contrôles transversaux

| Contrôle | Résultat |
|---|---|
| Libellés des sélecteurs de langue (tous les écrans) | code seul (FR, EN, DE, IT, RM) à 320 et 375 px, code et nom à 1280 px, partout |
| Langue conservée accueil → donneur → professionnel → receveur → accueil | oui, en allemand, romanche et italien |
| Thème conservé sur le même parcours, et changé dans l’espace donneur puis retrouvé sur le portail professionnel | oui, dans les deux sens |
| Erreurs JavaScript | aucune (hors erreurs 500 attendues de l’API locale et coupures du réseau vers les polices Google pendant l’essai) |
| `node assets/outils/verifier-contraste.js` | 174 couples, tous conformes |
| `node donor/tools/check-contrast.js` | 96 couples, tous conformes |
| `Cache-Control` sur le site en ligne | `no-cache` sur l’accueil, `donor/`, `pro/`, `receiver/`, `assets/bmb.css`, `i18n/i18n.js`, `i18n/de.json`, `donor/assets/app.js` |

## 3. Défauts trouvés et corrections

| Défaut | Où | Correction |
|---|---|---|
| Légende du flux à 1,58:1 en thème clair sur téléphone (texte discret sur voile noir à 50 %) | `donor/pages/flux.html`, démonstration | `donor/assets/styles.css` : en thème clair, pastilles de la légende sur `--dark-card`, texte en `--text-dim` |
| Tableau de compatibilité défilant inaccessible au clavier à 320 px | `donor/pages/hemorush.html` | zone défilante focalisable (`tabindex="0"`, `role="group"`, nommée par le titre de la carte) |
| Débordement de 3 px en italien à 320 px | `donor/pages/tableau-de-bord.html`, démonstration : rangée des chapitres (« Cap. 5 · La Leggenda ») ; la rangée des paliers signalée tenait dans la largeur | `overflow-wrap:anywhere` sur la rangée |
| Tutoriel d’accueil sans choix de langue ; annonce de l’étape restée en français quand la langue arrive après l’ouverture | `donor/assets/app.js` | sélecteur de langue en tête du tutoriel ; annonce refaite à chaque changement de langue |
| Formulaire de profil : barre de navigation inerte et sous le voile, donc plus de choix de langue ; en thème clair, barre translucide sur le voile (4,39:1) | `donor/assets/app.js`, `donor/assets/styles.css` | barre et menu du téléphone gardés actifs, opaques et au-dessus du voile pendant le formulaire |
| Tableau comparatif défilant inaccessible au clavier à 320 px | `projet/index.html` | zone focalisable nommée par le titre de la section (attributs seulement, aucun texte changé) |
| Titres allemands trop longs à 320 px (« Blutspendeaktionen », « Botschaften an Minderheitengemeinschaften ») | Collectes, Référentiel | `assets/bmb.css` : titres `h1` à `h3` coupés plutôt que débordants |
| Journal d’audit défilant inaccessible au clavier à 320 px | `pro/cycle.js`, onglet Journal | zone focalisable nommée par le titre « Journal d’audit » |
| « Planung der Blutspendeaktionen — 25 Blutspendeaktionen » et « Lebensbedrohlich » débordaient à 320 px | `pro/index.html`, onglets Planification et Recherche PSL | coupure des mots longs, colonnes d’urgence à `minmax(0,1fr)` |
| Tableau « Calendrier » trop large en allemand à 320 et 375 px (page arrivée avec `main` pendant le contrôle) | `pro/soho/index.html` | cellules coupées sur téléphone (`overflow-wrap:anywhere`) |
| Lien « se préparer au règlement SoHO » resté en français en allemand et en romanche : le lexique coupait le texte autour de « SoHO » avant la traduction (lien arrivé avec `main`) | `index.html` | attribut `data-sans-lexique` sur ce lien, aucun texte changé |
| Historique des transfusions défilant inaccessible au clavier à 320 px | `receiver/index.html`, vue Suivi, démonstration | zone focalisable nommée par le titre de la carte |
| Options des sélecteurs de langue nommées « Deutsch » alors qu’elles affichent « DE · Deutsch » ou « DE » (critère 2.5.3, nom accessible sans le texte visible) ; arrivé avec la réduction au code sur téléphone | `i18n/i18n.js`, tous les écrans | nom lu « Deutsch, DE » sur téléphone ; au-delà de 640 px, le texte affiché sert de nom |

Versions changées pour forcer le rechargement : `assets/bmb.css?v=20261209` et `i18n/i18n.js?v=20261209` sur toutes les pages qui les chargent (pages ajoutées par `main` comprises) ; `donor/assets/styles.css?v=20261209` et `donor/assets/app.js?v=0.7.0i` sur les 17 pages de l’espace donneur ; `pro/cycle.js?v=20261209` sur les trois pages qui le chargent. `acces.js`, `lexique.js`, `a11y.css`, `a11y.js` et `assets/theme.js` n’ont pas été modifiés.

Aucun texte français n’a été changé. Aucune clé de traduction n’a été ajoutée : le lot 50 réservé n’a pas servi.

## 4. Traductions

En allemand, aucun texte français ne reste visible dans les états par défaut. `bmbI18n.manquants()` ne laisse que des noms propres et des sigles (HUG, CTS, HEG, HES-SO, UNIGE, SIMED, Convivens Lab, Swissmedic, FFDSB, HémoRush™, BeeBot™, Leaflet, OpenStreetMap), des noms de rue et de commune, des adresses électroniques, des mots identiques dans les deux langues (Profil, Plasma, FAQ, Normal, Quiz, Bus) et les données du personnage fictif du mode démonstration (Amine Konaté, Faucon-283, BMB-7K9X2). Les phrases composées dans la page (« Zurzeit sind von den … keine Blutspendeaktionen angekündigt ») sont déjà en allemand : le diagnostic les compte parce qu’elles ne sont pas dans le dictionnaire.

Points à faire relire en romanche (mots laissés identiques au français dans le dictionnaire, peut-être justes en rumantsch grischun) : « 🏅 Mes badges » (ailleurs, « ensainas » traduit « badges »), « en direct », « (gratuit) », « Contact », « Lieu », « Part », « Agir », « Urgent », « accident », « Anticorps », « Refus ». En romanche, le formulaire de profil s’intitule « Mes profil ».

## 5. Remarques hors du périmètre

- Le contraste du bouton d’onglet précédemment actif du portail professionnel est mesuré à 1,05:1 quand deux pages sont mesurées en même temps : la transition de couleur de 0,2 s ne s’achève pas dans un onglet de navigateur en arrière-plan. Mesuré seul, il est conforme. Le défaut vient de la mesure.
- Pendant le contrôle, une fusion intermédiaire de cette branche a laissé des marques de conflit dans la ligne de chargement d’`i18n.js` de 16 pages (commit `9c49ed0`). Elles ont été retirées au commit suivant, avant toute demande de fusion. Le contrôle final porte sur l’état corrigé.

## 6. Ce qui n’a pas pu être vérifié

- Aucun essai avec un lecteur d’écran (NVDA, VoiceOver, TalkBack) : la lecture de « Deutsch, DE », de l’annonce des étapes du tutoriel et des zones défilantes reste à écouter.
- Aucun essai sur un vrai téléphone : 320 et 375 px sont émulés dans Edge. Un seul navigateur, Edge.
- La connexion est simulée : le vrai courriel, le vrai code et le vrai accord de confidentialité (texte venant de la base) n’ont pas été affichés.
- Le zoom à 200 et 400 %, le contraste élevé du système et la préférence de mouvement réduit n’ont pas été essayés.
- Les états ouverts par une action autres que le tutoriel et le formulaire de profil (menus ouverts, partie d’HémoRush, étapes du questionnaire, BeeBot) n’ont pas été repassés ; le rapport `rapport-espace-donneur-2026-12.md` les couvre pour l’espace donneur.
- `Cache-Control` n’est vérifiable que sur le site en ligne : le serveur PHP local ignore `.htaccess`.
- L’outil SoHO et les pages Témoignages et Entraide sont arrivés pendant le contrôle : SoHO et Témoignages sont mesurés en français, allemand et romanche ; Entraide ne l’est pas.
