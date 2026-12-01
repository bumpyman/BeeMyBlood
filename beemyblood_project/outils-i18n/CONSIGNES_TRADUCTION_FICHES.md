# Traduire les fiches du référentiel et les rôles du réseau BeeMyBlood

BeeMyBlood est une plateforme suisse, ouverte, sur le don de sang et la transfusion. Deux fichiers français sont à traduire dans UNE langue cible (indiquée dans votre mission) :

1. `beemyblood_project/sites/beemyblood.ch/referentiel/pratiques.json` : 204 fiches de pratiques. Champs à traduire dans chaque fiche : `titre`, `en_clair`, `pourquoi`, `en_pratique` (liste), `resume`, `limites`.
2. `beemyblood_project/sites/beemyblood.ch/reseau/acteurs.json` : 147 organisations. Champ à traduire : `role` seulement.

## Sorties attendues (codes de langue : en, de, it, rm)

- `beemyblood_project/sites/beemyblood.ch/referentiel/pratiques.<code>.json` : objet JSON `{ "langue": "<code>", "source_verifie_le": "<valeur de verifie_le du fichier français>", "fiches": { "<titre français exact>": { "titre": "...", "en_clair": "...", "pourquoi": "...", "en_pratique": ["...", "..."], "resume": "...", "limites": "..." }, ... } }`. La clé est le titre français exact de la fiche. Les 204 fiches doivent y figurer, avec le même nombre d'éléments dans `en_pratique` que la fiche française.
- `beemyblood_project/sites/beemyblood.ch/reseau/acteurs.<code>.json` : objet JSON `{ "langue": "<code>", "roles": { "<nom exact de l'organisation>": "rôle traduit", ... } }`, 147 entrées.
- Ne modifiez AUCUN autre fichier, en particulier pas les fichiers français, ni les fichiers des autres langues.

## Règles de traduction

- Traduction fidèle et complète : même sens, même prudence, mêmes chiffres. Ne rien ajouter, ne rien retirer, ne pas « améliorer » une conclusion. Un texte qui dit « probablement », « peu étudié » ou « aucun effet net » garde exactement cette nuance.
- Tous les nombres, pourcentages, unités, années, durées et noms d'études (INTERVAL, CRASH-2, PROPPR…) sont conservés tels quels. Format des nombres selon la langue (anglais : 18.9% ; allemand, italien, romanche : 18,9 %).
- Langue simple, lisible par une personne non spécialiste (bénévole, responsable de collecte, infirmière) : phrases courtes, pas de jargon inutile. Les gestes de `en_pratique` restent des consignes concrètes (infinitif ou impératif, selon l'usage de la langue).
- Ne traduisez pas : noms propres d'organisations et de programmes (Transfusion CRS Suisse peut prendre sa forme officielle dans la langue : Swiss Transfusion SRC, Blutspende SRK Schweiz, Trasfusione CRS Svizzera, Transfusiun CRS Svizra ; HUG, CHUV, EFS, NHS Blood and Transplant, Lifeblood, AABB, ADRP, ISBT, OMS → WHO/WHO/OMS/OMS), noms de logiciels et de normes (ISBT 128, HL7 FHIR), noms de lieux hors formes usuelles (Genève → Geneva/Genf/Ginevra/Genevra ; Bâle → Basel/Basel/Basilea/Basilea ; Zurich → Zurich/Zürich/Zurigo/Turitg).
- Formes inclusives françaises (donneur·se, patient·e) : anglais, forme neutre (donor, patient) ; allemand, deux-points genré avec modération (Spender:innen) ou mots neutres (spendende Person, Fachperson) ; italien, formes neutres ou doublets courts ; romanche, doublets (donaturas e donaturs) ou formes neutres (la persuna).
- Registre : anglais britannique ; allemand de Suisse (« ss » à la place de « ß », Spital, Velo) avec vouvoiement ; italien de Suisse ; romanche : rumantsch grischun.
- Glossaire à tenir d'un bout à l'autre (fr → en / de / it / rm) :
  - don de sang → blood donation / Blutspende / donazione di sangue / donaziun da sang
  - donneur, donneuse → donor / Spender:in (spendende Person) / donatore, donatrice / donatur, donatura
  - collecte (mobile) → blood drive (mobile drive) / Blutspendeaktion (mobile Aktion) / raccolta (mobile) / collecta (mobila)
  - centre fixe → fixed site / fester Standort (Blutspendezentrum) / sede fissa / center fix
  - service de transfusion → blood service / Blutspendedienst / servizio trasfusionale / servetsch da transfusiun
  - poche (de sang) → unit (of blood) / Blutbeutel (Blutkonserve) / sacca (di sangue) / satg (da sang)
  - poche détruite sans avoir servi → unit destroyed unused / ungenutzt vernichteter Blutbeutel / sacca distrutta senza essere servita / satg destruì senza avair servì
  - péremption → expiry / Verfall / scadenza / scadenza
  - concentré érythrocytaire (globules rouges) → red cell concentrate (red cells) / Erythrozytenkonzentrat (rote Blutkörperchen) / concentrato eritrocitario (globuli rossi) / concentrat d'eritrocits (cellas da sang cotschnas)
  - plaquettes → platelets / Thrombozyten (Blutplättchen) / piastrine / plachettas
  - malaise (vagal) → faint, vasovagal reaction / Kreislaufreaktion (vasovagale Reaktion) / malore (reazione vasovagale) / malesser (reacziun vasovagala)
  - ajournement → deferral / Rückstellung / rinvio (sospensione) / suspensiun
  - premier don, nouveau donneur → first donation, first-time donor / Erstspende, Erstspender:in / prima donazione, nuovo donatore / emprima donaziun, nov donatur
  - fidélisation → retention / Bindung / fidelizzazione / fidelisaziun
  - allo-immunisation → alloimmunisation / Alloimmunisierung / alloimmunizzazione / alloimmunisaziun
  - appariement (étendu) → (extended) matching / (erweiterte) Antigen-Übereinstimmung / compatibilità (estesa) / cumpatibilitad (extendida)
  - drépanocytose → sickle cell disease / Sichelzellkrankheit / anemia falciforme (drepanocitosi) / malsogna da cellas falciformas
  - hémovigilance → haemovigilance / Hämovigilanz / emovigilanza / emovigilanza
  - gestion du sang du patient → patient blood management / Patient Blood Management / gestione del sangue del paziente / gestiun dal sang dal pazient
  - seuil transfusionnel → transfusion threshold / Transfusionsschwelle / soglia trasfusionale / sava da transfusiun
  - revue systématique, essai randomisé, étude observationnelle → systematic review, randomised trial, observational study / systematische Übersicht, randomisierte Studie, Beobachtungsstudie / revisione sistematica, studio randomizzato, studio osservazionale / revista sistematica, studi randomisà, studi d'observaziun
  - rapport de cotes → odds ratio / Odds Ratio (Chancenverhältnis) / odds ratio (rapporto di probabilità) / odds ratio
- Guillemets et apostrophes typographiques de la langue (anglais : “ ” ’ ; allemand suisse : « » ; italien : « » ; romanche : « »). Pas de tiret cadratin.

## Méthode imposée

- Travaillez par lots de 15 à 20 fiches, dans l'ordre du fichier, en écrivant chaque lot dans un fichier de travail (dans un dossier temporaire hors du dépôt), puis assemblez les lots avec un petit script. Ne tentez pas d'écrire les 204 fiches en une seule fois.
- Contrôle final automatique obligatoire, par script :
  1. les deux fichiers de sortie se lisent comme JSON ;
  2. chaque titre français est présent comme clé (204), chaque organisation aussi (147) ;
  3. pour chaque fiche, même nombre d'éléments dans `en_pratique` ;
  4. pour chaque champ, la suite des nombres (chiffres, sans tenir compte des séparateurs décimaux ni des espaces) est la même que dans le français ; expliquez et corrigez chaque écart, sauf reformulation légitime d'un nombre écrit en lettres ;
  5. aucun champ vide, aucun champ resté identique au français (hors noms propres).
- Relisez à la fin un échantillon de 15 fiches réparties dans le fichier, en comparant avec le français, et corrigez les contresens.

## Rapport final (court)

Nombre de fiches et de rôles traduits, résultat des cinq contrôles, termes pour lesquels vous avez hésité, passages dont la traduction reste incertaine. Pour le romanche : dites franchement quels termes techniques vous avez dû forger ou emprunter, pour qu'une personne de langue maternelle les relise en priorité.
