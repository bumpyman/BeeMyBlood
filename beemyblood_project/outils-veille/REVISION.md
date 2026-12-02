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
   - Reporter ensuite les mêmes corrections dans les pages de l'espace donneur (`donor/pages/eligibilite.html`, `guide.html`, `faq.html`, `tableau-de-bord.html`, réponses locales de `donor/assets/app.js`) et noter les changements dans le rapport.
7. Lancer aussi `python veille_collectes.py` : il relève le calendrier des collectes, ajoute les dates nouvelles à `recherche/collectes/historique.json` et met à jour `sites/beemyblood.ch/collectes/historique.json`, à mettre en ligne avec la page Collectes.

## 2. Référentiel de pratiques (chaque mois)

1. Lancer `python veille_pubmed.py`. Il rejoue les requêtes de `recherche/requetes_veille.json` depuis la dernière revue et écrit `recherche/veille/nouveautes_pubmed.json`. Il signale aussi les références publiées devenues introuvables.
2. Pour chaque article nouveau : lire son résumé sur PubMed (E-utilities, efetch). Décider : sans objet, renforce une fiche, modifie une fiche, justifie une nouvelle fiche. Ne rien citer sans avoir lu le résumé ou le document officiel.
3. Vérifier une fois par trimestre les pages des guides professionnels cités (OMS, AABB, ADRP, ISBT, EBA, EDQM, NHSBT, Lifeblood, Canadian Blood Services, EFS, Transfusion CRS Suisse) : nouvelle édition, lien cassé.
4. Mettre à jour les fiches dans `sites/beemyblood.ch/referentiel/pratiques.json` :
   - `revise_le` : date du jour pour chaque fiche relue, même sans changement ;
   - `revisions` : ajouter `{ "date": "AAAA-MM-JJ", "note": "…" }` quand le contenu change (référence ajoutée, verdict modifié, geste corrigé) ;
   - le verdict ne change que si une revue systématique, un essai ou une recommandation officielle le justifie.
5. Mettre à jour `derniere_revue` dans `recherche/requetes_veille.json`, ajouter les nouvelles requêtes utiles, et écrire le rapport `recherche/veille/rapport_referentiel_AAAA-MM.md` : articles examinés, fiches modifiées, fiches à créer, points à trancher.

## 3. Réseau d'acteurs (chaque trimestre)

Vérifier que les liens de `sites/beemyblood.ch/reseau/acteurs.json` répondent encore, et rouvrir les pages des organisations dont le rôle a pu changer. Dater la vérification (`verifie_le`).

## Règles communes

- Français simple, phrases courtes, pas de jargon ; textes d'interface de dix mots au plus.
- Aucune donnée inventée. Un chiffre vient d'une source ouverte pendant la revue.
- Les changements sont préparés sur une branche Git et dans un paquet de mise en ligne ; la mise en ligne reste manuelle (téléversement chez Infomaniak).
- Chaque rapport dit ce qui a été vérifié et ce qui ne l'a pas été.
