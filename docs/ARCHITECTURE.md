# Architecture

État du code au 23 décembre 2026. BeeMyBlood est un prototype de recherche, pas un dispositif médical (voir `README.md`).

## Vue d’ensemble

```
Navigateur ── pages statiques (HTML, JavaScript sans étape de construction) ── Infomaniak, Genève
   │                └── scripts PHP ──┬── api.anthropic.com        assistants (BeeBots)
   │                                  ├── blutspende.ch, hug.ch    stocks, collectes, annonces, questionnaire
   │                                  ├── news.google.com          actualités
   │                                  └── mail.infomaniak.com      courriels à l’équipe
   ├── Supabase, Zurich : connexion par code, fonctions SQL, photos des témoignages
   ├── formsubmit.co : formulaire de contact de l’espace donneur
   └── jsDelivr, cdnjs, unpkg, Google Fonts, OpenStreetMap : bibliothèques, polices, cartes
```

La racine web est `beemyblood_project/sites/beemyblood.ch/`. Le fichier mis en ligne est celui du dépôt : `.github/workflows/deploiement.yml` l’envoie par FTPS à chaque fusion dans `main` qui la touche. Le dossier `obsolete/` n’est pas envoyé.

## Pages et modules JavaScript

| Partie | Pages | Modules |
|---|---|---|
| Public | `index.html`, `projet/`, `recits/`, `annonces/`, `collectes/`, `chiffres/`, `reseau/`, `referentiel/`, `audits/`, `accessibilite/` | `recits/recits.js`, `recits/partage.js`, `recits/qr.js`, `projet/benevole.js` ; le reste est dans les pages |
| Donneur | `donor/index.html`, `donor/pages/` (17 pages) | dans `donor/assets/`, chargés dans cet ordre : `outils.js`, `navigation.js`, `plein-ecran.js`, `accueil.js`, `affichage.js`, `stocks.js`, `beebot.js`, `centres.js`, `accessibilite.js`, `langue.js` ; puis, `mon-profil.js`, `questionnaire-hug.js`, `pdfjs/` |
| Receveur | `receiver/index.html` | `receiver/mon-suivi.js` (mesures, transfusions, prises du chélateur, carte d’urgence) |
| Professionnel | `pro/index.html`, `pro/flux/`, `pro/salle/`, `pro/maturite/`, `pro/soho/` | `pro/jumeau.js` (jumeau numérique), `pro/cycle.js` (agenda, dossiers, accueil, journal), `pro/soho/grille.js` |
| Accès | `acces/`, `connexion/`, `admin/`, `recits/relecture/`, `annonces/relecture/` | `acces.js` |

**Parties communes de l’espace donneur** : le menu, le tutoriel, le bas de page avec BeeBot et la liste des scripts sont écrits une seule fois dans `beemyblood_project/gabarits/donneur/`. `npm run gabarits` les pose dans les 17 pages, entre leurs repères `<!-- commun:… -->`. Le site reste fait de pages HTML complètes, sans étape de construction en ligne. `tests/unite/gabarits.test.js` refuse une page modifiée à la main entre ces repères.

**Le code n’est plus écrit dans les pages** (sauf quelques lignes propres à une page). Le code d’une page vit dans `page.js` à côté d’elle, celui de l’espace donneur dans `donor/assets/pages/`. Le portail professionnel est rangé en treize sujets dans `pro/portail/`, le jeu HémoRush en cinq dans `donor/assets/hemorush/` ; dans ces deux dossiers, `demarrage.js` se charge en dernier et contient tout ce qui s’exécute à l’ouverture. `tests/unite/pages-legeres.test.js` refuse un script de plus de 20 lignes dans une page.

Modules communs : `acces.js` (code par courriel, accord de confidentialité, droits par espace), `profil.js` (profil de la personne, délai entre deux dons, mode démonstration), `i18n/i18n.js` (cinq langues, dictionnaires assemblés dans `outils-i18n/`), `lexique.js`, `partage.js`, `a11y.js`, `assets/theme.js`, `assets/nettoyer-html.js` (nettoyage des réponses des assistants).

La protection des espaces réservés est de deux natures. Les données sont protégées par la base. Les **pages**, elles, sont des fichiers publics : `acces.js` en masque le contenu, il ne le rend pas secret.

### Jumeau numérique

`pro/jumeau.js` : événements discrets dans un tas binaire, huit flux aléatoires séparés par réplication (graine fixée), 10, 30 ou 100 réplications, intervalles de confiance de Student à 95 %, loi de Little contrôlée à chaque réplication. L’écran Phénotypes est un modèle distinct, plus simple, dans `pro/index.html` (`twinRun`).

## Scripts PHP

| Script | Rôle | Protection |
|---|---|---|
| `api.php`, `donor/api.php`, `pro/api.php`, `receiver/api_receiver.php` | Relais vers l’assistant | `api/garde.php` : origine, taille, débit par adresse et par jour, erreurs génériques |
| `api/donnees.php` | Stocks, collectes, actualités, annonces | Cache 1 h ; `force=1` au plus toutes les 2 min |
| `api/collectes.php` | Calendrier complet, environ 70 requêtes | Cache 12 h, verrou ; `force=1` au plus toutes les 10 min |
| `api/questionnaire-hug.php` | Compare le questionnaire local à celui des HUG | Cache 24 h |
| `api/partage.php` (par `stocks/`) | Aperçu et image de partage | Hôte pris dans une liste |
| `api/notif.php` | Courriel à l’équipe | Secret partagé, comparaison à temps constant |
| `api/centres.php`, `api/condense-prescriptions.php`, `api/garde.php` | À inclure | Les deux derniers répondent 404 à un appel direct |

Les adresses lues par le serveur sont écrites dans le code. `config.php` (clé, SMTP, secret) est hors du dépôt. `api.php`, à la racine, n’est appelé par aucune page.

## Base de données (Supabase, PostgreSQL)

19 tables, toutes avec RLS et **sans aucune politique** : aucune lecture ni écriture directe. Tout passe par des fonctions `security definer` à `search_path` fixé, qui vérifient elles-mêmes qui appelle.

| Script de `supabase/` | Tables | Appel sans compte |
|---|---|---|
| `schema.sql` et `2026-09-08-*` | `admins`, `demandes_acces`, `acces`, `nda_versions`, `signatures_nda`, `journal_acces` | `demander_acces`, `nda_courant` |
| `2026-09-09-cycle-du-don` | `cd_parametres`, `cd_donneurs`, `cd_reservations`, `cd_consentements`, `cd_journal`, `cd_evenements` | `cd_evenement` (compteur anonyme) |
| `2026-09-30-profils` | `profils` (données de santé saisies par la personne) | aucun |
| `2026-11-27-recits`, `2026-12-02-recits-*` | `recits`, `recits_relecteurs`, `recits_modifications` | `recits_publies`, `recit_proposer`, `recits_participation` |
| `2026-12-02-annonces-audits` | `annonces`, `audits` | `annonces_publiees`, `annonce_proposer` |
| `2026-12-02-benevoles` | `benevoles` | `benevole_proposer` |

Ce tableau donne l’intention des scripts. L’ouverture réelle est plus large : voir `docs/SECURITE.md`, constat 1. Deux politiques portent sur le stockage des photos (`recits`, espace public) : dépôt ouvert à tous, suppression réservée à la relecture. L’administration est définie par le courriel du compte (`admins`) ou par l’espace `developpeur`.

Les scripts sont exécutés à la main dans l’éditeur SQL : le dépôt ne prouve pas ce qui est en service.

## Données de référence

- `api/condense-prescriptions.json` : règles du don, avec le document, la version et la date de chaque point. Contrôle : `outils-veille/controle_condense.py`.
- `referentiel/pratiques.json` : 317 fiches avec verdict et sources. `chiffres/chiffres.json` : chiffres relus à leur source.
- `recherche/` : journaux de veille et de vérification.

## Contrôles

| Commande | Contenu |
|---|---|
| `npm test` | Logique (compatibilité, délais du don, jumeau numérique, suivi) et scripts PHP, coupés d’internet |
| `npm run test:navigateur` | Chaque page dans Chromium, règles de sécurité, essais d’injection |
| `npm run test:sql` | Scripts SQL rejoués sur une base jetable, droits de chaque type de compte |
| `npm run syntaxe`, `npm run lint`, `npm run composants` | Syntaxe, analyse statique avec cliquet, inventaire des composants |

Après un changement de structure, `node tests/outils/empreinte-pages.js <copie du site avant>` compare chaque page avant et après (contenu, fonctions, erreurs, captures).

`.github/workflows/controles.yml` les lance sur chaque demande de fusion, sans secret et avec un jeton en lecture seule.
