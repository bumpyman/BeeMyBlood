# Tenir BeeMyBlood à jour : procédure de veille et de révision

But : les informations du site, des fiches du référentiel et des assistants doivent rester exactes. Deux veilles tournent à date fixe. Rien n'est mis en ligne sans validation : chaque veille prépare les changements et un rapport.

## 1. Prescriptions de Transfusion CRS Suisse (chaque semaine)

Source : https://vorschriften.blutspende.ch/fr/downloads/ (articles, annexes, décisions, documents ; toutes les langues).

1. Lancer `python veille_prescriptions.py` depuis ce dossier. Le script relève la liste complète, télécharge les fichiers nouveaux ou modifiés dans `C:\beemyblood\veille\prescriptions` (hors du dépôt public : ces documents appartiennent à Transfusion CRS Suisse et ne sont pas republiés), en extrait le texte, puis met à jour `recherche/prescriptions/inventaire.json` et `recherche/prescriptions/JOURNAL.md`.
2. Lire la dernière entrée du journal. Pour chaque document nouveau ou modifié en français, lire le texte extrait (`C:\beemyblood\veille\prescriptions\texte\FR`) et le comparer à la version précédente quand elle existe.
3. Repérer les conséquences. Les documents qui touchent le public sont en priorité : Article 7 et ses annexes (7.1 médicaments, 7.2 Travelcheck, 7.3 Vaccine-Check, 7.4 prélèvement, 7.5 critères d'aptitude, 7.6 questionnaire médical, 7.7 formulaire d'information), Article 18 (vigilance), Article 6 (gestion de crise). Chercher dans le site (`sites/beemyblood.ch`, y compris les textes des assistants dans les fichiers `api*.php`, `donor/`, `receiver/`, `pro/`) tout passage contredit par la nouvelle version : âge, poids, délais entre deux dons, délais après un voyage, un vaccin, un médicament, etc.
4. Noter aussi les versions annoncées avec une date d'entrée en vigueur future : elles servent à préparer le site avant le changement.
5. Écrire le rapport `recherche/veille/rapport_prescriptions_AAAA-MM-JJ.md` : documents changés, passages du site à corriger avec le fichier et la ligne, texte proposé. Ne pas modifier la page d'accueil ni la page projet sans validation de David-Zacharie Issom.
6. Lancer `python controle_condense.py`. Il compare les documents cités dans `sites/beemyblood.ch/api/condense-prescriptions.json` (le condensé que lisent les quatre assistants : `api.php`, `donor/api.php`, `pro/api.php`, `receiver/api_receiver.php`) à l'inventaire : version, date d'entrée en vigueur, empreinte. Il signale aussi une version « à venir » dont la date est passée et un document de l'article 7 qui n'est pas suivi. Code de sortie 1 = condensé périmé.
   - Si le journal signale un changement de l'article 7 ou d'une annexe 7.x, ou si le contrôle sort en alerte : relire le texte extrait de la nouvelle version, corriger les points concernés du condensé avec nos propres mots (jamais de copie du texte officiel), mettre à jour les entrées de `documents` (version, date, empreinte vide), puis `python controle_condense.py --fixer-empreintes` et `verifie_le` à la date du jour.
   - Le jour où une version « à venir » entre en vigueur : déplacer ses points de `a_venir` vers les sections, retirer l'ancienne version de `documents`.
   - Repères professionnels (sections `repere_pro` du condensé, affichées dans le panneau Protocoles du portail et dans les réponses locales de BeeBot Pro) : ils citent le document n° 1145 « Analyses de médecine transfusionnelle chez le patient » et l'article 18 Vigilance. Quand l'un d'eux change, relire le paragraphe indiqué dans le champ `passage`, corriger le point, mettre `lu_le` à la date de lecture, puis reporter la phrase et ses quatre traductions dans un nouveau lot `outils-i18n/traductions-NN-@pro-*.js` (la clé est le texte français exact du point). Un point sans `refs` décrit la position de BeeMyBlood et renvoie au protocole de l'établissement.
   - La page `donor/pages/eligibilite.html` affiche au-dessus du tableau le document, son numéro, sa version et sa date, avec la date de relecture. Le contrôle compare son attribut `data-prescriptions` au condensé et sort en alerte au moindre écart : corriger alors le texte visible, l'attribut, `data-lu`, et reporter la phrase dans un nouveau lot `outils-i18n/traductions-NN-@donor-*.js`.
   - Reporter ensuite les mêmes corrections dans les pages de l'espace donneur (`donor/pages/eligibilite.html`, `guide.html`, `faq.html`, `tableau-de-bord.html`, réponses locales de `donor/assets/beebot.js`) et noter les changements dans le rapport.
7. Lancer aussi `python veille_collectes.py` : il relève le calendrier des collectes, ajoute les dates nouvelles à `recherche/collectes/historique.json` et met à jour `sites/beemyblood.ch/collectes/historique.json`, à mettre en ligne avec la page Collectes.

## 2. Référentiel de pratiques (chaque mois)

1. Lancer `python veille_pubmed.py`. Il rejoue les requêtes de `recherche/requetes_veille.json` depuis la dernière revue et écrit `recherche/veille/nouveautes_pubmed.json`. Il signale aussi les références publiées devenues introuvables.
2. Pour chaque article nouveau : lire son résumé sur PubMed (E-utilities, efetch). Décider : sans objet, renforce une fiche, modifie une fiche, justifie une nouvelle fiche. Ne rien citer sans avoir lu le résumé ou le document officiel.
3. Vérifier une fois par trimestre les pages des guides professionnels cités (OMS, AABB, ADRP, ISBT, EBA, EDQM, NHSBT, Lifeblood, Canadian Blood Services, EFS, Transfusion CRS Suisse) : nouvelle édition, lien cassé.
4. Mettre à jour les fiches dans `sites/beemyblood.ch/referentiel/pratiques.json` :
   - `revise_le` : date du jour pour chaque fiche relue, même sans changement ;
   - `revisions` : ajouter `{ "date": "AAAA-MM-JJ", "note": "…" }` quand le contenu change (référence ajoutée, verdict modifié, geste corrigé) ;
   - le verdict ne change que si une revue systématique, un essai ou une recommandation officielle le justifie ;
   - `cle` : numéro (à partir de 0) de la phrase de `en_clair` qui donne le résultat utile (ce qui marche, ce que ça change), affichée en gras et en italique sur le Référentiel et sur l'accueil ; les phrases se coupent après `.`, `!` ou `?` suivi d'une espace ; à revoir à chaque réécriture de `en_clair` (`integrer_v3.py` met 0 et le signale s'il manque), puis relancer `python resumer_referentiel.py`.
5. Mettre à jour `derniere_revue` dans `recherche/requetes_veille.json`, ajouter les nouvelles requêtes utiles, et écrire le rapport `recherche/veille/rapport_referentiel_AAAA-MM.md` : articles examinés, fiches modifiées, fiches à créer, points à trancher.

## 3. Réseau d'acteurs (chaque trimestre)

Vérifier que les liens de `sites/beemyblood.ch/reseau/acteurs.json` répondent encore, et rouvrir les pages des organisations dont le rôle a pu changer. Dater la vérification (`verifie_le`).

## 4. Chiffres par région et par groupe de population (chaque année, à la parution des rapports annuels)

Page : `sites/beemyblood.ch/chiffres/`, données `chiffres/chiffres.json`. Les rapports paraissent entre avril et juin ; STATPOP (population) paraît fin août.

1. Ouvrir le rapport annuel de chaque service : Transfusion CRS Suisse (`jahresbericht<année>.blutspende.ch`, page « Approvisionnement national en sang »), Blutspende Zürich (Geschäftsbericht), Transfusion interrégionale CRS (rapport de gestion, « Chiffres clés »), Transfusion CRS Fribourg (rapport d'activité), Service neuchâtelois et jurassien (rapport d'activité), Blutspende SRK Graubünden (Jahresbericht), Blutspende SRK Ostschweiz (Jahresbericht), Blutspendedienst Zentralschweiz (Jahresbericht, site bsd-luzern.ch), Servizio trasfusionale della Svizzera italiana (rendiconto.donatori.ch), HUG (communiqués et page du Centre de transfusion), Blutspende SRK Nordwestschweiz (chercher un premier rapport public). Les adresses de l'année écoulée sont dans le champ `source.url` de chaque chiffre.
2. Télécharger les PDF dans un dossier de travail hors du dépôt et lire le texte page par page (pypdf). Un graphique sans valeur écrite ne fournit aucun chiffre. Une valeur lue sur un graphique dont l'année est ambiguë est vérifiée en affichant la page.
3. Ajouter une entrée par chiffre nouveau dans `chiffres.json` : `id`, `service`, `region`, `theme`, `groupe`, `indicateur` (reprendre un libellé existant quand le sens est le même), `valeur`, `unite`, `annee`, `perimetre`, `definition` (celle du rapport, sinon « Le rapport ne précise pas la définition »), `type`, `source` (`titre`, `editeur`, `url`, `page`), `verifie_le`. Garder les années précédentes : elles font les séries de la vue « Évolution ».
4. Population : après la parution de STATPOP, refaire les calculs « Calcul BeeMyBlood » (champ `calcul`) avec la population au 31 décembre de l'année des dons, uniquement pour les périmètres qui coïncident avec des cantons entiers (Suisse, Fribourg, Saint-Gall avec les deux Appenzell). Revoir cette liste si un service change de périmètre.
5. Un chiffre qui n'a pas pu être relu, ou dont la définition manque, va dans `ecartes` avec sa raison.
6. Lancer `python controler_chiffres.py` (forme du fichier, champs obligatoires, calculs, adresses qui répondent ; option `--sans-reseau` pour ne contrôler que la forme). Corriger chaque erreur.
7. Un libellé d'indicateur, de groupe, de région ou d'unité nouveau reçoit ses quatre traductions dans un lot `outils-i18n/traductions-NN-*.js`, puis `node assembler.js`. Changer `?v=` de `chiffres.json` dans `chiffres/index.html` et `data-version` de `i18n.js`.
8. Écrire le rapport `recherche/veille/rapport_chiffres_AAAA.md` : chiffres ajoutés, chiffres écartés, services sans publication.

## 5. Défis de la page projet (à chaque modification d'un constat)

Les défis affichés sur la page projet viennent du champ `constat` de `recherche/etat_de_l_art_2026-12.json`. Leurs traductions sont dans `recherche/etat_de_l_art_2026-12.traductions.json` (anglais, allemand, italien, romanche), avec le texte français traduit dans le champ `fr`.

1. Toute modification d'un `constat`, par exemple après la veille hebdomadaire d'hémovigilance ou des prescriptions, demande de mettre à jour son entrée dans le fichier de traductions : les quatre traductions, et le champ `fr` recopié à l'identique du nouveau constat. Un constat ajouté reçoit une nouvelle entrée.
2. Relancer `python publier_etat_de_l_art.py`. Une traduction dont le champ `fr` ne correspond plus au constat n'est pas publiée : ce défi s'affiche en français dans toutes les langues, et le script le signale dans sa sortie (« affichés en français faute de traduction à jour »).
3. Changer `?v=` de `etat-de-l-art.json` dans `sites/beemyblood.ch/projet/index.html`.
4. Un défi rapporté par le terrain porte `"origine": "terrain"` : source « Entretiens avec des médecins transfusionnistes » sans adresse ni nom, aucun niveau de certitude, pastille « Rapporté par le terrain » sur la page. Un chiffre n'y figure que s'il vient d'une source publique lue, donnée dans `appui_public`.

## Règles communes

- Français simple, phrases courtes, pas de jargon ; textes d'interface de dix mots au plus.
- Aucune donnée inventée. Un chiffre vient d'une source ouverte pendant la revue.
- Les changements sont préparés sur une branche Git et dans un paquet de mise en ligne ; la mise en ligne reste manuelle (téléversement chez Infomaniak).
- Chaque rapport dit ce qui a été vérifié et ce qui ne l'a pas été.
