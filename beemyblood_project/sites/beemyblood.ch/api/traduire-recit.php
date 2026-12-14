<?php
// Jamais d'avertissement HTML avant le JSON
ini_set('display_errors', '0');
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING & ~E_NOTICE);
/**
 * BeeMyBlood — traductions d'un témoignage dans les autres langues du site (fr, en, de, it, rm).
 * Appelé par la page de relecture (recits/relecture/) quand une personne chargée de la relecture publie un témoignage
 * ou clique « Préparer les traductions ».
 *
 * Qui peut appeler : une personne connectée et chargée de la relecture (ou administratrice). Le script reçoit le jeton
 * de session Supabase (en-tête X-BMB-Jeton) et le présente à Supabase, qui ne rend la liste des témoignages qu'à ces
 * personnes. Le texte à traduire vient de cette réponse, jamais de la requête : le script ne traduit que des témoignages
 * déposés sur le site. Les traductions sont enregistrées avec le même jeton (fonction recit_traductions_enregistrer).
 *
 * POST : { id } → { ok, langues } ; la personne voit ensuite les traductions dans la page de relecture.
 * Nécessite supabase/2026-12-14-recits-traductions.sql et la clé 'anthropic_api_key' de config.php.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
require __DIR__ . '/_courriel.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$cfg = bmb_cfg();
$sbUrl  = rtrim((string)($cfg['supabase_url'] ?? 'https://uyrpozgbfklqfltnduvv.supabase.co'), '/');
$sbAnon = (string)($cfg['supabase_anon'] ?? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5cnBvemdiZmtscWZsdG5kdXZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg4NjEwNDMsImV4cCI6MjEwNDQzNzA0M30.pKHaT9sBOvWgnNTISgfJ4Gc5N-yiiEmShGl-acPZgVE');
$cle    = (string)($cfg['anthropic_api_key'] ?? '');
$modele = (string)($cfg['model'] ?? 'claude-opus-5');
$espace = (string)($cfg['anthropic_workspace_id'] ?? '');

function bmb_repondre(int $code, array $r): void { http_response_code($code); echo json_encode($r, JSON_UNESCAPED_UNICODE); exit; }

function bmb_supabase_rpc(string $url, string $anon, string $jeton, string $fonction, array $args): array {
    $ch = curl_init($url . '/rest/v1/rpc/' . $fonction);
    curl_setopt_array($ch, [
        CURLOPT_POST => true, CURLOPT_POSTFIELDS => json_encode($args ?: new stdClass(), JSON_UNESCAPED_UNICODE),
        CURLOPT_HTTPHEADER => ['apikey: ' . $anon, 'Authorization: Bearer ' . $jeton, 'Content-Type: application/json'],
        CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 15,
    ]);
    $corps = curl_exec($ch);
    $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    return [$code, $corps === false ? null : json_decode((string)$corps, true), $corps === false ? curl_error($ch) : (string)$corps];
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') bmb_repondre(405, ['erreur' => 'POST attendu']);
$jeton = (string)($_SERVER['HTTP_X_BMB_JETON'] ?? '');
if (!preg_match('/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/', $jeton)) bmb_repondre(401, ['erreur' => 'connexion requise']);
if (!function_exists('curl_init')) bmb_repondre(500, ['erreur' => 'curl indisponible']);
if ($cle === '' || $cle === 'YOUR_API_KEY_HERE') bmb_repondre(503, ['erreur' => 'traduction non configurée sur le serveur']);

$q = json_decode((string)file_get_contents('php://input'), true);
$id = is_array($q) ? (string)($q['id'] ?? '') : '';
if (!preg_match('/^[0-9a-f-]{36}$/', $id)) bmb_repondre(400, ['erreur' => 'témoignage inconnu']);

// Supabase rend null à une personne qui n'est pas chargée de la relecture, et 401 à un jeton invalide ou expiré
[$code, $liste, $detail] = bmb_supabase_rpc($sbUrl, $sbAnon, $jeton, 'recits_relecture_lister', []);
if ($code === 401 || $code === 403) bmb_repondre(401, ['erreur' => 'session expirée']);
if ($code !== 200) bmb_repondre(502, ['erreur' => 'Supabase ne répond pas']);
if (!is_array($liste)) bmb_repondre(403, ['erreur' => 'réservé à la relecture']);
$r = null;
foreach ($liste as $x) { if (is_array($x) && (string)($x['id'] ?? '') === $id) { $r = $x; break; } }
if ($r === null) bmb_repondre(404, ['erreur' => 'témoignage introuvable']);

$source = in_array((string)($r['langue'] ?? 'fr'), ['fr', 'en', 'de', 'it', 'rm'], true) ? (string)($r['langue'] ?? 'fr') : 'fr';
$cibles = array_values(array_diff(['fr', 'en', 'de', 'it', 'rm'], [$source]));
$noms = ['fr' => 'français', 'en' => 'anglais britannique', 'de' => 'allemand de Suisse (ss au lieu de ß)', 'it' => 'italien de Suisse', 'rm' => 'romanche (rumantsch grischun)'];

$consigne = "Tu traduis le témoignage d'une personne publié sur BeeMyBlood, plateforme suisse sur le don de sang.\n"
  . "Langue d'origine : " . $noms[$source] . ". Langues cibles : " . implode(', ', array_map(function ($l) use ($noms) { return $l . ' = ' . $noms[$l]; }, $cibles)) . ".\n"
  . "Règles : traduction fidèle et complète, à la première personne, avec la voix, le ton et l'émotion de l'auteur. "
  . "N'ajoute rien, ne retire rien, ne corrige pas le fond. Garde les chiffres, les prénoms, les noms de lieux usuels dans chaque langue (Genève : Geneva, Genf, Ginevra, Genevra). "
  . "Un texte coupé au milieu d'une phrase reste coupé au même endroit. Garde les sauts de paragraphe.\n"
  . "Réponds uniquement par un objet JSON, sans texte autour : { \"<code>\": { \"titre\": \"...\", \"texte\": \"...\", \"photo_alt\": \"...\" }, ... } pour chaque langue cible. "
  . "photo_alt est une chaîne vide si la description de la photo est vide.";
$message = json_encode(['titre' => (string)$r['titre'], 'texte' => (string)$r['texte'], 'photo_alt' => (string)($r['photo_alt'] ?? '')], JSON_UNESCAPED_UNICODE);

$entetes = ['Content-Type: application/json', 'x-api-key: ' . $cle, 'anthropic-version: 2023-06-01'];
if ($espace !== '') $entetes[] = 'anthropic-workspace-id: ' . $espace;
$ch = curl_init('https://api.anthropic.com/v1/messages');
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true, CURLOPT_POST => true, CURLOPT_HTTPHEADER => $entetes, CURLOPT_TIMEOUT => 120,
    CURLOPT_POSTFIELDS => json_encode([
        'model' => $modele, 'max_tokens' => 8000, 'system' => $consigne,
        'messages' => [['role' => 'user', 'content' => $message]],
    ], JSON_UNESCAPED_UNICODE),
]);
$corps = curl_exec($ch);
$codeApi = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
if ($corps === false || $codeApi !== 200) bmb_repondre(502, ['erreur' => 'le service de traduction ne répond pas', 'code' => $codeApi]);
$rep = json_decode((string)$corps, true);
$texte = '';
foreach (($rep['content'] ?? []) as $bloc) { if (($bloc['type'] ?? '') === 'text') $texte .= (string)$bloc['text']; }
if (preg_match('/\{.*\}/s', $texte, $m)) $texte = $m[0];
$trad = json_decode($texte, true);
if (!is_array($trad)) bmb_repondre(502, ['erreur' => 'traduction illisible']);

$propre = [];
foreach ($cibles as $l) {
    $t = $trad[$l] ?? null;
    if (!is_array($t) || trim((string)($t['titre'] ?? '')) === '' || mb_strlen(trim((string)($t['texte'] ?? ''))) < 40) bmb_repondre(502, ['erreur' => 'traduction incomplète', 'langue' => $l]);
    $propre[$l] = ['titre' => trim((string)$t['titre']), 'texte' => trim((string)$t['texte']), 'photo_alt' => trim((string)($t['photo_alt'] ?? ''))];
}

[$codeE, $res] = bmb_supabase_rpc($sbUrl, $sbAnon, $jeton, 'recit_traductions_enregistrer', ['p_id' => $id, 'p' => $propre]);
if ($codeE < 200 || $codeE >= 300) bmb_repondre(502, ['erreur' => 'traductions non enregistrées (script SQL du 14 décembre exécuté ?)', 'code' => $codeE]);
bmb_repondre(200, ['ok' => true, 'langues' => array_keys($propre)]);
