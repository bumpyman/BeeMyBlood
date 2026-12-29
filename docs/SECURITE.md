# Revue de sécurité

Revue du code du 23 décembre 2026, sur demande du responsable du projet. Tout a été vérifié en local : aucune requête n’a été envoyée au site en ligne, à Supabase ni à un service tiers. Ce document décrit des constats et des corrections. Il ne vaut ni certification, ni conformité, ni test d’intrusion.

Les numéros de ligne des points corrigés renvoient à la version `95da4ac`.

## Base de données : durcissement appliqué le 27 décembre 2026

Le responsable du projet a lancé `supabase/2026-12-27-durcissement.sql` dans Supabase ce jour-là. Les constats 1 à 5 et 7 sont donc fermés ; 6 et 8 restent à traiter. L’application a été annoncée par le responsable, elle n’a pas été contrôlée depuis ce dépôt. Preuves locales : `bash tests/sql/lancer.sh`, qui montre chaque défaut avec les scripts en service, puis sa correction.

| N° | Gravité | Constat | Emplacement |
|---|---|---|---|
| 1 | Élevée | **Le journal d’audit s’écrit sans compte.** `cd_journal_ajouter` ne vérifie pas qui appelle, et aucun script ne la ferme : PostgreSQL ouvre toute nouvelle fonction à tous. Une personne non connectée peut ajouter « Consentement signé » au journal. `cd_semer_demo` est ouverte de la même façon. | `2026-09-09-cycle-du-don.sql:136`, `:156` |
| 2 | Élevée | **Le formulaire public accepte l’espace « développeur »**, qui donne tous les droits d’administration. L’écran d’administration le cochait d’avance (corrigé dans la page) ; une approbation sans liste l’accorde encore. | `2026-09-08-role-developpeur.sql:11`, `2026-09-08-multi-espaces.sql:30` |
| 3 | Moyenne | **La chaîne du journal ne se vérifie pas toujours.** L’empreinte porte sur le texte entier, mais le texte est coupé à 200 et 1000 caractères avant l’écriture. Elle dépend aussi du fuseau de la session. Deux écritures simultanées peuvent partir de la même entrée. Aucune fonction ne contrôle la chaîne. | `2026-09-09-cycle-du-don.sql:136-147` |
| 4 | Moyenne | **Le journal affirme un contrôle qui n’a pas lieu** : « code à usage unique vérifié ». Le code est une constante affichée à l’écran et comparée dans le navigateur. | `2026-09-09-cycle-du-don.sql:342`, `pro/cycle.js:243` |
| 5 | Moyenne | **Dépôts sans limite globale** pour les témoignages, les demandes d’accès (un courriel à l’équipe chacune) et les images. L’espace d’images est public : un fichier déposé est lisible à son adresse avant toute relecture. La proposition limite le nombre ; rendre l’espace privé demande aussi de changer les pages. | `2026-11-27-recits.sql:179`, `2026-09-08-multi-espaces.sql` |
| 6 | Moyenne | **Rejouer `schema.sql` seul ferme le site** : il retire les droits de toutes les fonctions et remet d’anciennes versions. L’en-tête annonçait « rejouable » ; un avertissement a été ajouté. | `schema.sql:236` |
| 7 | Faible | Codes d’invitation tirés avec `random()`, prévisible. Portée réduite : le courriel du compte doit aussi correspondre. | `schema.sql:101` |
| 8 | À décider | Un compte professionnel lit et modifie les dossiers de **toutes** les régions (`cd_etat`, `cd_exporter`). Sans effet avec des données fictives, à cloisonner avant toute donnée réelle. | `2026-09-09-cycle-du-don.sql` |

### À vérifier dans la console Supabase

L’administration dépend du courriel inscrit dans le jeton. Si l’inscription par mot de passe était ouverte **sans confirmation du courriel**, n’importe qui pourrait créer un compte à l’adresse d’un administrateur. Vérifier : confirmation du courriel active, inscription par mot de passe et anonyme désactivées, liste des comptes `developpeur`, entrées du journal signées « système ». Les requêtes de lecture sont à la fin de la proposition.

## Corrigé dans cette version

| N° | Gravité | Constat | Emplacement d’origine | Test |
|---|---|---|---|---|
| 9 | Élevée | **Script déposé par un tiers et exécuté chez une autre personne.** Le nom d’une demande d’accès s’affichait sans échappement. Il suffisait de demander un accès pour l’adresse d’une autre personne avec un nom contenant du HTML : une fois la demande approuvée, le script s’exécutait dans sa session. | `acces.js:216`, `:297`, `:301` | `injection.test.js` |
| 10 | Moyenne | **Assistants ouverts à tous les sites, sans limite** pour trois relais sur quatre ; historique et question sans borne de taille ni de type. Risque : factures de l’API. | `api.php:26`, `donor/api.php:28`, `pro/api.php:25`, `receiver/api_receiver.php:23` | `relais.test.js` |
| 11 | Moyenne | **Réponses des assistants insérées comme du HTML** : une consigne glissée dans une question pouvait produire un script. | `donor/assets/beebot.js:153`, `pro/index.html:2423`, `receiver/index.html:806` | `injection.test.js` |
| 12 | Moyenne | **En-tête `Host` utilisé pour lire les données et écrire les liens** de la page de partage : requête du serveur vers un hôte choisi par le visiteur, puis image mise en cache. L’exploitation dépend du routage de l’hébergeur. | `api/partage.php:20` | `donnees.test.js` |
| 13 | Moyenne | **`force=1` sans limite** : 18 requêtes sortantes par appel à `donnees.php`, environ 70 pour `collectes.php`, verrou ignoré. | `api/donnees.php:46`, `api/collectes.php:31` | `donnees.test.js` |
| 14 | Faible | Texte lu sur un site tiers placé dans un attribut `onclick` avec un échappement incomplet. | `donor/assets/stocks.js:93`, `:103` | `injection.test.js` |
| 15 | Faible | Détail des erreurs de l’API et du réseau envoyé au navigateur. Seul le type d’erreur va maintenant au journal du serveur. | `api.php:140-152`, `receiver/api_receiver.php:122` | `relais.test.js` |
| 16 | Faible | Aucun en-tête de sécurité. | `.htaccess` | `pages.test.js` |
| 17 | Faible | Ancien mot de passe de démonstration écrit dans une condition toujours fausse. **Il reste dans l’historique et dans `obsolete/pro_old_index.html` : s’il a servi ailleurs, le changer.** | `pro/index.html:1522` | |
| 18 | Faible | Exports CSV : une cellule commençant par `=` était lue comme une formule. | `pro/cycle.js:284` | `don.test.js` |
| 19 | Faible | pdf.js 3.11.174 est touché par CVE-2024-4367 (police piégée dans un PDF). Le site n’ouvre que son propre fichier ; l’évaluation de code est maintenant coupée. | `donor/pages/questionnaire.html:640` | `pages.test.js` |

Défauts de fonctionnement corrigés au passage : l’en-tête d’espace de travail Anthropic n’était jamais envoyé (`[…] + […]` garde les premières clés) ; un groupe « non communiqué » par le baromètre entrait à zéro dans le jumeau numérique ; le compteur de prises du chélateur perdait un jour après le passage à l’heure d’hiver.

## Ouvert, sans correction ici

- **Bibliothèque de connexion non figée** (moyenne). `@supabase/supabase-js@2` est chargée sans version exacte ni empreinte, y compris dans l’administration. Marche à suivre dans `docs/COMPOSANTS.md`.
- **Formulaire de contact** (moyenne, vie privée). `donor/pages/contact.html:538` envoie nom, courriel et message à formsubmit.co. Ni la page Confidentialité ni le `README` ne le mentionnent. À remplacer par un script du site, ou à déclarer.
- **Politique de contenu.** Les règles sur les scripts sont en observation (`Content-Security-Policy-Report-Only`). Avant de les appliquer : parcourir le site en ligne, console ouverte, cartes et connexion comprises. `'unsafe-inline'` reste nécessaire tant que les scripts et les `onclick` sont dans les pages.
- **238 affectations de HTML variable** (`innerHTML`…) sont comptées par ESLint. Le compte ne peut que baisser. Les zones qui affichent des données d’autres personnes ont été relues ; les autres non, une par une.
- **Deux adresses de courriel personnelles** figurent dans `supabase/schema.sql:20`, dépôt public compris.
- `api.php`, à la racine, n’est appelé par aucune page : le retirer réduirait l’exposition.
- Le déploiement utilise `actions/checkout@v4` : figer l’action sur l’empreinte d’un commit, et rendre les contrôles obligatoires avant fusion dans `main`.

## Secrets

Recherche par motifs (clés Anthropic, OpenAI, AWS, Google, GitHub, Supabase, clés privées, jetons) dans l’arborescence et dans les 122 commits présents ici. Trouvé : la clé **publique** `anon` de Supabase, dans huit fichiers (rôle vérifié : `anon`, publique par conception), et l’ancien mot de passe du constat 17. La copie examinée est un historique tronqué, qui commence le 3 décembre 2026 : les commits antérieurs n’ont pas été vus.

## Limites

Non examinés : le contenu réel de la base, les réglages de Supabase et d’Infomaniak, `config.php`, le comportement d’Apache (en-têtes essayés avec un serveur local qui lit `.htaccess`), les scripts Python de veille, les dépendances de `donor/tools/`.

Signaler une faille : contact@beemyblood.ch.
