# Veille des prescriptions de Transfusion CRS Suisse, relevé du 14 décembre 2026

Source : https://vorschriften.blutspende.ch/fr/downloads/ (relevé par `veille_prescriptions.py`).

## En bref

- 179 documents en ligne. Un seul document a changé, en quatre langues.
- Aucun document de l'Article 7, de l'Article 18 ni de l'Article 6 n'a changé.
- Le changement touche les femmes enceintes RhD négatif. Il concerne les professionnels. Il ne touche pas le don de sang.
- Une phrase du Référentiel est à corriger, en cinq langues. Le condensé des assistants est à mettre à jour (version du document).

## Documents changés

« Analyses de médecine transfusionnelle chez le patient » (DOK 128), recommandations de l'ASMT et de Transfusion CRS Suisse.

| Langue | N° | Ancienne version | Nouvelle version | En vigueur dès |
|---|---|---|---|---|
| FR | 1145 | 14 (01/02/2026) | 15 | 10/12/2026 |
| DE | 1147 | 14 (01/02/2026) | 15 | 10/12/2026 |
| IT | 1146 | 11 (01/02/2026) | 12 | 10/12/2026 |
| EN | 2248 | 8 (01/02/2026) | 10 | 10/12/2026 |

Le script les compte comme « 4 nouveaux, 4 retirés » : chaque nouvelle version remplace l'ancienne sous le même numéro.

Aucune version annoncée avec une date d'entrée en vigueur future n'est apparue cette semaine. La version 3 de l'Article 18 (dès le 1er février 2027) reste suivie dans le condensé.

## Ce qui change dans la version 15 (texte français comparé mot à mot à la version 14)

1. **Génotypage RHD du fœtus (§ 7.1.4).** Chez une femme enceinte RhD négatif, l'analyse du sang de la mère qui donne le groupe RhD du fœtus est recommandée **dès la 16e semaine de grossesse**. Avant, c'était dès la 18e semaine. Le résultat sert à décider si une injection d'immunoglobuline anti-D est utile.
2. **Contrôle de grossesse entre la 8e et la 16e semaine (§ 7.1.1).** Ajout d'un renvoi : la recherche d'anticorps irréguliers suit le § 7.1.6.
3. **Anticorps pendant la grossesse (§ 7.1.6).** Si le dépistage est positif, on identifie l'anticorps et on détermine aussi l'antigène correspondant chez la mère.
4. **Rapport d'analyse (§ 6.3.1).** Le rapport doit contenir l'interprétation des résultats : leur importance clinique et les recommandations pour la transfusion et la grossesse.
5. **Schéma du § 5.4.1.** Ajout de la branche « non » à la question « indication confirmée ».
6. **Références.** La lettre d'experts n° 68 de la SGGG sur l'immunoglobuline anti-D est remplacée par la lettre n° 94. Les références aux textes de loi sur l'analyse génétique ne figurent plus dans la liste. Une coquille est corrigée (« besoins »).

Les autres écarts relevés par la comparaison sont des numéros de page et de référence décalés.

## Passages du site à corriger

### 1. Référentiel, fiche « Génotypage RHD fœtal avant l'immunoglobuline anti-D », premier point de `en_pratique`

La fiche donne la 18e semaine. La version 15 dit la 16e semaine.

La mention « comme recommandé en Suisse depuis 2020 » renvoyait à la lettre d'experts n° 68, que le document remplace par la n° 94. Je n'ai pas lu la lettre n° 94 : je propose donc de citer le document 1145, que j'ai lu.

| Fichier | Ligne | Texte actuel | Texte proposé |
|---|---|---|---|
| `sites/beemyblood.ch/referentiel/pratiques.json` | 1 (fichier sur une ligne) | Proposer le test à partir de la 18e semaine de grossesse, comme recommandé en Suisse depuis 2020. | Proposer le test à partir de la 16e semaine de grossesse, comme le recommandent Transfusion CRS Suisse et l'ASMT depuis décembre 2026. |
| `sites/beemyblood.ch/referentiel/pratiques.en.json` | 3138 | Offer the test from the 18th week of pregnancy, as recommended in Switzerland since 2020. | Offer the test from the 16th week of pregnancy, as recommended by Swiss Transfusion SRC and the SVTM since December 2026. |
| `sites/beemyblood.ch/referentiel/pratiques.de.json` | 1 (fichier sur une ligne) | … ab der 18. Schwangerschaftswoche anbieten, wie in der Schweiz seit 2020 empfohlen. | … ab der 16. Schwangerschaftswoche anbieten, wie von Blutspende SRK Schweiz und der SVTM seit Dezember 2026 empfohlen. |
| `sites/beemyblood.ch/referentiel/pratiques.it.json` | 3138 | Proporre il test a partire dalla 18ª settimana di gravidanza, come raccomandato in Svizzera dal 2020. | Proporre il test a partire dalla 16ª settimana di gravidanza, come raccomandato da Trasfusione CRS Svizzera e dall'ASMT da dicembre 2026. |
| `sites/beemyblood.ch/referentiel/pratiques.rm.json` | 3138 | Porscher il test a partir da la 18avla emna da gravidanza, sco recumandà en Svizra dapi 2020. | Porscher il test a partir da la 16avla emna da gravidanza, sco recumandà da Transfusiun CRS Svizra e da l'ASMT dapi december 2026. |

À faire avec cette correction, selon REVISION.md, section 2 :
- `revise_le` à la date de la correction et une entrée dans `revisions`, par exemple : « Semaine de grossesse passée de la 18e à la 16e (document 1145, version 15, en vigueur dès le 10/12/2026). »
- La même phrase figure dans `recherche/v3_suisse.json`, ligne 422 (fichier de travail du référentiel). Le corriger aussi pour qu'une prochaine génération ne remette pas la 18e semaine.
- Les noms des organisations en allemand, en italien et en romanche sont à vérifier avant la mise en ligne.

### 2. Condensé des assistants, entrée `DOK128` de `documents`

`controle_condense.py` sort en alerte (code 1) :
- « n° 1145 : version en ligne non reprise dans le condensé : v15 dès 10/12/2026 » ;
- « n° 1145 : version citée qui n'est plus en ligne ou a changé : v14 dès 01/02/2026 ».

| Fichier | Lignes | Texte actuel | Texte proposé |
|---|---|---|---|
| `sites/beemyblood.ch/api/condense-prescriptions.json` | 159 | `"version": "14",` | `"version": "15",` |
| idem | 160 | `"en_vigueur_des": "01/02/2026",` | `"en_vigueur_des": "10/12/2026",` |
| idem | 161 | `"empreinte": "0a77fc2fdb7b"` | `"empreinte": ""`, puis `python controle_condense.py --fixer-empreintes` |

Puis mettre `verifie_le` à la date du jour.

Les 25 repères professionnels qui citent ce document renvoient aux § 4.3, 5.5, 5.7, 8.1.3.1, 8.1.3.2, 8.3, 9.3.1, 9.4.1, 9.11, 10 et 10.1.1. Aucun de ces paragraphes n'a changé : leur texte reste juste. Leur `lu_le` peut passer à la date de la mise à jour. Aucune traduction des repères n'est à refaire.

### Aucune correction nécessaire

- Espace donneur (`donor/`), espace receveur (`receiver/`), portail professionnel (`pro/`), consignes des assistants (`api*.php`), lexique et traductions sous `outils-i18n` : aucun passage ne cite la semaine de grossesse du génotypage RHD fœtal.
- `receiver/index.html`, ligne 636, mentionne « allo-immunisation fœto-maternelle » sans délai ni règle : rien à changer.
- `obsolete/pro_old_index.html` contient d'anciennes règles sur les plaquettes RhD positif. Ces pages sont archivées : je ne propose rien.
- Page d'accueil et page projet : rien à changer.

## Ce que j'ai vérifié

- Le script a lu 179 documents, sans erreur.
- Le texte français des versions 14 et 15 du n° 1145 a été comparé mot à mot. J'ai lu la liste officielle des changements et le paragraphe 7.1.4 dans les deux versions.
- Les paragraphes cités par les repères professionnels sont identiques dans les deux versions.
- La recherche dans le site a porté sur : génotypage, RHD fœtal, semaine de grossesse, anti-D, immunoglobuline, fœtus, numéro 1145, DOK 128.
- `controle_condense.py` a été lancé : deux alertes sur le n° 1145, plus deux informations déjà connues (Annexe 7.7, n° 3391, non suivie dans le condensé ; inventaire plus récent que la vérification du condensé du 2 décembre 2026).

## Ce que je n'ai pas pu vérifier

- Les versions allemande, italienne et anglaise du document n'ont pas été comparées. Je suppose qu'elles portent les mêmes changements que la version française.
- La lettre d'experts n° 94 de la SGGG n'a pas été lue : ni sa date ni son contenu.
- La version anglaise est passée de 8 à 10. Une version 9 n'a pas été vue par la veille.
- `veille_collectes.py` (REVISION.md, section 1, point 7) n'a pas été lancé : la tâche planifiée ne le demande pas.
- Aucun texte du site n'a été modifié. Les corrections ci-dessus attendent la validation de David-Zacharie Issom.

## Suite donnée

Le 14 décembre 2026, David-Zacharie Issom a validé les corrections. Elles sont appliquées dans les cinq fichiers du Référentiel, dans `recherche/v3_suisse.json` et dans le condensé : version 15, date du 10/12/2026, empreinte recalculée, relecture datée du jour. La fiche porte une entrée de révision datée du 14 décembre 2026. `controle_condense.py` ne signale plus d'alerte.
