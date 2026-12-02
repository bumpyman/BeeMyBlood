# Exactitude des faits de l'espace donneur, décembre 2026

Revue du 2 décembre 2026, branche `assistants-prescriptions`. Contenus revus hors mode démonstration : `donor/pages/tableau-de-bord.html` (liste `DAILY_FACTS` et texte initial), réponses locales de BeeBot dans `donor/assets/app.js` (tableau `KB`, message de secours), `donor/pages/eligibilite.html`, `donor/pages/guide.html`, `donor/pages/faq.html`. Ajout demandé en cours de route : la phrase sur les « 18 centres de don » répétée dans `donor/index.html` et `donor/pages/*.html`.

Trois verdicts : **confirmé** (source notée), **corrigé** (nouveau texte), **retiré** (aucune source ouverte pendant la revue). En cas de doute, le fait a été retiré.

## Sources ouvertes pendant la revue

Prescriptions de Transfusion CRS Suisse (texte extrait le 1er décembre 2026, `C:\beemyblood\veille\prescriptions\texte\FR`, hors dépôt) :

| Clé | Document | Version | En vigueur dès |
|---|---|---|---|
| A7 | Article 7, n° 3398 | 3 | 01.02.2026 |
| A7.1 | Annexe 7.1 Médicaments, n° 3397 | 4 (v5 dès 01.02.2027) | 01.02.2026 |
| A7.2 | Annexe 7.2 Travelcheck, n° 3579 | version interne 127 | 26.11.2026 |
| A7.3 | Annexe 7.3 Vaccine-Check, n° 3580 (n° 3648 dès 01.02.2027) | 7 | 17.12.2024 |
| A7.4 | Annexe 7.4 Modalités de prélèvement, n° 3394 | 1 | 01.07.2024 |
| A7.5 | Annexe 7.5 Critères d'aptitude, n° 3393 | 3 (v4 dès 01.02.2027) | 01.02.2026 |
| A7.6 | Annexe 7.6 Questionnaire médical, n° 3392 | 3 (v4 dès 01.02.2027) | 01.02.2026 |
| A8 | Article 8 Laboratoire, n° 3386 | 4 (v5 dès 01.02.2027) | 01.02.2026 |
| A9 | Article 9 Fabrication, n° 3380 | 3 | 01.07.2025 |
| A9.1 / A9.2 / A9.3 | Spécifications CE n° 3379 / plaquettes n° 3378 / PFC n° 3377 | 3 / 2 / 3 | 01.11.2026 / 01.02.2026 / 01.02.2026 |

Pages officielles :

- HUG1 : https://www.hug.ch/don-du-sang/donner-mon-sang (adresse, horaires, téléphone, courriel du CTS)
- HUG2 : https://www.hug.ch/don-du-sang/comment-se-deroule-le-don (étapes et durées, 450 ml, environ 1 h)
- HUG3 : https://www.hug.ch/don-du-sang/recommandations-apres-le-don (en fait la page « avant le don » : boire 1 l de plus, pas d'alcool ni de repas lourd 24 h avant, ne pas venir à jeun, 48 h pour plongée, escalade, compétition)
- HUG4 : https://www.hug.ch/don-du-sang/recommandations-apres-le-don-0 (pansement 2 h, volume remplacé le jour même, globules rouges en trois semaines, CTS 24 h/24 pendant 14 jours)
- HUG5 : https://www.hug.ch/don-du-sang/puis-je-donner-mon-sang (âge, 50 kg, 4 dons par an pour un homme, 3 pour une femme)
- HUG6 : https://www.hug.ch/don-sang/adaptation-criteres-aptitude-au-don-sang-don-sang-s-ouvre-plus-large-public (critères du 1er février 2026, approbation Swissmedic du 14 juillet 2025)
- HUG7 : communiqué des HUG du 10 juin 2025, https://www.hug.ch/sites/interhug/files/presse/2025.06.10_cp_journee_mondial_don_du_sang_2.pdf (700 dons par jour en Suisse, dont 50 à Genève)
- TCRS1 : https://www.blutspende.ch/fr/informations-pour-les-donneurs/faq-don-de-sang (450 ml, 10 à 12 semaines, 30 min avant de conduire, 48 h pour piloter, 12 h pour train ou bus)
- TCRS2 : https://www.blutspende.ch/en/facts-about-blood/blood-groups (répartition des groupes, O− donneur universel, 6 %)
- TCRS3 : https://jahresbericht2025.blutspende.ch/en/blood-donation/national-blood-supply (252'703 dons en 2025, 260'349 en 2024)
- OMS : https://www.who.int/news-room/fact-sheets/detail/blood-safety-and-availability (environ 120,4 millions de dons, données 2023, fiche du 12 juin 2026)
- CHUV : https://www.chuv.ch/de/stis/accueil/agenda/detail/news/64294-don-du-sang-inscrivez-vous (0800 148 148, 24 h/24)

## Tableau de bord, « Le savais-tu ? »

| # | Avant | Verdict | Source | Après |
|---|---|---|---|---|
| 1 | Plaquettes : durée de vie de 5 jours, pas de « stock tampon » | corrigé | A9.2 | Les plaquettes se conservent 7 jours seulement. C'est pourquoi les dons réguliers comptent autant. (aussi dans le texte affiché au chargement) |
| 2 | (démo) Duffy négatif < 1 % en Suisse, 68 % chez les personnes d'ascendance africaine | non revu | | Réservé au mode démonstration, inchangé |
| 3 | CTS de Genève : objectif de 50 à 70 dons par jour, critique sous 50, 20 poches pour un accident | corrigé | HUG7 | En Suisse, il faut environ 700 dons par jour, dont 50 dans le canton de Genève. |
| 4 | 48 heures entre le don et la mise à disposition de la poche | retiré | aucune | |
| 5 | 118,5 millions de dons par an dans le monde, la Suisse ~300'000 | corrigé | OMS, TCRS3 | Environ 120 millions de dons de sang sont collectés dans le monde. En Suisse, on a compté 252'703 dons en 2025. |
| 6 | PFC 3 ans à −25 °C, érythrocytes 42 jours à 4 °C, plaquettes 5 jours à 22 °C | corrigé | A9.1, A9.2, A9.3 | Plasma 2 ans à −25 °C ou moins, globules rouges jusqu'à 42 jours entre 2 et 6 °C, plaquettes 7 jours entre 20 et 24 °C sous agitation. |
| 7 | 7 agents infectieux : VIH, hépatites B et C, syphilis, HTLV, paludisme, CMV | corrigé | A8 (tableau des analyses obligatoires) | Chaque don est testé pour le VIH, les hépatites B, C et E et la syphilis. D'autres analyses s'ajoutent selon la situation. |
| 8 | Coût d'un concentré ~210 CHF, un don génère ~630 CHF | retiré | aucune | |
| 9 | 4 dons par an (homme), 3 (femme), délai minimum de 76 jours | corrigé | A7.4, HUG5 | En général 4 et 3 dons par an ; au moins 10 semaines entre deux dons de sang total. |
| 10 | Érythrocytaphérèse : globules rouges seuls, plasma restitué, 2x plus de CE | corrigé | A7.4 | L'érythrocytaphérèse permet de prélever deux concentrés de globules rouges en une seule séance. |
| 11 | Exsanguino-transfusion des nouveau-nés | retiré | aucune | |
| 12 | Origine du nom BeeMyBlood (abeille) | confirmé | énoncé du projet lui-même | inchangé |
| 13 | Aucune étude n'a montré d'effet néfaste ; carence en fer ; le CTS surveille ta ferritine | retiré | aucune | |
| 14 | Aucune association de donneurs en Suisse ; FFDSB 2'650 | retiré | aucune | |

## BeeBot, réponses locales (`donor/assets/app.js`)

La consigne `SYSTEM_PROMPT` d'app.js n'était envoyée nulle part et contenait des critères faux (plaquettes 5 jours, plasma 3 ans, 3 ou 4 mois entre deux dons, fièvre 4 semaines) : elle est remplacée par un commentaire qui renvoie au condensé partagé côté serveur. Trois réponses propres au personnage fictif sont désormais réservées au mode démonstration (`demo:true`, mécanisme déjà prévu par `findBestKBMatch`) : groupe et phénotype, « impact » (don n° 3 du 14 janvier), programme fratrie. Leur contenu est inchangé.

| Mots-clés | Avant (extrait) | Verdict | Source | Après (extrait) |
|---|---|---|---|---|
| éligible | 18 à 65 ans, plus de 50 kg | corrigé | A7.5 | 18 à 65 ans (premier don après 60 ans avec l'accord d'un médecin), 50 kg au moins, le centre décide |
| peur, aiguille | casque VR : −24 % de douleur, −40 % d'anxiété ; moins douloureux qu'une prise de sang | retiré (chiffres), corrigé | HUG2 | dire sa peur à l'équipe, piqûre brève, prélèvement ~10 min, casque VR présenté comme projet en cours |
| où donner | adresse, horaires ; « Uni Dufour cette semaine » | confirmé / retiré | HUG1 | adresse et horaires confirmés, collecte fictive retirée |
| douleur | piqûre de 2 s, −24 % avec VR, prélèvement ~10 min | corrigé | HUG2, HUG4 | piqûre brève, prélèvement ~10 min, repos et collation |
| durée | 35-45 min, 25 min avec pré-inscription | corrigé | HUG2 | environ 1 h, détail des étapes des HUG |
| donneur rare | ~30 donneurs rares en Suisse romande, « traitement royal » | retiré | aucune | phénotype étendu expliqué, renvoi au centre |
| rendez-vous | créneau « mardi 18 mars à 14h » | retiré | | OneDoc, site, téléphone et courriel des HUG (HUG1) |
| tatouage | 4 mois, aussi gastro-coloscopie et sang étranger | confirmé | A7.5 | version et rappel que le centre confirme ajoutés |
| voyage | 6 derniers mois, Travelcheck | confirmé, complété | A7.6, A7.5, A7.2 | ajout des délais paludisme (6 mois sans test, 4 mois avec test négatif) |
| médicaments | antibiotiques et anti-inflammatoires 4 semaines ; lithium, Topamax, antiépileptiques 4 semaines ; anticoagulants « discussion » | corrigé | A7.1, A7.5 | antibiotiques 2 semaines ; aspirine et ibuprofène : pas de don de plaquettes dans les 5 jours ; lithium 1 semaine ; Roaccutan, finastéride, Topamax, Depakine, Tegretol 1 mois ; Sintrom, Marcoumar 3 mois, autres anticoagulants 1 mois ; méthotrexate, Avodart 6 mois ; Neotigason 3 ans ; PrEP/PEP 4 mois |
| dentiste | 14 jours | corrigé | A7.5 | détartrage 24 h, extraction simple 1 semaine, intervention compliquée 2 semaines après les antibiotiques |
| vaccins | rage ou tétanos 12 mois, autres 4 semaines | corrigé | A7.3 | inactivés 48 h, hépatite A ou B 2 semaines, vivants 4 semaines, immunoglobulines (rage, tétanos) 12 mois |
| tests | HIV, hépatites B, C et E, syphilis, « si nécessaire » parvovirus B19 et hépatite A ; information « immédiate » | corrigé | A8 | parvovirus B19 et hépatite A recherchés à chaque don ; analyses selon la situation ; le centre informe si un résultat est confirmé |
| après le don | 30 min avant de conduire ; 12 h avant le sport | confirmé / corrigé | TCRS1, HUG4 | 30 min confirmé ; pansement 2 h, sport intense à éviter, 48 h plongée, escalade, compétition ; CTS 24 h/24 pendant 14 jours |
| avant le don | 1 à 1,5 l ; repas léger ; 25-30 min avec BeeMyBlood | corrigé | HUG3, HUG2 | 1 l de plus que d'habitude, pas à jeun, pas de repas lourd ni d'alcool 24 h avant, pièce d'identité, environ 1 h |
| fréquence | 3 mois (hommes), 4 mois (femmes) | corrigé | A7.4 | 10 semaines au moins ; en général 4 et 3 dons par an |
| données | secret médical, opposition à la réutilisation | non revu | | inchangé ; le formulaire d'information (annexe 7.7) n'a pas été relu |
| rétractation | téléphone 031 384 22 60 | corrigé | A7 (7.2.5) | rappel du don possible à tout moment sans justification, contacter le centre (HUG1) ; numéro bernois non vérifié retiré |
| tique | 4 semaines, « question 13c » | corrigé | A7.5 | 4 semaines sans symptôme ; numéro de question retiré (non vérifié) |
| compléments | acide folique, vitamines OK, fer OK | corrigé | A7.1, A7.5 | compléments en général acceptés ; fer : décision du médecin ; signaler une anémie traitée |
| alcool | pas d'alcool 24 h avant et après | corrigé | HUG3, A7.5 | 24 h avant (HUG) ; ivresse : pas de don |
| sport | 12 h minimum après ; 48 h sports à risque | corrigé | HUG3, HUG4 | pas de sport intense la veille, le jour et après ; 48 h plongée, escalade, compétition |
| grossesse, allaitement | 6 mois après l'accouchement ; allaitement 6 mois | corrigé / retiré | A7.5 | 12 mois après l'accouchement ; allaitement : aucun critère dans la v3, renvoi au centre |
| poids | 50 kg ; ~450 ml | confirmé | A7.5, TCRS1 | |
| âge | 18-65, première fois avant 60, jusqu'à 75 sur avis | corrigé | A7.5 v3 et v4 | règle actuelle détaillée, changement du 1er février 2027 signalé |
| VR | −24 % douleur, −40 % anxiété, +65 % rétention | retiré (chiffres) | aucune | projet en test |
| compatibilité | « Toi (B+) peux recevoir… » | corrigé | TCRS2 | O− donnable à tous en urgence, AB+ reçoit de tous, 6 % de O− ; lignes du personnage retirées |
| grossesse (2e entrée) | « question 18 », délai selon cas | corrigé | A7.5 | 12 mois après l'accouchement ; numéro de question retiré |
| opération | 3 dernières années, question 9 ; greffe = CID | corrigé | A7.6 v3 et v4, A7.5 | délais 1 mois / 6 à 12 mois ; 3 ans dans le questionnaire actuel, 12 mois dès le 1er février 2027 ; greffe d'une autre personne : exclusion |
| questionnaire | 18 questions ; gagner ~15 min | retiré | | le questionnaire se remplit le jour du don (HUG2) ; préparation possible avec BeeMyBlood |
| étapes | durées BeeMyBlood (2 min) | corrigé | HUG2 | étapes et durées des HUG |
| lounge | présenté comme existant | corrigé | HUG2 | présenté comme concept ; repos et collation réels |
| attestations | générées automatiquement par BeeMyBlood, attestation TPG | retiré | aucune | demander l'attestation au centre |
| flux | stocks 199 / 18 / 142 ; plaquettes 5 j ; plasma 3 ans ; objectif 50-70 dons | corrigé / retiré | A9.1-9.3, HUG7 | écran présenté comme démonstration ; conservations corrigées ; 700 dons par jour dont 50 à Genève |
| produits sanguins | CE 42 j, CP 5 j, PFC 3 ans ; indications | corrigé / retiré | A9.1-9.3 | CE 42 j à 2-6 °C, CP 7 j à 20-24 °C sous agitation, PFC 2 ans à −25 °C ; indications retirées |
| composition | ~500 ml, « jusqu'à 3 vies » | corrigé / retiré | TCRS1, A9 | 450 ml en général ; « 3 vies » retiré |
| actualités | février 2026 « Swissmedic » ; janvier 2025 gratuité dans la LPTh ; 2024 : 260'349 dons (−1,3 %) ; FFDSB 2'650 ; « première association de donneurs » | corrigé / retiré | HUG6, TCRS3 | critères du 1er février 2026 approuvés par Swissmedic le 14 juillet 2025 ; 252'703 dons en 2025 (260'349 en 2024) ; LPTh, −1,3 %, FFDSB et association retirés |
| message de secours | www.dondusang.ch | corrigé | HUG1 | lien vers la page don du sang des HUG ; 0800 148 148 confirmé (CHUV) |

## Page Éligibilité

| Point | Avant | Verdict | Source | Après |
|---|---|---|---|---|
| Formulaire | « Gain de temps : ~15 minutes » | retiré | | |
| Âge, poids, hémoglobine, fièvre, alcool | | confirmé | A7.5 | |
| Tatouage, piercing, maquillage, acupuncture, endoscopie, sang étranger | 4 mois | confirmé | A7.5 | |
| Nouveau partenaire, > 2 partenaires, chemsex, hépatite, VIH/syphilis, retour du partenaire | | confirmé | A7.5 | |
| Sexwork | 12 mois (4 si cessation) | corrigé (précision) | A7.5 | 12 mois ; 4 mois pour un rapport avec une personne qui a cessé depuis 12 mois au moins |
| CID : VIH, hépatites, drogue IV, poids, drépanocytose, thalassémie, greffe, MCJ | | confirmé | A7.5 | |
| Antibiotiques, isotrétinoïne, acitrétine, PrEP/PEP, dutastéride, finastéride, anticoagulants, méthotrexate, méthylphénidate, cannabis | | confirmé | A7.1, A7.5 | |
| Lithium, Topamax, Tegretol | 4 semaines | corrigé | A7.1 | lithium 1 semaine ; Topamax, Tegretol 1 mois |
| Rage, tétanos | 12 mois | corrigé | A7.3 | 12 mois pour les immunoglobulines après exposition |
| Autres vaccins | 4 semaines | corrigé | A7.3 | 48 h inactivés, 2 semaines hépatite A ou B, 4 semaines vivants |
| Paludisme, grossesse, désir de grossesse, ostéosynthèse, transfusion, tique, Guillain-Barré, Chagas | | confirmé | A7.5 | |
| Hygiène dentaire | 14 jours | corrigé | A7.5 | détartrage 24 h, extraction simple 1 semaine |
| Cancer | ≥ 12 mois après la fin du traitement | corrigé | A7.5 | 5 ans après le dernier traitement, si guérison ; premier don : décision du médecin |
| Fièvre hémorragique | Ebola : 12 mois | corrigé | A7.5 | Lassa, Marburg, Congo-Crimée 12 mois ; Ebola : CID |
| Syphilis (antécédent) | évaluation médicale | corrigé | A7.5 | CID |
| Question âge, message | 18 à 65 ans | corrigé | A7.5 | précision sur les 65-75 ans réguliers |
| Question voyage | hors d'Europe, 4 derniers mois | corrigé | A7.6 | hors de Suisse, 6 derniers mois |
| Question chirurgie ou tatouage, message | 4 mois après une chirurgie | corrigé | A7.5 | 4 mois pour un tatouage, délai variable après une opération |
| Question dernier don | 3 mois / 4 mois | corrigé | A7.4 | 10 semaines |

## Guide du don

| Point | Avant | Verdict | Source | Après |
|---|---|---|---|---|
| Critères de base | 18-60 ans (premier don), jusqu'à 75 ans, 50 kg, pièce d'identité | confirmé | HUG5, A7.5 | |
| CID / CIT, exemples | tatouage 4 mois, antibiotiques 2 semaines, grossesse 12 mois | confirmé | A7.5, A7.1 | |
| Déroulement en 6 étapes | durées de 2 à 20 min, « 2 min avec BeeMyBlood », casque VR disponible | corrigé | HUG2 | accueil et questionnaire 10 min, vidéo 8 min, hémoglobine 5 min, entretien 10 min, prélèvement 450 ml 10 min, repos 15 min |
| « Pourquoi ~3 vies » | indications de chaque produit | corrigé / retiré | A9, TCRS1 | « Un don, trois produits » ; usages généraux selon Transfusion CRS ; « 3 vies » retiré |
| Étape 1 | formulaire « quasi instantané » | corrigé | HUG2 | pièce d'identité, questionnaire le jour du don |
| Étape 2 | ~5 min | corrigé | HUG2 | ~10 min ; hémoglobine confirmée (A7.5) |
| Étape 3 | 8 à 10 min ; « refabrique rapidement » ; −24 % / −40 % ; « beaucoup ne sentent rien » | corrigé / retiré | HUG2, HUG4 | ~10 min ; volume remplacé le jour même, globules rouges en trois semaines ; VR présenté comme projet en test |
| Étape 4 | lounge présenté comme réel ; tablettes à disposition | corrigé | HUG2, HUG4 | repos et collation réels ; salon présenté comme concept |
| Étape 5 | suivi de la poche présenté comme réel ; exemple de feedback | corrigé | | service présenté comme non disponible ; exemple marqué « fictif » |
| Conseils après | boire 24 h ; 30 min avant de conduire ; 12 h avant le sport | corrigé | HUG4, TCRS1 | boire en suffisance ; 30 min confirmé ; 48 h avant plongée ou compétition |
| Guidage AR | 96'000 km par jour ; 5 l, reconstitué en 24-48 h ; plaquettes 5 jours ; notification d'impact en ~48 h | retiré / corrigé | HUG2, TCRS1, A9.2 | questionnaire le jour du don ; 450 ml ≈ 10 %, volume remplacé le jour même ; plaquettes 7 jours ; notification retirée |

## FAQ

Les questions en double (même identifiant dans deux blocs) ont été corrigées dans les deux copies, sans toucher à la structure.

| Point | Avant | Verdict | Source | Après |
|---|---|---|---|---|
| Glossaire CE | 42 jours, « le plus demandé », indications | corrigé / retiré | A9.1 | jusqu'à 42 jours entre 2 et 6 °C |
| Glossaire CP | 5 jours, indications | corrigé / retiré | A9.2 | 7 jours entre 20 et 24 °C sous agitation |
| Glossaire PFC | 3 ans ; usages cliniques | corrigé | A9.3, A7.5 | 2 ans à −25 °C ou moins ; fractionnement (albumine, immunoglobulines, facteurs de coagulation) |
| Que devient mon sang | « Bât. Laboratoires », « Bât. Morier », RAI à chaque don, « 3 vies » | corrigé / retiré | A8, A7 | analyses, séparation, traçabilité |
| Culot, PSL | définitions | confirmé | A7.5 (définition des produits labiles) | |
| Groupes rares, Duffy | fréquences selon l'origine, demande liée à la drépanocytose | retiré | aucune | combinaisons rares, renvoi au centre |
| Préparation (2 copies) | 1,5 l, repas léger 2-3 h avant, alcool la veille | corrigé | HUG3 | pas à jeun, ni repas lourd ni alcool 24 h avant, 1 l de plus, pièce d'identité |
| Durée | 10-15 min ; 45-60 min ; 30 min ensuite ; −15 min avec BeeMyBlood | corrigé | HUG2 | ~10 min de prélèvement, ~1 h en tout |
| Douleur | « indolore », −24 % / −40 % | retiré | aucune | piqûre brève, dire sa peur à l'équipe |
| Quantité | 450-500 ml, 8 % | corrigé | TCRS1, HUG4 | 450 ml, environ 10 % ; volume le jour même, globules rouges en trois semaines |
| Précautions après (2 copies) | 15-20 min, 1,5-2 l, 24 h sans effort, pansement 4-5 h, froid sur le bleu | corrigé / retiré | HUG4 | 15 min, boire en suffisance, pas de sport intense, 48 h plongée ou compétition, pansement 2 h, CTS 24 h/24 pendant 14 jours |
| Conduire (2 copies) | 30 min ; avion 48 h ; train/bus 12 h ; plongée 48 h | corrigé (précision) | TCRS1, HUG4 | « piloter un avion » au lieu de « l'avion » |
| Redonner (2 copies) | 3 mois / 4 mois ; aphérèse 2 semaines | corrigé | A7.4 | 10 semaines, 4 et 3 dons par an, plaquettes 2 semaines |
| Nouveautés 2026 (2 copies) | transfusion « après 1980 » ; neurochirurgie « sans ouverture de la dure-mère » ; motif vMCJ « extrêmement faible » | corrigé | HUG6, A7.5 | transfusion : 4 mois quel que soit le pays ; dure-mère ouverte en Suisse : 12 mois ; implants dentaires posés en Suisse après 1993 ; demande de Transfusion CRS, approbation Swissmedic du 14 juillet 2025 |
| Royaume-Uni, transfusion (2 copies) | | corrigé (précision) | HUG6 | |
| Érythrocytaphérèse | échange thérapeutique chez le patient | corrigé | A7.4 | définition du don : deux concentrés en une séance, Hb ≥ 140 g/l, 6 mois avant le don suivant |
| Durée et douleur | 8-10 min ; 45 min-1 h ; VR « on ne sent presque rien » | corrigé | HUG2 | ~10 min, ~1 h |
| CTS | Bâtiment Morier | corrigé | HUG1 | rue Gabrielle-Perret-Gentil 6 |
| O− | « toujours en alerte », demande « disproportionnée » | corrigé | TCRS2 | O− donnable à tous en urgence, 6 %, ressource rare et précieuse |
| RAI | sur chaque don | corrigé | A8 (8.2.2.4) | au premier don, après une grossesse et une transfusion |
| Fractionnement | Octapharma, CSL Behring ; médicaments impossibles à synthétiser | corrigé / retiré | A7.5 (PDMP, facteurs recombinants) | noms retirés ; certains facteurs existent aussi par génie génétique |

## Centres de don (demande complémentaire)

La phrase « 18 centres de don de la Croix-Rouge Suisse (CRS) en Suisse romande, Berne, Zurich, Tessin… » apparaissait dans 17 fichiers (`donor/index.html` et 16 pages). Le nombre n'a pas pu être vérifié : les pages de Transfusion CRS Suisse ouvertes pendant la revue ne donnent pas de liste complète des centres fixes, plusieurs sites des services régionaux refusent la lecture automatique (403), et la liste `AR_POINTS` d'`app.js` (18 entrées, Genève à Bellinzone) n'a ni source ni lien. Verdict : **corrigé, nombre retiré**. Phrase désormais identique partout : « Les centres de don du sang, avec leurs horaires et le lien de prise de rendez-vous. » La liste `AR_POINTS` n'a pas été modifiée : à vérifier centre par centre auprès des services régionaux.

## Ce qui n'a pas été vérifié

- Le numéro 0800 148 148 est confirmé comme ligne du don de sang (CHUV) ; son attribution exacte à Transfusion interrégionale CRS n'a pas été lue sur le site du service (403).
- Le formulaire d'information (annexe 7.7) et les questions sur la protection des données n'ont pas été relus.
- Les autres pages de l'espace donneur (`actualites.html`, `hemorush.html`, `impact.html`, `flux.html`…) contiennent encore des affirmations du même type (par exemple « 76 jours » dans `actualites.html`, « plaquettes 5 jours », « 3 vies », « 50 à 70 dons par jour » dans `hemorush.html`). Elles sortaient du périmètre de cette revue.
