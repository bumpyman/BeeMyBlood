# Accessibilité de toutes les pages de BeeMyBlood — rapport de décembre 2026

Ce rapport étend aux pages hors espace donneur les règles d’accessibilité et les conventions établies par Oscar Sirgado Dias Novo (travail de Bachelor, HEG-Genève, 2026) pour l’espace donneur. Il accompagne la branche `accessibilite-toutes-pages`.

Audit et corrections réalisés avec l’aide d’une IA (Claude). Les mesures sont automatiques ; la section « Limites » dit ce qu’une personne doit encore vérifier.

## 1. Périmètre et méthode

Pages auditées en français : accueil, projet et ses trois sous-pages, demande d’accès, connexion, administration, récits, relecture des récits, référentiel, réseau, espace receveur, portail professionnel (cinq onglets principaux), maturité, Flux CTS, Flux donneurs, ainsi que les écrans d’accès dessinés par `acces.js`. Trois pages de l’espace donneur servent de référence et restent inchangées.

Le site a été servi en local par PHP. Chaque page a été ouverte dans Microsoft Edge piloté par puppeteer-core, puis analysée par axe-core 4.14.1 avec les règles WCAG 2.0 et 2.1 de niveaux A et AA, les bonnes pratiques d’axe-core et la règle de taille des cibles (WCAG 2.2, 24 px). L’état « avant » est celui du commit `6d66596` (branche `accueil-role-ajustements`), l’état « après » celui de cette branche. Les deux séries utilisent le même script.

Les pages protégées ont été auditées avec le vrai `acces.js` et un faux client Supabase qui répond à sa place : aucune requête n’a atteint la base réelle. Un jeu d’essai de quelques lignes, gardé hors du dépôt, a servi à rendre les tableaux de l’administration et de la relecture.

axe-core classe « à vérifier » les textes posés sur un dégradé ou une image et ne mesure ni l’accès au clavier ni la visibilité du focus. Quatre contrôles complémentaires ont donc été ajoutés au script :

- contraste calculé de chaque texte visible, fonds composés d’ancêtre en ancêtre, pire couleur d’un dégradé retenue ;
- éléments cliquables (`onclick` ou curseur main) qui ne reçoivent pas le focus ;
- champs dont ni le contour ni le fond n’atteignent 3:1 avec leur entourage ;
- parcours complet à la touche Tab avec relevé du contour de focus à chaque arrêt.

27 états par défaut et 54 états complémentaires ont été audités (autres onglets du portail professionnel, vues de l’espace receveur avec les données de la personne puis en mode démonstration, onglets de l’administration, exemples de la page Récits, résultat de la page maturité). Les résultats bruts résumés sont dans `toutes-pages-2026-12/avant.json` et `apres.json`.

## 2. Liste de contrôle tirée du travail d’Oscar Sirgado Dias Novo

Sources : `CHANGELOG.md` (version 0.7.0), `donor/assets/styles.css`, `donor/assets/app.js`, `donor/tools/check-contrast.js`, `a11y.css`, `a11y.js`, dossier `audits-accessibilite/`.

| N° | Règle | Critère WCAG | Vérification |
|---|---|---|---|
| 1 | Langue de la page déclarée (`lang`) | 3.1.1 | axe `html-has-lang` |
| 2 | Un seul titre de niveau 1 par page | 1.3.1, 2.4.6 | axe `page-has-heading-one`, relevé des `h1` visibles |
| 3 | Un seul repère principal (`main`), tout le contenu dans un repère | 1.3.1, 2.4.1 | axe `landmark-one-main`, `region` |
| 4 | Titres dans l’ordre, sans niveau sauté | 1.3.1 | axe `heading-order` |
| 5 | Lien d’évitement en premier arrêt de tabulation | 2.4.1 | parcours Tab |
| 6 | Focus visible partout (contour de 3 px, décalé de 2 px) | 2.4.7 | parcours Tab |
| 7 | Tout élément cliquable atteignable et activable au clavier | 2.1.1 | contrôle « cliquables », parcours Tab |
| 8 | Aucun raccourci d’une seule lettre | 2.1.4 | lecture du code (`keydown`) |
| 9 | Fenêtres et menus : focus placé dedans, Échap pour fermer, focus rendu | 2.1.2, 2.4.3 | passe clavier |
| 10 | Chaque champ a un libellé | 1.3.1, 4.1.2 | axe `label`, `select-name` |
| 11 | Chaque bouton et chaque lien a un nom | 4.1.2, 2.4.4 | axe `button-name`, `link-name`, `aria-command-name` |
| 12 | État des commandes exposé (pressé, déplié, page courante) | 4.1.2 | lecture du code, passe clavier |
| 13 | Images avec texte de remplacement | 1.1.1 | axe `image-alt`, `svg-img-alt` |
| 14 | Texte à 4,5:1 au moins (3:1 pour les grands textes) | 1.4.3 | axe `color-contrast`, contraste calculé |
| 15 | Contours de champs et composants à 3:1 au moins | 1.4.11 | contrôle « champs » |
| 16 | La couleur n’est jamais le seul signal | 1.4.1 | axe `link-in-text-block`, lecture du code |
| 17 | Liens qui ouvrent une nouvelle fenêtre annoncés | 3.2.5 | contrôle « liens » |
| 18 | Messages d’état annoncés (`role="status"`, `role="alert"`) | 4.1.3 | lecture du code, passe clavier |
| 19 | Animations coupées sur demande (`prefers-reduced-motion`) | 2.3.3 | lecture du code |
| 20 | Cibles tactiles assez grandes | 2.5.8 | axe `target-size` |

## 3. Violations avant et après

« WCAG » compte les éléments en défaut pour les règles rattachées à un critère WCAG, « bonnes pratiques » ceux des règles de structure d’axe-core (repères, ordre des titres). Les quatre dernières colonnes viennent des contrôles complémentaires.

### États par défaut

| Page (état par défaut) | WCAG avant | WCAG après | Bonnes pratiques avant | Bonnes pratiques après | Contraste (calcul) avant → après | Cliquables hors clavier avant → après | Champs sans contour 3:1 avant → après | Focus invisible avant → après |
|---|---|---|---|---|---|---|---|---|
| Accueil `index.html` | **4** : link-in-text-block [serious] ×4 | 0 | **9** : heading-order [moderate] ×1, landmark-one-main [moderate] ×1, region [moderate] ×7 | 0 | 0 → 0 | 0 → 0 | 1 → 0 | 0 → 0 |
| Projet `projet/` | **1** : link-in-text-block [serious] ×1 | 0 | **19** : empty-table-header [minor] ×1, heading-order [moderate] ×1, landmark-one-main [moderate] ×1, region [moderate] ×16 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Confidentialité `projet/confidentialite/` | **2** : link-in-text-block [serious] ×2 | 0 | **1** : region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| FAQ `projet/faq/` | 0 | 0 | **1** : region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Mentions légales `projet/mentions-legales/` | **4** : link-in-text-block [serious] ×4 | 0 | **1** : region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Demande d’accès `acces/` | **3** : link-in-text-block [serious] ×3 | 0 | **1** : region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Écran d’accès `acces.js` (écran courriel) | **2** : color-contrast [serious] ×1, link-in-text-block [serious] ×1 | 0 | **10** : region [moderate] ×10 | 0 | 1 → 0 | 0 → 0 | 0 → 0 | 1 → 0 |
| Écran d’accès `acces.js` (écran code) | **2** : color-contrast [serious] ×1, link-in-text-block [serious] ×1 | 0 | **8** : region [moderate] ×8 | 0 | 1 → 0 | 0 → 0 | 0 → 0 | 1 → 0 |
| Écran d’accès `acces.js` (invitation en attente) | **2** : color-contrast [serious] ×1, link-in-text-block [serious] ×1 | 0 | **8** : region [moderate] ×8 | 0 | 1 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Écran d’accès `acces.js` (accord à signer) | 0 | 0 | **9** : region [moderate] ×9 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 1 → 0 |
| Écran d’accès `acces.js` (choix de l’espace) | 0 | 0 | **10** : region [moderate] ×10 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Écran d’accès `acces.js` (espace refusé) | **1** : link-in-text-block [serious] ×1 | 0 | **7** : region [moderate] ×7 | 0 | 0 → 0 | 5 → 0 | 0 → 0 | 0 → 0 |
| Administration `admin/` | 0 | 0 | **1** : region [moderate] ×1 | 0 | 0 → 0 | 5 → 0 | 0 → 0 | 0 → 0 |
| Récits `recits/` | 0 | 0 | **12** : region [moderate] ×12 | 0 | 0 → 0 | 0 → 0 | 1 → 0 | 0 → 0 |
| Relecture `recits/relecture/` | 0 | 0 | **1** : region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Référentiel `referentiel/` | 0 | 0 | **1** : region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 3 → 0 | 0 → 0 |
| Réseau `reseau/` | 0 | 0 | **1** : region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 3 → 0 | 0 → 0 |
| Receveur `receiver/` (premier accueil : profil) | 0 | 0 | **2** : heading-order [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Receveur `receiver/` (accueil) | 0 | 0 | **2** : heading-order [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Professionnel `pro/` (dashboard) | **1** : select-name [critical] ×1 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 1 → 0 | 0 → 0 |
| Professionnel `pro/` (stocks) | **3** : color-contrast [serious] ×2, select-name [critical] ×1 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 2 → 0 | 0 → 0 | 1 → 0 | 0 → 0 |
| Professionnel `pro/` (carto) | **40** : aria-command-name [serious] ×15, label [critical] ×1, select-name [critical] ×5, target-size [serious] ×19 | **18** : target-size [serious] ×18 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 4 → 0 | 27 → 0 | 5 → 0 | 1 → 0 |
| Professionnel `pro/` (twin) | **13** : label [critical] ×10, select-name [critical] ×3 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 3 → 0 | 0 → 0 |
| Professionnel `pro/` (equity) | **1** : select-name [critical] ×1 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 1 → 0 | 0 → 0 |
| Maturité `pro/maturite/` | 0 | 0 | **1** : region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Flux CTS `pro/flux/` | 0 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Flux donneurs `pro/salle/` | 0 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| **Total** | **79** | **18** | **119** | **0** | **9 → 0** | **37 → 0** | **19 → 0** | **4 → 0** |

Les 18 éléments restants relèvent tous de la règle `target-size` (WCAG 2.2) et sont des repères de la carte du portail professionnel (section 7). Sur les seules règles WCAG 2.0 et 2.1, le total passe de 60 à 0.

Par règle, sur ces 27 états :

| Règle axe-core | Avant | Après |
|---|---|---|
| aria-command-name | 15 | 0 |
| color-contrast | 5 | 0 |
| empty-table-header (bp) | 1 | 0 |
| heading-order (bp) | 4 | 0 |
| label | 11 | 0 |
| landmark-one-main (bp) | 2 | 0 |
| link-in-text-block | 18 | 0 |
| page-has-heading-one (bp) | 7 | 0 |
| region (bp) | 105 | 0 |
| select-name | 11 | 0 |
| target-size | 19 | 18 |

### États complémentaires

| État complémentaire | WCAG avant | WCAG après | Bonnes pratiques avant | Bonnes pratiques après | Contraste (calcul) avant → après | Cliquables hors clavier avant → après | Champs sans contour 3:1 avant → après | Focus invisible avant → après |
|---|---|---|---|---|---|---|---|---|
| admin (accords, jeu d’essai) | 0 | 0 | **1** : region [moderate] ×1 | 0 | 0 → 0 | 5 → 0 | 0 → 0 | 0 → 0 |
| admin (comptes, jeu d’essai) | 0 | 0 | **2** : empty-table-header [minor] ×1, region [moderate] ×1 | 0 | 0 → 0 | 5 → 0 | 0 → 0 | 0 → 0 |
| admin (demandes, jeu d’essai) | **6** : target-size [serious] ×6 | 0 | **2** : empty-table-header [minor] ×1, region [moderate] ×1 | 0 | 0 → 0 | 5 → 0 | 0 → 0 | 0 → 0 |
| admin (journal, jeu d’essai) | 0 | 0 | **1** : region [moderate] ×1 | 0 | 0 → 0 | 5 → 0 | 0 → 0 | 0 → 0 |
| admin (récits, jeu d’essai) | **1** : link-in-text-block [serious] ×1 | 0 | **3** : empty-table-header [minor] ×2, region [moderate] ×1 | 0 | 0 → 0 | 5 → 0 | 2 → 0 | 0 → 0 |
| Professionnel `pro/` (accueil) | **2** : select-name [critical] ×2 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 2 → 0 | 0 → 0 |
| Professionnel `pro/` (agenda) | **5** : color-contrast [serious] ×4, select-name [critical] ×1 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 4 → 0 | 42 → 0 | 1 → 0 | 0 → 0 |
| Professionnel `pro/` (botpro) | 0 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 1 → 0 | 0 → 0 |
| Professionnel `pro/` (campagnes) | **1** : select-name [critical] ×1 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 1 → 0 | 0 → 0 |
| Professionnel `pro/` (collectes) | **2** : color-contrast [serious] ×1, select-name [critical] ×1 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 1 → 0 | 25 → 0 | 1 → 0 | 0 → 0 |
| Professionnel `pro/` (donneurs) | **1** : select-name [critical] ×1 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 42 → 0 | 1 → 0 | 0 → 0 |
| Professionnel `pro/` (fluxcts) | **1** : select-name [critical] ×1 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 1 → 0 | 1 → 1 |
| Professionnel `pro/` (fluxdon) | **1** : select-name [critical] ×1 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 1 → 0 | 1 → 1 |
| Professionnel `pro/` (journal) | **1** : select-name [critical] ×1 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 1 → 1 | 1 → 0 | 0 → 0 |
| Professionnel `pro/` (match) | **3** : label [critical] ×1, select-name [critical] ×2 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 2 → 0 | 0 → 0 |
| Professionnel `pro/` (protocoles) | 0 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Professionnel `pro/` (rappels) | **1** : select-name [critical] ×1 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 1 → 0 | 0 → 0 |
| Professionnel `pro/` (route) | **22** : color-contrast [serious] ×11, label [critical] ×9, select-name [critical] ×2 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 11 → 0 | 0 → 0 | 2 → 0 | 0 → 0 |
| pro-maturite (résultat) | 0 | 0 | **2** : empty-table-header [minor] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| pro-maturite (tout déplié) | 0 | 0 | **1** : region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| projet (toutes les fonctionnalités) | **1** : link-in-text-block [serious] ×1 | 0 | **19** : empty-table-header [minor] ×1, heading-order [moderate] ×1, landmark-one-main [moderate] ×1, region [moderate] ×16 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Receveur `receiver/` (accomp) | **1** : color-contrast [serious] ×1 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 1 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Receveur `receiver/` (bot) | 0 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Receveur `receiver/` (chelation) | **1** : color-contrast [serious] ×1 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 1 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Receveur `receiver/` (communaute) | **1** : color-contrast [serious] ×1 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 1 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Receveur `receiver/` (droits) | **1** : color-contrast [serious] ×1 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 1 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Receveur `receiver/` (params) | 0 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Receveur `receiver/` (parcours) | **1** : select-name [critical] ×1 | 0 | **3** : heading-order [moderate] ×1, page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 1 → 0 | 0 → 0 |
| Receveur `receiver/` (profil) | 0 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Receveur `receiver/` (signaler) | **2** : label [critical] ×1, select-name [critical] ×1 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 2 → 0 | 0 → 0 |
| Receveur `receiver/` (snap) | 0 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Receveur `receiver/` (suivi) | 0 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Receveur `receiver/` (symptomes) | **4** : color-contrast [serious] ×1, label [critical] ×3 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 1 → 0 | 0 → 0 | 1 → 0 | 0 → 0 |
| Receveur `receiver/` (timeline) | 0 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Receveur `receiver/` (twin) | 0 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Receveur `receiver/` (zen) | 0 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Receveur `receiver/` démonstration (accomp) | **2** : color-contrast [serious] ×1, select-name [critical] ×1 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 2 → 0 | 3 → 0 | 1 → 0 | 0 → 0 |
| Receveur `receiver/` démonstration (accueil) | 0 | 0 | **2** : heading-order [moderate] ×1, region [moderate] ×1 | 0 | 1 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Receveur `receiver/` démonstration (bot) | 0 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 1 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Receveur `receiver/` démonstration (chelation) | **1** : color-contrast [serious] ×1 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 2 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Receveur `receiver/` démonstration (communaute) | **7** : color-contrast [serious] ×6, select-name [critical] ×1 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 7 → 0 | 0 → 0 | 1 → 0 | 0 → 0 |
| Receveur `receiver/` démonstration (droits) | **1** : color-contrast [serious] ×1 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 2 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Receveur `receiver/` démonstration (params) | 0 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 1 → 0 | 11 → 0 | 0 → 0 | 0 → 0 |
| Receveur `receiver/` démonstration (parcours) | **1** : select-name [critical] ×1 | 0 | **3** : heading-order [moderate] ×1, page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 1 → 0 | 0 → 0 | 1 → 0 | 0 → 0 |
| Receveur `receiver/` démonstration (profil) | **1** : color-contrast [serious] ×1 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 2 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Receveur `receiver/` démonstration (signaler) | **2** : label [critical] ×1, select-name [critical] ×1 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 1 → 0 | 0 → 0 | 2 → 0 | 0 → 0 |
| Receveur `receiver/` démonstration (snap) | 0 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 1 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Receveur `receiver/` démonstration (suivi) | 0 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 1 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Receveur `receiver/` démonstration (symptomes) | **5** : color-contrast [serious] ×2, label [critical] ×3 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 4 → 0 | 0 → 0 | 1 → 0 | 0 → 0 |
| Receveur `receiver/` démonstration (timeline) | 0 | 0 | **3** : heading-order [moderate] ×1, page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 1 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Receveur `receiver/` démonstration (twin) | 0 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 1 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Receveur `receiver/` démonstration (zen) | **2** : color-contrast [serious] ×2 | 0 | **2** : page-has-heading-one [moderate] ×1, region [moderate] ×1 | 0 | 3 → 0 | 3 → 3 | 0 → 0 | 0 → 0 |
| recits (exemples fictifs) | 0 | 0 | **12** : region [moderate] ×12 | 0 | 2 → 0 | 0 → 0 | 1 → 0 | 0 → 0 |
| recits-relecture (connecté, jeu d’essai) | 0 | 0 | **1** : region [moderate] ×1 | 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| **Total** | **81** | **0** | **135** | **0** | **54 → 0** | **152 → 4** | **28 → 0** | **2 → 2** |

La règle `target-size` y concernait six cases à cocher de l’administration, agrandies depuis.

Par règle, sur ces 54 états :

| Règle axe-core | Avant | Après |
|---|---|---|
| color-contrast | 35 | 0 |
| empty-table-header (bp) | 6 | 0 |
| heading-order (bp) | 5 | 0 |
| label | 18 | 0 |
| landmark-one-main (bp) | 1 | 0 |
| link-in-text-block | 2 | 0 |
| page-has-heading-one (bp) | 43 | 0 |
| region (bp) | 80 | 0 |
| select-name | 20 | 0 |
| target-size | 6 | 0 |

### Pages de référence de l’espace donneur

Ces pages restent telles quelles. Leurs résultats situent le niveau atteint par l’espace donneur avec le même script.

| Page de référence (non modifiée) | WCAG avant | WCAG après | Bonnes pratiques avant | Bonnes pratiques après | Contraste (calcul) avant → après | Cliquables hors clavier avant → après | Champs sans contour 3:1 avant → après | Focus invisible avant → après |
|---|---|---|---|---|---|---|---|---|
| Référence donor | 0 | 0 | **2** : region [moderate] ×2 | **2** : region [moderate] ×2 | 1 → 1 | 0 → 0 | 0 → 0 | 0 → 0 |
| Référence donor-eligibilite | 0 | 0 | **3** : region [moderate] ×3 | **3** : region [moderate] ×3 | 0 → 0 | 4 → 4 | 0 → 0 | 0 → 0 |
| Référence donor-tableau-de-bord | **8** : color-contrast [serious] ×6, link-in-text-block [serious] ×2 | **8** : color-contrast [serious] ×6, link-in-text-block [serious] ×2 | **3** : region [moderate] ×3 | **3** : region [moderate] ×3 | 7 → 7 | 1 → 1 | 0 → 0 | 0 → 0 |
| **Total** | **8** | **8** | **8** | **8** | **8 → 8** | **5 → 5** | **0 → 0** | **0 → 0** |

## 4. Corrections apportées

### Couche commune (`a11y.css`, `a11y.js`)

- Liens placés dans un texte soulignés, pour que la couleur dorée cesse d’être leur seul signal.
- Contour des champs à 3:1 étendu aux listes déroulantes et aux zones de texte, que les règles des pages masquaient.
- Contour de focus imposé : plusieurs pages l’annulaient par `outline:none`.
- Texte d’exemple des champs (`placeholder`) relevé au-dessus de 4,5:1.
- Marge de défilement sous les barres de navigation fixes, pour qu’un élément qui reçoit le focus reste visible.
- Mention de source des cartes Leaflet sur fond opaque.
- Les contenus ajoutés après le chargement (listes, onglets, cartes) sont traités dès leur arrivée, et plus seulement 2,5 secondes après l’ouverture.
- Tout élément porteur d’un `onclick` reçoit le focus et répond à Entrée et à Espace, y compris les lignes de tableau.
- Un libellé posé juste avant son champ sans attribut `for` lui est rattaché.
- Les fenêtres modales du portail professionnel reçoivent le rôle de dialogue, prennent le focus, se ferment par Échap et rendent le focus.
- La note « (ouvre une nouvelle fenêtre) » est masquée et sert de description aux liens, ce qui la sort du contenu hors repère.

### Écrans d’accès (`acces.js`) et page de connexion

- L’écran est un dialogue modal. Le reste de la page devient inerte tant qu’il est affiché : la tabulation et les lecteurs d’écran restent dans l’écran d’accès. Sur la page de connexion, il tient lieu de contenu principal.
- Titre de niveau 1, focus placé sur le premier champ ou sur le titre à chaque étape, focus rendu à la fermeture.
- Champs nommés (adresse courriel, code, signature), erreurs annoncées, étape annoncée (« Étape 1 sur 3 »).
- Texte de l’accord de confidentialité atteignable au clavier, ce qui permet de le faire défiler jusqu’au bout et de débloquer la case.
- Pastille du compte transformée en bouton avec un menu utilisable au clavier.

### Lexique (`lexique.js`)

- Fenêtre du lexique en dialogue modal, fermée par Échap, focus rendu au bouton.

### Pages

- Accueil : repère principal, portails en titres de niveau 2.
- Projet : repère principal, titres de section en vrais titres, bouton « Voir toutes les fonctionnalités » avec son état, contenu replié retiré de la lecture, en-têtes du tableau comparatif, page courante annoncée dans la navigation.
- Demande d’accès : les trois cases « espaces » étaient en `display:none`, donc hors d’atteinte du clavier. Elles reçoivent le focus, portent une coche quand elles sont choisies, et les erreurs sont annoncées. Après l’envoi, le focus va sur le message de remerciement.
- Administration : rubriques en boutons avec leur état, en-têtes de colonne nommés, cases à cocher agrandies.
- Récits : un seul repère principal qui contient le titre, la galerie et le formulaire ; déplacement de carte sans animation quand la personne le demande.
- Référentiel et Réseau : contour du champ de recherche.
- Espace receveur : titre de page, ordre des titres, menu « Plus » en bouton, interrupteurs des réglages avec rôle et état, tour guidé en dialogue, Échap pour le tour et les menus, messages éphémères annoncés, contrastes.
- Portail professionnel : titre de page, titres de carte, onglet courant annoncé, champs et repères de carte nommés, lignes de l’agenda et du fichier donneurs utilisables au clavier, messages éphémères annoncés, contrastes.
- Maturité : état déplié des dimensions annoncé, focus porté sur le résultat.
- Flux CTS et Flux donneurs : titre de page, état des deux boutons de vue, alternance des vues et animation de la carte suspendues quand la personne demande moins d’animations.

Les textes visibles sont inchangés. Les ajouts sont des libellés lus par les lecteurs d’écran : « Adresse courriel », « Code reçu par courriel », « Étape n sur 3 », « Texte de l’accord », « Mon compte », « Critère », « Actions », « Rubriques », « Centre ou région », « Données affichées sur la carte », « Rechercher une collecte », « Filtrer les collectes », « Votre question », « Langue de la traduction », « Type de message », « Tour guidé », « Vue affichée », « Carte des flux », « Fermer », et les titres masqués « Espace receveur·se », « Portail professionnel », « Flux CTS », « Flux donneurs ».

Aucun de ces libellés ne se trouve sur une page traduite (accueil, récits, référentiel, réseau) : le dictionnaire de traduction reste tel quel et le lot `traductions-05-accessibilite.js` n’a pas eu lieu d’être.

## 5. Couleurs modifiées

Chaque ligne corrige un contraste sous le seuil. La nouvelle teinte est soit une couleur déjà présente dans la palette de la page, soit la retouche la plus faible qui passe le seuil.

| Fichier | Élément | Avant | Après | Contraste avant | Contraste après | Seuil |
|---|---|---|---|---|---|---|
| `acces.js` | Pied de l’écran d’accès (« Hébergé en Suisse ») | `#5a5a72` | `#8686A1` | 2,78 sur `#12121e` | 5,25 | 4,5 |
| `a11y.css` | Contour des listes déroulantes et zones de texte | selon la page : or à 10–25 %, `#2A2A3E`, `#3a3a4d` | `#6B6B89` | 1,17 à 1,78 | 3,38 à 3,84 | 3 |
| `a11y.css` | Contour du sélecteur de langue | or à 45 % (`#605235`) | `#6B6B89` | 2,59 sur `#0a0a12` | 3,84 | 3 |
| `a11y.css` | Texte d’exemple des champs | `#757575` (défaut du navigateur) | `#8686A1` | 4,28 sur `#0a0a12` | 5,58 | 4,5 |
| `a11y.css` | Fond de la mention de source des cartes | blanc à 80 % | blanc opaque | lien `#0078A8` : 3,14 | 4,94 | 4,5 |
| `referentiel/`, `reseau/` | Contour du champ de recherche | `#3a3a4d` | `#6B6B89` | 1,78 sur `#0a0a12` | 3,84 | 3 |
| `admin/` | Contour des champs « Courriel » et « Nom et association » | `#3a3a4d` | `#6B6B89` | 1,67 sur `#12121e` | 3,62 | 3 |
| `acces/` | Contour des cases « espaces » | or à 25 % (`#40382f`) | `#6B6B89` | 1,61 sur `#12121e` | 3,62 | 3 |
| `pro/` | Bouton de période actif (« Jour ») | texte `#fff` sur `#C8A960` | texte `#0a0a12` | 2,26 | 8,73 | 4,5 |
| `pro/` | Bouton « Auj. » | texte `#fff` sur `#B89730` | texte `#0a0a12` | 2,80 | 7,05 | 4,5 |
| `pro/` | Bouton de période actif de la planification | fond `#a855f7`, texte blanc | fond `#9B4FE4` | 3,96 | 4,53 | 4,5 |
| `pro/` | Bouton « Collecte urgente » | fond `#E63946`, texte blanc | fond `#DC3643` | 4,17 | 4,51 | 4,5 |
| `pro/` | Étiquette « Normal » des itinéraires | `#8b8b9e` | `#A6A6B5` | 3,33 sur `#313c4e` | 4,63 | 4,5 |
| `pro/` | Étiquette « Prioritaire » | `#ff6b6b` | `#FF7B7B` | 4,13 sur `#463442` | 4,57 | 4,5 |
| `pro/` | Estimation « ~n dons » des itinéraires | `#8b8b9e` | `#9797A8` | 3,92 sur `#273142` | 4,56 | 4,5 |
| `pro/` | Contour du champ de BeeBot Pro | or à 15 % (`#27221e`) | `#6B6B89` | 1,25 sur `#0a0a12` | 3,84 | 3 |
| `pro/cycle.js` | Statuts « Absent·e » et « Ajourné·e » | `#8b8b9e` | `#9191A3` | 4,22 sur `#2a2a3a` | 4,55 | 4,5 |
| `receiver/` | Texte rouge en taille courante (5 endroits, dont le « 144 ») | `--red` `#DC2626` | `--rs` `#FF6B6B` | 3,47 à 3,71 | 6,03 à 6,46 | 4,5 |
| `receiver/` | Texte bleu en taille courante (12 endroits) | `--grn` `#3b82f6` | `--gs` `#60a5fa` | 4,45 sur `#172126` | 6,44 | 4,5 |
| `receiver/` | Initiales de la pastille du profil | `#fff` sur l’or | `#0D0D14` | 2,26 à 2,87 | 6,74 à 8,57 | 4,5 |
| `receiver/` | Jalons « à venir » de la communauté | opacité 0,5 | opacité 0,85 | 2,55 | 4,82 | 4,5 |
| `receiver/` | Titres non lus de la liste d’écoute | opacité 0,7 | opacité 0,85 | 3,73 | 4,82 | 4,5 |

Les jetons `--red` et `--grn` de l’espace receveur gardent leur valeur : seuls les textes de taille courante passent à la variante claire, déjà définie dans la palette. Les grands chiffres en rouge ou en bleu, qui dépassent 3:1, restent inchangés.

Autres changements visibles, sans changement de teinte :

- soulignement des liens placés dans un texte (accueil, projet, pages légales, pieds de page, écrans d’accès) ;
- coche « ✓ » sur une case « espace » choisie (demande d’accès), reprise de la convention des boutons Oui/Non de l’espace donneur ;
- cases à cocher de l’administration portées de 13 à 20 px ;
- contour de focus désormais visible sur les champs qui l’annulaient.

## 6. Passe au clavier sur l’accueil, les récits et la maturité

La passe a été conduite dans Edge par envoi de vraies touches (Tab, Maj+Tab, Entrée, Espace, Échap, flèches), avec capture d’écran aux arrêts examinés.

### Accueil

- Premier arrêt sur le lien « Aller au contenu », affiché à 8 px du bord avec son contour. Entrée déplace le focus sur le contenu principal, sans encadrer toute la page.
- Ordre relevé : lien d’évitement, nom du site (il ramène en haut de page), « Soutenir le projet », sélecteur de langue, les trois portails, les liens du bloc « Notre rôle », « Récits », « Code source public », « En savoir plus sur le projet », les trois liens du pied de page, le bouton « Lexique ». Il suit l’ordre visuel.
- Contour doré de 3 px relevé à chacun des 17 arrêts. La capture d’un portail sous focus montre un cadre net autour de la carte.
- En remontant avec Maj+Tab depuis le pied de page, l’élément qui reçoit le focus reste dégagé de la barre fixe (haut de l’élément à 540 px, bas de la barre à 69 px).
- Lexique : Entrée sur le bouton ouvre la fenêtre et place le focus dans le champ de recherche. Échap la ferme et rend le focus au bouton. Avant correction, Échap restait sans effet.

### Récits

- Ordre relevé : lien d’évitement, nom du site, « Proposer un récit », langue, puis dans le contenu « Proposer un récit », « Voir des exemples fictifs », les champs du formulaire dans l’ordre visuel, « Publication et retrait », « Envoyer mon récit », pied de page. 19 arrêts, tous avec contour.
- Entrée sur « Voir des exemples fictifs » affiche la carte, le récit et six vignettes. « Suivant » répond à Entrée, une vignette à Espace, et la vignette choisie porte `aria-current`.
- Les repères de la carte reçoivent le focus et portent le titre du récit.
- L’envoi du formulaire vide affiche « Indiquez un prénom ou un pseudonyme. » dans la zone d’état, que les lecteurs d’écran annoncent. Le focus reste sur le bouton d’envoi.
- Les flèches gauche et droite changent de récit hors des champs et restent sans effet pendant la saisie.
- La page n’ouvre aucune fenêtre : Échap n’y a rien à fermer.

### Maturité

- Ordre relevé : lien d’évitement, nom du site, les quatre champs de l’établissement, chaque dimension suivie de ses critères, puis les trois boutons. Tous les arrêts portent le contour.
- L’en-tête d’une dimension répond à Entrée et à Espace et annonce son état (`aria-expanded` passe de vrai à faux, puis revient). Avant correction, cet état restait muet.
- Espace coche un critère et le stade de la dimension passe aussitôt à 1.
- Entrée sur « Voir mon résultat » affiche le résultat et y porte le focus, sur le titre « Résultat ». Avant correction, le focus restait sur le bouton, sorti de l’écran par le défilement.
- La page n’a ni fenêtre ni lexique : Échap n’y a rien à fermer.

### Composants corrigés, vérifiés de la même façon

- Écran d’accès sur une page protégée : rôle de dialogue, titre de niveau 1, focus initial dans le champ « Adresse courriel ». Sept tabulations tournent entre le champ, « Recevoir mon code », « Demander un accès » et « Retour à l’accueil », sans jamais passer derrière l’écran. Une adresse invalide déclenche l’alerte « Adresse courriel invalide. ».
- Administration, session ouverte : la page redevient active, les rubriques répondent à Entrée et annoncent leur état, la pastille du compte ouvre son menu à Entrée (focus sur « Changer d’espace ») et le ferme à Échap (focus rendu à la pastille).
- Demande d’accès : la tabulation passe par les trois cases « espaces ». Espace coche la case, le bloc porte le contour de 3 px et la coche. Un envoi sans nom déclenche l’alerte « Indiquez votre prénom et votre nom. ».
- Portail professionnel : Entrée sur une carte de collecte ouvre sa fenêtre (dialogue nommé « Uni Mail », focus sur son premier bouton, croix nommée « Fermer »). Échap la ferme et rend le focus à la carte. Entrée sur une ligne du fichier donneurs ouvre la fiche. L’onglet courant est annoncé.
- Espace receveur : Échap ferme le formulaire de profil. « Plus » s’ouvre à Entrée et annonce son état, Échap le referme. Le tour guidé s’ouvre en dialogue avec le focus sur « Suivant → » ; Échap le ferme et rend le focus au bouton « Tour guidé ».

## 7. Ce qui reste, et pourquoi

- **Repères de la carte du portail professionnel (onglet Cartographie)** : axe-core signale 18 cibles trop proches (`target-size`). Les repères se chevauchent là où les lieux sont voisins et leur position vient de la géographie, cas prévu par l’exception « essentiel » du critère 2.5.8. Ils portent maintenant un nom, et la liste des collectes à côté de la carte donne le même accès.
- **Écrans Flux CTS et Flux donneurs** : ils se rafraîchissent seuls toutes les 20 à 30 secondes et le conseil de la salle d’attente change toutes les 12 secondes, sans bouton de pause (critère 2.2.2). Ce sont des écrans de téléviseur, sans personne aux commandes. L’alternance des deux vues de Flux CTS s’arrête dès qu’une vue est choisie et reste suspendue quand le système demande moins d’animations.
- **Cadre intégré des onglets « Flux CTS » et « Flux donneurs » du portail professionnel** : le relevé compte un arrêt sans contour sur le cadre lui-même. Le focus passe alors dans la page intégrée, qui affiche ses propres contours.
- **Termes du lexique dans les textes** (soulignés en pointillé) : leur bulle s’ouvre au clic ou au toucher. Au clavier, la définition se lit dans le lexique complet, ouvert par le bouton « Lexique ».
- **Titres de carte du portail professionnel** : ils sont exposés comme titres par des attributs (`role="heading"`). Les remplacer par de vraies balises demanderait de reprendre les feuilles de style de `pro/index.html`, `cycle.js` et `jumeau.js`.
- **Espace receveur** : le titre de niveau 1 est unique et masqué (« Espace receveur·se ») ; chaque vue garde son titre visible en niveau 2. Voir la décision 4.
- **Bordures de carte dorées à 8–25 %** : elles restent sous 3:1. Elles sont décoratives, le critère 1.4.11 ne les vise pas.
- **Interrupteurs éteints de l’espace receveur** : leur rail reste peu contrasté ; le bouton blanc qui coulisse porte l’état.
- **Lignes du journal du portail professionnel et titres de la liste d’écoute du receveur** : le contrôle « cliquables » les relève parce qu’ils affichent un curseur main. Aucune action ne leur est attachée.
- **Espace donneur** : les trois pages de référence gardent leurs résultats (tableau ci-dessus). Voir la décision 6.

## 8. Différences entre le design system de l’espace donneur et les autres pages

Les deux identités sont conservées. Le tableau sert à décider s’il faut les rapprocher.

| Sujet | Espace donneur (`donor/assets/styles.css`) | Autres pages |
|---|---|---|
| Organisation | Une feuille de style partagée, jetons dans `:root`, vérifiés par `donor/tools/check-contrast.js` | Jetons redéfinis dans le `<style>` de chaque page ; `a11y.css` pour la couche commune ; contraste vérifié page par page par l’audit |
| Fond | `#1A1A1A`, cartes `#212121`, surfaces `#282828` (gris neutres) | `#0a0a12`, cartes `#12121e` (noir bleuté) ; receveur `#0D0D14`, cartes `#161622` et `#1C1C2E` |
| Couleur d’accent | Orange `#F2A93B` (clair `#F7C167`, soutenu `#E08906`) | Or `#C8A960` (clair `#E8D5A3`, soutenu `#B89730`) ; le receveur ajoute le rouge `#DC2626` comme accent principal |
| Texte | `#F2F0EC`, secondaire `#AEACA7` (7,67:1), discret `#95918C` (5,56:1) | `#f0ece2`, secondaire `#8b8b9e` (5,90:1) ou `#b4b4c4`, discret `#8686A1` (5,58:1) ou `#8f8fa6` |
| Bordures | `#716D68` (3,39:1) pour cartes et champs | Or à 8–25 % pour les cartes (décoratif, sous 3:1) ; champs à `#6B6B89` (3,84:1) |
| Palette d’état | Orange pour l’alerte, rouge `#B3261E` pour le critique, bleu `#0F95F1` pour le positif ; le vert est écarté pour le daltonisme | Rouge `#E63946` et `#ff6b6b`, bleu `#60a5fa` pour le positif sur l’accès, l’administration, le receveur et le portail professionnel ; le vert `#52c27a` subsiste sur Récits, Référentiel et Réseau (baromètre, niveau de preuve, message de succès), toujours doublé d’un texte |
| Mode clair | Oui (`body.light-mode`, jetons recalculés) | Non |
| Polices | Playfair Display (titres), DM Sans (texte, 17 px), JetBrains Mono (chiffres) | Playfair Display et DM Sans (texte de 14 à 16 px selon la page) ; chasse fixe du système à la place de JetBrains Mono |
| Rayons | 16 px (cartes), 10 px (petits éléments), 12 px (boutons) | Cartes de 14 à 18 px selon la page, boutons de 8 à 12 px, pastilles à 99 px |
| Boutons | `.btn` : 13 × 24 px de marge interne, 16 px, graisse 600 ; `.btn-gold` en dégradé orange avec halo ; `.btn-outline` à bordure `#716D68` | Bouton principal en dégradé `#C8A960` → `#B89730`, texte `#0a0a12`, sans halo ; bouton secondaire à bordure dorée ; tailles propres à chaque page |
| Focus | Contour 3 px `#F2A93B` décalé de 2 px, avec halo pulsé (coupé en mouvement réduit) | Contour 3 px `#E8D5A3` décalé de 2 px, fixe |
| Lien d’évitement | Présent, au bord gauche | Présent (`a11y.js`), pastille or pâle à 8 px du bord |
| État d’un choix | Coche « ✓ » devant le libellé (`.qh-yn[aria-pressed="true"]`) | Fond et bordure dorés ; coche ajoutée sur la demande d’accès ; `aria-pressed` ou `aria-current` ailleurs |
| Cibles tactiles | 44 px pour les champs et boutons de discussion sur téléphone | 24 px vérifiés par axe-core ; pas de règle commune à 44 px |

## 9. Décisions à prendre

1. **Deux identités ou une seule.** L’espace donneur est orange sur gris neutre, le reste du site or sur noir bleuté. Le tableau de la section 8 liste les écarts. Les rapprocher toucherait l’identité visuelle : la décision vous revient.
2. **Vert sur Récits, Référentiel et Réseau.** La palette de l’espace donneur écarte le vert au profit du bleu pour les personnes daltoniennes. Ces trois pages gardent un vert (niveau du baromètre, niveau de preuve, message de succès), toujours accompagné d’un texte. Faut-il l’aligner sur le bleu ?
3. **Liens soulignés.** Les liens placés dans un texte sont désormais soulignés sur toutes les pages hors espace donneur. C’est le changement le plus visible de cette branche. L’autre voie conforme serait une couleur de lien à 3:1 du texte voisin, ce que l’or ne permet pas sur le gris du texte secondaire.
4. **Titre de l’espace receveur.** Le titre de niveau 1 est masqué et commun à toutes les vues. Donner à chaque vue son propre titre de niveau 1 visible demanderait de décaler d’un cran tous les titres de la page (16 titres de vue, une soixantaine de titres de carte, 14 titres d’élément).
5. **Feuille de style commune.** Les pages hors espace donneur redéfinissent leurs couleurs une à une. Une feuille partagée avec un vérificateur de contraste, sur le modèle de `donor/tools/check-contrast.js`, éviterait qu’un nouvel écart apparaisse à la prochaine page.
6. **Constats sur l’espace donneur.** Le script relève sur les pages de référence : six textes à 2,53:1 sur « Mon profil » (les jalons « 1 don », « 2 dons »…), deux liens sans soulignement, des options du test d’éligibilité (`.elig-opt`) et le bloc « Le savais-tu ? » sans accès au clavier, et la fenêtre d’accueil qui laisse la tabulation passer derrière elle. Ces points sont hors du périmètre de cette branche et restent à confirmer à la main.
7. **Scripts d’audit.** Ils sont restés hors du dépôt, avec leur jeu d’essai. Ils peuvent rejoindre `audits-accessibilite/` si vous souhaitez rejouer l’audit à chaque version.
8. **Mise en ligne.** `a11y.css`, `a11y.js`, `acces.js` et `lexique.js` changent sans changer de nom. Après le téléversement, un rechargement forcé du navigateur évite de garder les anciennes versions en cache.

## 10. Limites de cet audit

- Aucun essai avec un lecteur d’écran (NVDA, VoiceOver, TalkBack). Les noms, rôles et états sont vérifiés par axe-core et par lecture du code ; leur rendu vocal reste à écouter.
- Aucun essai sur téléphone. L’audit s’est fait dans une fenêtre de 1366 × 900 px : les menus propres au mobile (barre du bas de l’espace receveur, menu d’onglets du portail professionnel) restent à contrôler.
- Les versions traduites (anglais, allemand, italien, romanche) restent à auditer.
- L’administration et la relecture ont été vues avec quelques lignes d’essai ; les écrans d’accès avec un faux service de connexion. Le parcours réel (courriel, code, signature de l’accord) reste à refaire une fois au clavier.
- Les fenêtres du portail professionnel autres que le détail d’une collecte (notification des donneurs, campagne, modèle) reçoivent le même traitement par `a11y.js` ; elles restent à ouvrir une à une.
- Le mode démonstration de l’espace receveur a été audité vue par vue. Celui du portail professionnel correspond à son état par défaut.
- Le contraste calculé ignore les fonds apportés par un élément superposé qui n’est pas un ancêtre du texte, et retient la pire couleur d’un dégradé : il peut signaler à tort ou manquer un cas.
- Les préférences du système (mouvement réduit, zoom à 200 %, contraste élevé) ont été traitées par lecture du code, sans essai visuel.
