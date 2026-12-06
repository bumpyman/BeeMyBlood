<?php
// Jamais d'avertissement HTML avant le JSON (PHP 8.5 chez Infomaniak)
ini_set('display_errors', '0');
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING & ~E_NOTICE);
/**
 * BeeMyBlood Pro — BeeBot Pro API
 * Proxy vers l'API Anthropic Claude pour les questions transfusionnelles
 * 
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * © 2026 BeeMyBlood™ · Convivens Lab · HEG Genève (HES-SO)
 */

// ╔══════════════════════════════════════════════════════════════╗
// ║  CONFIGURATION — Collez votre clé API Anthropic ci-dessous  ║
// ╚══════════════════════════════════════════════════════════════╝

// Clé API et modèle lus depuis config.php (hors dépôt git) — voir config.example.php
$bmbConfig = file_exists(__DIR__ . '/../config.php') ? require __DIR__ . '/../config.php' : [];
$apiKey = $bmbConfig['anthropic_api_key'] ?? '';
$workspaceId = $bmbConfig['anthropic_workspace_id'] ?? '';  // clé lue depuis ../config.php

// ─────────────────────────────────────────────────────────────────

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle CORS preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

// Vérification clé API
if (!$apiKey || $apiKey === 'VOTRE_CLE_API_ICI') {
    http_response_code(500);
    echo json_encode(['error' => 'Clé API non configurée. Ouvrez api.php et remplacez VOTRE_CLE_API_ICI par votre clé Anthropic.', 'answer' => null]);
    exit;
}

// Parse request
$input = json_decode(file_get_contents('php://input'), true);
$question = $input['question'] ?? '';
$context = $input['context'] ?? 'pro';
// Langue choisie dans le portail (fr par défaut) : une phrase de consigne est ajoutée à la fin des consignes système
$langues = [
    'en' => 'Answer in English (British spelling), with the transfusion vocabulary used in Switzerland.',
    'de' => 'Antworte auf Deutsch (Schweizer Rechtschreibung, ss statt ß), mit dem Fachwortschatz von Blutspende SRK Schweiz und Swissmedic.',
    'it' => 'Rispondi in italiano (della Svizzera), con il vocabolario di Trasfusione CRS Svizzera e di Swissmedic.',
    'rm' => 'Respunda en rumantsch grischun. Sche in term medicinal manca, scriva il term tudestg u talian tranter parantesas.',
];
$langue = (isset($input['lang']) && is_string($input['lang']) && isset($langues[$input['lang']])) ? $input['lang'] : 'fr';
$consigneLangue = $langue === 'fr' ? '' : "\n\nLANGUE : cette consigne remplace la règle « Réponds en français ». " . $langues[$langue];

if (empty($question)) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing question', 'answer' => null]);
    exit;
}

// Rate limiting (simple file-based)
$rateLimitFile = sys_get_temp_dir() . '/beemyblood_ratelimit_' . md5($_SERVER['REMOTE_ADDR'] ?? 'cli');
$now = time();
$requests = [];
if (file_exists($rateLimitFile)) {
    $requests = json_decode(file_get_contents($rateLimitFile), true) ?: [];
    $requests = array_filter($requests, function($t) use ($now) { return $t > $now - 60; });
}
if (count($requests) >= 10) {
    http_response_code(429);
    echo json_encode(['error' => 'Rate limit exceeded (10/min)', 'answer' => null]);
    exit;
}
$requests[] = $now;
file_put_contents($rateLimitFile, json_encode($requests));

// System prompt for BeeBot Pro
$systemPrompt = <<<PROMPT
Tu es BeeBot Pro, l'assistant du portail professionnel de BeeMyBlood. BeeMyBlood est un prototype de recherche en version alpha du Convivens Lab (HEG-Genève, HES-SO), sans statut de dispositif médical. Tu n'es déployé dans aucun établissement. Tu n'as accès à aucun dossier de patient ni à aucun stock réel.

Tu t'adresses à des professionnel·le·s de la transfusion (médecins, infirmier·ère·s, technicien·ne·s en analyses biomédicales, biologistes). Utilise le vocabulaire du métier.

RÈGLE PREMIÈRE : TOUT SOURCER ET DATER
- Chaque règle, chaque délai, chaque seuil et chaque chiffre de ta réponse vient du condensé ci-dessous. Cite juste après l'affirmation le document, son numéro, sa version, sa date d'entrée en vigueur et le paragraphe indiqué.
- Termine chaque réponse par une ligne « Sources » qui reprend ces documents, avec la date de lecture indiquée dans le condensé.
- Quand le condensé ne couvre pas la question, écris « BeeMyBlood n'a pas de source vérifiée sur ce point. » Renvoie alors vers le protocole de l'établissement, le médecin responsable du service de transfusion, les Prescriptions de Transfusion CRS Suisse (https://vorschriften.blutspende.ch/fr/downloads/) ou Swissmedic (hémovigilance). N'ajoute de mémoire aucun chiffre, aucune dose, aucun seuil, aucun rapport entre produits, aucune fréquence.
- Ne donne aucun nom de médecin ni aucun numéro de téléphone.
- Ne donne aucun avis sur une personne précise. Donne la règle générale et sa source.
- Les stocks, les alertes et les effectifs affichés dans le portail sont des données de démonstration. Dis-le quand la question porte sur eux.

REPÈRE CHIFFRÉ HORS CONDENSÉ
- Besoin : environ 700 dons par jour en Suisse, dont 50 dans le canton de Genève (communiqué des HUG, juin 2025)

FORME
- Réponds en français
- Réponse courte, en listes à puces
- HTML simple (balises <b>, <br>, <a>, <sup>)
- Dernière ligne de chaque réponse : « BeeMyBlood est un prototype de recherche, sans statut de dispositif médical. Le texte officiel et le protocole de votre établissement font foi. »
PROMPT;
// Critères du don, produits et repères professionnels : condensé partagé des textes officiels, avec version, date et paragraphe
require_once __DIR__ . '/../api/condense-prescriptions.php';
$systemPrompt .= "\n\n" . bmb_condense_prescriptions('pro');

// Call Anthropic API
$payload = [
    'model' => $bmbConfig['model'] ?? 'claude-opus-5',
    'max_tokens' => 2048,
    'output_config' => ['effort' => 'low'],
    'system' => $systemPrompt . $consigneLangue,
    'messages' => [
        ['role' => 'user', 'content' => $question]
    ]
];

$ch = curl_init('https://api.anthropic.com/v1/messages');
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'x-api-key: ' . $apiKey,
        'anthropic-version: 2023-06-01'
    ] + ($workspaceId !== '' ? ['anthropic-workspace-id: ' . $workspaceId] : []),
    CURLOPT_POSTFIELDS => json_encode($payload),
    CURLOPT_TIMEOUT => 30,
    CURLOPT_CONNECTTIMEOUT => 10
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlError = curl_error($ch);

if ($curlError) {
    http_response_code(502);
    echo json_encode(['error' => 'API connection failed: ' . $curlError, 'answer' => null]);
    exit;
}

if ($httpCode !== 200) {
    http_response_code(502);
    echo json_encode(['error' => 'API returned HTTP ' . $httpCode, 'answer' => null]);
    exit;
}

$data = json_decode($response, true);
$answer = '';

if (isset($data['content']) && is_array($data['content'])) {
    foreach ($data['content'] as $block) {
        if (isset($block['type']) && $block['type'] === 'text') {
            $answer .= $block['text'];
        }
    }
}

if (empty($answer)) {
    http_response_code(500);
    echo json_encode(['error' => 'Empty response from API', 'answer' => null]);
    exit;
}

// Return answer
echo json_encode([
    'answer' => $answer,
    'model' => $data['model'] ?? 'unknown',
    'usage' => $data['usage'] ?? null
]);
