# Vérification du tableau « état de l’art » (3 décembre 2026)

Relecture source par source des 35 constats de `etat_de_l_art_2026-12.json`, avant publication. Chaque constat porte désormais un champ `verification` (statut, ce qui a été lu, extrait, publiable) et une `certitude` sur 4 niveaux.

## Méthode

- Pages web (rapport 2025 de Transfusion CRS Suisse, PubMed, OMS, OFSP, ZHAW, EUR-Lex) : texte lu dans le navigateur intégré, y compris les blocs repliés.
- PDF (Swissmedic 2024, communiqué HUG, Prescriptions, guide 2026) : WebFetch n’a lu aucun de ces PDF (contenu compressé). Le fichier rapatrié par WebFetch a été lu en entier par extraction du texte, puis les passages ont été recherchés et lus directement. Il n’y a donc pas eu deux lectures résumées, mais une lecture intégrale du texte.
- Toutes les adresses de source répondent (code 200 ; 202 pour data.europa.eu).

## Résultat

- 21 confirmés, 14 corrigés, 0 non confirmé. Les 35 sont publiables.
- Certitude : élevée 13, modérée 12, faible 6, très faible 4.
- Rapport d’hémovigilance 2025 de Swissmedic : toujours inaccessible. La page Hémovigilance (https://www.swissmedic.ch/fr/product-safety/haemovigilance) ne renvoie qu’au rapport 2024 ; l’adresse `haemovigilance-report-2025.html` renvoie une erreur 404.

| id | statut | ce qui a été lu | correction |
|---|---|---|---|
| 1-a | confirmé | Rapport TCRS 2025, page approvisionnement et page d’accueil | |
| 1-b | confirmé | Rapport TCRS 2025, « Développement du marché » | |
| 1-c | confirmé | Résumé PubMed 25900049 | |
| 1-d | corrigé | Page du projet ZHAW | Population précisée (18 à 45 ans, au moins 1 don) ; explication par le fer retirée, absente de la source |
| 2-a | confirmé | Rapport TCRS 2025 | |
| 2-b | confirmé | Résumé PubMed 32355471 | |
| 2-c | corrigé | Rapport TCRS 2025, sécurité | Ajout : le rapport juge le don sûr dès 65 ans |
| 2-d | corrigé | Résumé PubMed 25254022 | Ajout : enquête en ligne 2012-2013, échantillon non représentatif |
| 3-a | confirmé | Swissmedic 2024 p. 53-54 ; PubMed 40681464 ; Prescriptions Art. 8 v4 et annexe 8.5 | Source complémentaire : version 4 en vigueur au lieu de la version 5 (2027) |
| 3-b | corrigé | Rapport TCRS 2025 ; annexe 8.4 v4 ; PubMed 42313434 | Remarque fausse corrigée : le cas autochtone est le virus du Nil occidental ; annexe 8.4 v4 citée |
| 3-c | corrigé | Résumé PubMed 36654973 ; annexe 8.1 v3 | Les 11 432 donneurs n’étaient pas tous négatifs ; l’anti-HBc n’est recherché qu’en confirmation ou en cas d’antécédents pas clairs |
| 4-a | confirmé | Rapport TCRS 2025 ; PubMed 31574181 ; Swissmedic p. 54 | |
| 4-b | corrigé | Rapport TCRS 2025 | Formulé « aucune donnée publique trouvée » |
| 5-a | confirmé | Rapport TCRS 2025 | |
| 5-b | confirmé | Swissmedic 2024 p. 45-46 | |
| 5-c | corrigé | Communiqué HUG du 2.12.2024 (2 pages) | Ce sont les HUG qui le disent, pas le canton ; « atteint 60 poches », sans « environ » |
| 5-d | corrigé | PubMed 27723455 et texte PMC ; rapport TCRS 2025 | Contexte ajouté (projection 2016, demande 2025 en baisse) ; « données de 2014 » retiré |
| 6-a | confirmé | Swissmedic 2024 p. 31-32 | |
| 6-b | confirmé | Prescriptions doc. 1145 v14, chap. 9.11 p. 46 ; Swissmedic p. 16 | |
| 6-c | confirmé | Swissmedic 2024 p. 37 | |
| 6-d | corrigé | Swissmedic 2024 p. 41-43 | « déclarées » ajouté |
| 7-a | confirmé | Swissmedic 2024 p. 32-35, 41 ; guide 2026 ; PubMed 40628158 | |
| 7-b | confirmé | Swissmedic 2024 p. 43-44 ; guide 2026 | |
| 7-c | confirmé | Swissmedic 2024 p. 16-19 ; PubMed 40342068 | |
| 8-a | confirmé | Swissmedic 2024 p. 7-9 | |
| 8-b | confirmé | Swissmedic 2024 p. 10-12 | |
| 8-c | corrigé | 2 recherches PubMed relancées (1 résultat chacune) | Formulé « aucune donnée publique trouvée » |
| T-donnees-a | confirmé | Rapport TCRS 2025 | |
| T-donnees-b | confirmé | Swissmedic 2024 p. 5 et 36 ; guide 2026 | |
| T-donnees-c | corrigé | PubMed 27723455 et texte PMC | « en 2014 » retiré : les séries s’arrêtent en 2013 |
| T-equite-a | confirmé | Résumé PubMed 30283273 | |
| T-equite-b | corrigé | Rapport TCRS 2025, sécurité | « Depuis environ 2 ans » rattaché au rapport 2025 |
| T-equite-c | confirmé | Aide-mémoire OMS du 12 juin 2026 | |
| T-regl-a | corrigé | EUR-Lex art. 87 ; page OFSP | Seule la page de l’OFSP a été lue, pas l’accord : phrase ajustée |
| T-regl-b | corrigé | Prescriptions Art. 6 v1 ; EUR-Lex art. 62 à 64 | Les alertes de pénurie incombent aux établissements, pas aux États |

## Points à connaître

- Les Prescriptions ont une version en vigueur et une version future (1er février 2027) pour l’article 8 et l’annexe 8.4. Le tableau cite maintenant les versions en vigueur.
- Le ratio suisse de 27,7 dons pour 1000 habitants (T-equite-c) est un calcul de BeeMyBlood ; la population de l’OFS n’a pas été relue.
- Le statut général du fichier dit encore « Brouillon à faire relire par une médecin transfusionniste » ; il n’a pas été modifié.
