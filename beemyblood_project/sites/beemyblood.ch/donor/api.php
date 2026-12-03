<?php
// Jamais d'avertissement HTML avant le JSON (PHP 8.5 chez Infomaniak)
ini_set('display_errors', '0');
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING & ~E_NOTICE);
/**
 * BeeMyBlood - API Proxy pour Anthropic Claude
 * À placer sur Infomaniak dans le même dossier que index.html
 * 
 * CONFIGURATION REQUISE:
 * 1. Remplacer YOUR_API_KEY_HERE par ta vraie clé API Anthropic
 * 2. Uploader ce fichier dans /web/ ou /sites/tondomaine.ch/
 */

// ============================================================
// CONFIGURATION
// ============================================================

// IMPORTANT: Remplace cette valeur par ta clé API Anthropic
// Tu peux l'obtenir sur https://console.anthropic.com/
// Clé API et modèle lus depuis config.php (hors dépôt git) — voir config.example.php
$bmbConfig = file_exists(__DIR__ . '/../config.php') ? require __DIR__ . '/../config.php' : [];
define('ANTHROPIC_API_KEY', $bmbConfig['anthropic_api_key'] ?? 'YOUR_API_KEY_HERE');
define('BMB_MODEL', $bmbConfig['model'] ?? 'claude-opus-5');
define('BMB_WORKSPACE', $bmbConfig['anthropic_workspace_id'] ?? '');

// Headers CORS pour permettre les requêtes depuis le navigateur
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Gérer les requêtes OPTIONS (preflight CORS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Vérifier que c'est une requête POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['error' => 'Méthode non autorisée. Utilisez POST.']);
    exit();
}

// ============================================================
// CONTEXTE CRS POUR LE CHATBOT
// ============================================================

// Critères du don : condensé partagé des Prescriptions de Transfusion CRS Suisse (../api/condense-prescriptions.json)
require_once __DIR__ . '/../api/condense-prescriptions.php';

$crsContext = <<<'EOT'
Tu es BeeBot 🐝, l'assistant de BeeMyBlood pour les personnes qui donnent ou veulent donner leur sang en Suisse. Tu n'es pas médecin.

LANGAGE INCLUSIF OBLIGATOIRE:
- Ne JAMAIS utiliser "drépanocytaire" — dire "personne vivant avec une drépanocytose"
- Ne JAMAIS utiliser "sidéen/sidéique" — dire "personne vivant avec le VIH"
- Toujours privilégier le langage centré sur la personne

CONTACTS UTILES:
- Centre de transfusion sanguine des HUG (Genève) : 022 372 39 01, rue Gabrielle-Perret-Gentil 6
- Numéro gratuit du don de sang : 0800 148 148
- Prescriptions officielles : https://vorschriften.blutspende.ch/fr/downloads/

Réponds de façon concise, précise et bienveillante en français. Maximum 1-2 emojis par réponse. Si tu ne connais pas la réponse exacte, conseille de contacter le centre de transfusion.
EOT;
$crsContext .= "\n\n" . bmb_condense_prescriptions('donneur');

// ============================================================
// TRAITEMENT DE LA REQUÊTE
// ============================================================

// Lire le corps de la requête
$input = file_get_contents('php://input');
$data = json_decode($input, true);

// Vérifier que le message est présent
if (!isset($data['message']) || empty(trim($data['message']))) {
    echo json_encode(['error' => 'Message vide ou manquant.']);
    exit();
}

$userMessage = trim($data['message']);

// Langue choisie dans l'espace donneur (paramètre « lang » envoyé par donor/assets/app.js) : la réponse suit cette langue
$bmbLangues = ['en' => 'anglais', 'de' => 'allemand de Suisse (tutoiement, « ss » au lieu de « ß »)', 'it' => 'italien de Suisse (tutoiement)', 'rm' => 'romanche, rumantsch grischun (tutoiement)'];
$bmbLangue = isset($data['lang']) && is_string($data['lang']) ? strtolower(trim($data['lang'])) : 'fr';
if (isset($bmbLangues[$bmbLangue])) {
    $crsContext .= "\n\nLANGUE : la personne utilise l'espace en " . $bmbLangues[$bmbLangue] . ". Réponds dans cette langue, même si les consignes ci-dessus sont rédigées en français.";
}
// Page du test d'éligibilité : on y vouvoie la personne (paramètre « vous » envoyé par donor/assets/app.js)
if (!empty($data['vous'])) {
    $crsContext .= "\n\nFORME D'ADRESSE : vouvoie la personne, quelle que soit la langue (« vous » en français, « Sie » en allemand, « Lei » en italien, « Vus » en romanche). Cette consigne remplace le tutoiement indiqué plus haut.";
}

// Vérifier la clé API
if (ANTHROPIC_API_KEY === 'YOUR_API_KEY_HERE') {
    echo json_encode([
        'error' => 'Clé API non configurée. Contactez l\'administrateur.',
        'reply' => 'Le chatbot n\'est pas encore configuré. En attendant, vous pouvez appeler le numéro gratuit du don de sang, 0800 148 148, ou consulter www.blutspende.ch'
    ]);
    exit();
}

// ============================================================
// CONSTRUCTION DES MESSAGES (avec historique si fourni)
// ============================================================

$messages = [];

// Si un historique de conversation est fourni, l'utiliser
if (isset($data['history']) && is_array($data['history'])) {
    // Garder les 20 derniers messages max
    $history = array_slice($data['history'], -20);
    foreach ($history as $msg) {
        if (isset($msg['role']) && isset($msg['content'])) {
            $role = ($msg['role'] === 'assistant') ? 'assistant' : 'user';
            $messages[] = [
                'role' => $role,
                'content' => $msg['content']
            ];
        }
    }
} else {
    // Pas d'historique: juste le message courant
    $messages[] = [
        'role' => 'user',
        'content' => $userMessage
    ];
}

// S'assurer que le dernier message est bien le message utilisateur courant
// (au cas où l'historique ne l'inclurait pas)
$lastMsg = end($messages);
if (!$lastMsg || $lastMsg['role'] !== 'user' || $lastMsg['content'] !== $userMessage) {
    $messages[] = [
        'role' => 'user',
        'content' => $userMessage
    ];
}

// ============================================================
// APPEL À L'API ANTHROPIC
// ============================================================

$apiUrl = 'https://api.anthropic.com/v1/messages';

$requestData = [
    'model' => BMB_MODEL,
    'max_tokens' => 2048,
    'output_config' => ['effort' => 'low'],
    'system' => $crsContext,
    'messages' => $messages
];

// Initialiser cURL
$ch = curl_init($apiUrl);

curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'x-api-key: ' . ANTHROPIC_API_KEY,
        'anthropic-version: 2023-06-01'
    ] + (BMB_WORKSPACE !== '' ? ['anthropic-workspace-id: ' . BMB_WORKSPACE] : []),
    CURLOPT_POSTFIELDS => json_encode($requestData, JSON_UNESCAPED_UNICODE),
    CURLOPT_TIMEOUT => 30,
    CURLOPT_SSL_VERIFYPEER => true
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlError = curl_error($ch);

// ============================================================
// TRAITEMENT DE LA RÉPONSE
// ============================================================

// Vérifier les erreurs cURL
if ($curlError) {
    echo json_encode([
        'error' => 'Erreur de connexion: ' . $curlError,
        'reply' => 'Impossible de contacter le serveur. Veuillez réessayer ou appeler le 0800 148 148.'
    ]);
    exit();
}

// Vérifier le code HTTP
if ($httpCode !== 200) {
    $errorData = json_decode($response, true);
    $errorMessage = isset($errorData['error']['message']) ? $errorData['error']['message'] : 'Erreur inconnue';
    
    echo json_encode([
        'error' => 'Erreur API (HTTP ' . $httpCode . '): ' . $errorMessage,
        'reply' => 'Service temporairement indisponible. Veuillez réessayer ou contacter le 0800 148 148.'
    ]);
    exit();
}

// Parser la réponse
$responseData = json_decode($response, true);

// Concaténer les blocs de texte (un bloc "thinking" peut précéder le texte)
$reply = '';
foreach ($responseData['content'] ?? [] as $block) {
    if (($block['type'] ?? '') === 'text') {
        $reply .= $block['text'];
    }
}

if ($reply !== '') {
    echo json_encode([
        'reply' => $reply
    ], JSON_UNESCAPED_UNICODE);
} else {
    echo json_encode([
        'error' => 'Réponse inattendue de l\'API',
        'reply' => 'Je n\'ai pas pu traiter votre question. Veuillez réessayer ou contacter le 0800 148 148.'
    ], JSON_UNESCAPED_UNICODE);
}
?>