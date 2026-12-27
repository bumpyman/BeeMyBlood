<?php
// Jamais d'avertissement HTML avant le JSON
ini_set('display_errors', '0');
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING & ~E_NOTICE);
/**
 * BeeMyBlood — courriel de confirmation envoyé à la personne dont la demande d'accès est approuvée.
 * Appelé par la page d'administration (admin/index.html) quand l'administrateur choisit d'envoyer le courriel
 * depuis l'adresse du site. S'il préfère une autre adresse, la page ouvre un brouillon dans son logiciel de courriel
 * et ce script ne sert pas.
 *
 * Qui peut appeler : une personne connectée comme administratrice. Le script reçoit le jeton de session Supabase
 * (en-tête X-BMB-Jeton) et le présente à Supabase, qui répond par la liste des demandes aux seuls administrateurs.
 * Le destinataire et le contenu viennent de cette réponse, jamais de la requête : on ne peut écrire qu'à une personne
 * dont la demande est approuvée, et seulement le texte prévu.
 *
 * GET  : état de l'envoi automatique ({ pret, expediteur }).
 * POST : { id, forcer } envoie la confirmation de la demande id. Une confirmation déjà envoyée ne repart qu'avec forcer.
 * Une copie cachée part vers 'admin_email' de config.php, pour garder une trace de ce qui a été envoyé.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
require __DIR__ . '/_courriel.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$cfg  = bmb_cfg();
// Adresse et clé publique du projet Supabase : les mêmes que dans acces.js (clé « anon », publique par conception)
$sbUrl  = rtrim((string)($cfg['supabase_url'] ?? 'https://uyrpozgbfklqfltnduvv.supabase.co'), '/');
$sbAnon = (string)($cfg['supabase_anon'] ?? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5cnBvemdiZmtscWZsdG5kdXZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg4NjEwNDMsImV4cCI6MjEwNDQzNzA0M30.pKHaT9sBOvWgnNTISgfJ4Gc5N-yiiEmShGl-acPZgVE');

function bmb_repondre(int $code, array $r): void { http_response_code($code); echo json_encode($r, JSON_UNESCAPED_UNICODE); exit; }

function bmb_supabase_rpc(string $url, string $anon, string $jeton, string $fonction, array $args): array {
    $ch = curl_init($url . '/rest/v1/rpc/' . $fonction);
    curl_setopt_array($ch, [
        CURLOPT_POST => true, CURLOPT_POSTFIELDS => json_encode($args ?: new stdClass()),
        CURLOPT_HTTPHEADER => ['apikey: ' . $anon, 'Authorization: Bearer ' . $jeton, 'Content-Type: application/json'],
        CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 12,
    ]);
    $corps = curl_exec($ch);
    $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $erreur = $corps === false ? curl_error($ch) : '';
    return [$code, $corps === false ? null : json_decode((string)$corps, true), $erreur];
}

$methode = $_SERVER['REQUEST_METHOD'] ?? '';
if ($methode !== 'GET' && $methode !== 'POST') bmb_repondre(405, ['erreur' => 'GET ou POST attendu']);

$jeton = (string)($_SERVER['HTTP_X_BMB_JETON'] ?? '');
if (!preg_match('/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/', $jeton)) bmb_repondre(401, ['erreur' => 'connexion requise']);
if (!function_exists('curl_init')) bmb_repondre(500, ['erreur' => 'curl indisponible']);

// Supabase répond null à une personne connectée qui n'est pas administratrice, et 401 à un jeton invalide ou expiré
[$code, $demandes, $erreurReseau] = bmb_supabase_rpc($sbUrl, $sbAnon, $jeton, 'admin_lister_demandes', []);
if ($code === 401 || $code === 403) bmb_repondre(401, ['erreur' => 'session expirée']);
if ($code !== 200) bmb_repondre(502, ['erreur' => 'Supabase ne répond pas', 'detail' => $erreurReseau !== '' ? $erreurReseau : 'code ' . $code]);
if (!is_array($demandes)) bmb_repondre(403, ['erreur' => 'réservé aux administrateurs']);

$voie = bmb_voie($cfg);
$expediteur = bmb_expediteur($cfg);
if ($methode === 'GET') bmb_repondre(200, ['pret' => $voie !== 'aucune', 'voie' => $voie, 'expediteur' => $expediteur]);

$q = json_decode((string)file_get_contents('php://input'), true);
$id = is_array($q) ? (string)($q['id'] ?? '') : '';
$forcer = is_array($q) && !empty($q['forcer']);
$d = null;
foreach ($demandes as $x) { if (is_array($x) && (string)($x['id'] ?? '') === $id && $id !== '') { $d = $x; break; } }
if ($d === null) bmb_repondre(404, ['erreur' => 'demande introuvable']);
if (!in_array((string)($d['statut'] ?? ''), ['approuvee', 'activee'], true)) bmb_repondre(409, ['erreur' => 'demande non approuvée']);
if (!empty($d['confirmation_envoyee_le']) && !$forcer) bmb_repondre(409, ['erreur' => 'déjà envoyé', 'deja' => true, 'envoye_le' => $d['confirmation_envoyee_le']]);
if ($voie === 'aucune') bmb_repondre(503, ['erreur' => 'envoi automatique non configuré', 'expediteur' => $expediteur]);

[$sujet, $texte, $html] = bmb_confirmation_acces($d);
$admin = (string)($cfg['admin_email'] ?? 'contact@beemyblood.ch');
$r = bmb_courriel_envoyer($cfg, (string)($d['email'] ?? ''), $sujet, $texte, $html, $admin, $admin);
if (!$r['ok']) bmb_repondre(502, ['ok' => false, 'erreur' => 'envoi refusé', 'detail' => $r['detail'], 'expediteur' => $expediteur]);

// Trace dans la base (après supabase/2026-12-08-courriels-validation.sql ; sans ce script, l'appel échoue sans conséquence)
[$codeTrace] = bmb_supabase_rpc($sbUrl, $sbAnon, $jeton, 'admin_confirmation_envoyee', ['p_id' => $id, 'p_voie' => 'site']);
bmb_repondre(200, ['ok' => true, 'destinataire' => (string)$d['email'], 'expediteur' => $expediteur, 'copie' => bmb_adresse_valide($admin) && strcasecmp($admin, (string)$d['email']) !== 0 ? $admin : null, 'trace' => $codeTrace >= 200 && $codeTrace < 300]);
