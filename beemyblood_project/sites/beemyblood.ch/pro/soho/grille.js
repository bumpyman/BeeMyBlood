/*
 * BeeMyBlood — Grille « Conformité SoHO », version 1.0 du 2 décembre 2026.
 * Exigences du règlement (UE) 2024/1938 et de ses actes d'exécution 2025/1467 (IA1) et 2026/2651,
 * lus le 2 décembre 2026 (journal : beemyblood_project/recherche/soho_2026-12.md).
 * Chaque critère : t = critère observable, s = précision, art = référence (jamais traduite),
 * porte = 'toutes' (toute entité SoHO), 'etab' (établissements SoHO), 'critique' (entités critiques),
 * cap = capacité numérique qui y répond, bmb = module BeeMyBlood existant (clé de BMB), le cas échéant.
 * Les traductions sont dans outils-i18n/traductions-56-@pro-soho-grille.js : tout changement de texte ici s'y reporte.
 * Licence de la grille : CC BY 4.0. Code : SPDX-License-Identifier: AGPL-3.0-or-later
 */
window.SOHO_GRILLE = {
  version: '1.0',
  date: '2026-12-02',
  bmb: {
    consentement: 'Module Opérer, accueil : consentement confirmé par code, version datée (version de test).',
    aptitude: 'Module Opérer, dossier donneur·se : mesures, décision d’aptitude et prochaine date de don (version de test).',
    journal: 'Module Opérer, journal d’audit chaîné : une modification après coup se voit (version de test).',
    rapports: 'Module Opérer, rapports CSV du jour et des 30 derniers jours (version de test). Les jeux de données de la plateforme restent à couvrir.',
    stocks: 'Jumeau numérique du portail professionnel : stock de départ lu dans les chiffres publics, suivi par groupe (version de test).',
    simulation: 'Jumeau numérique : épisodes de pénurie simulés et comparés, par exemple canicule, panne du laboratoire ou rupture d’un groupe (version de test).'
  },
  domaines: [
    { id: 'enreg', ico: '🪪', nom: 'Enregistrement et rôles', desc: 'Statut du service, informations à déclarer, personnes désignées.', dim: 'securite', crit: [
      { t: 'Le service sait, activité par activité, s’il agit comme entité SoHO, comme établissement SoHO ou les deux', s: 'Prélèvement, transformation, stockage, libération, distribution, importation, exportation, transfusion.', art: 'art. 2(1)(c), 3(33), 3(35)', porte: 'toutes', cap: 'Fiche des activités par site, tenue à jour.' },
      { t: 'Les informations d’enregistrement sont réunies en un seul endroit et tenues à jour', s: 'Sites, personne responsable, SoHO et activités, accords avec d’autres établissements, accréditations.', art: 'art. 35(3), 35(6)', porte: 'toutes', cap: 'Registre interne exportable vers la plateforme de l’UE ou un registre national.' },
      { t: 'La personne responsable est désignée avec sa suppléance, et tout changement est signalé sans tarder', s: 'Formation universitaire médicale, pharmaceutique ou en sciences du vivant, deux ans d’expérience.', art: 'art. 36(1) à 36(3)', porte: 'toutes', cap: 'Annuaire daté des rôles réglementaires.' },
      { t: 'L’agent chargé de la libération et le médecin de l’établissement sont désignés', s: 'Qualifications et délégations écrites.', art: 'art. 49(1), 50(1)', porte: 'etab', cap: 'Annuaire des rôles avec qualifications et délégations.' },
      { t: 'L’autoévaluation de criticité est faite et documentée', s: 'Le service fournit-il des SoHO critiques qu’aucun autre ne pourrait remplacer ?', art: 'art. 3(34), 35(4)', porte: 'toutes', cap: 'Fiche d’autoévaluation datée, avec ses données.' },
      { t: 'Une modification substantielle n’est mise en œuvre qu’après accord écrit de l’autorité', s: 'Nouveaux produits, nouvelles activités, nouveaux locaux.', art: 'art. 46(2), 46(3)', porte: 'etab', cap: 'Registre des modifications et de leur statut d’approbation.' },
      { t: 'Un compte et une personne de saisie sont prévus pour la plateforme SoHO de l’UE', s: 'Si l’État y fait enregistrer les entités, ou si l’autorité l’utilise pour les échanges.', art: 'art. 16(1), 35(5), 74(2)(f) ; IA1 art. 4(1)', porte: 'toutes', cap: 'Gestion des comptes et des accès à la plateforme.' }
    ] },
    { id: 'trac', ico: '🔗', nom: 'Traçabilité et codification', desc: 'Du donneur au receveur, et retour.', dim: 'vigilance', crit: [
      { t: 'Chaque don est relié sans équivoque à son donneur, à ses produits, à ses échantillons et à ses documents', s: 'À tout moment, sans croiser plusieurs registres.', art: 'art. 42(1), 42(2)(a)', porte: 'toutes', cap: 'Identifiant de don unique repris à chaque étape.' },
      { t: 'Pour chaque poche distribuée, on retrouve l’entité qui l’a transfusée et le receveur', s: 'L’information de transfusion revient de l’hôpital vers le fournisseur.', art: 'art. 42(2)(b)', porte: 'toutes', cap: 'Retour électronique de l’information de transfusion.' },
      { t: 'Les données de qualité et le matériel en contact avec chaque produit sont retrouvables', s: 'Lots de poches et de réactifs, appareils, températures.', art: 'art. 42(2)(c)', porte: 'toutes', cap: 'Lots et équipements reliés au produit dans le système.' },
      { t: 'Les poches distribuées portent un code unique, lisible par machine, qui ne révèle pas l’identité du donneur', s: 'Pour le sang, le format du code européen unique ne s’applique pas ; l’exigence de code unique demeure.', art: 'art. 42(3), 42(4), 43(2)(b)', porte: 'toutes', cap: 'Étiquetage par code-barres normalisé, par exemple ISBT 128.' },
      { t: 'Les données de traçabilité sont conservées au moins 30 ans, sous une forme sûre et lisible', s: 'Avec un plan de reprise si le service cesse son activité.', art: 'art. 42(6), 35(7)', porte: 'toutes', cap: 'Archivage électronique avec plan de migration.' },
      { t: 'Un retrait ciblé des produits concernés peut être lancé et vérifié à partir de la traçabilité', s: 'Liste des produits touchés, preuve du retrait.', art: 'art. 44(6), 37(3)(g)', porte: 'toutes', cap: 'Liste de retrait produite par le système, suivi des confirmations.' }
    ] },
    { id: 'vigil', ico: '🛡️', nom: 'Vigilance', desc: 'Détecter, notifier, enquêter, informer.', dim: 'vigilance', crit: [
      { t: 'Un registre recense les réactions et incidents indésirables et leur investigation', s: 'Y compris ceux signalés par les hôpitaux.', art: 'art. 44(1)', porte: 'toutes', cap: 'Registre électronique de vigilance.' },
      { t: 'Les événements sont classés selon les définitions du règlement', s: 'Réaction ou incident, grave ou non.', art: 'art. 3(42) à 3(46)', porte: 'toutes', cap: 'Listes de valeurs reprises des définitions officielles.' },
      { t: 'La notification d’un événement grave suspecté part sans tarder, avec les quatre éléments demandés', s: 'Description, imputabilité et gravité préliminaires, mesures immédiates.', art: 'art. 44(3)', porte: 'toutes', cap: 'Formulaire structuré et horodaté.' },
      { t: 'Les hôpitaux qui transfusent peuvent signaler un événement à l’établissement fournisseur', s: 'L’établissement mène alors l’enquête et déclare.', art: 'art. 44(4)', porte: 'toutes', cap: 'Canal sécurisé entre hôpital et établissement.' },
      { t: 'Chaque enquête se clôt par un rapport final', s: 'Imputabilité et gravité finales, risque de récurrence, mesures correctives et préventives.', art: 'art. 44(7)', porte: 'toutes', cap: 'Dossier d’enquête avec étapes et clôture.' },
      { t: 'Les autres entités concernées par le même donneur sont informées, avec les seules données nécessaires', s: 'Pour limiter le risque sans exposer la personne.', art: 'art. 44(8)', porte: 'toutes', cap: 'Message sécurisé à contenu minimal.' }
    ] },
    { id: 'donnees', ico: '📊', nom: 'Données d’activité et plateforme de l’UE', desc: 'Rapport annuel, qualité et sécurité des données transmises.', dim: 'donnees', crit: [
      { t: 'Les données d’activité existent pour les six activités visées', s: 'Enregistrement des donneurs, prélèvement, distribution, importation, exportation, transfusion.', art: 'art. 41(1)', porte: 'toutes', cap: 'Extraction automatique depuis le système de production.', bmb: 'rapports' },
      { t: 'Le rapport annuel peut être produit sans ressaisie avant le 30 juin de l’année suivante', s: 'Sur la plateforme de l’UE ou par un registre national, selon le choix de l’État.', art: 'art. 41(4), 41(5), 31(2)', porte: 'toutes', cap: 'Rapport annuel généré et archivé.' },
      { t: 'Le format d’export peut suivre les jeux de données publiés sur la plateforme', s: 'L’acte d’exécution qui les fixe n’était pas publié le 2 décembre 2026.', art: 'art. 41(2), 41(3)', porte: 'toutes', cap: 'Export paramétrable, dictionnaire des données à jour.' },
      { t: 'Les données transmises sont vérifiées avant l’envoi', s: 'Complètes, exactes, au format demandé.', art: 'IA1 art. 6(1)', porte: 'toutes', cap: 'Contrôles automatiques de complétude et de format.' },
      { t: 'Une procédure couvre les incidents de sécurité informatique liés à la plateforme', s: 'Signalement immédiat à la Commission et à l’autorité nationale.', art: 'IA1 art. 12(2)', porte: 'toutes', cap: 'Procédure d’incident avec contacts désignés.' },
      { t: 'Les données personnelles échangées sont limitées au nécessaire et protégées', s: 'Pseudonymisation, droits d’accès, journalisation.', art: 'art. 76(4) à 76(6)', porte: 'toutes', cap: 'Pseudonymisation et contrôle des accès par rôle.' }
    ] },
    { id: 'donneurs', ico: '🩸', nom: 'Protection des donneurs', desc: 'Information, aptitude, fréquence des dons, vie privée.', dim: 'donneur', crit: [
      { t: 'L’information remise avant le consentement est écrite, à jour et versionnée', s: 'Objet et usage du don, risques, droit de retrait, tests, résultats, données personnelles.', art: 'art. 53(1)(b), 55(2), 55(3)', porte: 'toutes', cap: 'Contenus versionnés et preuve de remise.', bmb: 'consentement' },
      { t: 'L’évaluation de santé et la décision d’aptitude sont enregistrées et expliquées au donneur', s: 'Entretien, mesures, décision, communication du résultat.', art: 'art. 53(1)(e) à 53(1)(g), 53(2)', porte: 'toutes', cap: 'Questionnaire et décision d’aptitude dans le dossier.', bmb: 'aptitude' },
      { t: 'Un registre vérifie que la fréquence des dons reste dans les limites sûres et suit les indicateurs de santé', s: 'Par exemple l’hémoglobine ; registres interconnectables.', art: 'art. 53(1)(i), 53(3)', porte: 'toutes', cap: 'Contrôle automatique des intervalles entre dons.', bmb: 'aptitude' },
      { t: 'Le service ne propose aucune incitation financière, et sa promotion du don ne met pas en avant l’indemnisation', s: 'Relecture des messages de recrutement.', art: 'art. 54(1), 54(4)', porte: 'toutes', cap: 'Relecture tracée des campagnes.' },
      { t: 'La vie privée des donneurs est protégée et leur identité n’est pas révélée aux receveurs', s: 'Séparation des identités dans les systèmes.', art: 'art. 53(1)(c), 53(1)(k)', porte: 'toutes', cap: 'Identités séparées, accès par rôle.' },
      { t: 'Le service peut montrer quelles lignes directrices de l’EDQM et de l’ECDC il suit, et dans quelle mesure', s: 'Pour la protection des donneurs comme des receveurs.', art: 'art. 56(4), 56(5), 59(4), 59(5)', porte: 'toutes', cap: 'Tableau de correspondance entre procédures et lignes directrices.' }
    ] },
    { id: 'contin', ico: '📦', nom: 'Continuité de l’approvisionnement', desc: 'Stocks, alertes et plans d’urgence.', dim: 'anticipation', crit: [
      { t: 'Les stocks de SoHO critiques sont suivis en continu', s: 'Par produit et par groupe.', art: 'art. 62(3)', porte: 'critique', cap: 'Tableau de bord des stocks à jour.', bmb: 'stocks' },
      { t: 'L’état des stocks peut être transmis à l’autorité à sa demande ou en cas de pénurie', s: 'Sans préparation manuelle.', art: 'art. 62(3)', porte: 'critique', cap: 'Export des stocks à la demande.' },
      { t: 'Des seuils définis déclenchent sans tarder une alerte d’approvisionnement', s: 'Causes, effets attendus sur les receveurs, mesures prises.', art: 'art. 64(1)', porte: 'critique', cap: 'Seuils d’alerte et modèle de message.' },
      { t: 'Un plan d’urgence du service met en œuvre le plan national', s: 'Rôles, priorités, communication.', art: 'art. 67, 63(3)', porte: 'critique', cap: 'Plan d’urgence documenté et accessible hors ligne.' },
      { t: 'Le plan d’urgence est éprouvé par des exercices de simulation', s: 'Le règlement cite l’expérience des exercices de simulation pour réviser les plans nationaux.', art: 'art. 63(5), 67', porte: 'critique', cap: 'Scénarios simulés et leçons consignées.', bmb: 'simulation' },
      { t: 'La planification de la continuité fait partie du système qualité', s: 'Y compris la panne des systèmes informatiques.', art: 'art. 37(3)(m)', porte: 'toutes', cap: 'Procédure de continuité, testée.' }
    ] },
    { id: 'qualite', ico: '🗂️', nom: 'Qualité et documentation', desc: 'Système qualité, systèmes informatiques, preuves.', dim: 'quotidien', crit: [
      { t: 'Le système de gestion de la qualité couvre les activités SoHO et est revu à intervalles réguliers', s: 'Avec mesures correctives et préventives.', art: 'art. 37(1), 37(2), 37(4)', porte: 'toutes', cap: 'Gestion électronique des documents et revues datées.' },
      { t: 'Les systèmes informatiques sont qualifiés, validés et suivis', s: 'Logiciel de banque de sang, interfaces, outils de déclaration.', art: 'art. 37(3)(c)', porte: 'toutes', cap: 'Dossier de validation de chaque logiciel et interface.' },
      { t: 'Les compétences du personnel sont documentées et réévaluées', s: 'Formation, habilitations, dates.', art: 'art. 37(2), 37(3)(b)', porte: 'toutes', cap: 'Registre des compétences et des habilitations.' },
      { t: 'Écarts, plaintes, audits internes et indicateurs clés sont suivis', s: 'Chaque écart a une suite.', art: 'art. 37(3)(e), (h), (j), (k)', porte: 'toutes', cap: 'Registre des écarts et tableau d’indicateurs.' },
      { t: 'Chaque libération est vérifiée, documentée et attribuée à une personne habilitée', s: 'Y compris les libérations exceptionnelles.', art: 'art. 49, 60, 61(2)', porte: 'etab', cap: 'Libération tracée avec identité et contrôles.' },
      { t: 'Les preuves sont prêtes pour une inspection sur place ou à distance', s: 'Documents, enregistrements, journaux.', art: 'art. 27(2), 27(4), 28', porte: 'toutes', cap: 'Dossier documentaire indexé et journal d’audit.', bmb: 'journal' },
      { t: 'Les activités confiées à des tiers sont couvertes par des accords et suivies', s: 'Laboratoires, transport, informatique.', art: 'art. 37(3)(i), 45(2)', porte: 'toutes', cap: 'Registre des contrats et des sous-traitants.' }
    ] },
    { id: 'echanges', ico: '🌍', nom: 'Échanges transfrontaliers', desc: 'Importations, exportations, pays tiers.', dim: 'vigilance', crit: [
      { t: 'Le service sait quels produits il reçoit d’un pays tiers ou y envoie', s: 'Pour l’Union, la Suisse est un pays tiers.', art: 'art. 3(28) à 3(30)', porte: 'toutes', cap: 'Flux d’entrée et de sortie identifiés dans le système.' },
      { t: 'Pour importer dans l’Union, l’établissement dispose d’une autorisation et d’un accord écrit avec chaque fournisseur', s: 'Équivalence de qualité et droit d’inspection chez le fournisseur.', art: 'art. 47(1), 48(2), 48(3) ; règlement d’exécution 2026/2651', porte: 'etab', cap: 'Dossier fournisseur et accords à jour.' },
      { t: 'Les contrôles à réception sont faits et tracés avant la libération', s: 'Documents, emballage, étiquetage, transport.', art: 'art. 48(4), 48(5)', porte: 'etab', cap: 'Contrôle de réception enregistré dans le système.' },
      { t: 'Les produits importés ont une traçabilité équivalente à celle des produits locaux', s: 'Codes et données du fournisseur repris.', art: 'art. 42(1)', porte: 'etab', cap: 'Import des codes du fournisseur.' },
      { t: 'Les produits exportés respectent le règlement, avec traçabilité et vigilance maintenues', s: 'Y compris en cas de libération exceptionnelle.', art: 'art. 51, 61(3)', porte: 'etab', cap: 'Traçabilité jusqu’au point d’exportation.' },
      { t: 'Les échanges avec la plateforme de l’UE peuvent se faire en anglais', s: 'Terminologie maîtrisée par les personnes de saisie.', art: 'IA1 art. 13(2)', porte: 'toutes', cap: 'Glossaire bilingue des termes de la plateforme.' }
    ] }
  ]
};
