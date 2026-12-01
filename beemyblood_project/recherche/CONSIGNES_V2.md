# Référentiel BeeMyBlood, deuxième passe : exhaustivité et fiches applicables

Contexte. `referentiel.json` (même dossier) contient 50 fiches de pratiques pour le don de sang et la transfusion. Le commanditaire a trouvé en quelques minutes des sources majeures absentes du corpus (par exemple Bagot 2016, PMID 26971186, sur le premier don ; van Teunenbroek 2026, PMID 42855321, sur les jeunes donneurs ; Sinha 2026, PMID 41796636, sur les réseaux sociaux ; des guides professionnels ADRP et AABB). La première passe était donc incomplète, et ses fiches résument les preuves sans dire comment appliquer la pratique.

But de cette passe, pour les maillons qui vous sont attribués :
1. Exhaustivité raisonnable et démontrable. Suivre un protocole de recherche écrit et tenir un journal : chaque requête PubMed (E-utilities), sa date, le nombre de résultats, ce qui a été retenu ou écarté et pourquoi. Chercher les revues systématiques, méta-analyses, revues de portée et revues narratives de 2010 à 2026, puis les essais et études marquantes ; remonter les bibliographies des revues (articles « similaires » et « cité par » via elink). Compléter par les recommandations et guides professionnels officiels (OMS, AABB, ADRP, ISBT, European Blood Alliance, EDQM, NHS Blood and Transplant, Australian Red Cross Lifeblood, Canadian Blood Services, Établissement français du sang, Transfusion CRS Suisse, Swissmedic) et par la littérature d'autres disciplines quand elle porte sur le sujet (marketing social, informatique, économie).
2. Fiches applicables et lisibles par une personne non spécialiste (bénévole d'une commune, responsable d'une collecte, infirmière).

Règles strictes (inchangées) :
- Ne rien citer de mémoire. N'inclure une référence que si son résumé (PubMed, efetch) ou sa page ou son PDF officiel a été ouvert et lu pendant cette tâche. Si un document ne s'ouvre pas, le noter dans le journal et ne pas le citer.
- Les chiffres viennent du résumé ou du document. Dire nettement quand la preuve est faible, mitigée ou négative.
- Paraphraser, ne pas copier de phrases.
- Français simple et professionnel. Phrases courtes. Apostrophes typographiques (’). Pas de tirets cadratins. Pas de formule du type « ceci, pas cela ».
- Organisations seulement, aucun nom de personne hors auteurs cités.

Format de sortie : un fichier JSON UTF-8 dans ce dossier, nommé comme indiqué dans votre mission, de forme :
{
 "verifie_le": "AAAA-MM-JJ",
 "fiches": [ ... ],          // TOUTES les fiches de vos maillons : les fiches existantes reprises et enrichies, plus les nouvelles
 "journal": [ {"requete": "...", "source": "PubMed|site", "resultats": 123, "retenus": ["PMID ..."], "note": "..."} ],
 "ecartes": [ {"reference": "...", "raison": "..."} ]
}
Chaque fiche :
{
 "titre": "groupe nominal court, 8 mots au plus",
 "maillon": "un des huit maillons existants",
 "verdict": "Efficace" | "Probablement efficace" | "Preuves mitigées" | "Sans effet démontré" | "Peu étudié",
 "en_clair": "1 ou 2 phrases sans jargon ni statistique : ce que c'est et si cela marche. Exemple : « Écrire au donneur puis l’appeler double environ ses chances de revenir. »",
 "en_pratique": ["2 à 4 gestes concrets, à l'impératif ou à l'infinitif, tirés des études ou des guides cités : qui fait quoi, quand, par quel canal"],
 "resume": "2 ou 3 phrases : ce que montrent les études, avec le chiffre principal expliqué en mots simples",
 "limites": "une phrase",
 "niveau": "Revue systématique" | "Essai randomisé" | "Recommandation" | "Étude observationnelle" | "Guide professionnel",
 "references": [ {"citation": "Auteur et al., Revue, année;volume:pages  OU  Organisation, Titre, année", "pmid": "…" ou null, "doi": "…" ou null, "url": "…", "type": "étude" | "guide"} ],   // 1 à 4 références, les meilleures
 "nouvelle": true | false,   // false si la fiche existait dans referentiel.json
 "verifie": "AAAA-MM-JJ"
}
- « en_pratique » ne doit rien affirmer que les sources citées ne soutiennent. Si une étude ne décrit pas la mise en œuvre, s'appuyer sur un guide professionnel cité, ou écrire moins de gestes.
- « Guide professionnel » : niveau réservé aux fiches fondées seulement sur des guides de terrain, à signaler comme avis d'experts et non comme preuve.
- Contrôle final automatique obligatoire : chaque pmid du fichier doit se résoudre par esummary vers un article dont le premier auteur et l'année correspondent à la citation ; chaque url hors PubMed doit avoir été ouverte. Corriger ou retirer tout écart. Vérifier que le fichier se lit comme JSON.

Rapport final (court) : nombre de fiches par maillon (existantes enrichies, nouvelles), principales sources ajoutées, sujets cherchés sans preuve trouvée, documents impossibles à ouvrir, résultat du contrôle automatique.
