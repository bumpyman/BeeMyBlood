<?php
/**
 * BeeMyBlood — calendrier complet des collectes de sang, par canton.
 *
 * GET /api/collectes.php  → JSON, mis en cache 12 heures dans api/cache/.
 * Un relevé complet demande environ 70 requêtes : quand le cache a expiré, le dernier relevé est servi tout de suite
 * et le nouveau est préparé après la réponse, pour qu'aucun visiteur n'attende.
 *
 * api/donnees.php ne lit que la première page de la liste officielle (les prochaines dates de chaque canton).
 * Ce script lit TOUTES les pages de la liste de Transfusion CRS Suisse (blutspende.ch) pour sept cantons,
 * afin que la carte des collectes montre l'ensemble des dates annoncées.
 * Même forme de réponse que la clé « collectes » de donnees.php, avec « complet » : true.
 *
 * Source : https://www.blutspende.ch/fr/dates-de-collecte-de-sang (pages publiques, une requête par page, avec une pause).
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Cache-Control: public, max-age=1800');

$TTL    = 12 * 3600;
$CACHE  = __DIR__ . '/cache/collectes.json';
$UA     = 'Mozilla/5.0 (compatible; BeeMyBlood/0.3; +https://beemyblood.ch; contact@beemyblood.ch)';
$FORCE  = isset($_GET['force']) && $_GET['force'] === '1';
$PAGES_MAX = 40;            // garde-fou : 40 pages par canton au plus

$VERROU = __DIR__ . '/cache/collectes.verrou';
$dejaServi = false;
// « force=1 » : ignoré pendant un relevé en cours et dans les dix minutes qui suivent le dernier (environ 70 requêtes aux sources)
if ($FORCE && ((is_file($VERROU) && time() - filemtime($VERROU) < 600) || (is_file($CACHE) && time() - filemtime($CACHE) < 600))) $FORCE = false;
if (!$FORCE && is_file($CACHE)) {
    $frais = (time() - filemtime($CACHE)) < $TTL && filemtime($CACHE) >= filemtime(__FILE__);
    $enCours = is_file($VERROU) && (time() - filemtime($VERROU)) < 600;
    readfile($CACHE);
    if ($frais || $enCours) exit;
    // relevé expiré : la réponse part maintenant, le rafraîchissement continue ensuite
    $dejaServi = true;
    ignore_user_abort(true);
    if (function_exists('fastcgi_finish_request')) { fastcgi_finish_request(); } else { @ob_end_flush(); @flush(); }
}
@set_time_limit(300);
if (!is_dir(__DIR__ . '/cache')) @mkdir(__DIR__ . '/cache', 0775, true);
@touch($VERROU);

function bmbc_get($url, $timeout = 12) {
    global $UA;
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 4,
        CURLOPT_TIMEOUT => $timeout, CURLOPT_CONNECTTIMEOUT => 6, CURLOPT_USERAGENT => $UA,
        CURLOPT_SSL_VERIFYPEER => true, CURLOPT_HTTPHEADER => ['Accept-Language: fr-CH,fr;q=0.9'],
    ]);
    $body = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    return ($body !== false && $code >= 200 && $code < 300) ? $body : null;
}
function bmbc_texte($html) {
    return trim(html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5, 'UTF-8'));
}

$CANTONS = ['GE' => 'Genève', 'VD' => 'Vaud', 'VS' => 'Valais', 'BE' => 'Berne', 'FR' => 'Fribourg', 'NE' => 'Neuchâtel', 'JU' => 'Jura'];
$MOIS = ['janvier'=>1,'février'=>2,'mars'=>3,'avril'=>4,'mai'=>5,'juin'=>6,'juillet'=>7,'août'=>8,'septembre'=>9,'octobre'=>10,'novembre'=>11,'décembre'=>12];
$erreurs = [];
$cantons = [];
$pagesLues = 0;

foreach ($CANTONS as $code => $nom) {
    $base = 'https://www.blutspende.ch/fr/dates-de-collecte-de-sang/liste-des-horaires?location_search_form%5Bcanton_id%5D=' . $code . '&location_search_form%5Bradius%5D=25&location_search_form%5Bterm%5D=';
    $items = [];
    $vus = [];
    $pages = 1;
    for ($p = 1; $p <= $pages && $p <= $PAGES_MAX; $p++) {
        $page = bmbc_get($base . ($p > 1 ? '&page=' . $p : ''), 12);
        if (!$page) { $erreurs[] = 'collectes:' . $code . ':page' . $p; break; }
        $pagesLues++;
        // nombre de pages annoncé par la pagination de la liste des collectes mobiles
        if (preg_match_all('#[?&]page=(\d+)\#mobile_venue_appointments#', html_entity_decode($page), $pg)) {
            $pages = max($pages, max(array_map('intval', $pg[1])));
        }
        $posMobile = strpos($page, 'id="mobile_venue_appointments"');
        $nouveaux = 0;
        if (preg_match_all('#<li class="blutspendetermine[^"]*">(.*?)</li>#s', $page, $lis, PREG_OFFSET_CAPTURE)) {
            foreach ($lis[1] as $li) {
                $row = $li[0]; $offset = $li[1];
                $it = ['canton' => $code, 'mobile' => ($posMobile !== false && $offset > $posMobile)];
                if (preg_match('#class="weekday[^"]*"[^>]*>(.*?)</p>#s', $row, $m)) $it['jour'] = ucfirst(strtolower(bmbc_texte($m[1])));
                if (preg_match('#class="date[^"]*"[^>]*>(.*?)</p>#s', $row, $m)) {
                    $it['date'] = bmbc_texte($m[1]);
                    if (preg_match('/(\d{1,2})\s+([a-zéû]+)\s+(\d{4})/u', mb_strtolower($it['date']), $d) && isset($MOIS[$d[2]])) $it['date_iso'] = sprintf('%04d-%02d-%02d', $d[3], $MOIS[$d[2]], $d[1]);
                }
                if (preg_match('#class="type[^"]*"[^>]*>(.*?)</p>#s', $row, $m)) $it['type'] = bmbc_texte($m[1]);
                if (preg_match('#class="location[^"]*">.*?<h3[^>]*>(.*?)</h3>\s*<p[^>]*>(.*?)</p>\s*<div[^>]*>(.*?)</div>#s', $row, $m)) {
                    $it['localite'] = bmbc_texte($m[1]); $it['lieu'] = bmbc_texte($m[2]); $it['horaire'] = preg_replace('/\s+/', ' ', bmbc_texte($m[3]));
                }
                if (preg_match('#href="(/fr/dates-de-collecte-de-sang/dates/[^"]+)"#', $row, $m)) $it['url'] = 'https://www.blutspende.ch' . $m[1];
                if (empty($it['date']) || empty($it['localite'])) continue;
                // une même ligne peut revenir d'une page à l'autre (les centres fixes sont répétés en tête de chaque page)
                $cle = isset($it['url']) ? $it['url'] : ($it['date'] . '|' . $it['localite'] . '|' . ($it['lieu'] ?? '') . '|' . ($it['horaire'] ?? ''));
                if (isset($vus[$cle])) continue;
                $vus[$cle] = true;
                $items[] = $it;
                $nouveaux++;
            }
        }
        if (!$nouveaux) break;          // plus rien de nouveau : fin de la liste
        if ($p < $pages) usleep(200000); // pause entre deux pages, par égard pour le serveur
    }
    if (!$items) { $erreurs[] = 'collectes:' . $code . ':parse'; }
    usort($items, function ($a, $b) { if ($a['mobile'] !== $b['mobile']) return $a['mobile'] ? -1 : 1; return strcmp((string) ($a['date_iso'] ?? ''), (string) ($b['date_iso'] ?? '')); });
    $cantons[$code] = ['nom' => $nom, 'items' => $items, 'pages' => $pages, 'url' => 'https://www.blutspende.ch/fr/dates-de-collecte-de-sang'];
}

// collectes annoncées par les HUG : reprises du dernier relevé de donnees.php, quand il existe
$geneve = [];
$autre = __DIR__ . '/cache/donnees.json';
if (is_file($autre)) {
    $j = json_decode((string) file_get_contents($autre), true);
    if (isset($j['collectes']['geneve']) && is_array($j['collectes']['geneve'])) $geneve = $j['collectes']['geneve'];
}

$sortie = [
    'maj' => date('c'),
    'complet' => true,
    'pages_lues' => $pagesLues,
    'collectes' => ['geneve' => $geneve, 'cantons' => $cantons, 'autres_cantons_url' => 'https://www.blutspende.ch/fr/dates-de-collecte-de-sang'],
    'sources' => ['collectes' => 'Transfusion CRS Suisse — dates de collecte par canton, toutes les pages (blutspende.ch) ; CTS des HUG — calendrier des collectes (hug.ch)'],
    'erreurs' => $erreurs,
];

$total = 0;
foreach ($cantons as $c) $total += count($c['items']);
if ($total > 0) {
    $json = json_encode($sortie, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    @file_put_contents($CACHE, $json, LOCK_EX);
    if (!$dejaServi) echo $json;
} elseif (!$dejaServi && is_file($CACHE)) {
    readfile($CACHE);                  // source injoignable : dernier relevé connu
} elseif (!$dejaServi) {
    http_response_code(503);
    echo json_encode(['erreurs' => $erreurs, 'collectes' => ['geneve' => [], 'cantons' => new stdClass()]], JSON_UNESCAPED_UNICODE);
}
@unlink($VERROU);
