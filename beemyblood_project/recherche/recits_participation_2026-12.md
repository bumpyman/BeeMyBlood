# Récits : ce qui fait participer (enquête du 2 décembre 2026)

But : améliorer la page `recits/` et faire venir les premiers récits réels. Méthode : 61 pages et publications ouvertes et lues le 2 décembre 2026, en quatre volets (narration par la carte, cartes participatives, campagnes de témoignages, travaux publiés). Seules les pages effectivement chargées et lues figurent dans les tableaux ; les pages qui n'ont pas pu être chargées sont listées à part et ne servent d'appui à rien. Les chiffres cités sont ceux que publient les pages elles-mêmes.

## 1. Réalisations et sources examinées

### 1.1 Narration par la carte et récits à dérouler

| Adresse | Dispositif | À reprendre |
|---|---|---|
| https://github.com/mapbox/storytelling | Modèle statique de récit à dérouler : chaque chapitre a un titre, une image, un texte et une position de carte ; la carte vole vers le lieu quand le chapitre entre à l'écran. Sous 750 px, les cartes de texte sont centrées. | Un récit publié = un chapitre ; la carte vole vers la commune à l'arrivée du récit. Repris dans le mode « Au fil des récits ». |
| https://github.com/russellsamora/scrollama | Bibliothèque de défilement par étapes (IntersectionObserver), associée à une carte collante. Conseil pour le téléphone : décalages en pixels, éviter `vh`. | Carte collante en haut, récits qui défilent dessous ; hauteurs calculées en pixels. Fait sans la bibliothèque, avec un simple écouteur de défilement. |
| https://russellsamora.github.io/scrollama/mobile-pattern | Démonstration de la disposition pour téléphone (le texte lu ne montre que les étapes). | Confirme deux dispositions : côte à côte sur grand écran, empilée sur téléphone. |
| https://pudding.cool/process/how-to-implement-scrollytelling/ | Explication du défilement déclencheur et de la graphique collante ; met en garde contre la prise de contrôle du défilement. | Suivre le défilement sans le détourner ; le récit à dérouler n'occupe qu'une partie de la page. |
| https://pudding.cool/process/responsive-scrollytelling/ | Conseils pour le téléphone : séquences courtes, pas de survol, pas de balayage latéral, hauteurs en pixels calculées depuis `innerHeight`. | Pas de carrousel ; défilement natif ; prénom et lien écrits dans la carte de texte, jamais dans une infobulle. |
| https://knightlab.northwestern.edu/2013/12/20/introducing-the-storymapjs-beta-now-with-an-authoring-tool | Lancement de StoryMapJS : une diapositive d'ensemble montre tous les points, puis une par lieu ; zoom calculé automatiquement. | Ouvrir sur une vue d'ensemble de toutes les épingles, puis lieu par lieu. Fait : première étape « Les récits, commune après commune ». |
| https://knightlab.northwestern.edu/2014/03/25/storymapjs-beta-gets-a-fresh-look-mapbox-maps-and-a-new-gigapixel-image-tool | Refonte : carte et contenu côte à côte, carte au-dessus du texte sur écran étroit. | Même disposition pour téléphone. |
| https://github.com/NUKnightLab/StoryMapJS | Code source : récit décrit en JSON, marqueurs personnalisés, lignes entre points. | Récits fournis en JSON par la base ; pas de lignes entre points (les récits ne forment pas un itinéraire). |
| https://handsondataviz.org/leaflet-storymaps-with-google-sheets.html | Modèle Leaflet de récit à dérouler, empilé sous 768 px ; images de 600 × 400 au plus conseillées pour un défilement fluide. | Le plus proche de la page (Leaflet). Images réduites dans le navigateur avant l'envoi. |
| https://github.com/HandsOnDataViz/leaflet-storymaps-with-google-sheets | Code du modèle (licence MIT), Leaflet, données en CSV ou GeoJSON. | Le principe des chapitres pilotés par des données ; pas de dépendance à Google Sheets. |
| https://shorthand.com/the-craft/an-introduction-to-scrollytelling | Introduction d'un éditeur : une carte du monde zoome sur un pays, puis le récit d'un enfant commence. Publie des scores d'engagement par type de section (méthode non décrite). | Séquence carte d'ensemble, commune, personne. Chiffres non repris (méthode inconnue). |
| https://projects.sfchronicle.com/total-sf/49-mile-map/ | Liste de 24 étapes, chacune avec un titre et une phrase courte. | Une phrase courte par lieu suffit à donner envie de lire. |
| https://ica-abs.copernicus.org/articles/12/22/2026/ | Résumé EuroCarto 2026 : comparaison d'une partie guidée (défilement) et d'une carte libre, placée avant ou après ; résultats pas encore publiés. | Structure « d'abord un court parcours guidé, puis la carte libre ». |
| https://ica-abs.copernicus.org/articles/6/191/2023/ | Étude avec 333 lecteurs de la NZZ (206 sur téléphone) : les cartes sont souvent mal lues ; une mise en page pensée pour le format portrait réduit les erreurs. | Le texte porte le message, la carte sert à naviguer ; mise en page portrait d'abord. |

### 1.2 Cartes et dispositifs où le public dépose lui-même

| Adresse | Dispositif | À reprendre |
|---|---|---|
| https://www.queeringthemap.com/ | Carte de souvenirs déposés par le public (la page chargée ne montrait que l'en-tête et un appel au soutien). | Lecture faible ; voir la fiche suivante. |
| https://participedia.net/case/5593 | Étude de cas de Queering the Map : dépôt sans inscription ni connexion, anonyme possible ; trois gestes (choisir le lieu, écrire, ajouter) ; contrôle des messages haineux ; retrait sur demande. La carte a été mise hors ligne en février 2018 après des messages malveillants, puis rouverte avec un panneau de modération. | Aucun compte, peu de gestes ; modération et retrait annoncés clairement. Le précédent de 2018 justifie la relecture avant publication. |
| https://www.careopinion.org.uk/info/moderation-time | Care Opinion (Royaume-Uni) : chaque récit est relu avant publication, délai annoncé de 3 à 4 jours ouvrables, contact conseillé après 10 jours. | Annoncer un délai de relecture chiffré et à qui écrire en cas de retard (décision du responsable). |
| https://careopinion.org.uk/info/understanding-moderation | Lecture de chaque récit ; un courriel prévient l'auteur à la publication s'il l'a demandé. | Écrire à la personne au moment de la publication, avec le lien de sa fiche. |
| https://www.careopinion.org.au/info/how-careopinion-works | Dépôt en ligne, sur un dépliant papier ou par téléphone ; le service concerné est invité à répondre publiquement. | Une voie papier ou téléphone pour qui n'utilise pas de formulaire ; réponse publique d'un acteur du sang. |
| https://storycorps.org/participate/ | Plusieurs façons d'enregistrer un récit (application, à distance, cabine) ; promesse de garder la voix pour les générations futures. | Présenter le récit comme quelque chose qui reste. |
| https://storycorps.org/participate/great-questions/ | Listes de questions par relation ou expérience, dont une liste « maladie grave » ; choisir ses questions ou écrire les siennes. | Questions prêtes par lien avec le don. Repris dans le mode guidé. |
| https://photovoice.org/ | Photographie participative : les participants prennent leurs photos et écrivent leurs légendes ; déclaration de pratique éthique. | Photo et légende dans les mots de la personne ; règles d'image claires. |
| https://www.qmul.ac.uk/publicengagement/blog/archive/items/visual-reflections-of-mental-health-realities-of-severe-mental-illness-for-ethnic-minority-people.html | Projet photovoice (21 participants, 7 ateliers) qui a donné plusieurs petites expositions, puis des expositions dans des théâtres et un hall d'entrée. | Atelier d'écriture avec une association, puis exposition imprimée des récits publiés. |
| https://interactivecrownstreet.yale.edu/help/using-historypin/pinning-images | Aide Historypin : connexion nécessaire ; photo, légende, date, lieu et récit ; une épingle sans date ni lieu ne s'affiche pas. | Lieu et lien obligatoires, photo facultative. La connexion obligatoire est un frein à éviter. |
| https://metropole.nantes.fr/actualites/nantes-nord-paq-la-lune-collecte-la-memoire-des-habitants | « Je me souviens… Nantes Nord » : kit de collecte prêté aux associations, cartes postales, artistes dans la rue ; récits écrits, sonores, vidéo ou photo ; restitution en fresque et expositions. | Cartons imprimés à code QR et kit pour les partenaires. |
| https://bibliotheques.paris.fr/les-bibliotheques-mettent-les-cartes-a-la-page.aspx | Carte collaborative d'une bibliothèque : envois par formulaire, une photo publiée par jour sur Instagram, une sélection seulement sur la carte. | Publier un récit à la fois sur les réseaux, à un rythme régulier. |
| https://hexi.ox.ac.uk/ | Collections d'entretiens analysés (anciennement healthtalk.org) pour voir et entendre ce que vivent d'autres patients ; navigation par maladie. | Parcours par thème à côté de la carte. |
| https://www.ushahidi.com/ | Plateforme de cartographie participative (« transformer l'information en action ») ; rien sur la modération sur la page d'accueil. | Dire à quoi servent les récits collectés. |
| https://brandonstanton.com/about | Humans of New York : plus de 10 000 personnes photographiées et interrogées dans 40 pays. | Portrait et citation courte, format qui se lit et se partage. |

### 1.3 Campagnes de témoignages : don de sang et santé

| Adresse | Dispositif | À reprendre |
|---|---|---|
| https://lifeblood.com.au/your-story-could-save-lives | Lifeblood (Australie) : formulaire ouvert aux receveurs et à leurs proches ; deux questions guides ; vidéo facultative ; accord de publication distinct de l'accord pour la publicité. | Ouvrir aux proches ; deux ou trois questions ; un accord séparé pour chaque usage. |
| https://blood.ca/en/mystory/share | Société canadienne du sang : questions suggérées par rôle (receveur ou parent, donneur, bénévole, partenaire) ; photo obligatoire, recadrée au carré ; partage possible sur les réseaux. | Questions par rôle (repris) ; photo laissée facultative ici. |
| https://www.blood.ca/en/mystory | Liste des récits : photo carrée, rôle, titre, prénom seul ; filtre par rôle. | Carte de récit avec rôle, prénom et titre ; filtre par thème (repris). |
| https://www.giveblood.ie/supporting-us/how-you-can-support-us/share-my-story/ | Service irlandais : rôle, comté, texte libre ; une case d'accord par canal (site, réseaux sociaux, presse, lettre d'information) ; retrait par courriel. | Accord par canal : publication sur le site, puis accord séparé pour la photo sur les images de partage (repris). |
| https://www.blood.co.uk/news-and-campaigns/the-donor/ | Magazine des donneurs (NHS Blood and Transplant) : séries régulières de portraits. | Séries récurrentes de publications. |
| https://www.blood.co.uk/news-and-campaigns/the-donor/humans-of-blood-donation/ | Portraits courts, liens familiaux et dons marquants (50e, 167e don). | Les étapes et les liens familiaux accrochent ; questions du mode guidé. |
| https://www.blood.co.uk/news-and-campaigns/news-and-statements/missing-type-campaign-inspires-24-000-new-blood-donors | Missing Type : plus de 1 000 marques et organisations ont retiré les lettres A, B et O de leurs enseignes ; 25 services dans 21 pays ; la page annonce 24 000 nouveaux donneurs en Angleterre. | Un geste simple que les partenaires reproduisent eux-mêmes : ici, afficher l'affiche à code QR. |
| https://www.blood.co.uk/news-and-campaigns/campaigns/dearsicklecell/ | La page ne montrait plus qu'un bandeau sur les transfusions compatibles pour la drépanocytose. | Rien de plus. |
| https://www.sicklecellsociety.org/wscd26/ | Sickle Cell Society, Journée mondiale de la drépanocytose 2026 (19 juin) : textes, poèmes, dessins, lettres à soi-même plus jeune ; mots-dièse dédiés. | Lier un appel à récits à une date ; formats simples comme la lettre. |
| https://www.anthonynolan.org/help-save-a-life/share-your-donor-story | Anthony Nolan : questions (ce qui vous a décidé, ce que vous diriez à une personne qui hésite) ; conseils photo ; une photo de don citée comme ayant amené plus de 2 000 inscriptions. | Question « Que diriez-vous à une personne qui hésite ? » reprise pour les donneurs. |
| https://thalassaemia.org.cy/itd2024/stories/ | Fédération internationale de la thalassémie, Journée internationale (8 mai) : rôle (patient, proche, soignant), titre, récit, photo facultative ; sept questions pour commencer ; récits acceptés dans toutes les langues. | Questions de départ ; dépôt en cinq langues. |
| https://www.careopinion.org.uk/ | Récits sous pseudonyme, extrait, et pastilles « lu », « a reçu une réponse », « changement fait ». | Montrer qu'un récit a été lu et entendu (piste pour la suite). |
| https://www.careopinion.org.uk/info/about | Récits publiés sans l'identité de l'auteur ; organisation sans but lucratif depuis 2005. | Pseudonyme mis en avant (repris). |
| https://www.careopinion.org.uk/info/moderation | Charte publique : un épisode précis, 1 000 mots au plus, refus des insultes et discriminations. | Une charte de relecture courte et publique (à rédiger avec les relecteurs). |
| https://brandonstanton.com/ | Entretiens publiés sur Instagram et Facebook puis en livres. | La personne ordinaire comme sujet. |
| https://dondesang.efs.sante.fr/journee-mondiale-donneurs-de-sang-2026 | Établissement français du sang, campagne « Tous unis par le don » (6 au 20 juin) : venir accompagné, visuel à partager ; aucun témoignage personnel. | Calendrier autour du 14 juin. |
| https://www.blutspende.ch/fr | Transfusion CRS Suisse : la page d'accueil ne montre ni témoignages ni campagne de récits. | En Suisse romande, aucune carte de récits n'existe à ce jour sur ce site. |

### 1.4 Travaux publiés et guides

| Adresse | Référence | Résultat utile |
|---|---|---|
| https://www.gov.uk/service-manual/design/form-structure | GOV.UK Service Manual, « Structuring forms » | Une seule chose par page aide à se concentrer, à corriger une erreur et fonctionne sur téléphone ; permet la sauvegarde. |
| https://design-system.service.gov.uk/patterns/question-pages/ | GOV.UK Design System, « Question pages » | La question sert de titre ; aide en une phrase courte ; lien de retour et bouton « Continuer » sur chaque page. |
| https://www.nngroup.com/articles/wizards/ | Budiu R., Nielsen Norman Group, 2017 | Les parcours en étapes conviennent aux tâches rares ; montrer les étapes, permettre de sauvegarder et reprendre ; perdre son travail en route est l'écueil principal. |
| https://www.nngroup.com/articles/mobile-input-checklist/ | Budiu R., Nielsen Norman Group, 2015 | Supprimer les champs inutiles, libellés au-dessus des champs, marquer le facultatif, utiliser l'appareil photo et la voix, pas de correction automatique sur les noms. |
| https://theoryandpractice.citizenscienceassociation.org/articles/10.5334/cstp.8 | West S., Pateman R., Citizen Science: Theory and Practice, 2016 | On abandonne quand on se sent peu considéré ; recruter par des organisations partenaires, dire le temps demandé, montrer à quoi sert la contribution, remercier. |
| https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=PMCID:PMC12192172&resultType=core&format=json | Pelacho M. et al., PLOS ONE, 2025 | Les personnes qui restent engagées le sont pour des raisons personnelles et collectives ; rendre visibles les buts et les réussites collectifs. |
| https://www.cis.uoguelph.ca/~nonnecke/research/CHB_Proof.pdf | Preece J., Nonnecke B., Andrews D., Computers in Human Behavior | Premières raisons de ne pas contribuer : ne pas en voir le besoin, vouloir d'abord observer. Remèdes : invitation explicite, aide aux nouveaux venus. |
| https://storycenter.org/s/Ethics.pdf | StoryCenter, « Ethical Practice » | Le consentement est un processus ; la personne peut retirer son récit à tout moment et choisir de signer de son nom ou non. |
| https://cdc.gov/pcd/issues/2014/14_0216.htm | Bugos E. et al., Preventing Chronic Disease, 2014 | Photovoice : accord des personnes photographiées, possibilité de retirer une image avant publication, crédit « anonyme » possible. |
| https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=(healthtalk%20OR%20DIPEx) | Ziebland S. et al., BMJ, 2004 | Les patients cherchent en ligne l'expérience d'autres patients et apprécient de pouvoir poser des questions sans se nommer. |
| https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=DOI:10.1111/trf.15633 | Fosgaard T. et al., Transfusion, 2020 | Essai sur 20 365 donneurs : un message indiquant que le sang a servi à un patient augmente les dons suivants (effet net chez les donneurs de plasma). |
| https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:35676888 | Moussaoui L.S. et al., Transfusion, 2022 | Étude suisse sur 1 219 nouveaux donneurs : un message d'identité sociale (part de la population qui partage son groupe) favorise le retour. |
| https://mdpi.com/2076-328X/14/3/242 | Balaskas S. et al., Behavioral Sciences, 2024 | L'attitude envers le message et l'anxiété liée au don prédisent l'intention de donner. Les témoignages de receveurs n'y sont pas testés. |
| https://www.aabb.org/news-resources/news/aabb-news/article/july-2026/ | Kapral J., Phan S., AABB News, juillet 2026 (tribune) | Avis d'experts : les récits individuels touchent davantage les jeunes donneurs que les chiffres ; invitations entre pairs sur les réseaux. Avis, pas une étude. |
| https://www.patientvoices.org.uk/about/ethics/ | Patient Voices | Page chargée sans contenu éthique exploitable. |

Pages non chargées (non comptées, rien n'en est tiré) : historypin.org (403), pages « share your story » de Right To Be (403), careopinion.org.uk/tell-your-story (404), queeringthemap.com/about (404), harassmap.org (500), storymap.knightlab.com (403), billets du blog Esri sur les récits participatifs (403), articles ArcUser (403), pages Google Earth (navigateur non pris en charge), pages PubMed et PMC (contrôle de navigateur), storycenter.org/ethical-practice (404), anthonynolan.org/share-your-story (404), une page de la Croix-Rouge américaine (403). Les pages d'histoires d'ArcGIS, de l'International Crisis Group, de l'UNICEF et d'Al Jazeera n'ont livré que leurs titres (contenu généré en JavaScript) : elles ne sont pas citées. Aucune étude testant directement l'effet de témoignages de receveurs sur l'intention de donner n'a été trouvée.

## 2. Enseignements

### Abaisser l'effort de dépôt
1. **Une question par écran, la question en titre, les étapes visibles, la reprise possible.** GOV.UK (structure des formulaires, pages de question) et Nielsen Norman Group (parcours en étapes) convergent ; perdre ce qui a été écrit est l'écueil principal.
2. **Aucun compte et très peu de champs obligatoires.** Queering the Map (dépôt sans inscription), à l'inverse Historypin (connexion obligatoire) ; NN/g recommande de supprimer tout champ inutile sur téléphone.
3. **Des questions prêtes, adaptées au lien avec le don, contre la page blanche.** StoryCorps, Société canadienne du sang (questions par rôle), Lifeblood (deux questions), Fédération de la thalassémie (sept questions de départ), Anthony Nolan.
4. **Une voie hors formulaire.** Dépliant papier et téléphone chez Care Opinion (Australie), kit et cartes postales à Nantes Nord.

### Donner envie
5. **Une invitation explicite, qui dit pourquoi le récit compte.** Ne pas voir le besoin est la première raison de rester silencieux (Preece et al.) ; dire le temps demandé et l'usage (West et Pateman).
6. **Montrer que le récit est lu et qu'il sert.** Pastilles « lu » et « réponse » de Care Opinion, courriel à la publication ; les retours d'impact font revenir les donneurs (Fosgaard 2020) et les contributeurs (West et Pateman, Pelacho 2025).
7. **La photo et les mots de la personne.** Photovoice, Humans of New York, cartes de la Société canadienne du sang.

### Faire circuler les récits
8. **Une image prête à partager et un rythme de publication.** Une photo par jour sur Instagram (bibliothèques de Paris) ; appels à récits liés à une date (19 juin drépanocytose, 8 mai thalassémie, 14 juin donneurs de sang).
9. **Un geste que les partenaires reproduisent eux-mêmes.** Missing Type : plus de 1 000 organisations ont modifié leurs propres logos. Ici : afficher l'affiche et poser les cartons.
10. **Un court parcours guidé, puis la carte libre.** Mapbox, StoryMapJS, HandsOnDataViz et The Pudding : carte collante, texte qui défile, séquence courte sur téléphone, mise en page portrait (étude NZZ).

### Protéger les personnes
11. **Un accord par usage, et le retrait à tout moment.** Une case par canal en Irlande, publication et publicité séparées chez Lifeblood, consentement vu comme un processus (StoryCenter), accord des personnes photographiées (Bugos 2014).
12. **Une relecture annoncée, avec un délai et une charte.** Care Opinion annonce 3 à 4 jours ouvrables ; la fermeture de Queering the Map en 2018 montre le coût d'une carte sans relecture.

## 3. Décisions de conception pour `recits/`

| Enseignement | Sur la page |
|---|---|
| 1, 2 | Dépôt en six étapes courtes (lien, lieu, nom, récit, photo, vérification), une question par écran, barre et texte « Étape n sur 6 », boutons larges, barre d'actions collée au bas de l'écran sur téléphone. Aucun compte. Annonce « Environ trois minutes ». Brouillon gardé dans le navigateur (sans courriel ni photo) et proposé à la reprise. |
| 3 | Mode « M'aider avec des questions » : trois ou quatre questions écrites à l'avance pour chacun des six liens, réponses assemblées en un récit que la personne relit et corrige. Mode « Écrire librement » avec des premières phrases à toucher. Dictée par le micro du clavier du téléphone. |
| 4 | Affiche A4 et quatre cartons A6 à code QR (`recits/affiche/`), adresse courte `beemyblood.ch/raconter`, dans la langue choisie. |
| 5 | Bouton « Raconter mon histoire » sous l'accroche ; écran d'accueil du dépôt qui dit ce qui est public et ce qui ne l'est jamais. |
| 6 | Écran de remerciement qui décrit la suite ; lien « Faire connaître la page ». |
| 7, 8 | Image de partage au format carré (1080 × 1080) et vertical (1080 × 1920), dessinée dans le navigateur : titre, première phrase, prénom, commune, lien, adresse de la page. La photo n'y figure qu'avec un accord séparé. Partage natif du téléphone, sinon copie du lien. Fiche de récit avec son adresse (`?recit=…`). |
| 10 | Mode « Au fil des récits » : vue d'ensemble, puis récit par récit ; la carte collante vole vers la commune lue ; épingle active ; mouvement réduit si la personne l'a demandé à son système. Parcours par thème (filtres par lien avec le don). Stock du jour repris sous chaque récit. |
| 11 | Accord séparé pour la photo sur les images de partage (nouvelle colonne, migration `supabase/2026-12-02-recits-participation.sql`) ; lien « Signaler ou demander le retrait » propre à chaque récit ; commune seulement, jamais d'adresse ; photo réencodée sans métadonnées (vérifié : un fichier avec bloc EXIF et GPS ressort sans l'un ni l'autre). |
| 12 | Relecture inchangée. Texte honnête sur le délai (« Le délai dépend de la disponibilité de l'équipe »), sans chiffre tant que le responsable n'en a pas fixé un. |

## 4. Idées écartées ou laissées à la décision du responsable

- **Assistant conversationnel qui aide à écrire.** Un vrai assistant enverrait le texte, souvent intime et médical, à un service tiers. Écarté ; remplacé par le guide écrit à l'avance. Option à décider : un modèle hébergé en Suisse sous contrat de traitement, ou un modèle exécuté dans le navigateur (plusieurs centaines de mégaoctets à télécharger, peu réaliste sur téléphone).
- **Dictée intégrée à la page (API Web Speech).** Dans Chrome, l'audio part vers les serveurs de Google. Écartée ; la page renvoie vers le micro du clavier du téléphone, que la personne choisit et règle elle-même.
- **Robot sur WhatsApp, Telegram ou Instagram.** Demande un compte d'entreprise et fait transiter les récits par la plateforme. Écarté pour le code ; décision possible du responsable.
- **Boutons, intégrations ou pixels des réseaux sociaux.** Traceurs. Remplacés par le partage natif du téléphone et des images téléchargées.
- **Position GPS du téléphone.** Trop précise. Liste de communes seulement.
- **Vidéo et son.** Coût de stockage et de relecture, risque d'identification par la voix et le visage. Écartés pour l'instant.
- **Plusieurs lieux par récit.** Le récit à dérouler passe d'un récit à l'autre, chacun avec sa commune ; aucun champ nouveau n'est nécessaire.
- **Regroupement des épingles, compteurs, badges.** Prématuré tant que les récits sont peu nombreux.
- **Courriel automatique à la publication.** Utile (Care Opinion) mais demande un envoi de courriels côté serveur et touche la page de relecture, travaillée par un autre agent. À prévoir dans une étape suivante.
- **Aperçu de lien propre à chaque récit sur les réseaux (balises Open Graph par fiche).** Impossible sur un site statique sans rendu côté serveur ; l'aperçu reste celui de la page Récits. L'image de partage compense.
