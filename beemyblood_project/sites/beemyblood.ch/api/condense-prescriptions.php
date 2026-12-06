<?php
/**
 * BeeMyBlood : consigne partagée des assistants (BeeBots) sur les critères du don de sang.
 *
 * Lit le condensé api/condense-prescriptions.json (rédigé par BeeMyBlood à partir des
 * Prescriptions de Transfusion CRS Suisse) et construit le bloc de consignes inclus par
 * api.php, donor/api.php, pro/api.php et receiver/api_receiver.php.
 *
 * Le condensé se relit quand la veille hebdomadaire signale un changement d'un document
 * donneur : voir beemyblood_project/outils-veille/REVISION.md et controle_condense.py.
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

// Fichier à inclure seulement : un appel direct ne renvoie rien.
if (isset($_SERVER['SCRIPT_FILENAME']) && realpath($_SERVER['SCRIPT_FILENAME']) === realpath(__FILE__)) {
    http_response_code(404);
    exit;
}

/**
 * @param string $public 'donneur', 'pro' ou 'receveur' (les sections « repere_pro » ne vont qu'au public 'pro')
 * @return string consigne à ajouter au prompt système ('' si le condensé est illisible)
 */
function bmb_condense_prescriptions(string $public = 'donneur'): string
{
    $brut = @file_get_contents(__DIR__ . '/condense-prescriptions.json');
    $c = $brut !== false ? json_decode($brut, true) : null;
    if (!is_array($c) || empty($c['documents'])) {
        return "CRITÈRES DU DON : le condensé des Prescriptions est indisponible. Ne donne aucun délai ni critère chiffré. "
             . "Renvoie vers le centre de transfusion et vers https://vorschriften.blutspende.ch/fr/downloads/.";
    }

    $docs = [];
    foreach ($c['documents'] as $d) {
        $docs[$d['cle']] = $d;
    }
    $ref = function (array $cles, string $passage = '') use ($docs): string {
        $out = [];
        foreach ($cles as $k) {
            if (!isset($docs[$k])) continue;
            $d = $docs[$k];
            $v = ($d['version'] ?? '') !== '' ? 'v' . $d['version'] . ', ' : '';
            $out[] = $d['titre'] . ' (n° ' . $d['numero'] . ', ' . $v . 'dès le ' . str_replace('/', '.', $d['en_vigueur_des']) . ')';
        }
        if (!$out) return '';
        return ' [' . implode(' ; ', $out) . ($passage !== '' ? ', ' . $passage : '') . ']';
    };
    $jour = function (string $iso): string {
        $t = strtotime($iso);
        return $t ? date('d.m.Y', $t) : '';
    };
    $verifie = date('d.m.Y', strtotime($c['verifie_le'] ?? 'now'));

    if ($public === 'pro') {
        $t  = "CONDENSÉ DES TEXTES OFFICIELS : PRESCRIPTIONS DE TRANSFUSION CRS SUISSE ET RECOMMANDATIONS DE L'ASMT ET DE TRANSFUSION CRS SUISSE\n";
        $t .= "Condensé rédigé par BeeMyBlood. Critères du don contrôlés le {$verifie}. Les repères professionnels portent leur date de lecture. Texte officiel : https://vorschriften.blutspende.ch/fr/downloads/\n\n";
        $t .= "RÈGLES POUR TES RÉPONSES AUX PROFESSIONNEL·LES\n";
        $t .= "- Chaque point ci-dessous est suivi, entre crochets, de son document, de son numéro, de sa version, de sa date d'entrée en vigueur et de son paragraphe. Reprends ces références dans ta réponse.\n";
        $t .= "- Une phrase sans crochets décrit la position de BeeMyBlood. Elle renvoie au protocole de l'établissement.\n\n";
    } else {
        $t  = "CRITÈRES DU DON DE SANG : CONDENSÉ DES PRESCRIPTIONS DE TRANSFUSION CRS SUISSE\n";
        $t .= "Condensé rédigé par BeeMyBlood, dernier contrôle le {$verifie}. Texte officiel : https://vorschriften.blutspende.ch/fr/downloads/\n\n";
    }

    $t .= "RÈGLES POUR TES RÉPONSES SUR L'APTITUDE AU DON\n";
    $t .= "- Réponds à partir de ce condensé seulement. N'ajoute aucun autre délai ni critère chiffré.\n";
    $t .= "- Dis de quelle version tu parles (document, numéro de version, date d'entrée en vigueur).\n";
    $t .= "- Si un changement à venir concerne la question, signale-le avec sa date.\n";
    $t .= "- Rappelle toujours que la décision d'aptitude appartient au personnel du centre de transfusion, après le questionnaire médical officiel et l'entretien.\n";
    $t .= "- Ne dis jamais à une personne précise qu'elle peut ou ne peut pas donner. Donne la règle générale, puis oriente vers le centre pour son cas.\n";
    $t .= "- Si la question n'est pas couverte, dis-le et renvoie vers le centre ou vers les Prescriptions.\n";
    if ($public === 'pro') {
        $t .= "- Pour les professionnel·les : ces repères ne remplacent ni les Prescriptions ni l'avis du médecin du service de transfusion.\n";
    }
    if ($public === 'receveur') {
        $t .= "- Pour les patient·es : réponds sur les produits et les analyses ; pour un traitement ou un symptôme, renvoie vers l'équipe soignante.\n";
    }
    $t .= "\nCRITÈRES EN VIGUEUR AUJOURD'HUI\n";

    foreach ($c['sections'] ?? [] as $s) {
        if (!in_array($public, $s['publics'] ?? [], true)) continue;
        $lu = !empty($s['lu_le']) ? ' (lu à la source le ' . $jour($s['lu_le']) . ')' : '';
        $t .= "\n## " . $s['titre'] . $lu . "\n";
        foreach ($s['points'] ?? [] as $p) {
            $t .= '- ' . $p['texte'] . $ref($p['refs'] ?? [], $p['passage'] ?? '') . "\n";
        }
    }

    $av = $c['a_venir'] ?? null;
    if ($av && in_array($public, $av['publics'] ?? [], true) && !empty($av['points'])) {
        $date = str_replace('/', '.', $av['date'] ?? '');
        $t .= "\nCHANGEMENTS À VENIR (entrée en vigueur le {$date}, pas encore applicables)\n";
        foreach ($av['points'] as $p) {
            $t .= '- ' . $p['texte'] . $ref($p['refs'] ?? []) . "\n";
        }
    }
    return $t;
}
