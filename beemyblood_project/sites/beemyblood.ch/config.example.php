<?php
/**
 * BeeMyBlood — configuration serveur
 * Copiez ce fichier en config.php (même dossier) et renseignez votre clé API Anthropic.
 * config.php est exclu du dépôt git (.gitignore) : ne le commitez jamais.
 * Clé à obtenir sur https://console.anthropic.com/
 */
return [
    'anthropic_api_key' => 'YOUR_API_KEY_HERE',
    // Facultatif : identifiant de l'espace de travail (wrkspc_…) si la clé a été créée au niveau de l'organisation
    'anthropic_workspace_id' => '',
    // Modèle Claude utilisé par tous les BeeBots (alias sans date, robuste aux retraits de modèles)
    'model' => 'claude-opus-5',
    // Courriels à l'équipe à chaque dépôt (api/notif.php : demandes d'accès, bénévoles, témoignages, annonces, audits) :
    // destinataire et secret partagé avec les déclencheurs Supabase
    // (même valeur que __SECRET__ dans supabase/2026-09-09-notification-demandes.sql ; une chaîne aléatoire d'au moins 24 caractères)
    'admin_email' => 'contact@beemyblood.ch',
    'notif_secret' => '',
    // Envoi SMTP (recommandé : Infomaniak désactive mail() par défaut) : un compte courriel du domaine.
    // Ce compte envoie les courriels à l'équipe et le courriel de confirmation aux personnes dont la demande d'accès
    // est approuvée (api/confirmation.php). 'smtp_from' est l'adresse affichée comme expéditeur (par défaut, le compte).
    'smtp_host' => 'mail.infomaniak.com',
    'smtp_port' => 465,
    'smtp_user' => '',
    'smtp_pass' => '',
    'smtp_from' => '',
    // Facultatif : limites des assistants (api/garde.php), par adresse IP puis pour tout le site
    'bot_max_minute' => 10,
    'bot_max_heure' => 200,
    'bot_max_jour' => 3000,
];
