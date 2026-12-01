# Référentiel BeeMyBlood, troisième passe : chasse aux manques

Contexte. Le référentiel publié (`sites/beemyblood.ch/referentiel/pratiques.json`, 204 fiches, format décrit dans `CONSIGNES_V2.md`) vient de deux passes de recherche par requêtes de mots-clés (journaux dans `v2_*.json`). Le commanditaire, spécialiste du domaine, constate encore des oublis et demande une recherche « vraiment profonde », pour ne rien laisser passer. Un exemple d'oubli retrouvé après coup : l'essai suisse de Waldvogel et collègues (BMC Med 2012) sur le fer chez les donneuses.

Votre mission n'est PAS de refaire les recherches par mots-clés. Elle est de trouver ce qu'elles ont manqué, par d'autres chemins, puis de le documenter.

## Chemins de recherche imposés (les quatre, dans votre périmètre)

1. Balayage par revue et par descripteur. Pour chaque revue du domaine (Transfusion, Vox Sanguinis, Transfusion Medicine, Transfusion Medicine Reviews, Transfusion Clinique et Biologique, Blood Transfusion, Transfusion Medicine and Hemotherapy, Transfusion and Apheresis Science, ISBT Science Series, Lancet Haematology, et les revues propres à votre périmètre), interroger PubMed avec les descripteurs MeSH adaptés (par exemple "Blood Donors"[Majr], "Blood Banks/organization and administration"[Mesh], "Blood Transfusion/statistics and numerical data", "Blood Safety", "Blood Group Incompatibility/prevention and control", "Blood Preservation") sur 2010-2026, par tranches d'années, et PASSER EN REVUE LES TITRES (esummary) de façon systématique, pas seulement les vingt premiers. Noter le nombre de titres examinés par requête.
2. Réseau de citations. Pour les 15 à 25 synthèses les plus importantes de votre périmètre déjà citées dans le référentiel, récupérer par elink la liste complète des articles qui les citent (pubmed_pubmed_citedin) et celle des articles similaires (pubmed_pubmed), et passer en revue les titres.
3. Auteurs et équipes. Dresser la liste des équipes qui publient sur votre périmètre (noms relevés dans le référentiel et dans vos balayages), et interroger PubMed par auteur pour chacune ; examiner toute leur production pertinente. Inclure systématiquement les équipes suisses.
4. Tables des matières des référentiels professionnels. Ouvrir les sommaires des guides et manuels du domaine (manuel européen DOMAINE, guide de l'OMS, guide EDQM du Conseil de l'Europe si accessible, normes et bulletins AABB, documents de l'ISBT, de NHS Blood and Transplant, de Lifeblood, de Canadian Blood Services, de l'Établissement français du sang, de Sanquin, de Transfusion CRS Suisse et des Prescriptions suisses) et confronter CHAQUE chapitre ou thème au référentiel : couvert, partiellement couvert, absent.

Pour la littérature hors PubMed (économie, psychologie sociale, recherche opérationnelle, informatique), utiliser les index ouverts accessibles (OpenAlex, Crossref, RePEc, Semantic Scholar, DOAJ) avec la même rigueur.

## Règles (inchangées)

- Ne rien citer de mémoire. Une référence n'entre que si son résumé (efetch) ou son document officiel a été ouvert et lu pendant cette tâche. Les chiffres viennent du résumé ou du document. Dire nettement quand la preuve est faible, mitigée ou négative.
- Français simple et professionnel, phrases courtes, apostrophes typographiques, pas de tiret cadratin, pas de « ceci, pas cela ». Vocabulaire du référentiel : « poche détruite sans avoir servi » (jamais « sang perdu »), « collecte », « donneur·se » écrit « donneur » ou « donneurs » dans les fiches.
- Ne modifiez aucun fichier existant du dépôt. Vous écrivez un seul fichier de sortie.

## Sortie : un fichier JSON UTF-8 dans `beemyblood_project/recherche/`, au nom indiqué dans votre mission

{
 "verifie_le": "AAAA-MM-JJ",
 "nouvelles_fiches": [ fiche au format de CONSIGNES_V2.md, avec en plus "pourquoi" (une phrase sur l'enjeu) et "mots_cles" (3 à 8 mots ou noms qui aident à la retrouver) ],
 "complements": [ { "titre_fiche": "titre exact d'une fiche existante", "references_a_ajouter": [ {citation, pmid, doi, url, type} ], "note_revision": "une ou deux phrases en français simple : ce que la source ajoute ou nuance", "verdict_propose": null ou nouveau verdict, "justification_verdict": "…" } ],
 "couverture": [ { "chemin": "revue|citations|auteurs|sommaire|hors PubMed", "requete_ou_source": "…", "titres_examines": 123, "retenus": ["PMID …"], "note": "…" } ],
 "sommaire_referentiels": [ { "source": "…", "theme": "…", "etat": "couvert|partiel|absent", "fiche": "titre de la fiche concernée ou de la nouvelle fiche" } ],
 "ecartes": [ { "reference": "…", "raison": "…" } ]
}

- Une nouvelle fiche ne doit pas doubler une fiche existante : vérifiez les 204 titres et leurs mots-clés avant d'en créer une. Si la pratique existe déjà, écrivez un complément.
- Proposez un changement de verdict seulement si une revue systématique, un essai ou une recommandation officielle le justifie.
- Contrôle final automatique obligatoire : chaque pmid se résout par esummary avec premier auteur et année concordants ; chaque url hors PubMed a été ouverte ; le fichier se lit comme JSON ; chaque "titre_fiche" existe exactement dans pratiques.json.

## Rapport final (court)

Nombre de titres examinés par chemin ; nombre de nouvelles fiches et de compléments ; les oublis les plus importants que vous avez trouvés ; les thèmes des référentiels professionnels qui restent absents faute de preuve ; les sources impossibles à ouvrir ; une estimation honnête de ce qui peut encore manquer et pourquoi.
