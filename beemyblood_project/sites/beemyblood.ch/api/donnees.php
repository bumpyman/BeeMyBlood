<?php
/**
 * BeeMyBlood — données du jour (stocks officiels, collectes, actualités)
 * GET /api/donnees.php  → JSON, mis en cache 1 heure dans api/cache/.
 *
 * Sources :
 *  - Stocks : API publique du baromètre de Transfusion CRS Suisse
 *             https://www.blutspende.ch/api/blood_supplies/{institut}?locale=fr
 *  - Collectes Genève : calendrier public du CTS des HUG
 *             https://www.hug.ch/don-sang/calendrier-collectes
 *  - Actualités : flux RSS Google Actualités (Suisse, français) sur le don du sang
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Cache-Control: public, max-age=900');

$TTL      = 3600;                           // durée de vie du cache
$CACHE    = __DIR__ . '/cache/donnees.json';
$UA       = 'Mozilla/5.0 (compatible; BeeMyBlood/0.3; +https://beemyblood.ch; contact@beemyblood.ch)';
$FORCE    = isset($_GET['force']) && $_GET['force'] === '1';

$INSTITUTS = [
    'geneve'         => ['label' => 'Genève (CTS HUG)',                 'court' => 'Genève'],
    'irb'            => ['label' => 'Transfusion Interrégionale CRS · Berne, Vaud, Valais', 'court' => 'Interrégionale (BE, VD, VS)'],
    'gesamt'         => ['label' => 'Suisse entière',                   'court' => 'Suisse'],
    'zuerich'        => ['label' => 'Zurich',                           'court' => 'Zurich'],
    'basel'          => ['label' => 'Bâle',                             'court' => 'Bâle'],
    'zentralschweiz' => ['label' => 'Suisse centrale',                  'court' => 'Suisse centrale'],
    'graubuenden'    => ['label' => 'Grisons',                          'court' => 'Grisons'],
];
// couleurs du baromètre officiel → niveau lisible
$NIVEAUX = [
    'blue'   => ['niveau' => 'eleve',    'libelle' => 'Élevé',    'taux' => 92],
    'green'  => ['niveau' => 'normal',   'libelle' => 'Normal',   'taux' => 70],
    'yellow' => ['niveau' => 'bas',      'libelle' => 'Bas',      'taux' => 40],
    'red'    => ['niveau' => 'critique', 'libelle' => 'Critique', 'taux' => 15],
    'grey'   => ['niveau' => 'inconnu',  'libelle' => 'Non communiqué', 'taux' => 0],
];

// ---------- cache ----------
// cache valide : moins de 1 h ET plus récent que ce script (un nouveau donnees.php invalide le cache tout seul)
// « force=1 » rafraîchit au plus une fois toutes les deux minutes : chaque relevé demande une vingtaine de requêtes aux sources
$VERROU = __DIR__ . '/cache/donnees.verrou';
$ATTENTE_FORCE = 120;
if (is_file($CACHE)) {
    $age = time() - filemtime($CACHE);
    $aJour = filemtime($CACHE) >= filemtime(__FILE__);
    $enCours = is_file($VERROU) && (time() - filemtime($VERROU)) < 60; // un relevé vient de commencer, ou d'échouer
    if (($aJour && $age < ($FORCE ? $ATTENTE_FORCE : $TTL)) || $enCours) {
        readfile($CACHE);
        exit;
    }
}
@touch($VERROU);

function bmb_get($url, $timeout = 12) {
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
// Lit plusieurs pages en parallèle, par lots : [clé => url] donne [clé => contenu ou null].
function bmb_get_lot($urls, $parLot = 6, $timeout = 12) {
    global $UA;
    $res = [];
    foreach (array_chunk($urls, $parLot, true) as $lot) {
        $mh = curl_multi_init(); $chs = [];
        foreach ($lot as $k => $url) {
            $ch = curl_init($url);
            curl_setopt_array($ch, [
                CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 4,
                CURLOPT_TIMEOUT => $timeout, CURLOPT_CONNECTTIMEOUT => 6, CURLOPT_USERAGENT => $UA,
                CURLOPT_SSL_VERIFYPEER => true, CURLOPT_HTTPHEADER => ['Accept-Language: fr-CH,fr;q=0.9'],
            ]);
            curl_multi_add_handle($mh, $ch); $chs[$k] = $ch;
        }
        do { $etat = curl_multi_exec($mh, $actifs); if ($actifs) curl_multi_select($mh, 1.0); } while ($actifs && $etat === CURLM_OK);
        foreach ($chs as $k => $ch) {
            $body = curl_multi_getcontent($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            $res[$k] = ($body !== null && $body !== '' && $code >= 200 && $code < 300) ? $body : null;
            curl_multi_remove_handle($mh, $ch); curl_close($ch);
        }
        curl_multi_close($mh);
    }
    return $res;
}
function bmb_texte($html) {
    return trim(html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5, 'UTF-8'));
}

$erreurs = [];

// ---------- 1. stocks officiels ----------
$stocks = [];
foreach ($INSTITUTS as $code => $meta) {
    $raw = bmb_get('https://www.blutspende.ch/api/blood_supplies/' . $code . '?locale=fr', 8);
    $j = $raw ? json_decode($raw, true) : null;
    if (!$j || empty($j['blood_supplies'])) { $erreurs[] = 'stocks:' . $code; continue; }
    $groupes = [];
    foreach (['0-', '0+', 'a-', 'a+', 'b-', 'b+', 'ab-', 'ab+'] as $g) {
        $couleur = isset($j['blood_supplies'][$g]) ? strtolower($j['blood_supplies'][$g]) : 'grey';
        $n = isset($NIVEAUX[$couleur]) ? $NIVEAUX[$couleur] : $NIVEAUX['grey'];
        $groupes[] = ['groupe' => str_replace(['0', '-'], ['O', '−'], strtoupper($g)), 'couleur' => $couleur] + $n;
    }
    $stocks[] = [
        'code' => $code, 'label' => $meta['label'], 'court' => $meta['court'],
        'nom_officiel' => isset($j['name']) ? $j['name'] : $meta['label'],
        'date' => isset($j['date']) ? $j['date'] : null, 'groupes' => $groupes,
    ];
}

// ---------- 2. collectes mobiles Genève (HUG) ----------
$collectes = [];
$html = bmb_get('https://www.hug.ch/don-sang/calendrier-collectes', 12);
if ($html) {
    $parts = preg_split('#<div class="card views-row">#', $html);
    array_shift($parts);
    if ($parts) {
        foreach ($parts as $row) {
            $item = ['source' => 'HUG'];
            if (preg_match('#views-field-title.*?<a href="([^"]+)"[^>]*>(.*?)</a>#s', $row, $m)) {
                $item['titre'] = preg_replace('/\s+/', ' ', bmb_texte($m[2]));
                $item['url'] = (strpos($m[1], 'http') === 0 ? '' : 'https://www.hug.ch') . $m[1];
            }
            if (preg_match('#<time datetime="([^"]+)"[^>]*>(.*?)</time>#s', $row, $m)) {
                $item['date_iso'] = substr($m[1], 0, 10); $item['date'] = bmb_texte($m[2]);
            }
            if (preg_match('#lieu-address-line1.*?<span class="field-content">(.*?)</span>#s', $row, $m)) $item['adresse'] = bmb_texte($m[1]);
            if (preg_match('#lieu-postal-code">(.*?)</span>#s', $row, $m)) $item['npa'] = bmb_texte($m[1]);
            if (preg_match('#lieu-locality">(.*?)</span>#s', $row, $m)) $item['localite'] = bmb_texte($m[1]);
            if (preg_match('#don-sang-horaire">(.*?)</span>#s', $row, $m)) $item['debut'] = strtolower(bmb_texte($m[1]));
            if (preg_match('#don-sang-heure-fin">(.*?)</span>#s', $row, $m)) $item['fin'] = strtolower(bmb_texte($m[1]));
            if (!empty($item['titre'])) $collectes[] = $item;
        }
    }
    if (!$collectes) $erreurs[] = 'collectes:hug:parse';
} else {
    $erreurs[] = 'collectes:hug:fetch';
}

// ---------- 2b. collectes par canton : liste nationale de Transfusion CRS Suisse (blutspende.ch) ----------
// La recherche « dates de collecte » du site national accepte une requête GET par canton et rend une liste HTML :
// centres (RDV) puis collectes mobiles, chacune en <li class="blutspendetermine"> (jour, date, type, lieu, horaire, lien).
// Les 26 cantons : la recherche officielle répond pour chacun (vérifié le 14.12.2026).
$CANTONS = ['GE' => 'Genève', 'VD' => 'Vaud', 'VS' => 'Valais', 'BE' => 'Berne', 'FR' => 'Fribourg', 'NE' => 'Neuchâtel', 'JU' => 'Jura',
    'AG' => 'Argovie', 'AI' => 'Appenzell Rhodes-Intérieures', 'AR' => 'Appenzell Rhodes-Extérieures', 'BL' => 'Bâle-Campagne', 'BS' => 'Bâle-Ville',
    'GL' => 'Glaris', 'GR' => 'Grisons', 'LU' => 'Lucerne', 'NW' => 'Nidwald', 'OW' => 'Obwald', 'SG' => 'Saint-Gall', 'SH' => 'Schaffhouse',
    'SO' => 'Soleure', 'SZ' => 'Schwytz', 'TG' => 'Thurgovie', 'TI' => 'Tessin', 'UR' => 'Uri', 'ZG' => 'Zoug', 'ZH' => 'Zurich'];
$MOIS = ['janvier'=>1,'février'=>2,'mars'=>3,'avril'=>4,'mai'=>5,'juin'=>6,'juillet'=>7,'août'=>8,'septembre'=>9,'octobre'=>10,'novembre'=>11,'décembre'=>12];
$cantons = [];
// Les dates par canton ont leur propre cache : chaque canton se relit toutes les 6 heures.
// Une mise à jour lit six cantons au plus, trois pages à la fois, les plus anciens d'abord : la source officielle n'est jamais sollicitée en masse
// et la mise à jour horaire reste courte. Un canton injoignable garde ses dernières dates connues.
$CACHE_CANTONS = __DIR__ . '/cache/cantons.json';
$anciens = is_file($CACHE_CANTONS) ? json_decode((string) @file_get_contents($CACHE_CANTONS), true) : null;
if (!is_array($anciens)) $anciens = [];
$aLire = [];
foreach ($CANTONS as $code => $nom) {
    $lu = isset($anciens[$code]['lu']) ? (int) $anciens[$code]['lu'] : 0;
    if ($FORCE || time() - $lu >= 6 * 3600) $aLire[$code] = max($lu, isset($anciens[$code]['essai']) ? (int) $anciens[$code]['essai'] : 0);
    if (isset($anciens[$code])) $cantons[$code] = $anciens[$code];
}
asort($aLire);
$urlsCantons = [];
foreach (array_slice(array_keys($aLire), 0, 6) as $code) {
    $urlsCantons[$code] = 'https://www.blutspende.ch/fr/dates-de-collecte-de-sang/liste-des-horaires?location_search_form%5Bcanton_id%5D=' . $code . '&location_search_form%5Bradius%5D=25&location_search_form%5Bterm%5D=';
}
$pagesCantons = $urlsCantons ? bmb_get_lot($urlsCantons, 3, 8) : [];
foreach ($urlsCantons as $code => $url) {
    $nom = $CANTONS[$code];
    if (!isset($cantons[$code])) $cantons[$code] = ['nom' => $nom, 'items' => [], 'url' => 'https://www.blutspende.ch/fr/dates-de-collecte-de-sang', 'lu' => 0];
    $cantons[$code]['essai'] = time();
    $page = isset($pagesCantons[$code]) ? $pagesCantons[$code] : null;
    if (!$page) { $erreurs[] = 'collectes:' . $code . ':fetch'; continue; }
    $posMobile = strpos($page, 'id="mobile_venue_appointments"');
    $items = [];
    if (preg_match_all('#<li class="blutspendetermine[^"]*">(.*?)</li>#s', $page, $lis, PREG_OFFSET_CAPTURE)) {
        foreach ($lis[1] as $li) {
            $row = $li[0]; $offset = $li[1];
            $it = ['canton' => $code, 'mobile' => ($posMobile !== false && $offset > $posMobile)];
            if (preg_match('#class="weekday[^"]*"[^>]*>(.*?)</p>#s', $row, $m)) $it['jour'] = ucfirst(strtolower(bmb_texte($m[1])));
            if (preg_match('#class="date[^"]*"[^>]*>(.*?)</p>#s', $row, $m)) {
                $it['date'] = bmb_texte($m[1]);
                if (preg_match('/(\d{1,2})\s+([a-zéû]+)\s+(\d{4})/u', mb_strtolower($it['date']), $d) && isset($MOIS[$d[2]])) $it['date_iso'] = sprintf('%04d-%02d-%02d', $d[3], $MOIS[$d[2]], $d[1]);
            }
            if (preg_match('#class="type[^"]*"[^>]*>(.*?)</p>#s', $row, $m)) $it['type'] = bmb_texte($m[1]);
            if (preg_match('#class="location[^"]*">.*?<h3[^>]*>(.*?)</h3>\s*<p[^>]*>(.*?)</p>\s*<div[^>]*>(.*?)</div>#s', $row, $m)) {
                $it['localite'] = bmb_texte($m[1]); $it['lieu'] = bmb_texte($m[2]); $it['horaire'] = preg_replace('/\s+/', ' ', str_replace('–', '–', bmb_texte($m[3])));
            }
            if (preg_match('#href="(/fr/dates-de-collecte-de-sang/dates/[^"]+)"#', $row, $m)) $it['url'] = 'https://www.blutspende.ch' . $m[1];
            if (!empty($it['date']) && !empty($it['localite'])) $items[] = $it;
        }
    }
    if (!$items) { $erreurs[] = 'collectes:' . $code . ':parse'; continue; }
    // collectes mobiles d'abord, puis créneaux des centres ; 12 par canton au plus
    usort($items, function ($a, $b) { if ($a['mobile'] !== $b['mobile']) return $a['mobile'] ? -1 : 1; return strcmp((string) ($a['date_iso'] ?? ''), (string) ($b['date_iso'] ?? '')); });
    $cantons[$code] = ['nom' => $nom, 'items' => array_slice($items, 0, 12), 'url' => 'https://www.blutspende.ch/fr/dates-de-collecte-de-sang', 'lu' => time(), 'essai' => time()];
}
if ($urlsCantons && $cantons) { if (!is_dir(dirname($CACHE_CANTONS))) @mkdir(dirname($CACHE_CANTONS), 0755, true); @file_put_contents($CACHE_CANTONS, json_encode($cantons, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX); }
// les dates passées sortent de la liste, y compris dans des données gardées d'une lecture précédente
$aujourdhui = date('Y-m-d');
foreach ($cantons as $code => $c) {
    $cantons[$code]['items'] = array_values(array_filter($c['items'] ?? [], function ($x) use ($aujourdhui) { return empty($x['date_iso']) || $x['date_iso'] >= $aujourdhui; }));
    unset($cantons[$code]['lu'], $cantons[$code]['essai']);
}

// ---------- 3. actualités (Google Actualités, Suisse, français) ----------
$actus = [];
$requete = '("don du sang" OR "don de sang" OR "dons de sang" OR "donneurs de sang") (suisse OR romand OR romande OR genève OR vaud OR valais OR fribourg OR neuchâtel OR jura OR HUG OR CHUV OR "Croix-Rouge" OR transfusion)';
$rss = bmb_get('https://news.google.com/rss/search?q=' . rawurlencode($requete) . '&hl=fr&gl=CH&ceid=CH:fr', 12);
// médias suisses mis en avant dans le classement
$MEDIAS_CH = ['rts', 'le temps', '24 heures', 'tribune de genève', 'le matin', 'arcinfo', 'le nouvelliste', 'la liberté', 'rtn', 'radio lac', 'leman bleu', 'léman bleu', '20 minutes', '20 min', 'blick', 'watson', 'heidi.news', 'swissinfo', 'keystone', 'la côte', 'le courrier', 'lfm', 'radio chablais', 'latele', 'la télé', 'canal alpha', 'rhône fm', 'one fm', 'yes fm', 'gauchebdo', 'le régional', 'hug', 'chuv', 'cern', 'unige', 'heg', 'hes-so', 'srf', 'rsi', 'nzz', 'tages-anzeiger'];
if ($rss) {
    libxml_use_internal_errors(true);
    $xml = simplexml_load_string($rss);
    if ($xml && isset($xml->channel->item)) {
        foreach ($xml->channel->item as $it) {
            if (!preg_match('#^https?://#i', (string) $it->link)) continue; // seules les adresses web sont affichées
            $titre = (string) $it->title;
            $src = isset($it->source) ? (string) $it->source : '';
            if ($src && substr($titre, -strlen(' - ' . $src)) === ' - ' . $src) $titre = substr($titre, 0, -strlen(' - ' . $src));
            $ts = strtotime((string) $it->pubDate);
            $actus[] = [
                'titre' => trim($titre), 'source' => $src, 'url' => (string) $it->link,
                'date_iso' => $ts ? date('Y-m-d', $ts) : null, 'date' => $ts ? date('d.m.Y', $ts) : (string) $it->pubDate,
            ];
        }
        // 12 mois au plus
        $limite = date('Y-m-d', strtotime('-12 months'));
        $actus = array_values(array_filter($actus, function ($a) use ($limite) { return !$a['date_iso'] || $a['date_iso'] >= $limite; }));
        foreach ($actus as &$a) {
            $s = mb_strtolower($a['source']);
            $a['suisse'] = (substr($s, -3) === '.ch');
            foreach ($MEDIAS_CH as $m) { if ($s !== '' && strpos($s, $m) !== false) { $a['suisse'] = true; break; } }
        }
        unset($a);
        // Sélection : les médias suisses, complétés par les titres les plus récents des autres médias jusqu'à huit.
        // Affichage : toujours du plus récent au plus ancien.
        $parDate = function ($a, $b) { return strcmp((string) $b['date_iso'], (string) $a['date_iso']); };
        $suisses = array_values(array_filter($actus, function ($a) { return $a['suisse']; }));
        $autres = array_values(array_filter($actus, function ($a) { return !$a['suisse']; }));
        usort($suisses, $parDate); usort($autres, $parDate);
        $actus = array_slice($suisses, 0, 12);
        if (count($actus) < 8) $actus = array_merge($actus, array_slice($autres, 0, 8 - count($actus)));
        usort($actus, $parDate);
    }
    if (!$actus) $erreurs[] = 'actus:parse';
} else {
    $erreurs[] = 'actus:fetch';
}

// ---------- 4. annonces et événements des centres de transfusion (pages publiques des HUG) ----------
require_once __DIR__ . '/centres.php';
$centres = ['annonces' => [], 'evenements' => []];
$h = bmb_get('https://www.hug.ch/don-du-sang', 12);
if ($h) { $centres['annonces'] = bmb_annonces_hug($h); if (!$centres['annonces']) $erreurs[] = 'centres:annonces:parse'; } else { $erreurs[] = 'centres:annonces:fetch'; }
$h = bmb_get('https://www.hug.ch/agenda', 12);
if ($h) {
    $centres['evenements'] = bmb_evenements_hug($h);
    foreach ($centres['evenements'] as $i => $ev) {
        if ($i >= 3) break;
        $p = bmb_get($ev['url'], 8);
        if ($p) { $det = bmb_evenement_detail($p); $centres['evenements'][$i]['texte'] = $det['texte']; if ($det['quand'] !== '') $centres['evenements'][$i]['date'] = $det['quand']; $centres['evenements'][$i]['date_iso'] = $det['date_iso']; }
    }
} else { $erreurs[] = 'centres:evenements:fetch'; }

$out = [
    'maj' => date('c'),
    'stocks' => $stocks,
    'collectes' => ['geneve' => $collectes, 'cantons' => $cantons, 'autres_cantons_url' => 'https://www.blutspende.ch/fr/dates-de-collecte-de-sang'],
    'actualites' => $actus,
    'centres' => $centres,
    'sources' => [
        'stocks' => 'Transfusion CRS Suisse — baromètre des groupes sanguins (blutspende.ch)',
        'collectes' => 'CTS des HUG — calendrier des collectes (hug.ch) ; Transfusion CRS Suisse — dates de collecte par canton (blutspende.ch)',
        'actualites' => 'Google Actualités (Suisse, français)',
        'centres' => 'Centre de transfusion des HUG — annonces (hug.ch/don-du-sang) et agenda des HUG (hug.ch/agenda)',
    ],
    'erreurs' => $erreurs,
];

// Baromètre injoignable alors que le reste répond : les derniers stocks connus restent affichés, avec la date de leur relevé
if (!$stocks && is_file($CACHE)) {
    $avant = json_decode((string) @file_get_contents($CACHE), true);
    if (!empty($avant['stocks'])) $out['stocks'] = $avant['stocks'];
}
$json = json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
// Un canton sans date ne compte pas comme une source lue : la liste des 26 cantons existe toujours, même quand rien ne répond
$ok = $stocks || $collectes || array_filter($cantons, function ($c) { return !empty($c['items']); }) || $actus;
if ($ok) {
    if (!is_dir(dirname($CACHE))) @mkdir(dirname($CACHE), 0755, true);
    @file_put_contents($CACHE, $json, LOCK_EX);
    @unlink($VERROU);
} elseif (is_file($CACHE)) {
    // sources injoignables : on sert le dernier cache connu
    readfile($CACHE);
    exit;
}
echo $json;
