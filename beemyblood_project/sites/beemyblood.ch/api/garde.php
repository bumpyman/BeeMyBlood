<?php
/**
 * BeeMyBlood : garde commune des relais vers l'assistant (BeeBots).
 *
 * Les relais sont ouverts à tout le monde et chaque question est facturée. Ce fichier limite donc :
 *  - l'origine : une page d'un autre site ne peut pas utiliser nos relais depuis un navigateur ;
 *  - la taille : corps de la requête, question et historique ;
 *  - le débit : par adresse IP (minute, heure) et pour tout le site (jour).
 * Il évite aussi d'envoyer au navigateur le détail des erreurs du serveur ou de l'API.
 *
 * Réglages facultatifs dans config.php : 'origines_autorisees' (liste d'origines en plus de celle du site),
 * 'bot_max_minute' (10), 'bot_max_heure' (200), 'bot_max_jour' (3000, tout le site).
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

// Fichier à inclure seulement : un appel direct ne renvoie rien.
if (isset($_SERVER['SCRIPT_FILENAME']) && realpath($_SERVER['SCRIPT_FILENAME']) === realpath(__FILE__)) {
    http_response_code(404);
    exit;
}

const BMB_CORPS_MAX = 65536;       // octets
const BMB_QUESTION_MAX = 4000;     // caractères
const BMB_HISTORIQUE_MAX = 20;     // messages
const BMB_MESSAGE_HISTORIQUE_MAX = 12000; // caractères par message (une réponse de l'assistant est plus longue qu'une question)

/** Répond en JSON et arrête le script. 'reply' est le texte montré par les pages qui n'affichent pas 'error'. */
function bmb_garde_refus(int $code, string $erreur, string $reponse = ''): void
{
    http_response_code($code);
    $corps = ['error' => $erreur, 'answer' => null];
    if ($reponse !== '') $corps['reply'] = $reponse;
    echo json_encode($corps, JSON_UNESCAPED_UNICODE);
    exit;
}

/** Vrai si l'origine est celle du site qui sert ce script, ou une origine déclarée. */
function bmb_origine_admise(string $origine, string $hote, array $declarees = []): bool
{
    if (in_array($origine, array_merge(['https://beemyblood.ch', 'https://www.beemyblood.ch'], $declarees), true)) return true;
    $p = parse_url($origine);
    if (!is_array($p) || !isset($p['host'])) return false;
    $o = strtolower($p['host']) . (isset($p['port']) ? ':' . $p['port'] : '');
    return $hote !== '' && $o === strtolower($hote);
}

/**
 * En-têtes CORS. Sans en-tête Origin (outil en ligne de commande), la requête passe : la limite de débit s'applique.
 */
function bmb_garde_origine(array $config): void
{
    header('Vary: Origin');
    $origine = (string) ($_SERVER['HTTP_ORIGIN'] ?? '');
    if ($origine === '') return;
    if (!bmb_origine_admise($origine, (string) ($_SERVER['HTTP_HOST'] ?? ''), (array) ($config['origines_autorisees'] ?? []))) {
        bmb_garde_refus(403, 'Origine non autorisée.');
    }
    header('Access-Control-Allow-Origin: ' . $origine);
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
}

/** Corps JSON de la requête, sous forme de tableau. */
function bmb_garde_corps(): array
{
    $brut = (string) file_get_contents('php://input', false, null, 0, BMB_CORPS_MAX + 1);
    if (strlen($brut) > BMB_CORPS_MAX) bmb_garde_refus(413, 'Message trop long.', 'Votre message est trop long. Raccourcissez-le, puis réessayez.');
    $d = json_decode($brut, true, 16);
    return is_array($d) ? $d : [];
}

/** Longueur en caractères, y compris sans l'extension mbstring. */
function bmb_longueur(string $s): int
{
    return function_exists('mb_strlen') ? mb_strlen($s, 'UTF-8') : strlen($s);
}

/** Question de la personne : un texte non vide et de taille raisonnable. */
function bmb_garde_question($v): string
{
    $q = is_string($v) ? trim($v) : '';
    if ($q === '') bmb_garde_refus(400, 'Message vide ou manquant.');
    if (bmb_longueur($q) > BMB_QUESTION_MAX) bmb_garde_refus(413, 'Message trop long.', 'Votre message est trop long. Raccourcissez-le, puis réessayez.');
    return $q;
}

/** Historique de conversation : seuls des textes sont transmis (ni image ni document), les messages mal formés sont ignorés. */
function bmb_garde_historique($v): array
{
    if (!is_array($v)) return [];
    $out = [];
    foreach (array_slice($v, -BMB_HISTORIQUE_MAX) as $m) {
        if (!is_array($m) || !isset($m['role'], $m['content']) || !is_string($m['content'])) continue;
        $c = trim($m['content']);
        if ($c === '' || bmb_longueur($c) > BMB_MESSAGE_HISTORIQUE_MAX) continue;
        $out[] = ['role' => $m['role'] === 'assistant' ? 'assistant' : 'user', 'content' => $c];
    }
    while ($out && $out[0]['role'] === 'assistant') array_shift($out); // l'API attend d'abord un message de la personne
    return $out;
}

/**
 * Compte un passage. $limites : fenêtre en secondes => nombre maximal. Rend faux si une limite est atteinte.
 * Le fichier est verrouillé pendant la lecture et l'écriture : des requêtes simultanées ne se perdent pas.
 */
function bmb_debit_admis(string $fichier, array $limites, int $maintenant): bool
{
    $f = @fopen($fichier, 'c+');
    if (!$f) return true; // dossier temporaire indisponible : le service continue, sans compteur
    flock($f, LOCK_EX);
    $passages = json_decode((string) stream_get_contents($f), true);
    $debut = $maintenant - max(array_keys($limites));
    $passages = array_values(array_filter(is_array($passages) ? $passages : [], function ($t) use ($debut) { return is_int($t) && $t > $debut; }));
    $admis = true;
    foreach ($limites as $fenetre => $max) {
        $n = count(array_filter($passages, function ($t) use ($maintenant, $fenetre) { return $t > $maintenant - $fenetre; }));
        if ($n >= $max) $admis = false;
    }
    if ($admis) $passages[] = $maintenant;
    ftruncate($f, 0);
    rewind($f);
    fwrite($f, (string) json_encode($passages));
    flock($f, LOCK_UN);
    fclose($f);
    return $admis;
}

/** Limite de débit : par adresse, puis pour tout le site. L'adresse IP n'est pas conservée en clair. */
function bmb_garde_debit(array $config): void
{
    $sel = (string) ($config['anthropic_api_key'] ?? '');
    $dossier = sys_get_temp_dir() . '/beemyblood-' . substr(hash('sha256', __DIR__), 0, 12);
    if (!is_dir($dossier)) @mkdir($dossier, 0700, true);
    // ménage : les compteurs de plus d'une heure ne servent plus
    if (random_int(1, 50) === 1) {
        foreach ((array) glob($dossier . '/ip-*') as $vieux) if (is_file($vieux) && time() - filemtime($vieux) > 3600) @unlink($vieux);
    }
    $ip = hash_hmac('sha256', (string) ($_SERVER['REMOTE_ADDR'] ?? 'cli'), 'debit|' . $sel);
    $parAdresse = [60 => (int) ($config['bot_max_minute'] ?? 10), 3600 => (int) ($config['bot_max_heure'] ?? 200)];
    if (!bmb_debit_admis($dossier . '/ip-' . $ip, $parAdresse, time())
        || !bmb_debit_admis($dossier . '/site', [86400 => (int) ($config['bot_max_jour'] ?? 3000)], time())) {
        header('Retry-After: 60');
        bmb_garde_refus(429, 'Trop de questions en peu de temps.', 'L’assistant reçoit beaucoup de questions. Réessayez dans une minute ou appelez le 0800 148 148.');
    }
}

/** En-têtes de l'appel à l'API Anthropic. */
function bmb_entetes_claude(string $cle, string $espace): array
{
    $h = ['Content-Type: application/json', 'x-api-key: ' . $cle, 'anthropic-version: 2023-06-01'];
    if ($espace !== '') $h[] = 'anthropic-workspace-id: ' . $espace;
    return $h;
}

/** Adresse de l'API. Seul le serveur de développement de PHP peut la remplacer, pour les tests. */
function bmb_url_claude(): string
{
    $essai = PHP_SAPI === 'cli-server' ? (string) getenv('BMB_TEST_API') : '';
    return $essai !== '' ? $essai : 'https://api.anthropic.com/v1/messages';
}

/**
 * Note une erreur technique dans le journal du serveur, sans la montrer au navigateur.
 * D'une réponse de l'API, seul le type d'erreur est gardé : son message pourrait reprendre la question de la personne.
 */
function bmb_journal_erreur(string $relais, int $code, string $detail): void
{
    $j = json_decode($detail, true);
    $texte = $code === 0 ? $detail : (string) ($j['error']['type'] ?? 'type inconnu');
    error_log('BeeMyBlood ' . $relais . ' : HTTP ' . $code . ' ' . substr((string) preg_replace('/\s+/', ' ', $texte), 0, 200));
}
