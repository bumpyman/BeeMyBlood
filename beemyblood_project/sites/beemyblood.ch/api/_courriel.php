<?php
/**
 * BeeMyBlood — envoi des courriels (bibliothèque commune à api/notif.php et api/confirmation.php).
 * Ce fichier ne fait rien quand on l'ouvre directement : il ne contient que des fonctions.
 *
 * Envoi par SMTP si 'smtp_user' et 'smtp_pass' sont renseignés dans config.php (compte courriel du domaine,
 * serveur mail.infomaniak.com, port 465), sinon par la fonction mail() de PHP, qu'Infomaniak désactive par défaut.
 * Chaque message part en deux versions, texte et HTML, encodées en base64 : aucun lien ne peut être coupé en route.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

const BMB_RACINE = 'https://beemyblood.ch/';

function bmb_cfg(): array {
    $f = __DIR__ . '/../config.php';
    $c = file_exists($f) ? require $f : [];
    return is_array($c) ? $c : [];
}

/** Texte sur une seule ligne, sans retour chariot (en-têtes, champs courts). */
function bmb_ligne($v): string { return trim((string)preg_replace('/[\r\n\t]+/', ' ', (string)$v)); }

function bmb_adresse_valide(string $a): bool { return $a !== '' && filter_var($a, FILTER_VALIDATE_EMAIL) !== false && !preg_match('/[\r\n<>]/', $a); }

/** Adresse d'expédition : 'smtp_from', sinon le compte SMTP, sinon no-reply. */
function bmb_expediteur(array $cfg): string {
    $u = (string)($cfg['smtp_user'] ?? '');
    return (string)($cfg['smtp_from'] ?? '') ?: ($u !== '' ? $u : 'no-reply@beemyblood.ch');
}

/** Voie d'envoi disponible : 'smtp', 'mail' ou 'aucune'. */
function bmb_voie(array $cfg): string {
    if ((string)($cfg['smtp_user'] ?? '') !== '' && (string)($cfg['smtp_pass'] ?? '') !== '') return 'smtp';
    return function_exists('mail') ? 'mail' : 'aucune';
}

function bmb_h($s): string { return htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }

/**
 * Version HTML d'un message : titre, phrase d'introduction, lignes « libellé : valeur », bloc de texte long,
 * boutons (libellé, adresse, 'plein' | 'refus' | ''), pied.
 */
function bmb_html(string $titre, string $intro, array $lignes, string $bloc, array $boutons, string $pied): string {
    $h = '<!doctype html><html lang="fr"><body style="margin:0;padding:0;background:#f6f3ec">'
       . '<div style="max-width:620px;margin:0 auto;padding:22px 18px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#1a1a1a">'
       . '<p style="margin:0 0 4px;font-size:13px;color:#7a5a12;font-weight:bold">BeeMyBlood</p>'
       . '<h1 style="margin:0 0 10px;font-size:20px;line-height:1.3">' . bmb_h($titre) . '</h1>'
       . '<p style="margin:0 0 14px">' . nl2br(bmb_h($intro)) . '</p>';
    if ($lignes) {
        $h .= '<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 14px;font-size:15px;line-height:1.5">';
        foreach ($lignes as $l => $v) {
            if ($v === '' || $v === null) continue;
            $h .= '<tr><td style="padding:2px 12px 2px 0;color:#5c5c5c;vertical-align:top;white-space:nowrap">' . bmb_h($l) . '</td><td style="padding:2px 0;vertical-align:top">' . nl2br(bmb_h($v)) . '</td></tr>';
        }
        $h .= '</table>';
    }
    if ($bloc !== '') $h .= '<div style="margin:0 0 16px;padding:12px 14px;background:#ffffff;border:1px solid #e3dccb;border-radius:10px">' . nl2br(bmb_h($bloc)) . '</div>';
    if ($boutons) {
        $h .= '<p style="margin:0 0 16px">';
        foreach ($boutons as $b) {
            $style = ($b[2] ?? '') === 'plein' ? 'background:#925b0a;color:#ffffff;border:1.5px solid #925b0a'
                   : (($b[2] ?? '') === 'refus' ? 'background:#ffffff;color:#a3261c;border:1.5px solid #a3261c' : 'background:#ffffff;color:#1a1a1a;border:1.5px solid #8a8a8a');
            $h .= '<a href="' . bmb_h($b[1]) . '" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:10px;font-weight:bold;text-decoration:none;' . $style . '">' . bmb_h($b[0]) . '</a>';
        }
        $h .= '</p>';
    }
    return $h . '<p style="margin:0;font-size:13px;color:#5c5c5c">' . nl2br(bmb_h($pied)) . '</p></div></body></html>';
}

/** Corps du message et en-têtes MIME (hors From, To, Subject) pour un envoi en deux versions. */
function bmb_mime(string $texte, string $html): array {
    $b64 = function (string $s): string { return rtrim(chunk_split(base64_encode(str_replace(["\r\n", "\r"], "\n", $s)), 76, "\r\n")); };
    if ($html === '') {
        return ["MIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64", $b64($texte)];
    }
    $f = 'bmb-' . bin2hex(random_bytes(12));
    $corps = "--$f\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . $b64($texte) . "\r\n"
           . "--$f\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . $b64($html) . "\r\n"
           . "--$f--";
    return ["MIME-Version: 1.0\r\nContent-Type: multipart/alternative; boundary=\"$f\"", $corps];
}

/** SMTP minimal : SSL implicite sur le port 465, STARTTLS sinon, AUTH LOGIN. $destinataires reçoit aussi la copie. */
function bmb_smtp(string $host, int $port, string $user, string $pass, string $from, array $destinataires, string $message, string &$journal): bool {
    $journal = '';
    $fp = @stream_socket_client(($port === 465 ? 'ssl://' : 'tcp://') . $host . ':' . $port, $errno, $errstr, 15);
    if (!$fp) { $journal = "connexion impossible : $errstr"; return false; }
    stream_set_timeout($fp, 15);
    $lire = function () use ($fp) { $r = ''; while (($l = fgets($fp, 1024)) !== false) { $r .= $l; if (preg_match('/^\d{3} /', $l)) break; } return $r; };
    $dire = function (string $cmd, string $attendu) use ($fp, $lire, &$journal) { fwrite($fp, $cmd . "\r\n"); $r = $lire(); $journal .= trim($r) . "\n"; return str_starts_with($r, $attendu); };
    $ok = str_starts_with($lire(), '220');
    $ok = $ok && $dire('EHLO beemyblood.ch', '250');
    if ($ok && $port !== 465) { $ok = $dire('STARTTLS', '220') && stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT) && $dire('EHLO beemyblood.ch', '250'); }
    $ok = $ok && $dire('AUTH LOGIN', '334') && $dire(base64_encode($user), '334') && $dire(base64_encode($pass), '235');
    $ok = $ok && $dire('MAIL FROM:<' . $from . '>', '250');
    foreach ($destinataires as $d) { $ok = $ok && $dire('RCPT TO:<' . $d . '>', '250'); }
    $ok = $ok && $dire('DATA', '354');
    if ($ok) { $ok = $dire(preg_replace('/^\./m', '..', $message) . "\r\n.", '250'); }
    $dire('QUIT', '221');
    fclose($fp);
    return $ok;
}

/**
 * Envoie un courriel. $copie reçoit le même message en copie cachée.
 * Retour : ['ok' => bool, 'voie' => 'smtp'|'mail'|'aucune', 'expediteur' => string, 'detail' => string|null]
 */
function bmb_courriel_envoyer(array $cfg, string $to, string $sujet, string $texte, string $html = '', string $replyTo = '', string $copie = ''): array {
    $from = bmb_expediteur($cfg);
    $voie = bmb_voie($cfg);
    if (!bmb_adresse_valide($to)) return ['ok' => false, 'voie' => $voie, 'expediteur' => $from, 'detail' => 'adresse du destinataire invalide'];
    if (!bmb_adresse_valide($replyTo)) $replyTo = '';
    if (!bmb_adresse_valide($copie) || strcasecmp($copie, $to) === 0) $copie = '';
    $sujetEnc = '=?UTF-8?B?' . base64_encode(bmb_ligne($sujet)) . '?=';
    [$entetesMime, $corps] = bmb_mime($texte, $html);
    $journal = '';
    if ($voie === 'smtp') {
        $message = "From: BeeMyBlood <$from>\r\nTo: <$to>\r\n" . ($replyTo !== '' ? "Reply-To: <$replyTo>\r\n" : '')
                 . "Subject: $sujetEnc\r\nDate: " . date('r') . "\r\nMessage-ID: <" . bin2hex(random_bytes(8)) . "@beemyblood.ch>\r\n"
                 . $entetesMime . "\r\n\r\n" . $corps;
        $ok = bmb_smtp((string)($cfg['smtp_host'] ?? 'mail.infomaniak.com'), (int)($cfg['smtp_port'] ?? 465), (string)$cfg['smtp_user'], (string)$cfg['smtp_pass'],
                       $from, array_values(array_filter([$to, $copie])), $message, $journal);
    } elseif ($voie === 'mail') {
        $entetes = "From: BeeMyBlood <$from>\r\n" . ($replyTo !== '' ? "Reply-To: $replyTo\r\n" : '') . ($copie !== '' ? "Bcc: $copie\r\n" : '') . $entetesMime;
        $ok = @mail($to, $sujetEnc, $corps, $entetes);
    } else {
        $ok = false;
        $journal = "La fonction mail() est désactivée sur cet hébergement et aucun compte SMTP n'est renseigné dans config.php (smtp_user, smtp_pass).";
    }
    return ['ok' => (bool)$ok, 'voie' => $voie, 'expediteur' => $from, 'detail' => $ok ? null : trim($journal)];
}

/**
 * Courriel de confirmation envoyé à la personne dont la demande d'accès est approuvée.
 * Même texte que le brouillon ouvert par la page d'administration (admin/index.html, lienCourriel).
 * Retour : [sujet, texte, html]
 */
function bmb_confirmation_acces(array $d): array {
    $roles = ['donneur' => 'Donneur·se', 'receveur' => 'Receveur·se', 'pro' => 'Professionnel·le', 'admin' => 'Admin', 'developpeur' => 'Développeur (tout)'];
    $urls  = ['donneur' => BMB_RACINE . 'donor/', 'receveur' => BMB_RACINE . 'receiver/', 'pro' => BMB_RACINE . 'pro/'];
    $liste = function ($v): array { return array_values(array_filter(array_map('bmb_ligne', is_array($v) ? $v : []))); };
    $appr = $liste($d['roles_approuves'] ?? null) ?: ($liste($d['roles'] ?? null) ?: $liste([$d['role'] ?? '']));
    $dem  = $liste($d['roles'] ?? null) ?: $appr;
    $refus = array_values(array_filter($dem, function ($x) use ($appr) { return !in_array($x, $appr, true); }));
    $lib = function (array $r) use ($roles): string { return implode(', ', array_map(function ($x) use ($roles) { return $roles[$x] ?? $x; }, $r)); };
    $nom = bmb_ligne($d['nom'] ?? ''); $email = bmb_ligne($d['email'] ?? '');

    $sujet = 'Votre accès à la version alpha de BeeMyBlood';
    $espaces = implode("\n", array_map(function ($x) use ($roles, $urls) { return '• ' . ($roles[$x] ?? $x) . (isset($urls[$x]) ? ' — ' . $urls[$x] : ''); }, $appr));
    $texte = "Bonjour $nom,\n\nVotre demande d’accès à BeeMyBlood est approuvée pour " . (count($appr) > 1 ? 'les espaces suivants' : 'l’espace suivant') . " :\n"
           . $espaces
           . ($refus ? "\n\nNon ouvert pour l’instant : " . $lib($refus) . '. Nous reviendrons vers vous si cela évolue.' : '')
           . "\n\nVotre accès est lié à l’adresse $email et reste ouvert 30 jours pour une première connexion ; ensuite il est permanent.\n\n"
           . "Pour entrer :\n1. Ouvrez " . BMB_RACINE . "connexion/\n"
           . "2. Saisissez cette adresse courriel : vous recevez aussitôt un code de connexion à chiffres (il n’y a pas de mot de passe) et vous restez connecté·e sur votre appareil\n"
           . "3. Lisez et signez l’accord de confidentialité, puis choisissez votre espace\n\n"
           . "Les données affichées sont fictives ou simulées : n’y saisissez aucune donnée réelle de patient. Merci pour votre aide, vos retours sont précieux.\n\n"
           . "David-Zacharie Issom\nConvivens Lab, HEG-Genève (HES-SO)\ncontact@beemyblood.ch";

    $html = bmb_html('Votre accès à BeeMyBlood est ouvert',
        "Bonjour $nom,\n\nVotre demande d’accès à BeeMyBlood est approuvée pour " . (count($appr) > 1 ? 'les espaces suivants' : 'l’espace suivant') . ' : ' . $lib($appr) . '.'
        . ($refus ? "\nNon ouvert pour l’instant : " . $lib($refus) . '. Nous reviendrons vers vous si cela évolue.' : ''),
        [],
        "Votre accès est lié à l’adresse $email et reste ouvert 30 jours pour une première connexion ; ensuite il est permanent.\n\n"
        . "Pour entrer :\n1. Ouvrez la page de connexion.\n2. Saisissez cette adresse courriel : vous recevez aussitôt un code de connexion à chiffres (il n’y a pas de mot de passe) et vous restez connecté·e sur votre appareil.\n3. Lisez et signez l’accord de confidentialité, puis choisissez votre espace.",
        [['Ouvrir la page de connexion', BMB_RACINE . 'connexion/', 'plein']],
        "Les données affichées sont fictives ou simulées : n’y saisissez aucune donnée réelle de patient. Merci pour votre aide, vos retours sont précieux.\n\nDavid-Zacharie Issom\nConvivens Lab, HEG-Genève (HES-SO)\ncontact@beemyblood.ch");
    return [$sujet, $texte, $html];
}
