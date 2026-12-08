<?php
// Jamais d'avertissement HTML avant le JSON (PHP 8.5 chez Infomaniak)
ini_set('display_errors', '0');
error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING & ~E_NOTICE);
/**
 * BeeMyBlood — courriel à l'équipe à chaque dépôt : demande d'accès, candidature de bénévole, témoignage,
 * annonce d'entraide, audit de commune.
 * Appelé par les déclencheurs Supabase (pg_net) à chaque insertion, voir supabase/2026-09-09-notification-demandes.sql,
 * supabase/2026-12-02-benevoles-notification.sql et supabase/2026-12-08-courriels-validation.sql. Le déclencheur envoie
 * l'en-tête X-BMB-Secret, qui doit correspondre à 'notif_secret' dans config.php ; le destinataire est 'admin_email'.
 * Chaque courriel donne les informations déposées et des boutons (valider, modifier, refuser). Un bouton ouvre la page
 * de relecture ou d'administration sur l'élément concerné : la décision se prend là, une fois connecté·e. Aucun lien
 * ne décide à lui seul, pour qu'un filtre de messagerie qui visite les liens ne publie rien.
 * L'envoi est décrit dans api/_courriel.php.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
require __DIR__ . '/_courriel.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$cfg    = bmb_cfg();
$secret = (string)($cfg['notif_secret'] ?? '');
$to     = (string)($cfg['admin_email'] ?? 'contact@beemyblood.ch');
$racine = BMB_RACINE;

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(405); echo '{"erreur":"POST attendu"}'; exit; }
$recu = (string)($_SERVER['HTTP_X_BMB_SECRET'] ?? '');
if ($secret === '' || !hash_equals($secret, $recu)) { http_response_code(403); echo '{"erreur":"secret invalide"}'; exit; }

$d = json_decode((string)file_get_contents('php://input'), true);
if (!is_array($d)) { http_response_code(400); echo '{"erreur":"JSON invalide"}'; exit; }

$ligne = function ($v) { return trim((string)preg_replace('/[\r\n\t]+/', ' ', (string)$v)); };
$libelles = ['donneur' => 'donneur·se', 'receveur' => 'receveur·se', 'pro' => 'professionnel·le'];

$nom   = $ligne($d['nom'] ?? '');
$email = $ligne($d['email'] ?? '');
$org   = $ligne($d['organisation'] ?? '');
$motif = trim((string)($d['motif'] ?? ''));
$rolesBruts = is_array($d['roles'] ?? null) ? $d['roles'] : [(string)($d['role'] ?? '')];
$roles = implode(', ', array_map(function ($r) use ($libelles, $ligne) { $r = $ligne($r); return $libelles[$r] ?? $r; }, array_filter($rolesBruts)));
$quand = $ligne($d['cree_le'] ?? date('c'));
try { $quand = (new DateTime($quand))->setTimezone(new DateTimeZone('Europe/Zurich'))->format('d.m.Y à H\hi'); } catch (Exception $e) {}

$type   = (string)($d['type'] ?? 'demande');
$jour   = function ($v) { $v = bmb_ligne($v); try { return $v !== '' ? (new DateTime($v))->format('d.m.Y') : ''; } catch (Exception $e) { return $v; } };
$ouiNon = function ($v) { return $v ? 'oui' : 'non'; };
$attente = isset($d['en_attente']) ? (int)$d['en_attente'] : null;
$pied   = "Ce message est envoyé automatiquement par beemyblood.ch. Un bouton ouvre la page concernée ; la décision se prend là, une fois connecté·e.";
$lignes = []; $bloc = ''; $boutons = [];
$id     = preg_match('/^[0-9a-f-]{36}$/i', (string)($d['id'] ?? '')) ? (string)$d['id'] : '';

if ($type === 'benevole') {
    // Candidature de bénévole (supabase/2026-12-02-benevoles-notification.sql) : codes de rôles stables, libellés en français pour l'équipe
    $rolesBenevole = [
        'temoignages_relire' => 'Relire les témoignages', 'temoignages_accompagner' => 'Aider des personnes à raconter leur histoire',
        'terrain_stand' => 'Tenir un stand lors d’une collecte', 'terrain_affiche' => 'Poser une affiche',
        'communes_rencontre' => 'Rencontrer une commune', 'organisations_liste' => 'Tenir à jour la liste des organisations',
        'annonces_relire' => 'Relire les annonces d’entraide', 'mise_en_relation' => 'Mettre des personnes en relation',
        'pratiques_relire' => 'Relire nos fiches de bonnes pratiques', 'etude_signaler' => 'Nous envoyer une étude',
        'langue_de' => 'Traduire ou relire en allemand', 'langue_it' => 'Traduire ou relire en italien',
        'langue_rm' => 'Traduire ou relire en romanche', 'langue_en' => 'Traduire ou relire en anglais',
        'essais_site' => 'Essayer le site', 'tech_dev' => 'Développer le site', 'tech_donnees' => 'Données et cartes',
        'image' => 'Graphisme, illustration, photo, vidéo', 'com_reseaux' => 'Réseaux sociaux', 'com_presse' => 'Presse et lettre d’information',
        'soutien_fonds' => 'Recherche de fonds et de partenaires', 'expertise_transfusion' => 'Expertise : médecine transfusionnelle',
        'expertise_soins' => 'Expertise : soins', 'expertise_droit' => 'Expertise : droit', 'expertise_donnees' => 'Expertise : protection des données',
        'autre' => 'Autre',
    ];
    $temps = ['parfois' => 'de temps en temps', 'mensuel' => 'quelques heures par mois', 'regulier' => 'régulièrement'];
    $liste = implode("\n", array_map(function ($r) use ($rolesBenevole, $ligne) { $r = $ligne($r); return '• ' . ($rolesBenevole[$r] ?? $r); }, array_filter($rolesBruts)));
    $sujet = '[BeeMyBlood] Bénévolat : ' . ($nom !== '' ? $nom : $email);
    $titre = 'Une personne propose son aide comme bénévole';
    $intro = "Proposition reçue le $quand.";
    $lignes = ['Nom' => $nom, 'Courriel' => $email, 'Région' => $ligne($d['region'] ?? ''), 'Langue du site' => $ligne($d['langue'] ?? 'fr'),
               'Temps disponible' => $temps[$d['temps'] ?? ''] ?? '', 'Disponibilités' => $ligne($d['disponibilite'] ?? ''),
               'Souhaits' => $liste, 'Autre' => $ligne($d['autre'] ?? '')];
    $bloc = trim((string)($d['message'] ?? ''));
    $boutons = [['Voir les bénévoles', $racine . 'admin/?onglet=benevoles', 'plein']];
} elseif ($type === 'recit') {
    // Témoignage déposé (supabase/2026-12-08-courriels-validation.sql)
    $rolesRecit = ['receveur' => 'A reçu du sang', 'proche' => 'Proche', 'donneur' => 'Donne son sang', 'empeche' => 'Ne peut pas donner', 'soignant' => 'Soigne', 'benevole' => 'Bénévole'];
    $nom = $ligne($d['prenom'] ?? ''); $email = $ligne($d['courriel'] ?? '');
    $titreRecit = $ligne($d['titre'] ?? '');
    $sujet = '[BeeMyBlood] Témoignage à relire : ' . ($titreRecit !== '' ? $titreRecit : $nom);
    $titre = 'Un témoignage attend votre relecture';
    $intro = "Témoignage déposé le $quand." . ($attente !== null ? ' Témoignages en attente : ' . $attente . '.' : '');
    $photo = $ligne($d['photo_chemin'] ?? '');
    $lignes = ['Prénom' => $nom, 'Lien avec le don' => $rolesRecit[$ligne($d['role'] ?? '')] ?? $ligne($d['role'] ?? ''), 'Commune' => $ligne($d['commune'] ?? ''),
               'Courriel' => $email, 'Titre' => $titreRecit,
               'Accord de publication' => $ouiNon(!empty($d['accord_publication'])),
               'Photo' => $photo !== '' ? 'oui, « ' . ($ligne($d['photo_alt'] ?? '') ?: 'sans description') . ' »' : 'non'];
    if ($photo !== '') {
        $lignes['Accord pour la photo'] = $ouiNon(!empty($d['accord_photo']));
        if (array_key_exists('accord_photo_partage', $d)) $lignes['Photo sur les images de partage'] = $ouiNon(!empty($d['accord_photo_partage']));
    }
    $bloc = trim((string)($d['texte'] ?? ''));
    $page = $racine . 'recits/relecture/?recit=' . $id;
    $boutons = [['Publier', $page . '&action=publier', 'plein'], ['Modifier', $page . '&action=modifier', ''], ['Refuser', $page . '&action=refuser', 'refus']];
    // La photo se trouve dans le dossier public du projet Supabase (même adresse que sur la page de relecture)
    if ($photo !== '' && preg_match('#^[A-Za-z0-9._/-]+$#', $photo)) $boutons[] = ['Voir la photo', 'https://uyrpozgbfklqfltnduvv.supabase.co/storage/v1/object/public/recits/' . $photo, ''];
} elseif ($type === 'annonce') {
    // Annonce d'entraide déposée (supabase/2026-12-08-courriels-validation.sql)
    $typesAnnonce = ['campagne' => 'Campagne', 'lieu' => 'Lieu', 'benevoles' => 'Bénévoles', 'materiel' => 'Matériel', 'evenement' => 'Événement', 'relais' => 'Relais', 'autre' => 'Autre'];
    $nom = $ligne($d['organisation'] ?? ''); $email = $ligne($d['courriel'] ?? '');
    $titreAnnonce = $ligne($d['titre'] ?? '');
    $sujet = '[BeeMyBlood] Annonce d’entraide à relire : ' . ($titreAnnonce !== '' ? $titreAnnonce : $nom);
    $titre = 'Une annonce d’entraide attend votre relecture';
    $intro = "Annonce déposée le $quand." . ($attente !== null ? ' Annonces en attente : ' . $attente . '.' : '');
    $lignes = ['Organisation' => $nom, 'Courriel de dépôt' => $email, 'Type' => $typesAnnonce[$ligne($d['genre'] ?? '')] ?? $ligne($d['genre'] ?? ''),
               'Titre' => $titreAnnonce, 'Lieu' => trim($ligne($d['canton'] ?? '') . ' ' . $ligne($d['commune'] ?? '')),
               'Période' => 'du ' . $jour($d['debut'] ?? '') . ' au ' . $jour($d['fin'] ?? ''),
               'Lien' => $ligne($d['lien'] ?? ''), 'Contact publié' => $ligne($d['contact'] ?? '') ?: 'aucun, mise en relation par l’équipe'];
    $bloc = trim((string)($d['texte'] ?? ''));
    $page = $racine . 'annonces/relecture/?annonce=' . $id;
    $boutons = [['Publier', $page . '&action=publier', 'plein'], ['Refuser', $page . '&action=refuser', 'refus']];
} elseif ($type === 'audit') {
    // Audit de commune envoyé par une personne bénévole (supabase/2026-12-08-courriels-validation.sql) : rien n'est publié
    $email = $ligne($d['courriel'] ?? ''); $nom = $ligne($d['commune'] ?? '');
    $sujet = '[BeeMyBlood] Audit reçu : ' . $nom;
    $titre = 'Un audit de commune est arrivé';
    $intro = "Relevé reçu le $quand. Rien n’est publié.";
    $lignes = ['Commune' => trim($nom . ' ' . $ligne($d['canton'] ?? '')), 'Date de la rencontre' => $jour($d['date_rencontre'] ?? ''),
               'Courriel' => $email, 'Version de la grille' => $ligne($d['version_grille'] ?? '')];
    $boutons = [['Voir les audits', $racine . 'admin/?onglet=audits', 'plein']];
} else {
    // Demande d'accès alpha (supabase/2026-09-09-notification-demandes.sql)
    $sujet = '[BeeMyBlood] Demande d’accès de ' . ($nom !== '' ? $nom : $email) . ($roles !== '' ? ' (' . $roles . ')' : '');
    $titre = 'Une demande d’accès attend votre décision';
    $intro = "Demande déposée le $quand. Après votre approbation, le courriel de confirmation part depuis l’adresse du site, ou depuis la vôtre si vous le préférez.";
    $lignes = ['Nom' => $nom, 'Courriel' => $email, 'Organisation' => $org, 'Espaces demandés' => $roles];
    $bloc = $motif;
    $page = $racine . 'admin/?demande=' . $id;
    $boutons = [['Approuver', $page . '&action=approuver', 'plein'], ['Choisir les espaces', $page . '&action=modifier', ''], ['Refuser', $page . '&action=refuser', 'refus']];
}

// Version texte : les mêmes informations, un lien par ligne
$corps = $titre . "\n" . $intro . "\n\n";
foreach ($lignes as $l => $v) { if ($v !== '' && $v !== null) $corps .= $l . ' : ' . str_replace("\n", "\n  ", $v) . "\n"; }
if ($bloc !== '') $corps .= "\n" . $bloc . "\n";
$corps .= "\n";
foreach ($boutons as $b) { $corps .= $b[0] . ' : ' . $b[1] . "\n"; }
$corps .= "\n" . $pied . "\n";
$html = bmb_html($titre, $intro, $lignes, $bloc, $boutons, $pied);

$r = bmb_courriel_envoyer($cfg, $to, $sujet, $corps, $html, $email);
if (!$r['ok']) { http_response_code(500); }
echo json_encode(['ok' => $r['ok'], 'voie' => $r['voie'], 'destinataire' => $r['ok'] ? $to : null, 'detail' => $r['detail']], JSON_UNESCAPED_UNICODE);
