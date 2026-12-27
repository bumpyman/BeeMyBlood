# Règles cliniques à faire relire

Relevé du 23 décembre 2026. La logique du site a été comparée aux sources que le dépôt cite lui-même, surtout `api/condense-prescriptions.json` (Prescriptions de Transfusion CRS Suisse, contrôlé le 2 décembre 2026) et `recherche/veille/rapport_exactitude_espace_donneur_2026-12.md`. **Aucune règle clinique n’a été modifiée.** Chaque point attend l’avis d’une personne compétente en médecine transfusionnelle. Les textes officiels n’ont pas été rouverts pendant cette revue.

## Échéance : 1er février 2027

De nouvelles versions des annexes 7.1, 7.3, 7.5, 7.6 et de l’article 8 entrent en vigueur. Le condensé les annonce, mais les textes du site décrivent les règles actuelles : test d’éligibilité, FAQ, réponses de BeeBot, questionnaire.

## Priorité haute

| N° | Règle du site | Source du dépôt | Emplacement |
|---|---|---|---|
| 1 | **Délai entre deux dons.** Trois règles coexistent : 84 jours (homme, ou sexe non indiqué) et 112 jours (femme), présentés comme « critères de Transfusion CRS Suisse » ; 3 et 4 mois ; 10 semaines. Toutes respectent le minimum. Mais 84 et 112 jours laissent faire 5 et 4 dons en 365 jours. | Annexe 7.4 : 10 semaines au moins ; en général 4 dons par an pour un homme, 3 pour une femme | `pro/cycle.js:127`, `:191` ; `profil.js:28`, `:162` ; `pro/index.html:1195`, `:2359` |
| 2 | **Décision « apte au don » avec l’hémoglobine d’un don passé.** Le champ de l’accueil est prérempli avec la dernière valeur du dossier, et la décision s’affiche avant toute mesure. | Article 7 : hémoglobine mesurée avant chaque don, avec la tension et le pouls (ces deux derniers ne sont pas demandés) | `pro/cycle.js:221` |
| 3 | **Âge accepté de 18 à 75 ans sans condition**, avec la phrase « Tous les critères de Transfusion CRS Suisse sont remplis ». | Annexe 7.5 : premier don dès 60 ans avec accord d’un médecin ; de 65 à 75 ans, donneurs réguliers avec évaluation annuelle | `pro/cycle.js:222` |
| 4 | **Phénotypes : probabilités fausses pour les profils rares.** Les antigènes d’un même système sont multipliés comme s’ils étaient indépendants. Pour Fy(a−b−), le calcul donne 5,8 % ; le même portail indique environ 0,01 % en Europe. L’écran peut conclure « Le stock local suffit ». | Contradiction interne : `pro/index.html`, réponses « Duffy » | `pro/index.html:3102` |
| 5 | **« Poches compatibles » compte les poches identiques.** Un antigène non coché est exigé absent, et le groupe ABO doit être le même. Une personne K+ peut recevoir une poche K−, une personne A une poche O. | Principe de compatibilité appliqué ailleurs dans le site | `pro/index.html:3102` |
| 6 | **Urgence vitale sans groupe connu : « CE O− (femmes) ou O+ (hommes >50 ans) ».** Rien n’est dit des hommes de 50 ans et moins ni des femmes de plus de 50 ans. Aucune source. | | `pro/index.html:1205`, `:2361` |
| 7 | **Recherche de produits : résultats inventés, présentés comme réels.** L’écran annonce une « interrogation en temps réel » des banques de sang, puis affiche des quantités tirées au hasard et une compatibilité fixe (100 % en Suisse) ou aléatoire, quels que soient le groupe et le phénotype demandés. Le bouton « Commander » confirme une commande transmise. Le mot « démonstration » n’apparaît pas dans l’onglet. | `README.md` : les espaces n’affichent que des données de démonstration | `pro/index.html:2010`, `:2041`, `:2279` |

## Priorité moyenne

| N° | Règle du site | Source du dépôt | Emplacement |
|---|---|---|---|
| 8 | Plaquettes conservées **5 jours**, plasma **3 ans**, dans le portail professionnel et les réponses de secours de BeeBot Pro. | Annexes 9.2 et 9.3 : 7 jours, 2 ans (déjà corrigé dans l’espace donneur) | `pro/index.html:1263`, `:2351`, `:2355` ; mode démonstration : `donor/pages/tableau-de-bord.html:631`, `flux.html:609`, `impact.html:212` |
| 9 | **Alerte du journal des symptômes** : essoufflement 10/10 seul ne déclenche rien ; il faut aussi une fatigue d’au moins 7, ou SpO2 < 95 %. | Le même écran demande d’appeler pour un essoufflement qui s’aggrave | `receiver/mon-suivi.js:163` |
| 10 | **Test d’éligibilité incomplet mais conclusif** : « Tous les voyants sont au vert » sans question sur la grossesse, une transfusion, un nouveau partenaire, les maladies. Une grande opération d’il y a 5 mois passe (délai : 6 à 12 mois). La tranche « 36 à 65 ans » ne signale pas le premier don dès 60 ans. | Annexe 7.5 | `donor/pages/eligibilite.html:382` |
| 11 | **Validité de la RAI** : 72 h ou 21 jours, seuils plaquettaires, ratio 4:4:1, doses de fibrinogène et d’acide tranexamique, seuils de la drépanocytose : aucune source. | | `pro/index.html:1175-1275`, `:2347-2361` |
| 12 | « ~3 vies » par don, retiré de la FAQ faute de source, est encore calculé dans le profil. | Rapport d’exactitude de décembre 2026 | `profil.js:157` |
| 13 | Un nouveau dossier sans don reçoit une date de dernier don fictive, il y a 400 jours. | | `pro/cycle.js:105` |

## Vérifié sans écart

- Les trois tables ABO et RhD (jumeau numérique, espace receveur, HémoRush) donnent exactement les 27 couples compatibles déduits des antigènes.
- Seuils de l’accueil : 125 et 135 g/l d’hémoglobine, 50 kg.
- Test d’éligibilité : 18 à 65 ans, 50 kg, 6 mois pour les voyages, 4 mois pour un tatouage, 10 semaines.
- Le jumeau numérique ne sert que des poches ABO et RhD compatibles. Il ne tient compte ni du système Kell, ni du phénotype étendu, ni du sexe et de l’âge de la personne : ses résultats portent sur des stocks, pas sur des patients.
- Aucun calcul de dose de chélateur dans le code. « Exjade® 20 mg/kg/j » est un texte de la patiente fictive.

Les points 1 et 4 sont inscrits dans les tests comme « à faire » : ils s’exécutent et montrent l’écart sans bloquer. Une fois la règle décidée, retirer la mention `todo`.
