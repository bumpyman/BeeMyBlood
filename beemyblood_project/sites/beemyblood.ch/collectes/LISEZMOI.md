# Page Collectes : données et sources

La page montre l'offre de collectes de sang annoncée en Suisse romande (GE, VD, VS, FR, NE, JU, BE), par localité et par commune. Toutes les données viennent de sources officielles ouvertes. Aucune valeur n'est estimée.

## Fichiers

| Fichier | Contenu | Produit par |
|---|---|---|
| `localites.json` | Localités : code postal, nom, commune (numéro OFS, nom, canton), coordonnées | `outils-veille/reference_collectes.py` |
| `population.json` | Population résidante permanente par commune | `outils-veille/reference_collectes.py` |
| `historique.json` | Collectes relevées depuis le premier relevé, centres fixes, dates écartées | `outils-veille/veille_collectes.py` |

## Sources

### Localités et communes

- Titre : Répertoire officiel des localités avec le code postal et le périmètre (Amtliches Ortschaftenverzeichnis mit Postleitzahl und Perimeter), géodonnées de base n° 181.1.
- Éditeur : Office fédéral de topographie swisstopo.
- Adresse : https://data.geo.admin.ch/browser/index.html#/collections/ch.swisstopo-vd.ortschaftenverzeichnis_plz
- Fichier lu : https://data.geo.admin.ch/ch.swisstopo-vd.ortschaftenverzeichnis_plz/ortschaftenverzeichnis_plz/ortschaftenverzeichnis_plz_4326.csv.zip (CSV, coordonnées WGS84).
- État des données : 1er décembre 2026 (mise à jour mensuelle). Lu le 1er décembre 2026.
- Licence : conditions d'utilisation des géodonnées gratuites de swisstopo (OGD), https://www.swisstopo.admin.ch/ogd-conditions. Utilisation libre, y compris commerciale. Mention obligatoire : « © swisstopo ».

### Population

- Titre : Population résidante permanente et non permanente selon les niveaux géographiques institutionnels, la nationalité (catégorie), le sexe et l'âge, 2010-2025.
- Éditeur : Office fédéral de la statistique (OFS), Statistique de la population et des ménages (STATPOP). Numéro OFS : px-x-0102010000_101.
- Adresse : https://www.bfs.admin.ch/asset/fr/px-x-0102010000_101
- Accès : API PXWeb, https://www.pxweb.bfs.admin.ch/api/v1/fr/px-x-0102010000_101/px-x-0102010000_101.px
- Valeur gardée : population résidante permanente, total (toutes nationalités, tous sexes, tous âges), année 2025.
- Jour de référence : 31 décembre 2025. Publié le 20 août 2026. Communes dans leur état du 6 avril 2025. Lu le 1er décembre 2026.
- Licence : OPEN-BY, utilisation libre, obligation d'indiquer la source (« Source : OFS, STATPOP »).

### Correspondances entre états des communes

Le répertoire des localités décrit les communes au 1er décembre 2026, STATPOP au 6 avril 2025. La table officielle des correspondances du Répertoire officiel des communes de la Suisse (OFS) fait le lien :
https://www.agvchapp.bfs.admin.ch/api/communes/correspondances?includeUnmodified=false&startPeriod=06-04-2025&endPeriod=01-12-2026&format=csv

Trois communes des sept cantons sont concernées. Leur population est la somme des populations officielles des communes d'origine :

- Fétigny-Ménières (FR, n° 2056) = Fétigny (1295) + Ménières (443) ;
- Gurmels (FR, n° 2262) = Gurmels (4710) + Ulmiz (429) ;
- Moutier (JU, n° 6831) = Moutier (BE, n° 700 ; 7053).

Le territoire « Staatswald Galm » (FR, n° 2391) n'a pas de population dans STATPOP. Il est absent de la liste des communes.

### Collectes

- Calendrier de Transfusion CRS Suisse, https://www.blutspende.ch/fr/dates-de-collecte-de-sang, et calendrier du Centre de transfusion des HUG, https://www.hug.ch/don-sang/calendrier-collectes.
- Le calendrier de Transfusion CRS Suisse est lu en entier par `api/collectes.php` (toutes les pages de la liste officielle de chaque canton, environ 70 requêtes, relevé gardé douze heures). `api/donnees.php` n'en lit que la première page et sert de secours ; il fournit aussi le calendrier des HUG.
- Le calendrier ne montre que l'avenir. `veille_collectes.py` garde chaque relevé (voir `outils-veille/REVISION.md`, section 1). Premier relevé : 1er décembre 2026.

## Règles de calcul

- Une collecte est comptée une fois, par son adresse officielle. À Genève, une collecte publiée par les HUG et par Transfusion CRS Suisse (même jour, même code postal) compte une fois.
- Rattachement à une commune : par le code postal publié. Si le code postal couvre plusieurs localités, la localité du même nom est retenue, sinon la localité principale. Une localité à cheval sur plusieurs communes est rattachée à la commune qui réunit le plus d'adresses (colonne « Adressenanteil » du répertoire).
- Code postal absent du répertoire (cases postales, entreprise) : rattachement à la localité du même nom dans le canton. Cas du premier relevé : « 1211 Genève » (Centre de transfusion) et « 1708 Fribourg » (Transfusion CRS Fribourg). Le point sur la carte est celui de la localité (1201 Genève, 1700 Fribourg), pas celui du bâtiment.
- Les centres fixes paraissent dans le calendrier jour par jour. Ils sont montrés à part et ne comptent pas parmi les collectes. Leur liste peut être incomplète : le calendrier ne les annonce que pour les jours à venir.
- Une date placée plus de deux ans après le relevé est écartée du décompte et signalée dans le bloc « Méthode » (premier relevé : Fleurier, 30 novembre 2206).
- Collectes pour 10 000 habitants = collectes relevées ÷ population de la commune × 10 000.

## Limites

- La page décrit l'offre annoncée, pas le nombre de dons.
- Le premier relevé complet (2 décembre 2026) compte 616 collectes mobiles annoncées jusqu'en décembre 2027. Les cantons de Genève (3 collectes, deux semaines) et de Neuchâtel (8 collectes) publient peu de dates à l'avance : un petit nombre de collectes annoncées n'y signifie pas qu'il y a peu de collectes. L'image se complète au fil des relevés hebdomadaires.
- Une petite commune accueille peu de collectes. Le chiffre pour 10 000 habitants varie fortement quand la population est faible.

## Mise à jour

- Chaque semaine : `python veille_collectes.py` (dossier `outils-veille`), puis mise en ligne de `historique.json`.
- Chaque année, après la publication de STATPOP (fin août), et après une fusion de communes : `python reference_collectes.py`, puis mise à jour des dates de cette page et du paramètre `?v=` des fichiers dans `index.html`.
