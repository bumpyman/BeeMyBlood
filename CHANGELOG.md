# Changelog

## Unreleased — after v0.8.0

- Security: the name given in an access request is escaped on the sign-in screens and in the account badge (a third party could have run a script in the session of the person whose address was used); assistant replies go through an allow-list sanitiser (`assets/nettoyer-html.js`); the four assistant relays share one guard (`api/garde.php`: own origin only, size limits, 10 questions per minute and 200 per hour per address, 3000 per day for the site, generic error messages); the share page no longer trusts the `Host` header; `force=1` is rate-limited; security headers in `.htaccess`, with the script policy in report-only mode; the developer space is never pre-ticked on the admin page. Findings and open points: `docs/SECURITE.md`. Database hardening (`supabase/2026-12-27-durcissement.sql`, then `supabase/2026-12-27-reparation-droits.sql`) was applied on 27 December 2026.
- Fixed: when the official blood stock barometer does not answer, the last known stocks stay on display with their date; since 14 December they were replaced by an empty list.
- Fixed: the Anthropic workspace header was never sent; a blood group reported as « Non communiqué » entered the digital twin as an empty stock; the chelation day counter lost a day after the switch to winter time; CSV exports no longer contain cells read as formulas.
- Fixed: a sentence containing an explained abbreviation (HUG, CTS, CRS…) could stay in French after a language change; the glossary now hands the whole sentence back to the translator first.
- Quality: about 7,800 lines of JavaScript moved out of the pages into 60 files, one per topic (professional portal: 13 topics; HémoRush game: 5), with the same code run in the same order; every space was compared before and after.
- Quality: the menu, onboarding, footer and script list of the 17 donor pages are written once, in `beemyblood_project/gabarits/donneur/`, and placed in each page by `npm run gabarits`; a test refuses manual edits. Copies that had drifted are aligned: the BeeBot field has a name for screen readers on every page, the dashboard page shows the current tutorial text.
- Quality: the donor space script (1,447 lines in one file) is now ten files, one per topic, with the same code in the same order; a new tool compares every page before and after a structural change.
- Quality: first automated tests (compatibility tables, donation intervals against the prescriptions digest, digital twin invariants, PHP endpoints, every page in a browser, database rights), static analysis with a ratchet, pull request workflow `controles.yml`, documents in `docs/`. Clinical rules that differ from the project's own sources are listed in `docs/REVUE-CLINIQUE.md`; none was changed.
- Barre de navigation : le bouton « Menu » se place en fin de barre, à droite du sélecteur de langue et du bouton de thème, sur toutes les pages et à toutes les largeurs ; l'ordre du clavier suit l'ordre affiché
- HémoRush™ : arrêt expliqué après chaque perte (le jeu se fige et attend « Continuer »), 22 questions difficiles au quiz avec tirage de 10, Rush et Survie resserrés, phrase de fin de partie sur la drépanocytose
- Page Éligibilité : pictogrammes dessinés rétablis après une fusion qui avait remis les émojis
- HémoRush™ plus difficile : attente limitée de chaque patient en Rush et en Survie, mauvaise poche pénalisée (5 secondes en Rush, 3 en Vagues), trois vies en Vagues, poche O- rare hors Apprentissage, quiz mélangé à 15 secondes par question, aides du mode Apprentissage arrêtées après quatre patients ; phrase « Mauvaise poche? Touches-en une autre »
- Espace donneur, page Éligibilité : des pictogrammes dessinés remplacent les émojis des boutons, des encadrés et des dix rubriques de critères
- HémoRush™ : démonstration automatique des deux gestes au premier lancement du mode Apprentissage (bouton « Voir la démonstration »), étape en cours mise en avant, réaction quand une poche est touchée avant un patient, marque « Soigné » sur le patient traité
- Espace donneur : des pictogrammes dessinés remplacent les émojis des surtitres et du fil d'Ariane sur les 17 pages
- Espace donneur : des pictogrammes dessinés remplacent les émojis de la navigation (menu sur téléphone, onglets, paramètres, notifications, connexion) sur les 17 pages
- Espaces donneur, receveur et professionnel : des pictogrammes dessinés remplacent les émojis de l'écran d'entrée (boutons, indicateurs, logos) et de la barre de navigation de l'espace donneur
- Espace donneur, « Où donner » : les dates de collecte couvrent les 26 cantons (sélecteur de canton), et le lien « Où donner » de l'accueil ouvre le canton du service régional affiché
- Accueil, page projet, formulaire d'accès : des pictogrammes dessinés dans le style de l'abeille et des cellules de ruche remplacent les cartes à émoji
- Accueil : le lien « Où donner » du bloc de stock mène à la page des centres de l'espace donneur
- Accueil : les trois entrées deviennent trois cellules de ruche, avec des pictogrammes dessinés dans le style de l'abeille
- Accueil : une abeille dessinée remplace l'émoji dans le titre (dessin issu d'un travail de Bachelor)
- Courriels de validation : un courriel à l'équipe à chaque témoignage, annonce ou audit déposé, avec des boutons Publier, Modifier, Refuser ; courriel de confirmation envoyé à l'approbation d'une demande d'accès, depuis l'adresse du site ou depuis celle de l'administrateur
- Accueil : lueur qui suit le pointeur sur les trois entrées, « 2,5 % » qui compte jusqu'à sa valeur
- Accueil : fond de ruche sous le titre, une grille d'hexagones qui s'éclaire sous le pointeur
- Accueil : titre du stock dicté par l'auteur, « Stock de sang à Genève au 07.12.2026 »
- Accueil : titre du stock dicté par l'auteur, « Stock de sang à Genève (dernière màj le 07.12.2026) » ; « aujourd'hui » sort du titre des six régions
- Accueil : le titre du stock de sang porte la date du relevé entre parenthèses, telle que le baromètre officiel la donne
- Espace donneur : pastille « Prototype · en développement » en tête de chaque page pour les testeurs invités connectés
- Espace receveur : pastille « Prototype · en développement » en tête de chaque écran, comme dans le portail professionnel
- Liens OneDoc du centre des HUG : adresse actuelle de la page « Don du sang HUG » (l'ancienne redirigeait)
- Espace donneur et page Collectes : les deux phrases d'accompagnement reprennent le mot du bouton (« ton éligibilité », « votre éligibilité »)
- Écran d'accès du portail professionnel : la ligne « Portail professionnel · version alpha » ne se répète plus au-dessus du titre
- Formulaire d'accès : la première phrase dit le bénéfice (recevoir une invitation, tester, donner son avis) ; la procédure de connexion passe sous le bouton d'envoi (P3)
- - Portail professionnel : l'écran d'accès propose d'abord les deux outils ouverts sans compte (maturité numérique, règlement SoHO), puis la demande d'accès alpha et la connexion des personnes déjà invitées.
- - Accueil : les trois entrées du premier écran s'intitulent « Je donne mon sang », « Je reçois du sang » et « Je suis professionnel·le de la santé », chacune avec son action en sous-titre.
- - Espace donneur, carte : la fiche du centre de transfusion des HUG renvoie aux horaires et à la prise de rendez-vous du site des HUG. Les horaires écrits en dur et la mention d'affluence sont retirés.
- - Réservation : dans l'espace donneur, le bouton du centre des HUG ouvre la page officielle de prise de rendez-vous des HUG. La page publique Collectes se termine par une bande d'action (vérifier son éligibilité, voir les sites officiels des centres).
- - Page projet : le titre devient « Vers des soins plus efficaces, moins coûteux et axés sur la valeur ajoutée ». L'anglais reste « Towards cost-effective and value-based care ».
- - Espace donneur, accueil : le bouton principal s'intitule « Vérifier mon éligibilité ».
- - Espace donneur, accueil : le premier écran part de la question de la personne (« Tu veux donner ton sang? »), dit le bénéfice en une phrase et met en avant « Vérifier si je peux donner », puis « Trouver une collecte » et la réservation sur le site du centre. HémoRush, le guide et la FAQ suivent.
- - Page projet, anglais : le titre devient « The blood supply is fragile and transfusions are costly ».
- - Navigation des pages publiques : les liens du menu s'affichent dans l'en-tête dès qu'ils tiennent, dans les cinq langues. Ceux qui ne tiennent pas restent sous « Menu », et le téléphone garde le menu replié.
- - Espace donneur, page Éligibilité : le tableau des critères d'aptitude indique son document (annexe 7.5 des Prescriptions de Transfusion CRS Suisse, n° 3393), sa version, sa date d'entrée en vigueur et la date de relecture, avec les annexes 7.1 et 7.3 pour les médicaments et les vaccins. Le contrôle du condensé signale tout écart entre la page et les versions suivies.
- Statut du projet visible aux endroits prévus : « BeeMyBlood est un prototype de recherche en version alpha, sans statut de dispositif médical. La réservation d’un don se fait sur l’outil officiel de chaque centre de transfusion. » figure au formulaire d'accès, sur l'écran d'accès des espaces, dans les assistants BeeBot (donneur, receveur) et à la réservation. Cinq langues.
- Portail professionnel : BeeBot Pro et le panneau Protocoles citent pour chaque repère le document officiel, sa version, sa date d'entrée en vigueur et son paragraphe (recommandations n° 1145 version 14, article 18 Vigilance), lus à la source le 6 décembre 2026. Les réponses écrites de mémoire (doses, seuils, rapports entre produits, fréquences), les numéros de téléphone et les noms de médecins sont retirés. BeeBot Pro se présente comme un prototype de recherche, sans statut de dispositif médical. Cinq langues.
- Page projet : le fait « La chaîne transfusionnelle est encore peu numérisée. » est mis en avant, « En effet, » ouvre la phrase suivante, le tableau comparatif s'affiche en une carte par critère sur téléphone (plus de défilement horizontal), titres de l'auteur « et axés sur la valeur ajoutée » et « Le projet s’appuie sur les expériences de terrain et sur la recherche », cinq langues.
- Project page: texts dictated by the author. Challenges section: subtitle « Notre état des lieux de la problématique compte 48 problèmes non résolus » (count still computed) and intro « Ces défis sont notre point de départ. Nous les analysons et cherchons ensuite des solutions avec les acteurs de terrain pour les dépasser. » Pathway section: label « Parcours type, personne fictive » removed, intro « Prenons l’exemple d’une personne nécessitant des transfusions régulières pour sa survie. »; translations (lot 95).
- Professional portal: « Temps réel » removed (the portal shows demonstration data): header label replaced by « Données de démonstration », rare-blood search described as a demonstration, stock monitoring sentence without « en temps réel »; translations (lot 94).
- Project page, field evidence: « défis concrets rapportés par le personnel de terrain que nous n’avons pas trouvés dans les études scientifiques » (wording limited to what was searched); translations (lot 93).
- Project page, story: fifth sentence completed (donating made easier and more fun, on time and seamlessly), English wording by the author; translations (lot 92).
- Project page: three documented challenges added on blood and plasma sovereignty (plasma for medicines limited to surplus plasma in Switzerland, Transfusion CRS Suisse 2025; immunoglobulins made from plasma bought on the world market, about 80% of world demand met according to manufacturers surveyed, Federal Office for National Economic Supply 2019; EU regulation 2024/1938 recital 65 on imports from third countries and public plasma collection), each read at its source, with translations; « Accueil » button removed from the header of the project page; ESCF logo cropped to its content so that it shows larger.
- Project page: three headings reworded by the author (« L’approvisionnement en sang est fragile et chaque transfusion coûte cher », « Chaque personne transfusée accompagnée avant, pendant et après l’intervention », « BeeMyBlood est une invitation à partager la vie »), partners heading « Nous cherchons partenaires, financements et bénévoles »; stray line removed from the bottom of the ESCF logo; translations in four languages (lots 90 and 91).
- Project page: field evidence cards reworded by the author (6 Bachelor’s theses at HEG-Genève and the University of Geneva in collaboration with the HUG and Transfusion Interrégionale CRS; 10 concrete challenges reported by field staff and not found in scientific studies); roadmap: « établissement du sang » and « données historiques »; translations in four languages (lot 90).
- Project page, value section: who pays today and from 2028 said in plain words (outpatient care paid in full by health insurance, canton paying at least 55% of a hospital stay, amendment to the Health Insurance Act accepted in the popular vote of 24 November 2024, uniform financing from 2028); heading « La valeur ajoutée que nous visons pour chaque acteur »; value cards reworded by the author (« Centres de transfusion », donors mobilised at the right time, rare blood imported from abroad or from other cantons, postponed surgical procedures, safer care; society card: fairness in access to blood, social cohesion, health sovereignty over blood and plasma); translations in four languages (lots 88 and 89).
- Project page: section titles restored or reworded by the author (« Relever les défis grâce aux sciences de l’implémentation », « Accélérer la transformation numérique de la chaîne transfusionnelle », « 17 fonctionnalités innovantes réunies dans 3 espaces », « Chaque personne transfusée accompagnée avant, pendant et après »), typical pathway steps reworded (donor alerts by precise blood type with the donor space listed, planning of future blood drives, support with iron overload treatment, testimonies to motivate donors and non-donors); value section: cost of an exchange transfusion session on the published real pathway (about CHF 2,800), British centre paragraph and demonstration plan reworded, one sentence removed, key sentences in bold; translations in four languages (lot 87).
- Project page, value section: the role of BeeMyBlood for planned exchange transfusion sessions (published evidence, session calendar linked to units and compatible donors) and how the project will demonstrate it (12 months of baseline data, replay, 9-month parallel trial, indicators); translated into four languages (lot 86).
- Project page, value section: a real care pathway in Switzerland (8 planned exchange transfusion sessions in 2025, no hospital night, salary, cost of a year with a hospital stay and a year off work), published with the person's consent; translated into four languages (lot 85).
- Project page, value section: cost of a hospital stay for a red cell disorder at the Geneva University Hospitals (SwissDRG 2026 catalogue, base rate from the Price Supervisor), a year off work at the Swiss median wage, and who pays before and after the uniform financing of 2028; translated into four languages (lot 84).
- « Récits » becomes « Témoignages » and « Annonces » becomes « Entraide » across the site (menus, titles, poster and cards, share images, admin, review pages, translations: Testimonials / Erfahrungsberichte / Testimonianze / Perditgas, Mutual aid / Hilfsbörse / Aiuto reciproco / Agid vicendaivel); folders and technical names unchanged, new short addresses `/temoignages/` and `/entraide/`; the Entraide page opens with a plain sentence and three examples. Project page: « Devenir bénévole » form (roles by family, stored by `supabase/2026-12-02-benevoles.sql`, pre-filled e-mail until then, optional notification `2026-12-02-benevoles-notification.sql`), admin tab « Bénévoles ». Review page: « Modifier » to correct a testimonial with the person's consent, change log for admins (`supabase/2026-12-02-recits-relecture-modification.sql`).
- Assistants (BeeBots): the four relays now read a shared digest of the Transfusion CRS Suisse prescriptions in force (`api/condense-prescriptions.json`, written in our own words, each point with its document, version and start date, plus the changes announced for 01.02.2027). The assistant quotes the version it relies on and always refers the eligibility decision to the centre's staff. `outils-veille/controle_condense.py` flags an outdated digest.
- Donor space: factual statements checked against the prescriptions and official pages (shelf lives, tests on each donation, intervals, waiting times), unsourced figures removed, report in `recherche/veille/rapport_exactitude_espace_donneur_2026-12.md`.
- Recipient space: legal references corrected after reading the official texts (Geneva health act art. 45 and 46, FADP art. 25), ordinary deductible of CHF 300.
- `annonces/`: notice board for joint campaigns (venue, volunteers, equipment, events), reviewed before publication by the reviewers of the stories; `audits/`: interview grid for volunteers meeting a commune, 8 dimensions and 45 criteria, each tied to sheets of the evidence library, kept in the browser, printable, optional sending to the team. Database: `supabase/2026-12-02-annonces-audits.sql`, to run once.
- `chiffres/`: 291 public figures on blood donation by region and population group, each re-read at its source, with definitions, limits and no ranking of regions; check script `outils-veille/controler_chiffres.py`.
- `recits/`: six-step submission designed for phones, guided writing, draft kept on the device, share images generated in the browser, printable poster and cards with a QR code, short address `/raconter/`, scrolling reading mode; research notes in `recherche/recits_participation_2026-12.md`. Optional migration `supabase/2026-12-02-recits-participation.sql`.
- `collectes/`: period filter (this week, 2 weeks, 1 month, 3 months, custom dates), list of upcoming drives by date, compact list of communes.
- Project page: block « Notre rôle » taken from the landing page; site menu with eight entries on every public page.
- Translations: project page, FAQ, legal pages, access request, sign-in screens and the recipient space in English, German, Italian and Romansh; per-space dictionaries (`data-espace`, lots named `traductions-NN-@espace-….js`) so that large spaces do not weigh on other pages.
- Evidence library: three verdicts changed by decision of the project lead, with dated revision notes.
- Whole site in five languages: donor space (17 pages), recipient space and professional portal (dashboard, digital twin, daily operations, maturity tool, display screens) translated into English, German, Italian and Romansh; the three assistants answer in the chosen language. The official HUG questionnaire stays in French.
- Graphic charter of the donor space (Bachelor thesis of Oscar Sirgado Dias Novo) extended to the whole site through `assets/bmb.css`: same colour tokens, dark and light themes with a shared memory of the choice (`assets/theme.js`), blue instead of green for positive states, two-colour wordmark readable in both themes on every page, contrast checker covering both themes.
- One address for the whole site: pages opened on `www.beemyblood.ch` move to `beemyblood.ch` and carry the chosen language and theme, so that the choice made on the landing page is kept in the spaces. Shared files are loaded with a version number so that returning visitors get the current ones.
- Donor, recipient and professional spaces: defects reported by the translators fixed (person-first wording for sickle cell disease, consistent informal address in the donor space, plural agreements, decimals formatted per language, escaped user input, dead link, demonstration inconsistencies).

## v0.8.0 — 2026-12-02 — digital orchestrator of the blood chain: stories, network, evidence library, blood-drive map, five languages

First release since v0.6.2: it also contains the v0.7.0 changes described below, which were deployed in September but never tagged.

### Network, evidence library, blood-drive map, translations, shared style

- `reseau/`: directory of 147 real organisations of the transfusion chain in French-speaking Switzerland and around it, in 12 categories, with territory filter and counts that follow the filters.
- `referentiel/`: evidence library, edition 3, 317 sheets across eight links of the chain (verdicts: 10 effective, 121 probably effective, 50 mixed evidence, 12 no demonstrated effect, 124 little studied). Each sheet gives a verdict, a plain-language summary, practical steps, limits and sources, with dated revisions. Keyword and author search with relevance ranking, theme buttons, counts that follow the verdict filter. New PubMed references are checked independently (first author and year) by `outils-veille/integrer_v3.py` before publication; research logs are in `recherche/`.
- `collectes/`: map and table of announced blood drives by locality and commune, from the full official calendar read by `api/collectes.php` (all pages, 12-hour cache).
- Interface of the landing page, Récits, Réseau, Référentiel and Collectes in French, English, German, Italian and Romansh (`i18n/`, sources in `outils-i18n/`); sheets and roles translated in separate data files. Sheets added or rewritten since the last translation pass are shown in French.
- Landing page: block « Notre rôle » (digital orchestrator of the blood chain), a discreet site menu present on every public page, the support button in the bar and a link to the blood-drive map.
- Maturity tool: stage 0 for each dimension, grid version 1.1.
- Shared stylesheet `assets/bmb.css` for the pages outside the donor space: verified colour tokens (`assets/outils/verifier-contraste.js`), shared components, blue for positive states.
- Accessibility: pages outside the donor space brought to 0 WCAG A/AA violations under axe-core (`audits-accessibilite/rapport-toutes-pages-2026-12.md`); donor space keyboard access, dialogs, menus, links and contrasts fixed in both themes (`audits-accessibilite/rapport-espace-donneur-2026-12.md`); persona texts limited to the demonstration mode on « Mon profil »; animations stop when the person asks for reduced motion.
- Two-colour wordmark on every page.
- Deployment: GitHub Actions workflow `deploiement.yml` uploads the site to the host over FTPS on every merge into `main`; nothing is deleted on the server, `config.php` and `api/cache/` are never sent.
- Watch tools in `outils-veille/`: weekly retrieval of the Transfusion CRS Suisse prescriptions, monthly literature review of the evidence library.

### Récits, participatory story maps

- New public page `recits/`: people who received blood, relatives, donors, caregivers and volunteers tell their story, pinned on the map of French-speaking Switzerland and shown as a photo gallery. The official stock barometer of the day sits above the stories. The page starts empty; six examples marked « Exemple fictif » appear only on request.
- Anyone can propose a story (first name or pseudonym, commune, title, text, optional photo, two consents). Photos are downscaled and re-encoded in the browser, which removes location metadata. The e-mail address stays private.
- Nothing is published without review. Reviewers are admins or people designated by an admin, for instance from a patient organisation; they sign in at `recits/relecture/` with an e-mail code and can publish, refuse or withdraw a story, with no other right on the site. Admins manage reviewers in the new « Récits » tab of the administration page.
- Database: `supabase/2026-11-27-recits.sql` (table, functions, photo storage), to run once.
- Landing page: a block leading to the stories.

## v0.7.0 — 2026-09-30 — accessible multi-page donor space, the person's own data by default, stock sharing

### Donor space rebuilt for accessibility (Bachelor thesis of Oscar Sirgado Dias Novo, HEG-Genève, branch Oscar_TB)
- One HTML page and one address per view (donor/pages/*.html) with shared donor/assets/styles.css and app.js: browser Back, bookmarks, one h1 and one main landmark per page. Navigation grouped into « Mon espace » and « Découvrir »; « Dashboard » becomes « Mon profil » and the profile page is merged into it.
- Colour tokens centralised and corrected after Lighthouse and WCAG audits (audits-accessibilite/): secondary text and borders above 4.5:1 and 3:1, colour-blind-safe status palette (orange for warnings, red for critical, blue for positive), skip link, visible focus, labelled form fields, announced new-window links, Yes/No buttons exposing their state. Lighthouse accessibility score of the four audited views from 71–88 to 95–96. Contrast checker: `node donor/tools/check-contrast.js`.
- HémoRush tutorial shown before the first game; onboarding shown once.

### Fixes on top of the multi-page refactor
- `go()` is page-aware: links written for the former single page (assistant answers, tiles) now navigate to the right page instead of blanking the current one; the « Plus » overflow menu keeps real links; single-letter keyboard shortcuts removed (WCAG 2.1.4).
- Reserved pages wait for the deferred access script before asking for sign-in; the questionnaire prefill works again.
- Onboarding is shown to public visitors too, once per account, with up-to-date navigation text and a dialog role.
- The official stock alert is a status region that stays until closed. Yes/No answers of the medical questionnaire use one neutral colour. The « Découvrir les fonctionnalités » accordion is removed from the donor home. The collections page states that booking happens on each centre's official site.

### Editable profile, first step after the tutorial (profil.js)
- Donors and recipients enter their own data (first name, year of birth, blood group, donations or follow-up centre, transfusion rhythm…) in an accessible form opened right after the tutorial, then at any time from « Mon profil ». Their data fills the profile page, the navigation avatar, the recipient crisis card and the questionnaire prefill; the next possible donation date is computed from the last donation.
- Data stays in the browser; signed-in users get it on their other devices through two Supabase functions restricted to the owner (supabase/2026-09-30-profils.sql).

### Sharing blood stocks on social networks (partage.js)
- « Partager l’état des stocks » on the donor home and in the professional Stocks tab: a ready-made call for donation built from the official barometer of the day (critical and low groups, the need announced by the HUG for 10 new donors every week in Geneva), an editable message, a 1080 × 1350 image, native sharing and links for WhatsApp, LinkedIn, Facebook, X, Bluesky, Threads, Telegram and e-mail. The professional portal always shares the official barometer, never demonstration data.
- Open Graph metadata and a preview image for the landing and donor home.

### Accessibility extended to the other spaces (a11y.css, a11y.js)
- Landing, project pages, access, administration, recipient and professional spaces, display screens and maturity tool: skip link, main landmark, visible focus, reduced-motion support, 3:1 field borders, announced new-window links, keyboard access to clickable blocks, secondary text raised above 4.5:1.

### Real data by default, demonstration on request
- Fictitious content is no longer mixed with real content. Every simulated block (the donor persona Amine, the recipient persona Eleonora, the simulated centre flow, challenges, fake notifications, live messages such as pouch counts, fictitious mobile collections and crowd levels on the map, simulated integrations) carries `data-demo` and stays hidden until the person switches on « Afficher les données de démonstration » (donor and recipient settings, button on « Mon profil », recipient profile menu). A banner marks the demonstration mode and leads back to the person's data. The choice is applied before first paint (`html.bmb-demo`).
- In demonstration mode the persona stays whole: the account name is no longer blended into the fictitious profile.
- Stock statements come only from the official barometer: levels per group and the date of the barometer, never a number of pouches. The alert now reads for instance « Niveau critique, Genève : B+, AB− · baromètre officiel du 28/09/2026 », and its close button works (the alert ignored pointer events) and stays closed for the session.
- Notifications are built from real data: barometer level of the person's own group when they asked to be alerted, critical groups of the region, date from which they can donate again, next official collection, latest announcement of the transfusion centre, profile to complete. The bell is open to visitors as well.
- BeeBot asks the assistant first and uses the local answers only when it is unavailable; local answers that describe the persona or simulated functions are limited to the demonstration mode.

### The donor's own data (donor/assets/mon-profil.js)
- « Mon profil » is built from the profile and from the donations the person records (« J'ai donné » : date and place): date of the next possible donation with its progress bar (three months for a man, four for a woman), blood group with the official level of that group today, extended phenotype, donation count and seniority, a pathway with closer milestones (1, 2, 3, 5, 8, 10, 15… donations, a remark of the jury on the gaps between rewards), badges earned by real actions, official stocks with the choice of region, next official collections. A new account starts almost empty, with the three steps towards a first donation.
- « Impact », « Défis » and « Flux » show the person's figures and the official barometer, and say plainly what will come with the pilot phase.

### The recipient's own data (receiver/mon-suivi.js)
- Home, « Mon Sang », « Suivi », chelation, symptoms, timeline, companion summary and settings are built from the profile and from what the person records: measurements (haemoglobin, ferritin, SpO2) and transfusions with curves and tables, daily intake of the chelator with the current streak, a symptom journal, noted adverse effects, an emergency card that can be printed, a JSON export of their data.
- Forms that used to simulate a transmission now record in the person's journal and state that nothing is sent to the care team yet (symptoms, adverse-effect report).
- The size limit of a stored profile is raised to 256 KB (supabase/2026-09-30-profils.sql).

### Extended phenotype in the profile (profil.js)
- Donors and recipients can enter the antigens of the Rh (C, c, E, e), Kell (K), Duffy (Fya, Fyb), Kidd (Jka, Jkb) and MNS (S, s) systems. The donor profile explains the Fy(a− b−) and Ro profiles, sought for people with sickle cell disease who are transfused regularly. Recipients also enter their known antibodies and their referring physician, shown on the emergency card.

- The date of birth replaces the year of birth, with an input mask (JJ.MM.AAAA: digits only, separators placed automatically, real dates only). It gives the exact age and prefills the medical questionnaire together with the sex. Profiles that only hold a year keep it.
- The donor home no longer shows invented platform counters. It shows published figures with their source: 260 349 donations in Switzerland in 2024 and 700 pouches needed per day (Transfusion CRS Suisse, annual report 2024), 50 donations needed per day in Geneva (HUG, June 2025), and the litres collected estimated at 0.45 litre per donation.

### The official HUG questionnaire, filled in (donor/assets/questionnaire-hug.js)
- The medical questionnaire now prints the official form of the Geneva transfusion centre itself (« Inscription au don du sang », ANH-Art7.6v3, 1 February 2026) with the person's answers placed in its boxes and on its dotted lines, instead of a recomposed document. The HUG file is protected against modification and allows printing: it is displayed unchanged (pdf.js, served from the site) and the answers are added as an overlay at print time. A red line at the bottom of each page states that the form was filled in with BeeMyBlood; date and signature are left to be completed by hand at the centre.
- The on-screen questions use the exact wording of the form, with its detail fields (when, where, which medicines, countries, dates) and its option boxes (hospital stay, accident, surgery; lists of diseases; tattoo, piercing…). Birth name and private and work phone numbers are added. An answer changed after the preview removes the preview, so the printed form always matches the answers.
- api/questionnaire-hug.php checks once a day that the form published by the HUG is still the embedded one (SHA-256) and the page warns the person otherwise. donor/tools/questionnaire-hug rebuilds the map of boxes for a new version.
- Press news are listed from the most recent to the oldest.

### Announcements and events of the transfusion centres (api/centres.php)
- The daily data now include the announcements of the Geneva transfusion centre (hug.ch/don-du-sang) and the blood-donation events of the HUG agenda. They open the news carousel of the donor home, head the news page (« Au centre de transfusion de Genève ») and feed the notifications, so that special collections and convivial events appear as soon as the centre publishes them.

### Share preview with the image of the day (api/partage.php, /stocks/)
- Shared links point to /stocks/, a page whose Open Graph image (1200 × 630) is drawn on the server from the barometer of the day, so that networks show the stock levels in the link preview. « Copier l'image » is added for desktop publishing. The message no longer contains an emoji that some networks dropped, and BeeMyBlood is described as the service that connects donors, patients and transfusion centres.

### Remarks of the Bachelor jury applied
- The button of a collection is named after its destination (« Détails sur hug.ch », « Prendre rendez-vous » for OneDoc and the interregional booking tool); the collections page says that BeeMyBlood does not take bookings yet and gives the OneDoc link of the Geneva centre directly.
- Sub-menus follow the same order on desktop and mobile (Mon espace : profil, impact, défis, flux, actualités ; Découvrir : guide, vidéos, VR, BeeBot, FAQ, contact). Open and closed accordions follow one colour logic.
- HémoRush: the tutorial includes a match to try, the other modes open after four patients treated in learning mode, the start screen stays fully visible in low windows. The top bar fits on 375 px phones.

## v0.6.2 — 2026-09-10 — chatbot fix, mobile chat, maturity self-assessment

### Chatbot (all spaces)
- Fix: on Infomaniak's PHP 8.5, the proxies printed HTML warnings before the JSON reply, so the browser fell back to the generic « Bonne question ! » answer for any question outside the small local knowledge base. All six PHP endpoints (landing, donor, professional, receiver chatbots, daily data, notification) now never display warnings, the deprecated curl_close() call is removed and the last-message check is guarded.
- The donor, receiver and professional pages parse the reply tolerantly (anything before the first `{` is ignored), which protects against future PHP changes.

### Mobile ergonomics of the BeeBots
- On screens up to 640 px, the chat window is fixed and fills the space between the header and the bottom bar; when the keyboard opens it shrinks to the visible viewport (visualViewport API), the bottom bar and floating buttons hide, and the last message stays above the input.
- Send button labelled « Envoyer ➤ », 44 px high; Enter key marked « Envoyer »; input at 16 px to avoid iOS zoom; suggestion chips on one scrollable line; floating bee and glossary buttons hidden while a conversation is open.
- Donor floating BeeBot panel becomes a full-screen sheet on mobile; receiver BeeBot and BeeBot Pro adapted the same way. Desktop unchanged.

### Maturity self-assessment (pro/maturite/)
- New public page: a maturity model for transfusion services on a 0–7 scale, eight dimensions (data and connection, donor journey, centre operations, anticipation, phenotypes and equity, vigilance and compliance, governance and security, patients and communities), seven cumulative criteria each. Overall stage is the lowest dimension.
- Immediate report: stage, BeeMyBlood Ready label level (Bronze from stage 3, Silver from 5, Gold at 7), radar, bars per dimension, next criterion per dimension, order of magnitude of recoverable value from four levers, printable report, JSON export, request for a validated assessment. Answers stay in the browser. Grid v1.0 under CC BY 4.0.
- Link from the project page; glossary entries « Label BeeMyBlood Ready » and « Modèle de maturité ».

## v0.6.1 — 2026-09-09 — HUG questionnaire flow

### Donor space
- Eligibility result: the « Générer mon formulaire pré-rempli » button, which produced a document with the demonstration identity, is replaced by « Remplir mon questionnaire HUG », which opens the real three-step questionnaire (information, consent, medical questions) and prefills only the connected person's name.
- The PDF is generated only when the six consent statements are ticked and every medical question is answered.

## v0.6.0 — 2026-09-09 — centre operations backend, display screens, real booking by redirection

### Centre operations backend
- Supabase schema for the donation cycle (supabase/2026-09-09-cycle-du-don.sql): cd_donneurs, cd_reservations (incl. waiting list), cd_consentements, cd_journal (chained hashes computed server-side), cd_parametres (beds, slots, online booking link per region), cd_evenements; RPCs cd_etat, cd_donneur_enregistrer, cd_reservation_creer, cd_attente_placer, cd_reservation_statut, cd_consentement_signer, cd_rappels_regler, cd_parametres_regler, cd_journaliser, cd_exporter, cd_evenement (anon). Demonstration set seeded per region on first use.
- pro/cycle.js now reads and writes through these functions, with a local demonstration fallback and a « enregistré / démonstration locale » badge.
- Agenda: clicking a booking opens explicit action buttons (confirm, arrived, questionnaire checked, admit, done, absent, defer, reopen) instead of a silent step-forward; donor file and waiting list stay visible while scrolling.
- Real booking by redirection: « Réserver » on every published collection in the donor space and on the OneDoc links, with anonymous click counting shown in the professional agenda.

### Flux donneurs (waiting-room screen)
- New page pro/salle/ for a large screen or a second workstation: queue positions, estimated wait and bed occupancy, refreshed every 20 s. People are shown only by the four-character call code handed at reception; the screen receives codes and statuses only (RPC cd_flux), never names. The reception screen displays the call code to hand over.

### Flux CTS (centre screen)
- New page pro/flux/ and a « Flux CTS » tab in the professional portal (embedded preview plus full-screen opening): official stock barometer per group, today's activity (completed donations, beds, waiting people, donations per hour, from cd_flux counts only), next mobile collections and Swiss news, refreshed every 30 s.
- Flux donneurs: call code shown alone in a framed badge, entrance animation and pulse on the person called, beds grid sized to the centre (10 beds at the HUG in the seed).

### Display screens
- Flux CTS alternates between the dashboard and the animated flow map of the donor space (collections, centre, laboratory, hospitals), with a toggle; titles reduced to the centre name; the two screens are tabs of the Piloter group with an embedded preview that follows its content height and a full-screen button.
- Session badge reduced to a round icon everywhere, with the menu on click; hidden on the display screens.

### Digital twin wording
- All screens rewritten in plain professional French: numbered steps (Scénario, Résultats, Comparaison, Poste de régulation), an introduction and a guide per screen, « numéro de tirage », « nombre de simulations », « marge d’incertitude », « précautions de lecture »; glossary entries added (marge d’incertitude, mise en régime, événement simulé, poste de régulation, substitution ABO, jours de couverture).

### Landing page
- Mission block rewritten (« Numériser la chaîne du sang, du donneur au patient ») and displayed as a full-width banner above the four squares.
- « Soutenir le projet » link in the header, pointing to the donation block of the project page.

## v0.5.3 — 2026-09-09 — digital twin v2, centre operations, ideas from the Bachelor theses

### Professional portal
- Digital twin v2 (pro/jumeau.js): discrete-event engine, seeded streams, replications with 95 % intervals, Little check, eight cumulative episodes, screens Scenario / Results / Comparison / Regulation desk / Phenotypes, real barometer as starting stock, JSON export. Transposed from the HUG paediatric emergency digital twin thesis (HEG Genève 2026).
- New « Opérer » tab group (pro/cycle.js): agenda and bookings, donor file, reception and e-consent, reminders, audit journal and reports, with CSV exports.

### From the Bachelor theses (Leal, Albadri, Bouzo, Stankov, HEG Genève 2025-2026)
- Twin episodes « Fêtes de fin d’année » and « Relais communautaire »; cost of missing units at 267 CHF per unit (CTS HUG figure).
- Donor space: « add to my calendar » (.ics with reminder) on every published mobile collection (HUG and Transfusion CRS dates).
- Donor file: first-time donors returning within 12 months.

### Wording
- Professional portal: tab groups shown as framed cards with gold labels.
- Landing and project pages state the digitalisation mission (open code, public standards, Swiss quality); comparison table covers centre operations and the new twin.

- Access requests: the team receives an email for each new request (Supabase trigger with pg_net calling api/notif.php, which sends the mail from the Infomaniak server). New config keys admin_email and notif_secret.
- Daily data cache reduced from 6 hours to 1 hour.
- Admin page: "Retirer l’accès" button on active accounts (new RPC admin_retirer_acces, supabase/2026-09-09-retirer-acces.sql) and "Annuler l’approbation" on approved requests.

## v0.5.2 — 2026-09-09 — project page, FAQ, privacy and legal pages

### Project page and information pages
- Project page: new section "Pourquoi BeeMyBlood ?" (the name: pollination, hive, sting, dance, sentinel, gold and black) and a "Contribuer" section (test, code, partnership, citation) with three buttons: FAQ, Confidentialité, Mentions légales. Navigation reduced to two links on mobile.
- New pages: projet/faq (15 questions about the site and the project), projet/confidentialite (nLPD privacy notice: no trackers, third-party resources, tester account data, BeeBot via Anthropic, rights) and projet/mentions-legales (publisher, hosting, licence, data sources, disclaimers, applicable law).
- Request form links to the privacy notice.
- Project page: donation block (HES-SO Genève bank details for the BeeMyBlood project) with an IBAN copy button.

## v0.5.1 — 2026-09-09 — clearer entry screens, Zenodo DOI

### Access
- One entry screen per space, in short French: "Espace réservé aux testeurs invités" (pro, recipient), "Fonction réservée aux testeurs invités" (donor, when a locked function or the login button is clicked). Two clear paths: already invited (email, code) or not yet (request access, with the space pre-selected on the request form).
- Shorter messages on the code, pending-request, space-choice and refusal screens; lighter footer.
- Request form: no more mention of an invitation code (access activates at the first login after approval).

### Landing page
- The "alpha on invitation / request / log in" line under the hero is removed; the spaces themselves open the entry screen.
- Luxe communal: one-line definition under the title; labels "Trop rare !", "Hyper précieux !", "Juste héroïque !".
- "Score de rareté" becomes "Le sang compatible, même rare"; project card wording adjusted.
- Glossary: new entry "Luxe communal" explaining the founding concept, underlined wherever the term appears.

### Citation
- Zenodo DOI (concept 10.5281/zenodo.22667009) in README and CITATION.cff.

## v0.5.0 — 2026-09-08 — first citable release

First regular (non pre-release) release, archived on Zenodo. Same content as v0.4.7 plus citation metadata (CITATION.cff, .zenodo.json with ORCID).

## v0.4.7 — 2026-09-08 — key rotation, history purge, workspace header

### Security
- The Anthropic API key committed in February was revoked and replaced; the whole git history was rewritten so that no commit contains it any more.
- The unused hackathon edition is removed from the repository.

### Changed
- The four BeeBot proxies accept an optional `anthropic_workspace_id` in `config.php` and send the `anthropic-workspace-id` header when set (required for keys created at organization level).
- Landing page: one-line footer with links to Convivens Lab and HEG Genève, stats strip removed, "1 don, 3 vies" card.

### Fixed
- The floating BeeBot of the donor space greeted visitors as Amine; it now greets without a name, or with the connected person's first name.

## v0.4.6 — 2026-09-08 — chatbots greet visitors without a persona

### Fixed
- Landing page: "Code source public" and the footer licence link now point to the GitHub repository.
- BeeBot donor and BeeBot receveur opened with "Salut Amine" / "Bonjour Eleonora" even for visitors. The greeting is now generic, and shows the connected person's first name once logged in. The unused client-side prompt no longer describes a fictional user. Fictional testimonials keep their own names.

## v0.4.5 — 2026-09-08 — your own name in the spaces

### Changed
- Once logged in, the spaces greet the connected person by their own name (from the access request) instead of the demo personas: "Salut Amine" and the AK avatar in the donor space, "Bonjour Eleonora" and the EM avatar in the recipient space, the demo address in the professional portal header. Initials and hover titles follow. The demo medical data stays demo data.
- Login screens: shorter wording ("Recevoir mon code", "Saisissez le code reçu").
- `api/donnees.php`: a newly uploaded script invalidates its own cache, so region labels and new fields show up right after upload without the manual `?force=1`.

## v0.4.4 — 2026-09-08 — real collection dates for every Romandie canton and Berne

### Added
- `api/donnees.php` now reads the national collection-date list of Transfusion CRS Suisse (blutspende.ch, one request per canton: Genève, Vaud, Valais, Berne, Fribourg, Neuchâtel, Jura): mobile collections first, then centre appointment slots, with weekday, date, locality, venue, hours and the official booking link. Cached 6 hours like the rest.
- Donor space, collections card: the region buttons now show real dates for each of these cantons; Genève keeps the detailed HUG list; "Ailleurs en Suisse" links to the official search.

### Fixed
- Eligibility view: the "Remplir le questionnaire HUG" button did nothing (nested double quotes broke its handler); it now opens the questionnaire section and scrolls to it.

## v0.4.3 — 2026-09-08 — no fictional collections for visitors, region choice

### Changed
- Donor space, public mode, collections view: visitors only see the header, the official collection list and the map of real permanent centres. The demo blocks (nearby collections list, weekly table, smart detection, AR guidance) and the fictional mobile-collection markers (Molard, HES-SO Battelle, Cornavin, Uni Dufour) are reserved to invited testers, where fictional data is acceptable because it is a demo.
- The collection card offers a region choice: Genève shows the HUG list read every day; Vaud · Valais · Berne, Fribourg, Neuchâtel · Jura and "Toute la Suisse" say clearly that the dates are not yet imported and link to the official calendar of the responsible service.
- Lock badges on the mobile bottom bar, mobile menu and home tiles now render (a regex had lost its backslashes).
- Label "Prochaines collectes près de toi" (was "près de chez toi") in the invited mode.

## v0.4.2 — 2026-09-08 — locks on mobile, no fictional toasts in public mode

### Changed
- Donor space, public mode: lock badges now also appear on reserved entries of the mobile bottom bar, the mobile menu and the home tiles, not only on the desktop tabs.
- The rotating "live" toasts (fictional messages such as "8 poches restantes") no longer run in public mode; the only toast shown to visitors is a real critical level from the official barometer, displayed once.
- Stock block and glossary name the cantons covered by Transfusion Interrégionale CRS (Berne, Vaud, Valais). README documents the data cache refresh.

## v0.4.1 — 2026-09-08 — HémoRush public, hosting facts

### Changed
- HémoRush™ is open to everyone in the donor space (it works and it is the attractive part).
- Hosting stated correctly everywhere: site at Infomaniak (Geneva), access database at Supabase (Zurich); no EU mention. README corrected (no more "no database" claim, hackathon sentence removed). NDA article 5 aligned (`supabase/2026-09-08-nda-hebergement.sql`).
- Glossary: SIMED is the Service des sciences de l'information médicale of the University of Geneva.

## v0.4.0 — 2026-09-08 — real daily data in the donor space, cleaner public mode

### Added
- `api/donnees.php`: server-side endpoint that fetches, every 6 hours, the official blood-group barometer of Transfusion CRS Suisse (public API, 7 regions: Geneva, Transfusion Interrégionale, Switzerland, Zurich, Basel, Central Switzerland, Grisons), the HUG mobile collection calendar (Geneva) and a Swiss French news feed on blood donation (Google News RSS, Swiss media first). Cached in `api/cache/`, last good copy served if a source is down.
- Donor space: the stock block shows the official barometer by region with the official date and levels (Élevé, Normal, Bas, Critique); the home news carousel and a "Dans la presse aujourd'hui" card in the news view show real articles; the collections view lists the next HUG mobile collections with address and hours and links to the official search for other cantons. The "live" toast only appears when a group is really critical in the selected region.

### Changed
- Public mode fixes: no "Prototype interactif" badge, visitor avatar with "Connexion" label instead of a fake profile, notifications reserved to invited testers, VR tab reserved (not functional yet), fictional counters hidden, old access screens hidden before load (no more flash).

## v0.3.0 — 2026-09-08 — public donor space, developer role, mobile floating controls

### Added
- Donor space public mode: the page opens without an account. Eligibility test, centre map, guide, videos, FAQ, news, contact and BeeBot are open to everyone; dashboard, challenges, live feed, HémoRush, impact, profile and settings ask for the invited-tester login at the moment they are opened (lock mark on their tabs), with a "Continuer sans compte" way out. The fictional hero counters are hidden in public mode. `acces.js` gained `data-public`, `BeeAcces.exiger(fn)` and `BeeAcces.deverrouille()`.
- Role "developpeur" (SQL `supabase/2026-09-08-role-developpeur.sql`): granted from the admin page like any space, it opens the three spaces and the administration page; the account still logs in by email and signs the NDA.

### Changed
- The hard-coded developer bypass (identifier and password in the page source) is removed.
- On phones the glossary button and the session badge become two small round buttons at the bottom-left, above the page's bottom bar; the badge opens a small menu (name, change space, sign out). Nothing overlaps the bottom-right buttons any more.

## v0.2.2 — 2026-09-08 — single login page, multi-space requests, no invitation code

### Added
- `connexion/`: one login page for everyone. After the email code and the NDA, it lists the spaces the account may open, or redirects directly when there is only one. Linked from the landing page, the request form and the session badge ("Espaces").
- Access requests can target one, two or three spaces (checkboxes); the administrator approves any subset, can change it later ("Mettre à jour"), and the prefilled confirmation email lists the opened spaces and the ones left closed. SQL: `supabase/2026-09-08-multi-espaces.sql` (columns `roles`, `roles_approuves` on requests and `roles` on accounts; updated functions).

### Changed
- No more invitation code: an approved request activates by itself at the first login with the approved email (`supabase/2026-09-08-activation-automatique.sql`). The status screen explains pending, refused or missing requests.
- Login wording says "code de connexion à chiffres" everywhere and accepts 6 to 8 digits; codes of never-confirmed accounts are accepted too; www.beemyblood.ch redirects to beemyblood.ch so the remembered session is shared.
- Session badge moved to the bottom-left above the glossary button, off the page menus.

### Operations
- Email templates (Magic Link and Confirm signup) must contain only `{{ .Token }}`, no link: the Infomaniak SMTP quoted-printable wrap corrupts the token inside links.

## v0.2.1 — 2026-09-08 — developer quick access

### Added
- "Accès développeur" link on the login screen: hard-coded identifier `developer` / password `teambmb` opens the space directly as admin, without email, invitation or NDA. Valid for the current browser tab only (sessionStorage), nothing is written to Supabase, no access is logged. The admin page still requires an email login with an administrator address.

## v0.2.0 — 2026-09-08 — invitation, email login and NDA on Supabase

### Added
- `supabase/schema.sql`: tables for access requests, activated accounts, NDA versions and signatures, access journal, and an admin list; everything is closed by row-level security and exposed only through security-definer functions (request, current NDA, my state, activate invitation, sign NDA, log access, admin list/approve/refuse/dashboard). Includes NDA v1-2026-09 in French.
- `acces.js`: shared access overlay for the three spaces. Email-only login with a 6-digit code or magic link (Supabase Auth, no password), invitation code `BMB-XXXX-XXXX` tied to the requester's email and valid 30 days, NDA that must be scrolled to the end and signed with a typed name, role-based entry (admin > pro > receveur > donneur), session badge with sign-out, per-space access log.
- `acces/`: public request form (name, email, organisation, role, motive) with a three-step explanation.
- `admin/`: admin page (login as an address listed in `admins`): pending requests, approve with a one-time displayed code and a prefilled invitation email, refuse with note, activated accounts, signed agreements, last 200 accesses.
- Landing and project pages link to the request form.

### Changed
- The hard-coded gates (`teambmb`, demo password on the professional portal) no longer open anything; the pages keep their markup but `acces.js` is the only entrance.

### Operations
- Run `supabase/schema.sql` once in the Supabase SQL editor; set Site URL and redirect allowlist to https://beemyblood.ch; add `{{ .Token }}` to the Magic Link email template; configure a custom SMTP (Infomaniak mailbox) to avoid the built-in email rate limit.

## v0.1.3 — 2026-09-08 — digital twin in plain words, mobile navigation

### Changed
- Digital twin rewritten for non-specialists: "Comment ça marche" intro, steps renamed (Choisir, Simuler, Lire les résultats), "graine aléatoire" becomes "numéro de tirage" and "tirages" becomes "nombre de simulations" with inline help, P10–P90 shown as "8 fois sur 10 entre x et y", median as "valeur la plus probable", the reference scenario is "Situation normale", "non distinguable" becomes "différence trop faible pour être sûre"; the glossary gains nine simulation terms.
- Professional portal: the tab bar no longer scrolls horizontally; groups wrap on desktop and collapse into a "Menu · onglet courant" button on phones, with labels visible in the open menu.
- Landing page on phones: compact portal cards and tighter hero.
- Glossary button stays at the bottom edge unless the page has a fixed bottom bar, in which case it moves above it.

### Fixed
- v0.1.2 donor page: the glossary script tag had been injected inside a JavaScript string (print template), which broke the page's scripts. The tag is now at the real end of the page.

## v0.1.2 — 2026-09-08 — plain language and shared glossary

### Added
- `lexique.js`, a shared glossary loaded by the five main pages: 45 acronyms and medical terms (CRS, CTS, PSL, RAI, phénotype, chélation, EBA, ISBT, nLPD, HL7 FHIR, SoHO, AGPL-3.0, BeeOS…) explained in plain French. Recognised terms get a dotted underline with a tooltip on hover and a popover on click or tap; a floating "Lexique" button opens the searchable full list. Dynamic content (tabs, chats) is covered too.

### Changed
- Landing page and project page rewritten in plainer language: acronyms expanded or replaced on first sight (products, standards, licence, data protection, European blood regulation), "prototype confidentiel" replaced by "prototype de recherche".

## v0.1.1 — 2026-09-08 — maps, digital twin v2, positioning

### Added
- Digital twin rebuilt as a functional twin (configure → simulate → analyse): reproducible seeded runs with common random numbers between a scenario and its reference, results as median with P10–P90 interval, KPI tiles with targets and thresholds, comparison to the reference scenario flagged as "not distinguishable" when intervals overlap, a "what this panel does not say" disclosure, and a lever card that carries no figure until a run has produced one. Inspired by the HEG bachelor thesis "Digital Twin des urgences pédiatriques des HUG" (Morsch, Poupard-Kuimi, Gonçalves Silva, 2026).
- Professional portal tab bar grouped into four families: Piloter, Cartographier, Anticiper, Agir.
- Landing page: "Le luxe communal" section (blood donation as rare, precious and heroic), clearer hero with three verbs (je donne, je reçois, je soigne), positioning aligned with the strategy (14-day prediction, rarity score, companion system, BeeOS, SoHO 2027).
- Project page: comparison rows on rarity score, 14-day prediction and companion-system integration.

### Changed
- Digital twin heatmap now uses the same blurred-circle style and colour ramp as the Cartography tab; the leaflet.heat dependency was removed.
- All maps use OpenStreetMap tiles with a CSS dark filter instead of CARTO basemaps, which now require an API key and watermarked the maps.

## v0.1.0 — 2026-09-08 — first alpha release

### Added
- **Digital twin** tab in the professional portal: phenotype search (ABO + MNS, Rh, Kell, Duffy antigen systems with population frequencies) and scenario planning (pandemic, disaster, holidays, campaigns, emergency appeal) rendered as a heatmap over the collection sites of the selected region, with a per-site summary table.
- Standalone digital twin prototype (`/digitaltwin`, Vue 3 + Leaflet).
- Landing page: "beyond appointment booking" positioning block and key figures.
- Project page: "What sets us apart" comparison with booking apps and centre management suites.
- `config.example.php`: single server-side configuration for the Anthropic API key and model.
- `CHANGELOG.md`, `.gitattributes`.

### Changed
- All BeeBot proxies read the API key from a git-ignored `config.php` instead of hardcoding it.
- BeeBots migrated from the retired `claude-sonnet-4-20250514` model to the `claude-opus-5` alias, with low effort and a higher token ceiling.
- BeeBot Pro keeps its "thinking" indicator visible until the answer arrives.
- BeeBot Receveur renders Markdown answers (bold, lists) and shows an animated thinking indicator.
- README rewritten with the project pitch, the three spaces and deployment steps.

### Fixed
- BeeBots were down: the model had been retired by Anthropic (HTTP 404).
- Proxies now concatenate text blocks, since the model may return a thinking block first.
- Recipient space called a non-existent `api.php`; it now calls `api_receiver.php`.

### Removed
- Server access and error logs that had been committed by mistake.
